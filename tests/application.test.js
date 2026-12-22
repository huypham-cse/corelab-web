import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { validAmount, sanitizeDonation } from '../src/features/donations.js';
import { pendulumPeriod, projectileRange } from '../src/features/physics.js';
test('donation amount rejects invalid and out-of-range values', () => {
  for (const n of [0, -10, 999, 1.5, Infinity, NaN, 1e12, 'not a number']) assert.throws(() => validAmount(n));
  assert.equal(validAmount('500000'), 500000);
  assert.equal(sanitizeDonation({ amount: -1, name: 42, anonymous: 'false' }).amount, 500000);
  assert.equal(sanitizeDonation({ anonymous: 'false' }).anonymous, false);
});
test('ideal physics models match established analytical values', () => {
  assert.ok(Math.abs(pendulumPeriod(1, 9.81) - 2.00606668) < 1e-6);
  assert.ok(Math.abs(projectileRange(10, Math.PI / 4, 10) - 10) < 1e-10);
});
test('all static HTML page links and referenced original assets resolve', () => {
  const files = readdirSync('web').filter((f) => f.endsWith('.html'));
  assert.equal(files.length, 20);
  for (const file of files) {
    const html = readFileSync('web/' + file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="\.\/([^"?#]+)[^" ]*"/g)) {
      const target = match[1];
      if (target.startsWith('assets/')) assert.ok(existsSync('public/' + target), `${file}: ${target}`);
      else assert.ok(existsSync('web/' + target), `${file}: ${target}`);
    }
  }
});
