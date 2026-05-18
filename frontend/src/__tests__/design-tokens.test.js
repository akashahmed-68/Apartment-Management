// Feature: modern-ui-design, Property 1: All required design tokens exist in :root
// Feature: modern-ui-design, Property 19: All gradient background utility classes exist for all variants

import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import fs from 'fs';
import path from 'path';
import postcss from 'postcss';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse index.css and extract all custom property names defined in :root
function getRootTokens() {
  const cssPath = path.resolve(__dirname, '../index.css');
  const cssContent = fs.readFileSync(cssPath, 'utf-8');
  const root = postcss.parse(cssContent);

  const tokens = new Set();

  root.walkRules((rule) => {
    if (rule.selector === ':root') {
      rule.walkDecls((decl) => {
        if (decl.prop.startsWith('--')) {
          tokens.add(decl.prop);
        }
      });
    }
  });

  return tokens;
}

// Parse all CSS files (index.css + professional-ui.css) for utility class checks
function getAllCSSContent() {
  const files = ['../index.css', '../professional-ui.css'];
  return files
    .map((f) => {
      const p = path.resolve(__dirname, f);
      return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : '';
    })
    .join('\n');
}

// ─── Property 1: All required design tokens exist in :root ───────────────────
// Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5

describe('Property 1 – All required design tokens exist in :root', () => {
  const REQUIRED_TOKENS = [
    // Primary color scale (Req 1.1)
    '--primary-50', '--primary-100', '--primary-200', '--primary-300', '--primary-400',
    '--primary-500', '--primary-600', '--primary-700', '--primary-800', '--primary-900',
    // Semantic colors (Req 1.1)
    '--success', '--warning', '--danger', '--info',
    // Spacing tokens (Req 1.2)
    '--space-1', '--space-2', '--space-3', '--space-4', '--space-5',
    '--space-6', '--space-8', '--space-10', '--space-12', '--space-16',
    // Border radius tokens (Req 1.3)
    '--radius-sm', '--radius', '--radius-md', '--radius-lg', '--radius-xl', '--radius-full',
    // Shadow tokens (Req 1.4)
    '--shadow-xs', '--shadow-sm', '--shadow', '--shadow-md', '--shadow-lg', '--shadow-xl',
    // Typography – font sizes (Req 1.5)
    '--text-xs', '--text-sm', '--text-base', '--text-lg', '--text-xl',
    '--text-2xl', '--text-3xl', '--text-4xl',
    // Typography – font weights (Req 1.5)
    '--font-normal', '--font-medium', '--font-semibold', '--font-bold', '--font-extrabold',
    // Typography – line heights (Req 1.5)
    '--leading-tight', '--leading-snug', '--leading-normal', '--leading-relaxed',
  ];

  test('all required tokens are present in :root (fast-check property)', () => {
    const rootTokens = getRootTokens();

    // Use fast-check to iterate over every required token and assert it exists
    fc.assert(
      fc.property(
        fc.constantFrom(...REQUIRED_TOKENS),
        (tokenName) => {
          return rootTokens.has(tokenName);
        }
      ),
      { numRuns: REQUIRED_TOKENS.length }
    );
  });

  // Also run a direct check so failures name the missing token clearly
  test.each(REQUIRED_TOKENS)('token %s is defined in :root', (tokenName) => {
    const rootTokens = getRootTokens();
    expect(rootTokens.has(tokenName), `Missing token: ${tokenName}`).toBe(true);
  });
});

// ─── Property 19: All gradient background utility classes exist ───────────────
// Validates: Requirements 12.2

describe('Property 19 – All gradient background utility classes exist for all variants', () => {
  const GRADIENT_VARIANTS = ['primary', 'success', 'warning', 'danger'];

  test('all .bg-gradient-{variant} classes exist with linear-gradient (fast-check property)', () => {
    const cssContent = getAllCSSContent();

    fc.assert(
      fc.property(
        fc.constantFrom(...GRADIENT_VARIANTS),
        (variant) => {
          const classPattern = new RegExp(
            `\\.bg-gradient-${variant}[^{]*\\{[^}]*linear-gradient`,
            's'
          );
          return classPattern.test(cssContent);
        }
      ),
      { numRuns: GRADIENT_VARIANTS.length }
    );
  });

  // Direct checks for clear failure messages
  test.each(GRADIENT_VARIANTS)(
    '.bg-gradient-%s has a linear-gradient background',
    (variant) => {
      const cssContent = getAllCSSContent();
      const classPattern = new RegExp(
        `\\.bg-gradient-${variant}[^{]*\\{[^}]*linear-gradient`,
        's'
      );
      expect(classPattern.test(cssContent), `Missing .bg-gradient-${variant} with linear-gradient`).toBe(true);
    }
  );
});
