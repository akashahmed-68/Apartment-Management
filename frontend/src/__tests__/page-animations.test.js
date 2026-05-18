// Feature: modern-ui-design, Property 16: Page mount triggers correct header and content animations
// Validates: Requirements 10.1, 10.2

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
 * Get :root custom property declarations from animations.css (and index.css).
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

/**
 * Resolve a CSS value that may contain var() references (one level deep).
 */
function resolveVar(value, rootDecls) {
  if (!value) return value;
  return value.replace(/var\((--[\w-]+)\)/g, (_, varName) => {
    return rootDecls[varName] || `var(${varName})`;
  });
}

/**
 * Parse a time value (e.g. "0.25s", "250ms", "0.1s") to milliseconds.
 */
function parseTimeMs(value) {
  if (!value) return null;
  const msMatch = value.match(/^(\d+(?:\.\d+)?)ms$/);
  if (msMatch) return parseFloat(msMatch[1]);
  const sMatch = value.match(/^(\d+(?:\.\d+)?)s$/);
  if (sMatch) return parseFloat(sMatch[1]) * 1000;
  return null;
}

/**
 * Parse an animation shorthand value and extract:
 *   { name, duration (ms), delay (ms) }
 *
 * Animation shorthand: <name> <duration> [<easing>] [<delay>] [<other>]
 * Time values: first time = duration, second time = delay.
 */
function parseAnimationShorthand(animValue, rootDecls) {
  if (!animValue) return null;

  // Resolve any CSS variables in the value
  const resolved = resolveVar(animValue, rootDecls);

  // Extract all time tokens (e.g. "0.25s", "100ms")
  const timeTokens = [];
  const timePattern = /(\d+(?:\.\d+)?(?:ms|s)(?!\w))/g;
  let m;
  while ((m = timePattern.exec(resolved)) !== null) {
    timeTokens.push(m[1]);
  }

  const duration = timeTokens.length >= 1 ? parseTimeMs(timeTokens[0]) : null;
  const delay = timeTokens.length >= 2 ? parseTimeMs(timeTokens[1]) : 0;

  // Extract animation name: first non-time, non-easing, non-keyword token
  const keywords = new Set([
    'none', 'normal', 'reverse', 'alternate', 'alternate-reverse',
    'forwards', 'backwards', 'both', 'infinite', 'paused', 'running',
    'ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end',
  ]);
  const cubicBezierPattern = /cubic-bezier\([^)]+\)/;
  const stepsPattern = /steps\([^)]+\)/;

  // Remove cubic-bezier and steps tokens before splitting
  const stripped = resolved
    .replace(cubicBezierPattern, '')
    .replace(stepsPattern, '')
    .replace(timePattern, '')
    .trim();

  const nameCandidates = stripped
    .split(/\s+/)
    .filter((t) => t && !keywords.has(t) && !t.startsWith('var('));

  const name = nameCandidates[0] || null;

  return { name, duration, delay };
}

// ─── Load CSS roots once ──────────────────────────────────────────────────────

const indexRoot = parseCSSFile('../index.css');
const proRoot = parseCSSFile('../professional-ui.css');
const animRoot = parseCSSFile('../animations.css');
const allRoots = [indexRoot, proRoot, animRoot];

const rootDecls = getRootDecls();

// ─── Property 16: Page mount triggers correct header and content animations ───
// Validates: Requirements 10.1, 10.2

describe('Property 16 – Page mount triggers correct header and content animations', () => {

  // ── .page-header: fadeInDown ≤ 250ms ────────────────────────────────────────
  describe('.page-header animation', () => {
    const selector = '.page-header';

    function getPageHeaderAnimation() {
      const decls = getDeclarationsForSelector(selector, allRoots);
      return decls['animation'] || null;
    }

    test('has an animation property', () => {
      const anim = getPageHeaderAnimation();
      expect(anim, `Expected ${selector} to have an animation property`).toBeTruthy();
    });

    test('animation name is fadeInDown', () => {
      const anim = getPageHeaderAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(
        parsed?.name,
        `Expected ${selector} animation name to be "fadeInDown", got: "${parsed?.name}" (raw: "${anim}")`
      ).toBe('fadeInDown');
    });

    test('animation duration is ≤ 250ms', () => {
      const anim = getPageHeaderAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(parsed?.duration, `Could not parse duration from: "${anim}"`).not.toBeNull();
      expect(
        parsed.duration,
        `Expected ${selector} animation duration ≤ 250ms, got ${parsed.duration}ms`
      ).toBeLessThanOrEqual(250);
    });

    test('fast-check: animation name is always fadeInDown and duration ≤ 250ms', () => {
      const anim = getPageHeaderAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);

      fc.assert(
        fc.property(
          fc.constant({ name: parsed?.name, duration: parsed?.duration }),
          ({ name, duration }) => name === 'fadeInDown' && duration !== null && duration <= 250
        ),
        { numRuns: 100 }
      );
    });
  });

  // ── .app-content: fadeInUp ≤ 350ms with ≥ 100ms delay ──────────────────────
  describe('.app-content animation', () => {
    const selector = '.app-content';

    function getAppContentAnimation() {
      const decls = getDeclarationsForSelector(selector, allRoots);
      return decls['animation'] || null;
    }

    test('has an animation property', () => {
      const anim = getAppContentAnimation();
      expect(anim, `Expected ${selector} to have an animation property`).toBeTruthy();
    });

    test('animation name is fadeInUp', () => {
      const anim = getAppContentAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(
        parsed?.name,
        `Expected ${selector} animation name to be "fadeInUp", got: "${parsed?.name}" (raw: "${anim}")`
      ).toBe('fadeInUp');
    });

    test('animation duration is ≤ 350ms', () => {
      const anim = getAppContentAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(parsed?.duration, `Could not parse duration from: "${anim}"`).not.toBeNull();
      expect(
        parsed.duration,
        `Expected ${selector} animation duration ≤ 350ms, got ${parsed.duration}ms`
      ).toBeLessThanOrEqual(350);
    });

    test('animation delay is ≥ 100ms', () => {
      const anim = getAppContentAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(
        parsed?.delay,
        `Expected ${selector} animation delay ≥ 100ms, got ${parsed?.delay}ms (raw: "${anim}")`
      ).toBeGreaterThanOrEqual(100);
    });

    test('fast-check: animation name is always fadeInUp, duration ≤ 350ms, delay ≥ 100ms', () => {
      const anim = getAppContentAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);

      fc.assert(
        fc.property(
          fc.constant({ name: parsed?.name, duration: parsed?.duration, delay: parsed?.delay }),
          ({ name, duration, delay }) =>
            name === 'fadeInUp' &&
            duration !== null && duration <= 350 &&
            delay !== null && delay >= 100
        ),
        { numRuns: 100 }
      );
    });
  });

  // ── .app-wrapper: fadeIn ≤ 350ms ────────────────────────────────────────────
  describe('.app-wrapper animation (Requirement 10.5)', () => {
    const selector = '.app-wrapper';

    function getAppWrapperAnimation() {
      const decls = getDeclarationsForSelector(selector, allRoots);
      return decls['animation'] || null;
    }

    test('has an animation property', () => {
      const anim = getAppWrapperAnimation();
      expect(anim, `Expected ${selector} to have an animation property`).toBeTruthy();
    });

    test('animation name is fadeIn', () => {
      const anim = getAppWrapperAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(
        parsed?.name,
        `Expected ${selector} animation name to be "fadeIn", got: "${parsed?.name}" (raw: "${anim}")`
      ).toBe('fadeIn');
    });

    test('animation duration is ≤ 350ms', () => {
      const anim = getAppWrapperAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);
      expect(parsed?.duration, `Could not parse duration from: "${anim}"`).not.toBeNull();
      expect(
        parsed.duration,
        `Expected ${selector} animation duration ≤ 350ms, got ${parsed.duration}ms`
      ).toBeLessThanOrEqual(350);
    });

    test('fast-check: animation name is fadeIn and duration ≤ 350ms', () => {
      const anim = getAppWrapperAnimation();
      const parsed = parseAnimationShorthand(anim, rootDecls);

      fc.assert(
        fc.property(
          fc.constant({ name: parsed?.name, duration: parsed?.duration }),
          ({ name, duration }) => name === 'fadeIn' && duration !== null && duration <= 350
        ),
        { numRuns: 100 }
      );
    });
  });

  // ── .scroll-fade-in: starts hidden, .visible transitions to fully visible ≤ 350ms
  describe('.scroll-fade-in scroll animation (Requirement 10.4)', () => {

    test('.scroll-fade-in starts at opacity: 0', () => {
      const decls = getDeclarationsForSelector('.scroll-fade-in', allRoots);
      expect(
        decls['opacity'],
        `Expected .scroll-fade-in to have opacity: 0, got: "${decls['opacity']}"`
      ).toBe('0');
    });

    test('.scroll-fade-in starts at transform: translateY(30px)', () => {
      const decls = getDeclarationsForSelector('.scroll-fade-in', allRoots);
      expect(
        decls['transform'],
        `Expected .scroll-fade-in to have transform: translateY(30px), got: "${decls['transform']}"`
      ).toBe('translateY(30px)');
    });

    test('.scroll-fade-in transition duration is ≤ 350ms', () => {
      const decls = getDeclarationsForSelector('.scroll-fade-in', allRoots);
      const transitionValue = decls['transition'];
      expect(transitionValue, 'No transition found on .scroll-fade-in').toBeTruthy();

      // Resolve CSS variables
      const resolved = resolveVar(transitionValue, rootDecls);
      const timePattern = /(\d+(?:\.\d+)?)(ms|s)(?!\w)/g;
      const durations = [];
      let m;
      while ((m = timePattern.exec(resolved)) !== null) {
        const val = m[2] === 'ms' ? parseFloat(m[1]) : parseFloat(m[1]) * 1000;
        durations.push(val);
      }

      expect(durations.length, `Could not parse transition duration from: "${transitionValue}"`).toBeGreaterThan(0);
      const maxDuration = Math.max(...durations);
      expect(
        maxDuration,
        `Expected .scroll-fade-in transition ≤ 350ms, got ${maxDuration}ms`
      ).toBeLessThanOrEqual(350);
    });

    test('.scroll-fade-in.visible has opacity: 1', () => {
      const decls = getDeclarationsForSelector('.scroll-fade-in.visible', allRoots);
      expect(
        decls['opacity'],
        `Expected .scroll-fade-in.visible to have opacity: 1, got: "${decls['opacity']}"`
      ).toBe('1');
    });

    test('.scroll-fade-in.visible has transform: translateY(0)', () => {
      const decls = getDeclarationsForSelector('.scroll-fade-in.visible', allRoots);
      expect(
        decls['transform'],
        `Expected .scroll-fade-in.visible to have transform: translateY(0), got: "${decls['transform']}"`
      ).toBe('translateY(0)');
    });

    test('fast-check: scroll-fade-in hidden state and visible state are correct', () => {
      const hiddenDecls = getDeclarationsForSelector('.scroll-fade-in', allRoots);
      const visibleDecls = getDeclarationsForSelector('.scroll-fade-in.visible', allRoots);

      fc.assert(
        fc.property(
          fc.constantFrom(
            { state: 'hidden-opacity', value: hiddenDecls['opacity'], expected: '0' },
            { state: 'hidden-transform', value: hiddenDecls['transform'], expected: 'translateY(30px)' },
            { state: 'visible-opacity', value: visibleDecls['opacity'], expected: '1' },
            { state: 'visible-transform', value: visibleDecls['transform'], expected: 'translateY(0)' }
          ),
          ({ value, expected }) => value === expected
        ),
        { numRuns: 100 }
      );
    });
  });
});
