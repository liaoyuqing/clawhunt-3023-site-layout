import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findLiteralColors } from '../lib/css-guard';

const projectRoot = process.cwd();
const tokensPath = join(projectRoot, 'src', 'styles', 'tokens.css');
const tokensCss = readFileSync(tokensPath, 'utf8');

function walkCss(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const fullPath = join(dir, name);
    if (statSync(fullPath).isDirectory()) return walkCss(fullPath);
    return fullPath.endsWith('.css') ? [fullPath] : [];
  });
}

describe('design tokens', () => {
  it('declares exactly 12 custom properties', () => {
    const names = Array.from(tokensCss.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)).map((match) => match[1]);
    expect(names).toHaveLength(12);
    expect(new Set(names).size).toBe(12);
  });

  it('covers color, font size, spacing and radius tokens', () => {
    expect(tokensCss).toContain('--color-primary:');
    expect(tokensCss).toContain('--font-size-h1:');
    expect(tokensCss).toContain('--font-size-h2:');
    expect(tokensCss).toContain('--space-unit:');
    expect(tokensCss).toContain('--radius-control:');
  });

  it('keeps literal colors out of every component stylesheet', () => {
    const cssFiles = walkCss(join(projectRoot, 'src', 'components'));
    expect(cssFiles.length).toBeGreaterThanOrEqual(6);

    const offenders = cssFiles.flatMap((file) =>
      findLiteralColors(readFileSync(file, 'utf8')).map((value) => file.replace(projectRoot, '') + ' -> ' + value),
    );

    expect(offenders).toEqual([]);
  });

  it('drives the primary button from the primary color token', () => {
    const buttonCss = readFileSync(join(projectRoot, 'src', 'components', 'Button', 'button.css'), 'utf8');
    expect(buttonCss).toMatch(/\.ch-button--primary\s*\{[^}]*background-color:\s*var\(--color-primary\)/);
    expect(buttonCss).toMatch(/\.ch-button--primary:hover[^{]*\{[^}]*background-color:\s*var\(--color-primary-strong\)/);
  });

  it('flags a planted literal color (reverse control for the token rule)', () => {
    expect(findLiteralColors('.bad { background: #ff0000; }')).toEqual(['#ff0000']);
    expect(findLiteralColors('.bad { color: rgba(1, 2, 3, 0.5); }')).toEqual(['rgba(']);
    expect(findLiteralColors('.good { background: var(--color-primary); }')).toEqual([]);
  });

  it('declares the primary color exactly once so one edit retints the site', () => {
    const primaryDeclarations = tokensCss.match(/--color-primary\s*:/g) ?? [];
    expect(primaryDeclarations).toHaveLength(1);
  });
});
