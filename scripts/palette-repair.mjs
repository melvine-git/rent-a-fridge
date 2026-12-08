// Repair pass for palette-codemod: the shade alternation matched "50" inside
// "500", leaving mangled tokens (e.g. bg-blue-500/15 -> bg-graphite/80/15).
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

let fixed = 0;
for (const f of files) {
  let s = readFileSync(f, 'utf8');
  const o = s;
  // border/ring/divide/outline-{chroma}-500 -> graphite/30
  s = s.replace(/(border(?:-[trblxyse])?|ring(?:-offset)?|divide|outline)-smoke\/150(?:\/(\d+))?/g, (m, p, a) => `${p}-graphite/${a ?? '30'}`);
  // bg/from/via/to/fill/stroke/accent-{chroma}-500 -> graphite
  s = s.replace(/(bg|from|via|to|fill|stroke|accent)-graphite\/80(?:\/(\d+))?(?![\d/])/g, (m, p, a) => `${p}-graphite${a ? `/${a}` : ''}`);
  // text/placeholder/caret/decoration-{chroma}-500 -> smoke
  s = s.replace(/(text|placeholder|caret|decoration)-silver0(?:\/(\d+))?/g, (m, p, a) => `${p}-smoke${a ? `/${a}` : ''}`);
  // {neutral}-500 -> smoke (paper0 for any prefix)
  s = s.replace(/-paper0(?:\/(\d+))?(?![\d/])/g, (m, a) => `-smoke${a ? `/${a}` : ''}`);
  // {red}-500 -> brand (brand/100 for any prefix)
  s = s.replace(/-brand\/100(?:\/(\d+))?(?![\d/])/g, (m, a) => `-brand${a ? `/${a}` : ''}`);
  if (s !== o) { writeFileSync(f, s); fixed++; }
}
console.log('files repaired:', fixed);
