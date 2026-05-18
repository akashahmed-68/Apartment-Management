// Feature: modern-ui-design, Property 14: All form inputs have correct focus state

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
 * Files are loaded in cascade order: animations.css → index.css → professional-ui.css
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

    root.walkRules((rule) => {
      const ruleSelectors = rule.selector.split(',').map((s) => s.trim());
      if (ruleSelectors.includes(selector)) {
        rule.walkDecls((decl) => {
          decls[decl.prop] = decl.value.replace(/\s*!important\s*$/, '').trim();
        });
      }
    });
  }

  return decls;
}

/**
 * Parse the rgba alpha value from a box-shadow string.
 * Looks for patterns like rgba(R, G, B, A) and returns the alpha value.
 */
function parseBoxShadowOpacity(boxShadow) {
  if (!boxShadow) return null;
  // Match rgba(...) in the box-shadow value
  const rgbaMatch = boxShadow.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/);
  if (!rgbaMatch) return null;
  return parseFloat(rgbaMatch[4]);
}

/**
 * Parse transition duration in ms from a transition string.
 * Returns the first duration found.
 */
function parseTransitionDurationMs(transition) {
  if (!transition) return null;
  const match = transition.match(/(\d+(?:\.\d+)?)(s|ms)/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  const unit = match[2];
  return unit === 's' ? value * 1000 : value;
}

// ─── Property 14: All form inputs have correct focus state ───────────────────
// Validates: Requirements 7.2, 7.3

describe('Property 14 – All form inputs have correct focus state', () => {
  // The form control selectors to test
  const FORM_FOCUS_SELECTORS = ['.form-control:focus'];

  test('.form-control:focus has primary-color border', () => {
    const decls = getDeclarationsForSelector('.form-control:focus');
    const borderColor = decls['border-color'];
    expect(borderColor, '.form-control:focus missing border-color').toBeTruthy();
    // Should reference the primary color token or a blue value
    const isPrimary =
      borderColor.includes('var(--primary') ||
      borderColor === '#3b82f6' ||
      borderColor === 'var(--primary)';
    expect(isPrimary, `border-color "${borderColor}" is not a primary color`).toBe(true);
  });

  test('.form-control:focus has box-shadow focus ring with <= 10% opacity', () => {
    const decls = getDeclarationsForSelector('.form-control:focus');
    const boxShadow = decls['box-shadow'];
    expect(boxShadow, '.form-control:focus missing box-shadow').toBeTruthy();

    const alpha = parseBoxShadowOpacity(boxShadow);
    expect(alpha, `Could not parse rgba alpha from box-shadow: ${boxShadow}`).not.toBeNull();
    expect(alpha, `Focus ring opacity ${alpha} exceeds 10% (0.1)`).toBeLessThanOrEqual(0.1);
  });

  test('.form-control:focus applies transform: translateY(-2px)', () => {
    const decls = getDeclarationsForSelector('.form-control:focus');
    const transform = decls['transform'];
    expect(transform, '.form-control:focus missing transform').toBeTruthy();
    expect(
      transform,
      `.form-control:focus transform "${transform}" must include translateY(-2px)`
    ).toContain('translateY(-2px)');
  });

  test('.form-control has transition <= 200ms', () => {
    const decls = getDeclarationsForSelector('.form-control');
    const transition = decls['transition'];
    expect(transition, '.form-control missing transition').toBeTruthy();

    const ms = parseTransitionDurationMs(transition);
    expect(ms, `Could not parse duration from transition: ${transition}`).not.toBeNull();
    expect(ms, `Transition duration ${ms}ms exceeds 200ms`).toBeLessThanOrEqual(200);
  });

  test('.form-control:focus transition is <= 200ms', () => {
    const decls = getDeclarationsForSelector('.form-control:focus');
    const transition = decls['transition'];
    expect(transition, '.form-control:focus missing transition').toBeTruthy();

    const ms = parseTransitionDurationMs(transition);
    expect(ms, `Could not parse duration from transition: ${transition}`).not.toBeNull();
    expect(ms, `Focus transition duration ${ms}ms exceeds 200ms`).toBeLessThanOrEqual(200);
  });

  // ─── fast-check property: all focus state requirements hold ────────────────
  test('fast-check: .form-control:focus satisfies all focus state requirements', () => {
    const decls = getDeclarationsForSelector('.form-control:focus');

    fc.assert(
      fc.property(
        // Generate a constant representing the selector being tested
        fc.constant('.form-control:focus'),
        (selector) => {
          // (a) primary-color border
          const borderColor = decls['border-color'];
          const hasPrimaryBorder =
            borderColor &&
            (borderColor.includes('var(--primary') ||
              borderColor === '#3b82f6' ||
              borderColor === 'var(--primary)');
          if (!hasPrimaryBorder) return false;

          // (b) box-shadow focus ring with <= 10% opacity
          const boxShadow = decls['box-shadow'];
          const alpha = parseBoxShadowOpacity(boxShadow);
          if (alpha === null || alpha > 0.1) return false;

          // (c) transform: translateY(-2px)
          const transform = decls['transform'];
          if (!transform || !transform.includes('translateY(-2px)')) return false;

          // (d) transition <= 200ms
          const transition = decls['transition'];
          const ms = parseTransitionDurationMs(transition);
          if (ms === null || ms > 200) return false;

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // ─── Validation state overrides ────────────────────────────────────────────

  test('.form-control.is-invalid has red border-color', () => {
    const decls = getDeclarationsForSelector('.form-control.is-invalid');
    const borderColor = decls['border-color'];
    expect(borderColor, '.form-control.is-invalid missing border-color').toBeTruthy();
    const isRed =
      borderColor.includes('var(--danger') ||
      borderColor === '#ef4444' ||
      borderColor === 'var(--danger)';
    expect(isRed, `is-invalid border-color "${borderColor}" is not a danger/red color`).toBe(true);
  });

  test('.form-control.is-invalid:focus has red focus ring with <= 10% opacity', () => {
    const decls = getDeclarationsForSelector('.form-control.is-invalid:focus');
    const boxShadow = decls['box-shadow'];
    expect(boxShadow, '.form-control.is-invalid:focus missing box-shadow').toBeTruthy();

    const alpha = parseBoxShadowOpacity(boxShadow);
    expect(alpha, `Could not parse rgba alpha from box-shadow: ${boxShadow}`).not.toBeNull();
    expect(alpha, `Invalid focus ring opacity ${alpha} exceeds 10% (0.1)`).toBeLessThanOrEqual(0.1);
  });

  test('.form-control.is-valid has green border-color', () => {
    const decls = getDeclarationsForSelector('.form-control.is-valid');
    const borderColor = decls['border-color'];
    expect(borderColor, '.form-control.is-valid missing border-color').toBeTruthy();
    const isGreen =
      borderColor.includes('var(--success') ||
      borderColor === '#22c55e' ||
      borderColor === 'var(--success)';
    expect(isGreen, `is-valid border-color "${borderColor}" is not a success/green color`).toBe(true);
  });

  // ─── Form label styles ─────────────────────────────────────────────────────

  test('.form-label has font-size <= 0.875rem', () => {
    const decls = getDeclarationsForSelector('.form-label');
    const fontSize = decls['font-size'];
    expect(fontSize, '.form-label missing font-size').toBeTruthy();
    const rem = parseFloat(fontSize);
    expect(rem, `font-size ${fontSize} exceeds 0.875rem`).toBeLessThanOrEqual(0.875);
  });

  test('.form-label has font-weight: 600', () => {
    const decls = getDeclarationsForSelector('.form-label');
    const fontWeight = decls['font-weight'];
    expect(fontWeight, '.form-label missing font-weight').toBeTruthy();
    expect(parseInt(fontWeight, 10), `font-weight ${fontWeight} is not 600`).toBe(600);
  });

  test('.form-label has muted gray color', () => {
    const decls = getDeclarationsForSelector('.form-label');
    const color = decls['color'];
    expect(color, '.form-label missing color').toBeTruthy();
    // Should reference a gray token (gray-600 or gray-700)
    const isMutedGray =
      color.includes('var(--gray-6') ||
      color.includes('var(--gray-7') ||
      color === '#52525b' ||
      color === '#3f3f46';
    expect(isMutedGray, `form-label color "${color}" is not a muted gray`).toBe(true);
  });
});
