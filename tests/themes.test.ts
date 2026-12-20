import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEMES } from '../src/lib/config';

const css = readFileSync(new URL('../src/app/themes.css', import.meta.url), 'utf8');

function vars(theme: string): Record<string, string> {
  const block = css.match(new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`no block for ${theme}`);
  const out: Record<string, string> = {};
  for (const m of block[1].matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hexes = (v: string) => v.match(/#[0-9a-fA-F]{6}/g) ?? [];

const PAIRS: Array<[string, string]> = [
  ['fg', 'bg'], ['heading', 'bg'], ['muted', 'bg'], ['link', 'bg'], ['fg', 'surface'], ['muted', 'surface'], ['fg', 'surface-alt'],
  ['accent-fg', 'accent'], ['accent-fg', 'accent-hover'], ['accent-2-fg', 'accent-2'], ['header-fg', 'header-bg'],
  ['hero-fg', 'hero-bg'], ['footer-fg', 'footer-bg'], ['error', 'surface'], ['link', 'surface'],
  // Card and band text in the modern skin (k-*).
  ['heading', 'surface'], ['heading', 'surface-alt'], ['link', 'surface-alt'], ['muted', 'surface-alt'],
];

describe.each(THEMES)('theme %s', (theme) => {
  const v = vars(theme);
  it.each(PAIRS)('%s on %s meets WCAG AA', (fg, bg) => {
    const f = hexes(v[fg])[0];
    expect(f, `--${fg}`).toBeTruthy();
    const bgs = hexes(v[bg]);
    expect(bgs.length, `--${bg}`).toBeGreaterThan(0);
    for (const b of bgs) expect(contrast(f as string, b)).toBeGreaterThanOrEqual(4.5);
  });
});
