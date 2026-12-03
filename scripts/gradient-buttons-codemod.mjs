import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('src');
const exts = new Set(['.tsx', '.ts']);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : exts.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []
  );
}

const GRAD = 'bg-linear-to-r from-[#6770D2] via-[#8B5CF6] to-[#007AFF]';
let touched = [];

for (const file of walk(SRC)) {
  let s = fs.readFileSync(file, 'utf8');
  const orig = s;
  // Remove red hover overrides on buttons (now handled by hover:opacity-90 in the variant)
  s = s.replace(/\s*hover:bg-\(\s*--brand-red-dark\)/g, '');
  s = s.replace(/\s*hover:bg-\[var\(--brand-red-dark\)\]/g, '');
  if (s !== orig) {
    fs.writeFileSync(file, s);
    touched.push(file);
  }
}
console.log('stripped hover overrides:', touched.length);
touched.forEach((f) => console.log(' -', f));
