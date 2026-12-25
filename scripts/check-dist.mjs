// Verifies that every file dist/ refers to exists and resolves below a subpath such as /corelab-web/.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = 'https://pages.example';
const base = '/corelab-web/';
const errors = [];
let checked = 0;

function check(from, reference) {
  if (!reference || /^(#|data:|mailto:|tel:)/.test(reference)) return;
  const url = new URL(reference, root + base + from);
  if (url.origin !== root) return;
  checked++;
  const file = decodeURIComponent(url.pathname);
  if (!file.startsWith(base)) errors.push(`${from}: ${reference} leaves ${base}`);
  else if (!existsSync(join('dist', file.slice(base.length) || 'index.html')))
    errors.push(`${from}: ${reference} is missing`);
}

const pages = readdirSync('dist').filter((name) => name.endsWith('.html'));
for (const page of pages) {
  const html = readFileSync(join('dist', page), 'utf8');
  for (const [, reference] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) check(page, reference);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/g))
    for (const candidate of set.split(',')) check(page, candidate.trim().split(/\s+/)[0]);
}
for (const name of readdirSync('dist/assets').filter((file) => file.endsWith('.css'))) {
  const css = readFileSync(join('dist/assets', name), 'utf8');
  for (const [, reference] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) check('assets/' + name, reference);
}
if (pages.length !== 22) errors.push(`Expected 21 pages and 404.html, found ${pages.length}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`PASS: ${checked} references in ${pages.length} pages resolve below ${base}.`);
