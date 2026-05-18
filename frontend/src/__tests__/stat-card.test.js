// Feature: modern-ui-design, Property 4: Stat card hover triggers lift, accent bar, and icon transform
// Feature: modern-ui-design, Property 5: Stat card stagger animation delays increment by 100ms per card

import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import fs from 'fs';
import path from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── CSS Parsing Helpers ──────────────────────────────────────────────────────

function parseCSSFile(relPath) {
  const absPath = path.resolve(__dirname, relPath);
  const content = fs.readFileSync(absPath, 'utf-8');
  return postcss.parse(content);
}

/**
 * Collect all declarations for a given selector across multiple parsed roots.
 * Handles multi-selectors (comma-separated).
 */
function getDeclarationsForSelector(selector, roots) {
  const decls = {};
  const normalizedTarget = selector.replace(/\s+/g, ' ').trim();

  for (const root of roots) {
    root.walkRules((rule) => {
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
 * Handles "all 0.25s ease", "transform 250ms ease", "var(--duration-normal)", etc.
 */
function parseTransitionMs(transitionValue, rootDecls = {}) {
  let resolved = transitionValue;

  // Resolve CSS variable references (one level deep)
  const varMatch = resolved.match(/var\((--[\w-]+)\)/);
  if (varMatch) {
    const varName = varMatch[1];
    resolved = rootDecls[varName] || resolved;
  }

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

  return durations.length > 0 ? Math.max(...durations) : null;
}

/**
 * Parse animation-delay value to milliseconds.
 * Handles "0ms", "100ms", "0.1s", "0s", etc.
 */
function parseDelayMs(delayValue) {
  if (!delayValue) return null;
  const msMatch = delayValue.match(/^(\d+(?:\.\d+)?)ms$/);
  if (msMatch) return parseFloat(msMatch[1]);
  const sMatch = delayValue.match(/^(\d+(?:\.\d+)?)s$/);
  if (sMatch) return parseFloat(sMatch[1]) * 1000;
  return null;
}

/**
 * Get :root custom property declarations from index.css and animations.css.
 */
function getRootDecls() {
  const roots = [parseCSSFile('../index.css'), parseCSSFile('../animations.css')];
  const decls = {};
  for (const root of roots) {
    root.walkRules((rule) => {
      if (rule.selector === ':root') {
        rule.walkDecls((decl) => {
          if (decl.prop.startsWith('--')) {
            decls[decl.prop] = decl.value.trim();
          }
        });
      }
    });
  }
  return decls;
}

// ─── Load CSS roots once ──────────────────────────────────────────────────────

const indexRoot = parseCSSFile('../index.css');
const proRoot = parseCSSFile('../professional-ui.css');
const animRoot = parseCSSFile('../animations.css');

// Cascade order: index → professional-ui → animations (last wins)
const allRoots = [indexRoot, proRoot, animRoot];

const rootDecls = getRootDecls();

// ─── Property 4: Stat card hover triggers lift, accent bar, and icon transform ─
// Validates: Requirements 4.2, 4.3, 4.5

describe('Property 4 – Stat card hover triggers lift, accent bar, and icon transform', () => {

  // (a) .stat-card:hover must apply transform: translateY(-8px) within 250ms
  describe('(a) hover lift', () => {
    const HOVER_SELECTOR = '.stat-card:hover';

    test('has transform: translateY(-8px)', () => {
      const decls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
      expect(
        decls['transform'],
        `Expected .stat-card:hover to have transform: translateY(-8px), got: ${decls['transform']}`
      ).toBe('translateY(-8px)');
    });

    test('transition duration is ≤ 250ms', () => {
      const baseDecls = getDeclarationsForSelector('.stat-card', allRoots);
      const hoverDecls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
      const transitionValue = hoverDecls['transition'] || baseDecls['transition'];

      expect(transitionValue, 'No transition found on .stat-card or :hover').toBeTruthy();

      const ms = parseTransitionMs(transitionValue, rootDecls);
      expect(ms, `Could not parse transition duration from: "${transitionValue}"`).not.toBeNull();
      expect(ms, `Transition duration ${ms}ms exceeds 250ms limit`).toBeLessThanOrEqual(250);
    });

    test('fast-check: hover transform is exactly translateY(-8px)', () => {
      const decls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
      fc.assert(
        fc.property(fc.constant(decls['transform']), (v) => v === 'translateY(-8px)'),
        { numRuns: 1 }
      );
    });

    test('fast-check: transition duration ≤ 250ms', () => {
      const baseDecls = getDeclarationsForSelector('.stat-card', allRoots);
      const hoverDecls = getDeclarationsForSelector(HOVER_SELECTOR, allRoots);
      const transitionValue = hoverDecls['transition'] || baseDecls['transition'];
      const ms = parseTransitionMs(transitionValue, rootDecls);

      fc.assert(
        fc.property(fc.constant(ms), (duration) => duration !== null && duration <= 250),
        { numRuns: 1 }
      );
    });
  });

  // (b) .stat-card::before must have scaleX(0) at rest and .stat-card:hover::before scaleX(1)
  describe('(b) accent bar scaleX animation', () => {
    test('::before has transform: scaleX(0) at rest', () => {
      const decls = getDeclarationsForSelector('.stat-card::before', allRoots);
      expect(
        decls['transform'],
        `Expected .stat-card::before to have transform: scaleX(0), got: ${decls['transform']}`
      ).toBe('scaleX(0)');
    });

    test(':hover::before has transform: scaleX(1)', () => {
      const decls = getDeclarationsForSelector('.stat-card:hover::before', allRoots);
      expect(
        decls['transform'],
        `Expected .stat-card:hover::before to have transform: scaleX(1), got: ${decls['transform']}`
      ).toBe('scaleX(1)');
    });

    test('::before transition duration is ≤ 250ms', () => {
      const decls = getDeclarationsForSelector('.stat-card::before', allRoots);
      const transitionValue = decls['transition'];
      expect(transitionValue, 'No transition found on .stat-card::before').toBeTruthy();

      const ms = parseTransitionMs(transitionValue, rootDecls);
      expect(ms, `Could not parse transition duration from: "${transitionValue}"`).not.toBeNull();
      expect(ms, `Transition duration ${ms}ms exceeds 250ms limit`).toBeLessThanOrEqual(250);
    });

    test('fast-check: ::before rest transform is scaleX(0) and hover is scaleX(1)', () => {
      const restDecls = getDeclarationsForSelector('.stat-card::before', allRoots);
      const hoverDecls = getDeclarationsForSelector('.stat-card:hover::before', allRoots);

      fc.assert(
        fc.property(
          fc.constantFrom(
            { state: 'rest', value: restDecls['transform'], expected: 'scaleX(0)' },
            { state: 'hover', value: hoverDecls['transform'], expected: 'scaleX(1)' }
          ),
          ({ value, expected }) => value === expected
        ),
        { numRuns: 2 }
      );
    });
  });

  // (c) .stat-card:hover .stat-icon must apply scale(1.1) rotate(5deg) within 250ms
  describe('(c) icon transform on hover', () => {
    // The CSS may use .stat-card-icon or .stat-icon — check both
    const ICON_HOVER_SELECTORS = [
      '.stat-card:hover .stat-icon',
      '.stat-card:hover .stat-card-icon',
    ];

    test('hover icon has transform: scale(1.1) rotate(5deg)', () => {
      let found = false;
      let foundValue = null;

      for (const sel of ICON_HOVER_SELECTORS) {
        const decls = getDeclarationsForSelector(sel, allRoots);
        if (decls['transform']) {
          foundValue = decls['transform'];
          if (decls['transform'] === 'scale(1.1) rotate(5deg)') {
            found = true;
            break;
          }
        }
      }

      expect(
        found,
        `Expected one of ${ICON_HOVER_SELECTORS.join(' or ')} to have transform: scale(1.1) rotate(5deg), got: ${foundValue}`
      ).toBe(true);
    });

    test('icon transition duration is ≤ 250ms', () => {
      // Transition is typically on the base icon selector
      const BASE_ICON_SELECTORS = ['.stat-card-icon', '.stat-icon'];
      let ms = null;

      for (const sel of BASE_ICON_SELECTORS) {
        const decls = getDeclarationsForSelector(sel, allRoots);
        if (decls['transition']) {
          ms = parseTransitionMs(decls['transition'], rootDecls);
          if (ms !== null) break;
        }
      }

      // Also check the stat-card base transition as fallback
      if (ms === null) {
        const cardDecls = getDeclarationsForSelector('.stat-card', allRoots);
        if (cardDecls['transition']) {
          ms = parseTransitionMs(cardDecls['transition'], rootDecls);
        }
      }

      expect(ms, 'Could not find transition duration for stat icon').not.toBeNull();
      expect(ms, `Icon transition duration ${ms}ms exceeds 250ms limit`).toBeLessThanOrEqual(250);
    });

    test('fast-check: icon hover transform is scale(1.1) rotate(5deg)', () => {
      let transformValue = null;
      for (const sel of ICON_HOVER_SELECTORS) {
        const decls = getDeclarationsForSelector(sel, allRoots);
        if (decls['transform'] === 'scale(1.1) rotate(5deg)') {
          transformValue = decls['transform'];
          break;
        }
      }

      fc.assert(
        fc.property(
          fc.constant(transformValue),
          (v) => v === 'scale(1.1) rotate(5deg)'
        ),
        { numRuns: 1 }
      );
    });
  });
});

// ─── Property 5: Stat card stagger animation delays increment by 100ms per card ─
// Validates: Requirements 4.7, 10.3

describe('Property 5 – Stat card stagger animation delays increment by 100ms per card', () => {

  /**
   * Parse the animation-delay for .col:nth-child(N) .stat-card from the CSS roots.
   * Returns the delay in ms, or null if not found.
   */
  function getStaggerDelayMs(n) {
    const selector = `.col:nth-child(${n}) .stat-card`;
    const decls = getDeclarationsForSelector(selector, allRoots);

    if (decls['animation-delay']) {
      return parseDelayMs(decls['animation-delay']);
    }

    // Also check the shorthand animation property for delay
    if (decls['animation']) {
      // animation shorthand: name duration timing-function delay ...
      // e.g. "fadeInUp 0.25s ease-out-cubic 0.1s both"
      const parts = decls['animation'].split(/\s+/);
      // Find time values — first is duration, second is delay
      const timeValues = parts.filter((p) => /^\d+(?:\.\d+)?(?:ms|s)$/.test(p));
      if (timeValues.length >= 2) {
        return parseDelayMs(timeValues[1]);
      }
      if (timeValues.length === 1) {
        // Only duration found, delay is 0
        return 0;
      }
    }

    return null;
  }

  test('nth-child(1) stat card has animation-delay of 0ms', () => {
    const delay = getStaggerDelayMs(1);
    expect(delay, 'Could not find animation-delay for .col:nth-child(1) .stat-card').not.toBeNull();
    expect(delay, `Expected 0ms delay for card 1, got ${delay}ms`).toBe(0);
  });

  test('nth-child(2) stat card has animation-delay of 100ms', () => {
    const delay = getStaggerDelayMs(2);
    expect(delay, 'Could not find animation-delay for .col:nth-child(2) .stat-card').not.toBeNull();
    expect(delay, `Expected 100ms delay for card 2, got ${delay}ms`).toBe(100);
  });

  test('nth-child(3) stat card has animation-delay of 200ms', () => {
    const delay = getStaggerDelayMs(3);
    expect(delay, 'Could not find animation-delay for .col:nth-child(3) .stat-card').not.toBeNull();
    expect(delay, `Expected 200ms delay for card 3, got ${delay}ms`).toBe(200);
  });

  test('nth-child(4) stat card has animation-delay of 300ms', () => {
    const delay = getStaggerDelayMs(4);
    expect(delay, 'Could not find animation-delay for .col:nth-child(4) .stat-card').not.toBeNull();
    expect(delay, `Expected 300ms delay for card 4, got ${delay}ms`).toBe(300);
  });

  // Property-based test: for any N in [1..4], delay = (N-1) * 100ms
  test('fast-check: for any card index N (1–4), delay equals (N-1)*100ms', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 4 }),
        (n) => {
          const delay = getStaggerDelayMs(n);
          const expected = (n - 1) * 100;
          return delay !== null && delay === expected;
        }
      ),
      { numRuns: 100 }
    );
  });
});
