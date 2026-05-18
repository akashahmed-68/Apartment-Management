// Feature: modern-ui-design, Property 9: All button variants have gradient backgrounds with glow shadows
// Feature: modern-ui-design, Property 10: Button hover/active/ripple states are correct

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
 * Parse all CSS files and collect declarations for a given selector.
 * Returns an object mapping property -> value (last-wins, like cascade).
 * Skips rules inside @media blocks to avoid reduced-motion overrides.
 */
function getDeclarationsForSelector(selector) {
  const files = [
    path.resolve(__dirname, '../animations.css'),
    path.resolve(__dirname, '../index.css'),
    path.resolve(__dirname, '../professional-ui.css'),
  ];

  const decls = {};

  for (const filePath of files) {
    if (!fs.existsSync(filePath)) continue;
    const css = fs.readFileSync(filePath, 'utf-8');
    const root = postcss.parse(css);

    root.each((node) => {
      // Only process top-level rules (skip @media, @supports, etc.)
      if (node.type !== 'rule') return;
      const ruleSelectors = node.selector.split(',').map((s) => s.trim());
      if (ruleSelectors.includes(selector)) {
        node.walkDecls((decl) => {
          decls[decl.prop] = decl.value.replace(/\s*!important\s*$/, '').trim();
        });
      }
    });
  }

  return decls;
}

/**
 * Collect all CSS custom property values from :root blocks across all CSS files.
 */
function getCSSVariables() {
  const files = [
    path.resolve(__dirname, '../animations.css'),
    path.resolve(__dirname, '../index.css'),
    path.resolve(__dirname, '../professional-ui.css'),
  ];
  const vars = {};
  for (const filePath of files) {
    if (!fs.existsSync(filePath)) continue;
    const css = fs.readFileSync(filePath, 'utf-8');
    const root = postcss.parse(css);
    root.walkRules((rule) => {
      if (rule.selector === ':root') {
        rule.walkDecls((decl) => {
          if (decl.prop.startsWith('--')) {
            vars[decl.prop] = decl.value.trim();
          }
        });
      }
    });
  }
  return vars;
}

/**
 * Resolve a CSS value, substituting var(--name) references with their values.
 */
function resolveCSSValue(value, vars) {
  return value.replace(/var\((--[\w-]+)\)/g, (_, name) => vars[name] || '');
}

// ─── Button Variant List ──────────────────────────────────────────────────────

const BUTTON_VARIANTS = ['btn-primary', 'btn-success', 'btn-warning', 'btn-danger'];

// ─── Property 9: All button variants have gradient backgrounds with glow shadows
// Validates: Requirements 9.1

describe('Property 9 – All button variants have gradient backgrounds with glow shadows', () => {
  test('each button variant has a linear-gradient() background (fast-check property)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...BUTTON_VARIANTS),
        (variant) => {
          const decls = getDeclarationsForSelector(`.${variant}`);
          const bg = decls['background'] || decls['background-image'] || '';
          return bg.includes('linear-gradient(');
        }
      ),
      { numRuns: BUTTON_VARIANTS.length }
    );
  });

  test('each button variant has an rgba() glow in box-shadow (fast-check property)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...BUTTON_VARIANTS),
        (variant) => {
          const decls = getDeclarationsForSelector(`.${variant}`);
          const shadow = decls['box-shadow'] || '';
          return shadow.includes('rgba(');
        }
      ),
      { numRuns: BUTTON_VARIANTS.length }
    );
  });

  // Direct per-variant checks for clear failure messages
  test.each(BUTTON_VARIANTS)('.%s has linear-gradient() background', (variant) => {
    const decls = getDeclarationsForSelector(`.${variant}`);
    const bg = decls['background'] || decls['background-image'] || '';
    expect(bg, `.${variant} background must use linear-gradient()`).toContain('linear-gradient(');
  });

  test.each(BUTTON_VARIANTS)('.%s has rgba() glow in box-shadow', (variant) => {
    const decls = getDeclarationsForSelector(`.${variant}`);
    const shadow = decls['box-shadow'] || '';
    expect(shadow, `.${variant} box-shadow must contain rgba() glow`).toContain('rgba(');
  });
});

// ─── Property 10: Button hover/active/ripple states are correct ───────────────
// Validates: Requirements 9.2, 9.3, 9.4

describe('Property 10 – Button hover/active/ripple states are correct', () => {
  // (a) .btn:hover must apply transform: translateY(-2px) within 200ms
  test('.btn:hover applies transform: translateY(-2px)', () => {
    const decls = getDeclarationsForSelector('.btn:hover');
    const transform = decls['transform'] || '';
    expect(transform, '.btn:hover must include translateY(-2px)').toContain('translateY(-2px)');
  });

  test('.btn transition duration is <= 200ms for hover', () => {
    const decls = getDeclarationsForSelector('.btn');
    const transition = decls['transition'] || '';
    expect(transition, '.btn missing transition').toBeTruthy();

    // Resolve CSS variables (e.g. var(--transition) -> "all 0.2s ease")
    const vars = getCSSVariables();
    const resolvedTransition = resolveCSSValue(transition, vars);

    const durationMatch = resolvedTransition.match(/(\d+(?:\.\d+)?)(s|ms)/);
    expect(durationMatch, `Could not parse duration from: ${resolvedTransition}`).not.toBeNull();

    const value = parseFloat(durationMatch[1]);
    const unit = durationMatch[2];
    const ms = unit === 's' ? value * 1000 : value;
    expect(ms, `Hover transition ${ms}ms exceeds 200ms`).toBeLessThanOrEqual(200);
  });

  // (b) .btn:active must apply transform: translateY(1px) within 100ms
  test('.btn:active applies transform: translateY(1px)', () => {
    const decls = getDeclarationsForSelector('.btn:active');
    const transform = decls['transform'] || '';
    expect(transform, '.btn:active must include translateY(1px)').toContain('translateY(1px)');
  });

  test('.btn:active transition-duration is <= 100ms', () => {
    const decls = getDeclarationsForSelector('.btn:active');
    const duration = decls['transition-duration'] || '';
    expect(duration, '.btn:active missing transition-duration').toBeTruthy();

    const durationMatch = duration.match(/(\d+(?:\.\d+)?)(s|ms)/);
    expect(durationMatch, `Could not parse duration from: ${duration}`).not.toBeNull();

    const value = parseFloat(durationMatch[1]);
    const unit = durationMatch[2];
    const ms = unit === 's' ? value * 1000 : value;
    expect(ms, `Active transition-duration ${ms}ms exceeds 100ms`).toBeLessThanOrEqual(100);
  });

  // (c) .btn::before pseudo-element must expand on hover within 350ms (ripple)
  test('.btn::before has width/height transition for ripple expansion', () => {
    const decls = getDeclarationsForSelector('.btn::before');
    // At rest: width: 0, height: 0
    expect(decls['width'], '.btn::before must start with width: 0').toBe('0');
    expect(decls['height'], '.btn::before must start with height: 0').toBe('0');
    // Must have a transition
    const transition = decls['transition'] || '';
    expect(transition, '.btn::before must have a transition for ripple').toBeTruthy();
  });

  test('.btn:hover::before expands (width > 0)', () => {
    const decls = getDeclarationsForSelector('.btn:hover::before');
    const width = decls['width'] || '';
    expect(width, '.btn:hover::before must have a non-zero width').toBeTruthy();
    expect(width, '.btn:hover::before width must not be 0').not.toBe('0');
  });

  test('.btn::before ripple transition duration is <= 350ms', () => {
    const decls = getDeclarationsForSelector('.btn::before');
    const transition = decls['transition'] || '';
    expect(transition, '.btn::before missing transition').toBeTruthy();

    // Extract all durations and check the max is <= 350ms
    const durationMatches = [...transition.matchAll(/(\d+(?:\.\d+)?)(s|ms)/g)];
    expect(durationMatches.length, 'No durations found in .btn::before transition').toBeGreaterThan(0);

    const maxMs = Math.max(...durationMatches.map(([, value, unit]) => {
      const v = parseFloat(value);
      return unit === 's' ? v * 1000 : v;
    }));
    expect(maxMs, `Ripple transition max duration ${maxMs}ms exceeds 350ms`).toBeLessThanOrEqual(350);
  });

  // fast-check property: all three conditions hold simultaneously
  test('fast-check: hover, active, and ripple states all satisfy their constraints', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('hover', 'active', 'ripple'),
        (state) => {
          if (state === 'hover') {
            const decls = getDeclarationsForSelector('.btn:hover');
            return (decls['transform'] || '').includes('translateY(-2px)');
          }
          if (state === 'active') {
            const decls = getDeclarationsForSelector('.btn:active');
            return (decls['transform'] || '').includes('translateY(1px)');
          }
          if (state === 'ripple') {
            const hoverDecls = getDeclarationsForSelector('.btn:hover::before');
            const width = hoverDecls['width'] || '';
            return width !== '' && width !== '0';
          }
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
