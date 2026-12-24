import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { format } from 'prettier';
import pages from '../src/templates/pages.mjs';
import { images } from '../src/templates/images.mjs';

test('committed HTML in web/ matches the templates', async () => {
  for (const [name, content] of Object.entries(pages)) {
    const expected = await format(content, { parser: 'html', printWidth: 120 });
    assert.equal(readFileSync('web/' + name, 'utf8'), expected, `${name} is stale. Run npm run generate.`);
  }
});

test('template images have an original and an optimized copy within budget', () => {
  for (const [name, { source }] of Object.entries(images)) {
    assert.ok(existsSync('public/assets/' + source), source);
    assert.ok(statSync(`public/assets/web/${name}.webp`).size <= 160 * 1024, `${name}.webp exceeds 160 KB`);
  }
});
