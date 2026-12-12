/**
 * Contrast audit for the semantic design tokens in `src/styles/globals.css`.
 * Reads the tokens from the stylesheet itself, so it cannot drift from what
 * ships. Every pair below is a combination the templates actually render.
 *
 * Usage: `npx tsx scripts/check-contrast.ts`
 */
import { readFileSync } from 'node:fs';

type Rgb = [number, number, number];

const css = readFileSync('src/styles/globals.css', 'utf8');

function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`token block not found: ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  const body = css.slice(open + 1, close);
  const tokens: Record<string, string> = {};
  for (const match of body.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[match[1]!] = match[2]!;
  }
  return tokens;
}

const LIGHT = block(':root {');
const DARK = block('.dark {');

function hex(value: string): Rgb {
  const clean = value.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function luminance([r, g, b]: Rgb): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(fg: string, bg: string): number {
  const a = luminance(hex(fg));
  const b = luminance(hex(bg));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** [foreground, background, minimum ratio, where it is used] */
const PAIRS: [string, string, number, string][] = [
  ['text', 'bg', 4.5, 'body text'],
  ['text', 'surface', 4.5, 'card text'],
  ['text', 'surface-muted', 4.5, 'muted card text'],
  ['text-muted', 'bg', 4.5, 'summary, footer'],
  ['text-muted', 'surface', 4.5, 'card meta'],
  ['text-muted', 'surface-muted', 4.5, 'table header'],
  ['accent', 'bg', 4.5, 'accent text on page'],
  ['accent', 'surface', 4.5, 'link on card'],
  ['accent', 'surface-muted', 4.5, 'link on muted card'],
  ['accent-hover', 'accent-soft', 4.5, 'level badge, accent pill'],
  ['accent-hover', 'bg', 4.5, 'hovered link'],
  ['accent-hover', 'surface', 4.5, 'hovered card link'],
  ['accent', 'accent-soft', 3, 'accent border/icon on soft background (non-text)'],
  ['gold', 'bg', 4.5, 'science callout title'],
  ['gold', 'surface', 4.5, 'science callout title on card'],
  ['success', 'bg', 4.5, 'tip callout text'],
  ['success', 'surface', 4.5, 'tip callout text on card'],
  ['danger', 'bg', 4.5, 'warning callout text'],
  ['danger', 'surface', 4.5, 'warning callout text on card'],
];

let failed = 0;
for (const [themeName, theme] of [
  ['light', LIGHT],
  ['dark', DARK],
] as const) {
  console.log(`\n${themeName}`);
  for (const [fg, bg, min, where] of PAIRS) {
    const fgValue = theme[fg];
    const bgValue = theme[bg];
    if (!fgValue || !bgValue) throw new Error(`missing token ${fg} or ${bg} in ${themeName}`);
    const value = ratio(fgValue, bgValue);
    const ok = value + 0.005 >= min;
    if (!ok) failed += 1;
    console.log(
      `  ${ok ? 'ok  ' : 'FAIL'} ${value.toFixed(2)} (>=${min}) ${fg} on ${bg} - ${where}`,
    );
  }
}

console.log(failed === 0 ? '\nOK: every token pair meets its minimum' : `\n${failed} pair(s) fail`);
process.exitCode = failed === 0 ? 0 : 1;
