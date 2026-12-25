import test from 'node:test';
import assert from 'node:assert/strict';
import * as physics from '../src/lab/models.js';
import { done, lessonById, lessons, number, STEPS } from '../src/lab/lessons.js';
import { diagram } from '../src/lab/diagrams.js';
import { experiments } from '../src/templates/components.js';

const close = (actual, expected, error, message) =>
  assert.ok(Math.abs(actual - expected) <= error, `${message ?? ''} ${actual} is not within ${error} of ${expected}`);

test('lever balances where both torques match, including the weight of the hooks', () => {
  const d2 = physics.balanceArm({ n1: 2, d1: 3, n2: 1 });
  close(d2, (2.1 * 3) / 1.1, 1e-9);
  assert.equal(physics.lever({ n1: 2, d1: 3, n2: 1, d2 }).balanced, true);
  assert.ok(physics.lever({ n1: 2, d1: 3, n2: 1, d2: 3 }).tilt < 0, 'the heavier left side sinks');
  assert.ok(physics.lever({ n1: 2, d1: 3, n2: 1, d2: 7 }).tilt > 0);
  // The slider moves in 0.1 cm steps, so wherever the left hook may go, some step must balance it.
  for (const n1 of [1, 2, 3])
    for (let d1 = 1; d1 <= physics.leftLimit({ n1, n2: 1 }); d1 += 0.1) {
      const nearest = Math.round(physics.balanceArm({ n1, d1, n2: 1 }) / 0.1) * 0.1;
      assert.ok(nearest <= physics.REACH + 1e-9, `${n1} nuts at ${d1} cm`);
      assert.equal(physics.lever({ n1, d1, n2: 1, d2: Math.min(nearest, physics.REACH) }).balanced, true);
    }
  assert.equal(physics.lever({ n1: 3, d1: 3, n2: 1, d2: 8.5 }).balanced, true, 'three nuts at 3 cm');
});

test('the ruler answers every move of a hook, also far from balance', () => {
  let last = -1;
  for (let d2 = 1; d2 <= 5; d2 += 0.5) {
    const { tilt } = physics.lever({ n1: 2, d1: 3, n2: 1, d2 });
    assert.ok(tilt > last + 0.004, `d2 = ${d2}`);
    last = tilt;
  }
});

test('two round bands hold eight nuts in equilibrium for every pin position the lab allows', () => {
  for (const spread of [2.5, 3, 4, 4.5, 5])
    for (const drop of [0, 1, 2, 3]) {
      const { lengths, alpha } = physics.concurrent({ spread, drop });
      assert.ok(lengths.every(Number.isFinite), `spread ${spread}, drop ${drop}`);
      const [f1, f2] = lengths.map((length, i) => physics.bandNuts(length, physics.LOOPS[i]));
      close(physics.resultant(f1, f2, (alpha * 180) / Math.PI), 8, 0.02, `spread ${spread}, drop ${drop}:`);
    }
  close(physics.resultant(3, 4, 90), 5, 1e-9);
});

test('cart on the ramp loses some mechanical energy and barely notices extra nuts', () => {
  const speedAt = (nuts) => {
    const run = physics.ramp({ height: 7, nuts });
    return { v: 0.1 / (run.timeTo(4) - run.timeTo(14)), h: run.h };
  };
  const empty = speedAt(0);
  const loaded = speedAt(3);
  assert.ok(empty.v ** 2 / 2 < physics.G * empty.h, 'energy is never gained');
  assert.ok(empty.v ** 2 / 2 > 0.75 * physics.G * empty.h);
  close(loaded.v / empty.v, 1, 0.03);
  // Releases differ, but none creates energy.
  const frames = [-1, 0, 1].map((vary) => {
    const run = physics.ramp({ height: 7, vary });
    const t = run.timeTo(4) - run.timeTo(14);
    assert.ok((0.1 / t) ** 2 / 2 < physics.G * run.h);
    return Math.round(240 * t);
  });
  assert.equal(new Set(frames).size, 3);
});

test('collisions conserve momentum at contact and never gain kinetic energy', () => {
  for (const type of ['soft', 'elastic'])
    for (const nuts2 of [0, 3]) {
      const run = physics.collision({ type, speed: 0.5, nuts2 });
      const m1 = physics.CART_KG;
      const m2 = m1 + nuts2 * physics.NUT_KG;
      close(m1 * run.after1 + m2 * run.after2, m1 * run.v1, 1e-9, type);
      assert.ok(m1 * run.after1 ** 2 + m2 * run.after2 ** 2 <= m1 * run.v1 ** 2 + 1e-12);
      if (type === 'soft') assert.equal(run.after1, run.after2);
    }
});

test('centripetal force follows m·v²/r', () => {
  close(physics.centripetal(0.04, 0.6), (0.04 * 0.36) / 0.15, 1e-12);
  close(physics.centripetal(0.04, 0.6, 0.1) / physics.centripetal(0.04, 0.6, 0.2), 2, 1e-9);
  const { distance, timeFor } = physics.orbit({ speed: 0.55, r: 20 });
  close(distance(timeFor(1)), 2 * Math.PI * 0.2, 1e-9, 'one lap');
  close(physics.centripetal(0.04, 1.2) / physics.centripetal(0.04, 0.6), 4, 1e-9);
});

test('Hooke band reproduces the handbook example of about one millimetre per nut', () => {
  close(physics.hookeLength(2), 7.6, 1e-9);
  close((physics.hookeLength(10) - physics.hookeLength(2)) * 10, 8, 0.4);
  assert.throws(() => physics.hookeLength(11), RangeError);
});

test('models reject values outside the range of the kit', () => {
  assert.throws(() => physics.concurrent({ spread: 9 }), RangeError);
  assert.throws(() => physics.ramp({ height: Number.NaN }), RangeError);
});

test('every lesson is complete and matches the list used on the other pages', () => {
  assert.deepEqual(
    lessons.map((l) => l.id),
    experiments.map((e) => e.id),
  );
  assert.equal(STEPS.length, 7);
  lessons.forEach((lesson, i) => {
    assert.equal(lesson.no, i + 1);
    assert.equal(lesson.book, experiments[i].book);
    assert.equal(lesson.csv.length, lesson.columns.length, `${lesson.id}: one CSV name per column`);
    assert.ok(lesson.predict.options[lesson.predict.answer]);
    assert.ok(lesson.conclude.options[lesson.conclude.answer]);
    assert.ok(lesson.errors.length && lesson.model);
    for (const [ask, answer] of lesson.exercises) assert.ok(ask && answer);
    assert.equal((lesson.conclude.enough || ((rows) => rows.length >= 2))([]), false);
    assert.ok(diagram(lesson.id, lesson.initial).startsWith('<svg'));
    assert.deepEqual(new Set(done(lesson, [])), new Set([false]));
    for (const { set } of lesson.plan) assert.ok(diagram(lesson.id, { ...lesson.initial, ...set }).startsWith('<svg'));
  });
});

test('the right conclusion is not always in the same place', () => {
  const places = lessons.map((l) => l.conclude.answer);
  assert.deepEqual([...new Set(places)].sort(), [0, 1, 2]);
});

test('worksheet progress counts repeated runs separately', () => {
  const ramp = lessonById('bao-toan-co-nang');
  assert.deepEqual(done(ramp, [{ nuts: 0 }]), [true, false, false]);
  assert.deepEqual(done(ramp, [{ nuts: 0 }, { nuts: 0 }, { nuts: 3 }]), [true, true, true]);
});

test('numbers use the Vietnamese decimal comma', () => {
  assert.equal(number(7.6, 2), '7,60');
  assert.equal(number(1250000, 0), '1.250.000');
});

test('carts of the mission band share momentum, lose speed and stay in reach', () => {
  const carts = [
    { x: -12, v: 40, m: 1 },
    { x: 0, v: 0, m: 1.35 },
  ];
  physics.rollCarts(carts, 0.02, 20);
  const [one, two] = carts;
  assert.ok(two.v > 0 && one.v < two.v);
  assert.ok(Math.abs(one.v + 1.35 * two.v - 40) < 0.5);
  for (let i = 0; i < 5000; i++) physics.rollCarts(carts, 0.004, 20);
  assert.ok(!one.v && !two.v, 'both come to rest');
  assert.ok(two.x - one.x >= 11.6 - 1e-6);
  // A hand that pushes cart 1 against cart 2 cannot push cart 2 off the screen.
  Object.assign(one, { x: 19, held: true });
  physics.rollCarts(carts, 0.004, 20);
  assert.ok(two.x <= 20 && one.x <= 8.4 + 1e-6);
});
