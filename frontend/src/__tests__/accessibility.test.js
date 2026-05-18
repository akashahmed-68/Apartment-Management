// Feature: modern-ui-design, Property 11: All interactive elements have >=2px focus ring with >=2px offset
// Feature: modern-ui-design, Property 12: Color contrast ratio >= 4.5:1 for all text/background token pairs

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
 * Parse CSS files in cascade order and collect declarations for a given selector.
 * Returns an object mapping property -> value (last-wins, like cascade).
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

// ─── WCAG Contrast Helpers ────────────────────────────────────────────────────

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(...hexToRgb(hex1));
  const l2 = relativeLuminance(...hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// ─── Property 11: All interactive elements have >=2px focus ring with >=2px offset ──
// Validates: Requirements 13.1, 13.2

const INTERACTIVE_FOCUS_SELECTORS = [
  '.btn:focus',
  '.form-control:focus',
  '.form-select:focus',
  'a:focus',
  'select:focus',
];

describe('Property 11 – All interactive elements have >=2px focus ring with >=2px offset', () => {
  test('each interactive :focus selector has outline-width >= 2px (fast-check property)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...INTERACTIVE_FOCUS_SELECTORS),
        (selector) => {
          const decls = getDeclarationsForSelector(selector);

          // outline shorthand: e.g. "2px solid var(--primary)"
          const outline = decls['outline'];
          const outlineWidth = decls['outline-width'];

          let widthPx = null;

          if (outlineWidth) {
            widthPx = parseFloat(outlineWidth);
          } else if (outline) {
            const match = outline.match(/(\d+(?:\.\d+)?)\s*px/);
            if (match) widthPx = parseFloat(match[1]);
          }

          return widthPx !== null && widthPx >= 2;
        }
      ),
      { numRuns: INTERACTIVE_FOCUS_SELECTORS.length }
    );
  });

  test('each interactive :focus selector has outline-offset >= 2px (fast-check property)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...INTERACTIVE_FOCUS_SELECTORS),
        (selector) => {
          const decls = getDeclarationsForSelector(selector);
          const offset = decls['outline-offset'];
          if (!offset) return false;
          const px = parseFloat(offset);
          return px >= 2;
        }
      ),
      { numRuns: INTERACTIVE_FOCUS_SELECTORS.length }
    );
  });

  // Direct per-selector checks for clear failure messages
  test.each(INTERACTIVE_FOCUS_SELECTORS)(
    '%s has outline-width >= 2px',
    (selector) => {
      const decls = getDeclarationsForSelector(selector);
      const outline = decls['outline'];
      const outlineWidth = decls['outline-width'];

      let widthPx = null;
      if (outlineWidth) {
        widthPx = parseFloat(outlineWidth);
      } else if (outline) {
        const match = outline.match(/(\d+(?:\.\d+)?)\s*px/);
        if (match) widthPx = parseFloat(match[1]);
      }

      expect(widthPx, `${selector} missing outline-width`).not.toBeNull();
      expect(widthPx, `${selector} outline-width ${widthPx}px < 2px`).toBeGreaterThanOrEqual(2);
    }
  );

  test.each(INTERACTIVE_FOCUS_SELECTORS)(
    '%s has outline-offset >= 2px',
    (selector) => {
      const decls = getDeclarationsForSelector(selector);
      const offset = decls['outline-offset'];
      expect(offset, `${selector} missing outline-offset`).toBeTruthy();
      const px = parseFloat(offset);
      expect(px, `${selector} outline-offset ${px}px < 2px`).toBeGreaterThanOrEqual(2);
    }
  );

  test('focus ring uses primary color', () => {
    // Check at least one of the selectors uses var(--primary) in its outline
    const decls = getDeclarationsForSelector('.btn:focus');
    const outline = decls['outline'];
    expect(outline, '.btn:focus outline should reference primary color').toContain('var(--primary)');
  });
});

// ─── Property 12: Color contrast ratio >= 4.5:1 for all text/background token pairs ──
// Validates: Requirements 13.4
//
// Badge color pairs are read from the actual CSS files so the test always
// reflects the current state of the design system.

const BADGE_VARIANTS = [
  'badge-status-available',
  'badge-status-occupied',
  'badge-status-maintenance',
  'badge-status-pending',
  'badge-status-completed',
  'badge-status-failed',
  'badge-status-active',
  'badge-status-inactive',
  'badge-status-open',
  'badge-status-in_progress',
  'badge-status-resolved',
  'badge-priority-urgent',
  'badge-priority-high',
  'badge-priority-medium',
  'badge-priority-low',
];

function getBadgeColorPair(variant) {
  const decls = getDeclarationsForSelector(`.${variant}`);
  return {
    background: decls['background'] || decls['background-color'] || null,
    color: decls['color'] || null,
  };
}

describe('Property 12 – Color contrast ratio >= 4.5:1 for all text/background token pairs', () => {
  test('each badge variant has a parseable hex background and color', () => {
    for (const variant of BADGE_VARIANTS) {
      const { background, color } = getBadgeColorPair(variant);
      expect(background, `${variant} missing background`).not.toBeNull();
      expect(color, `${variant} missing color`).not.toBeNull();
      expect(background, `${variant} background must be a hex color`).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(color, `${variant} color must be a hex color`).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  test('each badge variant achieves >= 4.5:1 contrast ratio (fast-check property)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...BADGE_VARIANTS),
        (variant) => {
          const { background, color } = getBadgeColorPair(variant);
          if (!background || !color) return false;
          if (!/^#[0-9a-fA-F]{6}$/.test(background) || !/^#[0-9a-fA-F]{6}$/.test(color)) {
            return false;
          }
          const ratio = contrastRatio(background, color);
          return ratio >= 4.5;
        }
      ),
      { numRuns: BADGE_VARIANTS.length }
    );
  });

  // Direct per-variant checks for clear failure messages
  test.each(BADGE_VARIANTS)(
    '%s contrast ratio >= 4.5:1',
    (variant) => {
      const { background, color } = getBadgeColorPair(variant);
      expect(background, `${variant} missing background`).not.toBeNull();
      expect(color, `${variant} missing color`).not.toBeNull();

      const ratio = contrastRatio(background, color);
      expect(
        ratio,
        `${variant}: contrast ratio ${ratio.toFixed(2)}:1 is below 4.5:1 (bg=${background}, color=${color})`
      ).toBeGreaterThanOrEqual(4.5);
    }
  );
});
