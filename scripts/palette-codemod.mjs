// One-shot codemod: map all off-palette color classes/hexes to the approved
// red + grayscale palette (registered in globals.css as --color-{brand,ink,
// graphite,smoke,ash,silver,paper}).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e)) files.push(p);
  }
})('src');

// --- 1. Gradient collapse ----------------------------------------------------
const GRAD = /bg-(?:linear|gradient)-to-[a-z]+ from-\[#6770D2\](?: via-\[#8B5CF6\])? to-\[#007AFF\]/gi;

// --- 2. Named color classes ---------------------------------------------------
// Neutral ramps collapse onto the palette grays.
const NEUTRAL = { stone: 1, neutral: 1, zinc: 1, slate: 1, gray: 1 };
// Chromatic hues all collapse to neutral tones (semantic tones live in domain.ts).
const RED = { red: 1 };

const NEUTRAL_SHADE = { 50: 'paper', 100: 'paper', 200: 'silver', 300: 'silver', 400: 'ash', 500: 'smoke', 600: 'graphite', 700: 'ink', 800: 'ink', 900: 'ink', 950: 'ink' };
const RED_SHADE = { 50: 'brand/10', 100: 'brand/15', 200: 'brand/25', 300: 'brand/40', 400: 'brand', 500: 'brand', 600: 'brand', 700: 'brand', 800: 'brand', 900: 'brand', 950: 'brand' };
const CHROMA_BG = { 50: 'graphite/8', 100: 'graphite/10', 200: 'smoke/25', 300: 'ash', 400: 'smoke', 500: 'graphite', 600: 'graphite', 700: 'ink', 800: 'ink', 900: 'ink', 950: 'ink' };
const CHROMA_TEXT = { 50: 'silver', 100: 'silver', 200: 'silver', 300: 'silver', 400: 'ash', 500: 'smoke', 600: 'graphite', 700: 'graphite', 800: 'ink', 900: 'ink', 950: 'ink' };
const CHROMA_LINE = { 50: 'smoke/15', 100: 'smoke/20', 200: 'smoke/25', 300: 'smoke/30', 400: 'smoke/40', 500: 'graphite/30', 600: 'graphite/35', 700: 'ink/40', 800: 'ink/40', 900: 'ink/40', 950: 'ink/40' };

const CLASS_RE = /(bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|from|via|to|fill|stroke|divide|placeholder|accent|outline|caret|decoration)-(stone|neutral|zinc|slate|gray|blue|sky|indigo|cyan|teal|emerald|green|lime|amber|yellow|orange|violet|purple|fuchsia|pink|rose|red)-(50|[1-9]00|950)(\/[\d.]+)?/g;

function mapClass(m, prefix, hue, shade, alpha) {
  if (RED[hue]) {
    const rep = RED_SHADE[shade];
    return `${prefix}-${rep}${alpha && !rep.includes('/') ? alpha : ''}`;
  }
  if (NEUTRAL[hue]) {
    const rep = NEUTRAL_SHADE[shade];
    return `${prefix}-${rep}${alpha ?? ''}`;
  }
  // chromatic
  const table = prefix === 'text' || prefix === 'placeholder' || prefix === 'caret' || prefix === 'decoration'
    ? CHROMA_TEXT
    : prefix === 'border' || prefix.startsWith('border-') || prefix.startsWith('ring') || prefix === 'divide' || prefix === 'outline'
      ? CHROMA_LINE
      : CHROMA_BG;
  const rep = table[shade] ?? 'graphite';
  return `${prefix}-${rep}${alpha && !rep.includes('/') ? alpha : ''}`;
}

// --- 3. Literal hex snapping ---------------------------------------------------
const GRAYS = [
  [0x3a, '#3A3A3A'], [0x52, '#525252'], [0x6b, '#6B6B6B'],
  [0x9c, '#9C9B9B'], [0xc6, '#C6C4C4'], [0xef, '#EFEFEF'], [0xff, '#FFFFFF'],
];
function snapHex(hex) {
  const h = hex.replace('#', '');
  if (h === 'fff' || h === 'ffffff' || h === '000' || h === '000000') return hex;
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  if (spread > 40 && r > g * 1.25 && r > b * 1.25) return '#BF2216'; // red-ish → brand
  let best = GRAYS[0];
  for (const g2 of GRAYS) if (Math.abs(g2[0] - lum) < Math.abs(best[0] - lum)) best = g2;
  return best[1];
}

const counts = {};
for (const f of files) {
  let src = readFileSync(f, 'utf8');
  const orig = src;

  src = src.replace(GRAD, () => (counts['gradient'] = (counts['gradient'] ?? 0) + 1, 'bg-(--brand-red)'));
  src = src.replace(/#6770D2|#8B5CF6|#007AFF/gi, () => (counts['brandlit'] = (counts['brandlit'] ?? 0) + 1, 'var(--brand-red)'));
  src = src.replace(CLASS_RE, (...a) => (counts['class'] = (counts['class'] ?? 0) + 1, mapClass(...a)));
  src = src.replace(/#[0-9A-Fa-f]{3,8}\b/g, (h) => (h.length === 4 || h.length === 7 ? snapHex(h) : h));
  src = src.replace(/--brand-blue/g, '--brand-red');
  src = src.replace(/--warm-gray-100/g, '--muted');
  src = src.replace(/--status-available/g, '--status-available');

  if (src !== orig) { writeFileSync(f, src); counts[f] = 1; }
}
console.log('counts:', counts);
console.log('files touched:', Object.keys(counts).filter((k) => k.includes('/')).length);
