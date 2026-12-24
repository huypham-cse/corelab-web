import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { INTRO_KEY, introScript } from '../src/lib/intro.js';
import { articles, paper, report } from '../src/templates/origin-sources.mjs';

const story = readFileSync('web/story.html', 'utf8');
const visit = ({ pathname = '/corelab-web/', search = '', hash = '', seen, storage = 'on' } = {}) => {
  let opened = null;
  const items = new Map(seen ? [[INTRO_KEY, seen]] : []);
  const refuse = () => {
    throw new Error('SecurityError');
  };
  const localStorage = {
    getItem: (key) => items.get(key) ?? null,
    setItem: storage === 'read-only' ? refuse : (key, value) => items.set(key, value),
    removeItem: (key) => items.delete(key),
  };
  const context = {
    location: { pathname, search, hash, replace: (url) => (opened = url) },
    document: { documentElement: { style: {} } },
    setTimeout: () => {},
  };
  if (storage === 'blocked') Object.defineProperty(context, 'localStorage', { get: refuse });
  else context.localStorage = localStorage;
  runInNewContext(introScript, context);
  return { opened, keys: [...items.keys()] };
};

test('the site root opens the story once, and leaves nothing but the preference behind', () => {
  assert.deepEqual(visit(), { opened: './story.html', keys: [] });
  assert.equal(visit({ search: '?fbclid=abc' }).opened, './story.html');
  assert.equal(visit({ seen: '2026-12-24' }).opened, null);
});

test('named pages, section links and email links never redirect', () => {
  assert.equal(visit({ pathname: '/corelab-web/index.html' }).opened, null);
  assert.equal(visit({ hash: '#su-menh' }).opened, null);
  assert.equal(visit({ search: '?code=abc' }).opened, null);
  assert.equal(visit({ search: '?error=access_denied' }).opened, null);
});

test('without usable storage the root shows the homepage instead of the story every time', () => {
  assert.equal(visit({ storage: 'blocked' }).opened, null);
  assert.equal(visit({ storage: 'read-only' }).opened, null);
});

test('only the homepage carries the redirect, and it always links to the story', () => {
  const home = readFileSync('web/index.html', 'utf8');
  assert.ok(home.includes(INTRO_KEY));
  assert.match(home, /<\/h1>\s*<p class="journey-place">\s*<a class="journey" href="\.\/story\.html"/);
  for (const page of ['story', 'virtual-lab', 'simulation', 'donate'])
    assert.ok(!readFileSync(`web/${page}.html`, 'utf8').includes(INTRO_KEY), page);
  assert.match(story, /href="\.\/index\.html">Bỏ qua giới thiệu/);
});

test('the drawing of one hundred squares fills exactly the published share', () => {
  const share = report.levels.find(([name]) => name === 'THPT')[1];
  const filled = story.match(/<g class="filled">([\s\S]*?)<\/g>/)[1];
  const area = [...filled.matchAll(/width="([\d.]+)"/g)].reduce((sum, [, width]) => sum + Number(width), 0);
  assert.equal(Number(area.toFixed(2)), share);
  for (const figure of ['38,73%', '50,63%', '51,1%', '48,33%', '46,32%', '54,3%'])
    assert.ok(story.includes(figure), figure);
});

test('every source is linked with its publisher and date', () => {
  for (const { url, publisher, date } of Object.values(articles)) {
    assert.ok(story.includes(`href="${url}"`), url);
    assert.ok(story.includes(publisher) && story.includes(`datetime="${date}"`), publisher);
  }
  assert.ok(story.includes(paper.url) && story.includes(report.url));
  assert.equal(
    [...story.matchAll(/target="_blank"/g)].length,
    [...story.matchAll(/target="_blank"\s+rel="noopener"/g)].length,
  );
});
