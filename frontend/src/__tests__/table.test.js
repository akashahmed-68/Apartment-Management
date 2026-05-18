// Feature: modern-ui-design, Property 15: All table rows have >=0.875rem padding and hover shift
// Validates: Requirements 5.2, 5.3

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
 * Parse the vertical (top/bottom) padding from a CSS padding shorthand.
 * Handles: "1rem", "0.875rem 1rem", "1rem 1rem 1rem 1rem"
 * Returns the vertical padding value in rem.
 */
function parseVerticalPaddingRem(padding) {
  if (!padding) return null;
  const parts = padding.trim().split(/\s+/);
  // First value is always top (and bottom if only 1 or 2 values)
  const topValue = parts[0];
  const match = topValue.match(/^([\d.]+)(rem|px|em)$/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  const unit = match[2];
  if (unit === 'rem') return value;
  if (unit === 'px') return value / 16;
  if (unit === 'em') return value; // treat em as rem approximation
  return null;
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

// ─── Property 15: All table rows have >=0.875rem padding and hover shift ─────
// Validates: Requirements 5.2, 5.3

describe('Property 15 – All table rows have >=0.875rem padding and hover shift', () => {

  // ─── Requirement 5.2: Table body cells have >= 0.875rem vertical padding ──

  test('.table tbody td has padding >= 0.875rem vertically', () => {
    const decls = getDeclarationsForSelector('.table tbody td');
    const padding = decls['padding'];
    expect(padding, '.table tbody td missing padding').toBeTruthy();

    const verticalRem = parseVerticalPaddingRem(padding);
    expect(
      verticalRem,
      `Could not parse vertical padding from: "${padding}"`
    ).not.toBeNull();
    expect(
      verticalRem,
      `Vertical padding ${verticalRem}rem is less than 0.875rem`
    ).toBeGreaterThanOrEqual(0.875);
  });

  // ─── Requirement 5.3: Table row hover shifts 4px right within 200ms ───────

  test('.table-hover tbody tr:hover has transform: translateX(4px)', () => {
    const decls = getDeclarationsForSelector('.table-hover tbody tr:hover');
    const transform = decls['transform'];
    expect(transform, '.table-hover tbody tr:hover missing transform').toBeTruthy();
    expect(
      transform,
      `transform "${transform}" must include translateX(4px)`
    ).toContain('translateX(4px)');
  });

  test('.table tbody tr has transition <= 200ms', () => {
    const decls = getDeclarationsForSelector('.table tbody tr');
    const transition = decls['transition'];
    expect(transition, '.table tbody tr missing transition').toBeTruthy();

    const ms = parseTransitionDurationMs(transition);
    expect(ms, `Could not parse duration from transition: "${transition}"`).not.toBeNull();
    expect(ms, `Transition duration ${ms}ms exceeds 200ms`).toBeLessThanOrEqual(200);
  });

  // ─── Requirement 5.1: Table header styles ─────────────────────────────────

  test('.table thead th has font-size <= 0.75rem', () => {
    const decls = getDeclarationsForSelector('.table thead th');
    const fontSize = decls['font-size'];
    expect(fontSize, '.table thead th missing font-size').toBeTruthy();
    const rem = parseFloat(fontSize);
    expect(rem, `font-size ${fontSize} exceeds 0.75rem`).toBeLessThanOrEqual(0.75);
  });

  test('.table thead th has letter-spacing >= 0.05em', () => {
    const decls = getDeclarationsForSelector('.table thead th');
    const letterSpacing = decls['letter-spacing'];
    expect(letterSpacing, '.table thead th missing letter-spacing').toBeTruthy();
    const val = parseFloat(letterSpacing);
    expect(val, `letter-spacing ${letterSpacing} is less than 0.05em`).toBeGreaterThanOrEqual(0.05);
  });

  test('.table thead th has font-weight 600 or 700', () => {
    const decls = getDeclarationsForSelector('.table thead th');
    const fontWeight = decls['font-weight'];
    expect(fontWeight, '.table thead th missing font-weight').toBeTruthy();
    const weight = parseInt(fontWeight, 10);
    expect(weight, `font-weight ${fontWeight} must be 600 or 700`).toBeGreaterThanOrEqual(600);
    expect(weight, `font-weight ${fontWeight} must be 600 or 700`).toBeLessThanOrEqual(700);
  });

  test('.table thead th has text-transform: uppercase', () => {
    const decls = getDeclarationsForSelector('.table thead th');
    expect(decls['text-transform'], '.table thead th missing text-transform: uppercase').toBe('uppercase');
  });

  // ─── Requirement 5.4: No outer border on .table wrapper ───────────────────

  test('.table has no outer border (border: none)', () => {
    const decls = getDeclarationsForSelector('.table');
    // border: none means border-style: none or border: none
    const border = decls['border'];
    const borderStyle = decls['border-style'];
    const hasBorderNone =
      (border && (border === 'none' || border.includes('none'))) ||
      (borderStyle && borderStyle === 'none');
    expect(
      hasBorderNone,
      `.table border should be none, got border="${border}", border-style="${borderStyle}"`
    ).toBe(true);
  });

  // ─── Requirement 5.5: Empty state has icon, title, and descriptive text ───

  test('.empty-state class is defined with centered layout', () => {
    const decls = getDeclarationsForSelector('.empty-state');
    expect(decls['text-align'], '.empty-state missing text-align: center').toBe('center');
    expect(decls['padding'], '.empty-state missing padding').toBeTruthy();
  });

  test('.empty-state-icon class is defined', () => {
    const decls = getDeclarationsForSelector('.empty-state-icon');
    expect(Object.keys(decls).length, '.empty-state-icon class has no declarations').toBeGreaterThan(0);
  });

  test('.empty-state-title class is defined', () => {
    const decls = getDeclarationsForSelector('.empty-state-title');
    expect(Object.keys(decls).length, '.empty-state-title class has no declarations').toBeGreaterThan(0);
  });

  test('.empty-state-text class is defined', () => {
    const decls = getDeclarationsForSelector('.empty-state-text');
    expect(Object.keys(decls).length, '.empty-state-text class has no declarations').toBeGreaterThan(0);
  });

  // ─── fast-check property: table row padding and hover shift ───────────────

  test('fast-check: .table tbody td padding >= 0.875rem and hover shift is correct', () => {
    const tdDecls = getDeclarationsForSelector('.table tbody td');
    const hoverDecls = getDeclarationsForSelector('.table-hover tbody tr:hover');
    const trDecls = getDeclarationsForSelector('.table tbody tr');

    fc.assert(
      fc.property(
        fc.constant({ tdDecls, hoverDecls, trDecls }),
        ({ tdDecls, hoverDecls, trDecls }) => {
          // (a) vertical padding >= 0.875rem
          const verticalRem = parseVerticalPaddingRem(tdDecls['padding']);
          if (verticalRem === null || verticalRem < 0.875) return false;

          // (b) hover transform includes translateX(4px)
          const transform = hoverDecls['transform'];
          if (!transform || !transform.includes('translateX(4px)')) return false;

          // (c) transition <= 200ms
          const ms = parseTransitionDurationMs(trDecls['transition']);
          if (ms === null || ms > 200) return false;

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
