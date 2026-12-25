import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
test('all static HTML page links and referenced original assets resolve', () => {
  const files = readdirSync('web').filter((f) => f.endsWith('.html'));
  assert.equal(files.length, 22); // 21 pages and 404.html
  for (const file of files) {
    const html = readFileSync('web/' + file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="\.\/([^"?#]+)[^" ]*"/g)) {
      const target = match[1];
      if (target.startsWith('assets/')) assert.ok(existsSync('public/' + target), `${file}: ${target}`);
      else assert.ok(existsSync('web/' + target), `${file}: ${target}`);
    }
  }
});
