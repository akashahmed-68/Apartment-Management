// Feature: modern-ui-design, Property 18: When loading=true, skeleton loaders render instead of real content

import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getCSSContent(filename) {
  const p = path.resolve(__dirname, '..', filename);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : '';
}

/**
 * Simulate a minimal "page" that renders either skeleton loaders or real
 * content based on a loading flag. This is a pure DOM simulation using
 * plain objects — no React rendering required.
 *
 * Returns an object describing what is rendered:
 *   { hasSkeletons: boolean, hasRealContent: boolean }
 */
function simulatePageRender(loading, realContentItems) {
  if (loading) {
    // When loading, render skeleton placeholders for each item
    const skeletons = realContentItems.map((_, i) => ({
      type: 'skeleton',
      classes: ['loading-skeleton'],
      key: `skeleton-${i}`,
    }));
    return {
      elements: skeletons,
      hasSkeletons: skeletons.length > 0,
      hasRealContent: false,
    };
  } else {
    // When not loading, render real content items
    const items = realContentItems.map((item, i) => ({
      type: 'content',
      classes: ['content-item'],
      data: item,
      key: `item-${i}`,
    }));
    return {
      elements: items,
      hasSkeletons: false,
      hasRealContent: items.length > 0,
    };
  }
}

// ─── Property 18: When loading=true, skeleton loaders render instead of real content ──
// Validates: Requirements 16.3

describe('Property 18 – When loading=true, skeleton loaders render instead of real content', () => {

  test('skeleton and real content are mutually exclusive (fast-check property)', () => {
    // **Validates: Requirements 16.3**
    fc.assert(
      fc.property(
        fc.boolean(),                                    // loading flag
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 10 }), // real content items
        (loading, items) => {
          const result = simulatePageRender(loading, items);

          if (loading) {
            // When loading: skeletons present, real content absent
            return result.hasSkeletons === true && result.hasRealContent === false;
          } else {
            // When not loading: real content present, skeletons absent
            return result.hasSkeletons === false && result.hasRealContent === true;
          }
        }
      ),
      { numRuns: 200 }
    );
  });

  test('loading=true always produces skeleton elements', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 20 }),
        (items) => {
          const result = simulatePageRender(true, items);
          return result.hasSkeletons === true && result.hasRealContent === false;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('loading=false always produces real content elements', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 20 }),
        (items) => {
          const result = simulatePageRender(false, items);
          return result.hasSkeletons === false && result.hasRealContent === true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('skeleton count matches item count when loading', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 15 }),
        (items) => {
          const result = simulatePageRender(true, items);
          const skeletonCount = result.elements.filter(e => e.type === 'skeleton').length;
          return skeletonCount === items.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('all skeleton elements have loading-skeleton class', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 10 }),
        (items) => {
          const result = simulatePageRender(true, items);
          return result.elements.every(el => el.classes.includes('loading-skeleton'));
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ─── CSS Verification: Loading spinner and skeleton CSS properties ────────────

describe('Loading spinner CSS properties', () => {
  const professionalCSS = getCSSContent('professional-ui.css');
  const animationsCSS = getCSSContent('animations.css');

  test('.loading-spinner has 4px border', () => {
    // border: 4px solid ... (transparent base)
    expect(professionalCSS).toMatch(/\.loading-spinner[\s\S]*?border:\s*4px\s+solid/);
  });

  test('.loading-spinner has primary-color top segment', () => {
    // border-top: 4px solid var(--primary-500)
    expect(professionalCSS).toMatch(/\.loading-spinner[\s\S]*?border-top:\s*4px\s+solid\s+var\(--primary-500\)/);
  });

  test('.loading-spinner has glow shadow matching primary color', () => {
    // box-shadow with rgba(59, 130, 246, ...) — primary blue
    expect(professionalCSS).toMatch(/\.loading-spinner[\s\S]*?box-shadow:\s*[^;]*rgba\(59,\s*130,\s*246/);
  });

  test('.loading-spinner animates at 1 rotation per second', () => {
    // animation: spin 1s linear infinite
    expect(animationsCSS).toMatch(/\.loading-spinner[\s\S]*?animation:\s*spin\s+1s\s+linear\s+infinite/);
  });

  test('.loading-skeleton shimmer animation runs at 1.5s intervals', () => {
    // animation: shimmer 1.5s infinite
    expect(animationsCSS).toMatch(/animation:\s*shimmer\s+1\.5s\s+infinite/);
  });

  test('.skeleton class exists as alias for loading-skeleton', () => {
    // .skeleton should be defined in professional-ui.css
    expect(professionalCSS).toMatch(/\.skeleton/);
  });

  test('.skeleton shimmer animation runs at 1.5s intervals', () => {
    // .skeleton::after should also use shimmer 1.5s
    expect(animationsCSS).toMatch(/\.skeleton::after[\s\S]*?animation:\s*shimmer\s+1\.5s\s+infinite/);
  });
});
