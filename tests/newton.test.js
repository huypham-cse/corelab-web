import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, compareRuns } from '../src/features/newton.js';

test('Newton model tracks force, mass and distance after two seconds', () => {
  assert.deepEqual(measure(4, 2), { force: 4, mass: 2, acceleration: 2, distance: 4 });
  assert.equal(measure(4, 4).acceleration, 1);
  assert.equal(measure(8, 2).acceleration, 4);
  assert.equal(measure(0, 1).distance, 0);
  for (const invalid of [
    [4, 0],
    [4, 7],
    [13, 2],
    [-1, 2],
    [1.5, 2],
  ]) {
    assert.throws(() => measure(...invalid), RangeError);
  }
});

test('Newton coaching checks predictions only across comparable measurements', () => {
  assert.match(compareRuns([measure(4, 2), measure(4, 4)], 'half'), /Dự đoán phù hợp/);
  assert.match(compareRuns([measure(4, 2), measure(4, 4)], 'same'), /Hãy sửa dự đoán/);
  assert.match(compareRuns([measure(4, 2), measure(8, 4)], 'half'), /đổi cả hai biến/);
  assert.match(compareRuns([measure(0, 2), measure(0, 4)], 'half'), /gia tốc bằng 0/);
});
