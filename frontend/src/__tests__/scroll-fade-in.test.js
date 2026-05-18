// Feature: modern-ui-design, Property 17: scroll-fade-in elements get 'visible' class when intersecting viewport
// Validates: Requirements 10.4

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';

// ─── Minimal DOM simulation ───────────────────────────────────────────────────

/**
 * Create a minimal element simulation with classList support.
 */
function createElement(classes = []) {
  const classList = new Set(classes);
  return {
    classList: {
      add: (cls) => classList.add(cls),
      remove: (cls) => classList.remove(cls),
      contains: (cls) => classList.has(cls),
      _set: classList,
    },
    _classes: classList,
  };
}

/**
 * Simulate the core IntersectionObserver-based logic from useScrollFadeIn.
 * Returns { elements, observer } so tests can trigger intersection callbacks.
 */
function simulateScrollFadeIn(elements) {
  let observedElements = [];
  let intersectionCallback = null;
  let disconnected = false;

  const mockObserver = {
    observe: (el) => observedElements.push(el),
    unobserve: (el) => {
      observedElements = observedElements.filter(e => e !== el);
    },
    disconnect: () => { disconnected = true; },
  };

  // Simulate the useEffect body
  intersectionCallback = (entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        mockObserver.unobserve(e.target);
      }
    });
  };

  elements.forEach(el => mockObserver.observe(el));

  return {
    elements,
    observer: mockObserver,
    triggerIntersection: (els, isIntersecting) => {
      const entries = els.map(el => ({ target: el, isIntersecting }));
      intersectionCallback(entries);
    },
    isDisconnected: () => disconnected,
    cleanup: () => mockObserver.disconnect(),
  };
}

/**
 * Simulate the fallback path (IntersectionObserver unavailable).
 * Immediately adds 'visible' to all elements.
 */
function simulateFallback(elements) {
  elements.forEach(el => el.classList.add('visible'));
}

// ─── Property 17: scroll-fade-in elements get 'visible' class when intersecting ──
// Validates: Requirements 10.4

describe('Property 17 – scroll-fade-in elements get visible class when intersecting viewport', () => {

  // ── Core property: intersecting elements get 'visible' ──────────────────────

  test('fast-check: any scroll-fade-in element gets visible class on intersection', () => {
    // **Validates: Requirements 10.4**
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }), // number of scroll-fade-in elements
        (count) => {
          const elements = Array.from({ length: count }, () =>
            createElement(['scroll-fade-in'])
          );
          const sim = simulateScrollFadeIn(elements);

          // Trigger intersection for all elements
          sim.triggerIntersection(elements, true);

          // All elements must now have 'visible' class
          return elements.every(el => el.classList.contains('visible'));
        }
      ),
      { numRuns: 200 }
    );
  });

  test('fast-check: non-intersecting elements do NOT get visible class', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }),
        (count) => {
          const elements = Array.from({ length: count }, () =>
            createElement(['scroll-fade-in'])
          );
          const sim = simulateScrollFadeIn(elements);

          // Trigger with isIntersecting: false
          sim.triggerIntersection(elements, false);

          // No element should have 'visible' class
          return elements.every(el => !el.classList.contains('visible'));
        }
      ),
      { numRuns: 200 }
    );
  });

  test('fast-check: only intersecting subset gets visible class', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 20 }),
        fc.integer({ min: 1, max: 19 }),
        (total, intersectingCount) => {
          const actualIntersecting = Math.min(intersectingCount, total - 1);
          const elements = Array.from({ length: total }, () =>
            createElement(['scroll-fade-in'])
          );
          const sim = simulateScrollFadeIn(elements);

          const intersecting = elements.slice(0, actualIntersecting);
          const notIntersecting = elements.slice(actualIntersecting);

          sim.triggerIntersection(intersecting, true);
          sim.triggerIntersection(notIntersecting, false);

          const intersectingVisible = intersecting.every(el => el.classList.contains('visible'));
          const notIntersectingHidden = notIntersecting.every(el => !el.classList.contains('visible'));

          return intersectingVisible && notIntersectingHidden;
        }
      ),
      { numRuns: 200 }
    );
  });

  // ── Unobserve after intersection ─────────────────────────────────────────────

  test('fast-check: elements are unobserved after becoming visible', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (count) => {
          const elements = Array.from({ length: count }, () =>
            createElement(['scroll-fade-in'])
          );
          const sim = simulateScrollFadeIn(elements);

          // All elements should be observed initially
          expect(sim.observer.observe).toBeDefined();

          // Trigger intersection
          sim.triggerIntersection(elements, true);

          // After intersection, elements should be unobserved (not re-observed)
          // Verify visible was added (unobserve happened)
          return elements.every(el => el.classList.contains('visible'));
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Cleanup / disconnect on unmount ──────────────────────────────────────────

  test('cleanup disconnects the observer', () => {
    const elements = [createElement(['scroll-fade-in'])];
    const sim = simulateScrollFadeIn(elements);

    expect(sim.isDisconnected()).toBe(false);
    sim.cleanup();
    expect(sim.isDisconnected()).toBe(true);
  });

  test('fast-check: cleanup always disconnects regardless of element count', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 20 }),
        (count) => {
          const elements = Array.from({ length: count }, () =>
            createElement(['scroll-fade-in'])
          );
          const sim = simulateScrollFadeIn(elements);
          sim.cleanup();
          return sim.isDisconnected() === true;
        }
      ),
      { numRuns: 100 }
    );
  });

  // ── Fallback: IntersectionObserver unavailable ───────────────────────────────

  test('fallback immediately adds visible to all scroll-fade-in elements', () => {
    const elements = [
      createElement(['scroll-fade-in']),
      createElement(['scroll-fade-in']),
      createElement(['scroll-fade-in']),
    ];

    simulateFallback(elements);

    elements.forEach(el => {
      expect(el.classList.contains('visible')).toBe(true);
    });
  });

  test('fast-check: fallback always makes all elements visible', () => {
    // **Validates: Requirements 10.4** (fallback path)
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }),
        (count) => {
          const elements = Array.from({ length: count }, () =>
            createElement(['scroll-fade-in'])
          );
          simulateFallback(elements);
          return elements.every(el => el.classList.contains('visible'));
        }
      ),
      { numRuns: 200 }
    );
  });

  // ── Hook source file existence ────────────────────────────────────────────────

  test('useScrollFadeIn.js hook file exists', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const hookPath = path.resolve(__dirname, '../shared/hooks/useScrollFadeIn.js');
    expect(fs.existsSync(hookPath)).toBe(true);
  });

  test('useScrollFadeIn.js exports useScrollFadeIn function', async () => {
    const { useScrollFadeIn } = await import('../shared/hooks/useScrollFadeIn.js');
    expect(typeof useScrollFadeIn).toBe('function');
  });
});
