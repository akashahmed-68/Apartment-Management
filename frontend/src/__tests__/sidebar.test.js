// Feature: modern-ui-design, Property 2: Sidebar nav item hover shifts 4px right within 200ms
// Feature: modern-ui-design, Property 3: Sidebar nav icon opacity at rest

import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import fs from 'fs';
import path from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── CSS Parsing Helpers ──────────────────────────────────────────────────────

/**
 * Parse a CSS file and return a postcss Root node.
 */
function parseCSSFile(relPath) {
  const absPath = path.resolve(__dirname, relPath);
  const content = fs.readFileSync(absPath, 'utf-8');
  return postcss.parse(content);
}

/**
 * Collect all declarations for a given selector across multiple parsed roots.
 * professional-ui.css takes precedence (last-write-wins), so we collect from
 * index.css first, then professional-ui.css, then animations.css so later
 * declarations override earlier ones — matching the CSS cascade order.
 *
 * Handles multi-selectors (comma-separated): a rule like
 *   ".sidebar-nav-item.active .nav-icon, .sidebar-nav-item:hover .nav-icon { ... }"
 * will match when searching for either individual selector.
 */
function getDeclarationsForSelector(selector, roots) {
  const decls = {};
  const normalizedTarget = selector.replace(/\s+/g, ' ').trim();

  for (const root of roots) {
    root.walkRules((rule) => {
      // Split comma-separated selectors and normalize each
      const ruleSelectors = rule.selector
        .split(',')
        .map((s) => s.replace(/\s+/g, ' ').trim());

      if (ruleSelectors.includes(normalizedTarget)) {
        rule.walkDecls((decl) => {
          decls[decl.prop] = decl.value;
        });
      }
    });
  }
  return decls;
}

/**
 * Extract the numeric millisecond value from a transition string.
 * Handles formats like:
 *   "all 0.2s ease"          → 200
 *   "transform 150ms ease"   → 150
 *   "all 0.15s ease-in-out"  → 150
 *   "var(--transition)"      → resolved via :root if possible
 */
function parseTransitionMs(transitionValue, rootDecls = {}) {
  // Resolve CSS variable references
  let resolved = transitionValue;
  const varMatch = resolved.match(/var\((--[\w-]+)\)/);
  if (varMatch) {
    const varName = varMatch[1];
    resolved = rootDecls[varName] || resolved;
  }

  // Find all duration tokens (e.g. 0.2s, 200ms, 0.15s)
  const durations = [];
  const msPattern = /(\d+(?:\.\d+)?)ms/g;
  const sPattern = /(\d+(?:\.\d+)?)s(?!\w)/g;

  let m;
  while ((m = msPattern.exec(resolved)) !== null) {
    durations.push(parseFloat(m[1]));
  }
  while ((m = sPattern.exec(resolved)) !== null) {
    durations.push(parseFloat(m[1]) * 1000);
  }

  // Return the maximum duration found (the one that matters for the requirement)
  return durations.length > 0 ? Math.max(...durations) : null;
}

/**
 * Get :root custom property declarations from index.css.
 */
function getRootDecls() {
  const root = parseCSSFile('../index.css');
  const decls = {};
  root.walkRules((rule) => {
    if (rule.selector === ':root') {
      rule.walkDecls((decl) => {
        if (decl.prop.startsWith('--')) {
          decls[decl.prop] = decl.value.trim();
        }
      });
    }
  });
  return decls;
}

// ─── Load CSS roots once ──────────────────────────────────────────────────────

const indexRoot = parseCSSFile('../index.css');
const proRoot = parseCSSFile('../professional-ui.css');
const animRoot = parseCSSFile('../animations.css');

// Cascade order: index → professional-ui → animations (last wins)
const allRoots = [indexRoot, proRoot, animRoot];

const rootDecls = getRootDecls();

// ─── Property 2: Sidebar nav item hover shifts 4px right within 200ms ────────
// Validates: Requirements 2.2

describe('Property 2 – Sidebar nav item hover shifts 4px right within 200ms', () => {
  const HOVER_SELECTOR = '.sidebar-nav-item:hover';

  test('hover state has transform: translateX(4px)', () => {
    const decls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
    expect(
      decls['transform'],
      `Expected .sidebar-nav-item:hover to have transform: translateX(4px), got: ${decls['transform']}`
    ).toBe('translateX(4px)');
  });

  test('hover transition duration is ≤ 200ms', () => {
    // The transition may be on the base .sidebar-nav-item rule (not the :hover rule)
    const baseDecls = getDeclarationsForSelector('.sidebar-nav-item', allRoots);
    const hoverDecls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);

    const transitionValue = hoverDecls['transition'] || baseDecls['transition'];
    expect(transitionValue, 'No transition found on .sidebar-nav-item or :hover').toBeTruthy();

    const ms = parseTransitionMs(transitionValue, rootDecls);
    expect(
      ms,
      `Could not parse transition duration from: "${transitionValue}"`
    ).not.toBeNull();
    expect(
      ms,
      `Transition duration ${ms}ms exceeds 200ms limit`
    ).toBeLessThanOrEqual(200);
  });

  // Property-based test: for any valid translateX value string, only translateX(4px) satisfies the requirement
  test('fast-check: hover transform is exactly translateX(4px)', () => {
    const decls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);

    fc.assert(
      fc.property(
        fc.constant(decls['transform']),
        (transformValue) => {
          return transformValue === 'translateX(4px)';
        }
      ),
      { numRuns: 1 }
    );
  });

  // Property-based test: transition duration is always ≤ 200ms
  test('fast-check: transition duration ≤ 200ms', () => {
    const baseDecls = getDeclarationsForSelector('.sidebar-nav-item', allRoots);
    const hoverDecls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
    const transitionValue = hoverDecls['transition'] || baseDecls['transition'];
    const ms = parseTransitionMs(transitionValue, rootDecls);

    fc.assert(
      fc.property(
        fc.constant(ms),
        (duration) => {
          return duration !== null && duration <= 200;
        }
      ),
      { numRuns: 1 }
    );
  });
});

// ─── Property 3: Sidebar nav icon opacity at rest ─────────────────────────────
// Validates: Requirements 2.4

describe('Property 3 – Sidebar nav icon opacity at rest', () => {
  const ICON_SELECTOR = '.sidebar-nav-item .nav-icon';
  const ICON_HOVER_SELECTOR = '.sidebar-nav-item:hover .nav-icon';
  const ICON_ACTIVE_SELECTOR = '.sidebar-nav-item.active .nav-icon';

  test('nav-icon has opacity: 0.85 at rest', () => {
    const decls = getDeclarationsForSelector(ICON_SELECTOR, allRoots);
    expect(
      decls['opacity'],
      `Expected .sidebar-nav-item .nav-icon to have opacity: 0.85, got: ${decls['opacity']}`
    ).toBe('0.85');
  });

  test('nav-icon has opacity: 1 on hover', () => {
    const decls = getDeclarationsForSelector(ICON_HOVER_SELECTOR, allRoots);
    expect(
      decls['opacity'],
      `Expected .sidebar-nav-item:hover .nav-icon to have opacity: 1, got: ${decls['opacity']}`
    ).toBe('1');
  });

  test('nav-icon has opacity: 1 on active', () => {
    // Check combined selector ".sidebar-nav-item.active .nav-icon, .sidebar-nav-item:hover .nav-icon"
    // or individual ".sidebar-nav-item.active .nav-icon"
    const activeDecls = getDeclarationsForSelector(ICON_ACTIVE_SELECTOR, allRoots);
    const combinedDecls = getDeclarationsForSelector(
      '.sidebar-nav-item.active .nav-icon, .sidebar-nav-item:hover .nav-icon',
      allRoots
    );

    const opacity = activeDecls['opacity'] || combinedDecls['opacity'];
    expect(
      opacity,
      `Expected .sidebar-nav-item.active .nav-icon to have opacity: 1, got: ${opacity}`
    ).toBe('1');
  });

  // Property-based test: rest opacity is always 0.85
  test('fast-check: nav-icon rest opacity is 0.85', () => {
    const decls = getDeclarationsForSelector(ICON_SELECTOR, allRoots);

    fc.assert(
      fc.property(
        fc.constant(decls['opacity']),
        (opacityValue) => {
          return parseFloat(opacityValue) === 0.85;
        }
      ),
      { numRuns: 1 }
    );
  });

  // Property-based test: hover/active opacity is 1
  test('fast-check: nav-icon hover and active opacity is 1', () => {
    const hoverDecls = getDeclarationsForSelector(ICON_HOVER_SELECTOR, allRoots);
    const activeDecls = getDeclarationsForSelector(ICON_ACTIVE_SELECTOR, allRoots);
    const combinedDecls = getDeclarationsForSelector(
      '.sidebar-nav-item.active .nav-icon, .sidebar-nav-item:hover .nav-icon',
      allRoots
    );

    const hoverOpacity = hoverDecls['opacity'];
    const activeOpacity = activeDecls['opacity'] || combinedDecls['opacity'];

    fc.assert(
      fc.property(
        fc.constantFrom(
          { state: 'hover', value: hoverOpacity },
          { state: 'active', value: activeOpacity }
        ),
        ({ value }) => {
          return parseFloat(value) === 1;
        }
      ),
      { numRuns: 2 }
    );
  });
});
