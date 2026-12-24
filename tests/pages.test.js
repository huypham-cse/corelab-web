import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { format } from 'prettier';
import pages from '../src/templates/pages.mjs';
import { lessons } from '../src/lab/lessons.js';
import { images } from '../src/templates/images.mjs';

test('committed HTML in web/ matches the templates', async () => {
  for (const [name, content] of Object.entries(pages)) {
    const expected = await format(content, { parser: 'html', printWidth: 120 });
    assert.equal(readFileSync('web/' + name, 'utf8'), expected, `${name} is stale. Run npm run generate.`);
  }
});

test('template images have an original and an optimized copy within budget', () => {
  for (const [name, { source, render }] of Object.entries(images)) {
    assert.ok(render || existsSync('public/assets/' + source), source);
    assert.ok(statSync(`public/assets/web/${name}.webp`).size <= 160 * 1024, `${name}.webp exceeds 160 KB`);
  }
});

test('experiment links open a lesson that exists', () => {
  const ids = new Set(lessons.map((lesson) => lesson.id));
  for (const [name, content] of Object.entries(pages))
    for (const [, id] of content.matchAll(/simulation\.html\?bai=([\w-]+)/g)) assert.ok(ids.has(id), `${name}: ${id}`);
});

test('pages avoid characters that Montserrat cannot draw', () => {
  for (const [name, content] of Object.entries(pages))
    assert.doesNotMatch(content.replace(/<svg[\s\S]*?<\/svg>/g, ''), /[←-⇿₀-₉✓✔]/u, name);
});
