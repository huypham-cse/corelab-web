// Physics of the six handbook experiments. Pure functions: SI units unless a name says otherwise,
// positions along a ruler in centimetres because that is what students read, no rounding, no DOM.
// Assumptions and sources are listed in docs/EXPERIMENTS.md.
export const G = 9.8;
export const NUT_KG = 0.004; // The handbook weighed ten M8 nuts at 39.5 g.
export const CART_KG = 0.04; // Assumed. The handbook asks students to weigh their own cart.
export const HOOK_NUTS = 0.1; // An S-hook weighs about a tenth of a nut (assumed).
export const FRICTION = 0.008; // Rolling resistance of the bottle-cap wheels (assumed).
export const NUT_N = NUT_KG * G;

const inRange = (value, min, max, name) => {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new RangeError(`${name} ngoài phạm vi ${min}–${max}.`);
};

// 1. Torque. Distances in cm from the string at mark 10 of a 20 cm ruler, forces counted in nuts.
export const REACH = 9.5; // The farthest a hook may slide from the string.
const LEVEL = 0.11; // Torque a hand cannot tell from balance: a hook 1 mm away from the exact place.
export function lever({ n1, d1, n2, d2 }) {
  inRange(n1, 0, 4, 'n₁');
  inRange(n2, 0, 4, 'n₂');
  inRange(d1, 0, REACH, 'd₁');
  inRange(d2, 0, REACH, 'd₂');
  const left = n1 ? (n1 + HOOK_NUTS) * d1 : 0;
  const right = n2 ? (n2 + HOOK_NUTS) * d2 : 0;
  // Every step of a hook changes the angle: quickly near balance, gently far away, never past 0.3 rad.
  // A real ruler would swing almost upright, so the angle shows the direction and the size, not degrees.
  const excess = Math.max(0, Math.abs(right - left) - LEVEL);
  const tilt = (Math.sign(right - left) * 0.3 * excess) / (excess + 2.5);
  return { left, right, tilt, balanced: excess === 0 };
}
/** How far the left hook may slide so that n2 nuts can still balance it within reach. */
export const leftLimit = ({ n1, n2 }) => Math.min(REACH, (REACH * (n2 + HOOK_NUTS)) / (n1 + HOOK_NUTS));
export const balanceArm = ({ n1, d1, n2 }) => ((n1 + HOOK_NUTS) * d1) / (n2 + HOOK_NUTS);

// 2. Whole round bands (assumed): 6 cm long when pulled flat. Both strands share the load, so a loop
// stretches about 0.5 mm per nut, half as much as the single cut band of experiment 6.
// a and b are the lengths with 2 and 8 nuts, from the pin to knot O.
export const LOOPS = [
  { a: 6.1, b: 6.4 },
  { a: 6, b: 6.3 },
];
export const bandNuts = (length, band) => Math.max(0, 2 + (6 * (length - band.a)) / (band.b - band.a));
// 6. One cut, straight 7 cm band. Each nut stretches it about 1 mm; rubber stiffens very slightly.
export function hookeLength(nuts) {
  inRange(nuts, 2, 10, 'Số đai ốc');
  const extra = nuts - 2;
  return 7.6 + 0.104 * extra - 0.0005 * extra * extra;
}

// Knot O settles where both bands and the load balance. Pins at (-p, 0) and (p, -drop), y up, in cm.
export function concurrent({ spread, drop = 0, nuts = 8 }) {
  inRange(spread, 2.5, 5, 'Khoảng cách đinh');
  inRange(drop, 0, 3, 'Độ lệch cao');
  const pins = [
    [-spread, 0],
    [spread, -drop],
  ];
  const pull = (x, y) => {
    let fx = 0;
    let fy = -nuts;
    pins.forEach(([px, py], i) => {
      const length = Math.hypot(px - x, py - y);
      const force = bandNuts(length, LOOPS[i]);
      fx += (force * (px - x)) / length;
      fy += (force * (py - y)) / length;
    });
    return [fx, fy];
  };
  let x = 0;
  let y = -Math.sqrt(6.3 * 6.3 - spread * spread) - drop / 2; // Start with both loops stretched.
  for (let i = 0; i < 60; i++) {
    const [fx, fy] = pull(x, y);
    if (Math.hypot(fx, fy) < 1e-10) break;
    const e = 1e-5;
    const [ax, ay] = pull(x + e, y);
    const [bx, by] = pull(x, y + e);
    const a = (ax - fx) / e;
    const c = (ay - fy) / e;
    const b = (bx - fx) / e;
    const d = (by - fy) / e;
    const det = a * d - b * c;
    const step = [(-fx * d + fy * b) / det, (-fy * a + fx * c) / det];
    const limit = Math.min(1, 0.5 / Math.hypot(...step));
    x += step[0] * limit;
    y += step[1] * limit;
  }
  const lengths = pins.map(([px, py]) => Math.hypot(px - x, py - y));
  const angles = pins.map(([px, py]) => Math.atan2(py - y, px - x));
  return {
    x,
    y,
    pins,
    lengths,
    forces: lengths.map((l, i) => bandNuts(l, LOOPS[i])),
    alpha: Math.abs(angles[0] - angles[1]),
  };
}
export function resultant(f1, f2, alphaDegrees) {
  return Math.sqrt(f1 * f1 + f2 * f2 + 2 * f1 * f2 * Math.cos((alphaDegrees * Math.PI) / 180));
}

// 3. Cart released at mark 24 on the 28.5 cm base board, rolling towards mark 0.
export const BOARD_CM = 28.5;
/** vary, from -1 to 1, is the luck of one release: dust on the axles, a hand that lets go unevenly. */
export function ramp({ height, nuts = 0, vary }) {
  inRange(height, 3, 10, 'Độ cao chồng sách');
  const sin = height / BOARD_CM;
  const cos = Math.sqrt(1 - sin * sin);
  const mass = CART_KG + nuts * NUT_KG;
  const wheels = 1 + (0.08 * CART_KG) / mass; // Spinning wheels hold a little kinetic energy.
  const luck = vary === undefined ? 1 : 0.965 + 0.065 * vary; // Assumed. Never enough to gain energy.
  const acceleration = (luck * G * (sin - FRICTION * cos)) / wheels;
  return {
    sin,
    mass,
    acceleration,
    h: 0.15 * sin, // Drop between marks 24 and 9, in metres.
    timeTo: (mark) => Math.sqrt((2 * (24 - mark)) / 100 / acceleration),
    mark: (t) => 24 - 50 * acceleration * t * t,
  };
}

// 4. Two carts on a level table. Cart 2 waits with its rear bumper at mark 12.
export function collision({ type, speed, nuts2 = 0 }) {
  inRange(speed, 0.3, 0.8, 'Tốc độ đẩy');
  const m1 = CART_KG;
  const m2 = CART_KG + nuts2 * NUT_KG;
  const decel = FRICTION * G;
  const contact = type === 'soft' ? 12 : 10.5; // The paper-clip bumper reaches 1.5 cm ahead of cart 1.
  const release = 5;
  const pushTime = (2 * (release - 2)) / 100 / speed;
  const pushAcceleration = speed / pushTime;
  const roll = (v, t) => {
    const time = Math.min(t, v / decel);
    return 100 * (v * time - (decel * time * time) / 2);
  };
  const v1 = Math.sqrt(speed * speed - (2 * decel * (contact - release)) / 100);
  const hitTime = pushTime + (speed - v1) / decel;
  const e = type === 'soft' ? 0 : 0.92;
  const after1 = ((m1 - e * m2) * v1) / (m1 + m2);
  const after2 = ((1 + e) * m1 * v1) / (m1 + m2);
  const signedRoll = (v, t) => Math.sign(v) * roll(Math.abs(v), t);
  return {
    m1,
    m2,
    v1,
    after1,
    after2,
    contact,
    hitTime,
    // Front of cart 1 and rear of cart 2, in ruler marks.
    at(t) {
      if (t <= pushTime) return { x1: 2 + 50 * pushAcceleration * t * t, x2: 12 };
      if (t <= hitTime) return { x1: release + roll(speed, t - pushTime), x2: 12 };
      return { x1: contact + signedRoll(after1, t - hitTime), x2: 12 + roll(after2, t - hitTime) };
    },
  };
}

// 5. Cart on a rod: 15 cm in the kit, r cm in the lab. Friction slows it, so the motion is only nearly uniform.
export const RADIUS_M = 0.15;
export function orbit({ speed, nuts = 0, r = 15 }) {
  inRange(r, 10, 20, 'Bán kính');
  inRange(speed, 0.45, 1, 'Tốc độ đẩy');
  const decel = FRICTION * G;
  const mass = CART_KG + nuts * NUT_KG;
  const stop = speed / decel;
  const distance = (t) => {
    const time = Math.min(t, stop);
    return speed * time - (decel * time * time) / 2;
  };
  const lap = (2 * Math.PI * r) / 100;
  const timeOver = (metres) => (speed - Math.sqrt(speed * speed - 2 * decel * metres)) / decel;
  return {
    mass,
    stop,
    distance,
    laps: (t) => distance(t) / lap,
    timeOver,
    timeFor: (laps) => timeOver(laps * lap),
  };
}
export const centripetal = (mass, speed, radius = RADIUS_M) => (mass * speed * speed) / radius;

// Best line through the origin: slope of y against x.
export function slopeThroughOrigin(points) {
  const xx = points.reduce((sum, [x]) => sum + x * x, 0);
  return xx ? points.reduce((sum, [x, y]) => sum + x * y, 0) / xx : NaN;
}
export const differencePercent = (a, b) => (a || b ? (Math.abs(a - b) / ((Math.abs(a) + Math.abs(b)) / 2)) * 100 : 0);

// The two carts on the homepage: any speed, either direction, a hand may hold one. Positions in cm.
const PLAY = { reach: 11.6, bounce: 0.92, edge: 0.45 }; // reach: centre to centre when the bumper touches cart 2
/** Moves carts { x, v, m, held } by dt seconds between two soft edges at ±wall. */
export function rollCarts([one, two], dt, wall) {
  const decel = 100 * FRICTION * G;
  for (const c of [one, two]) {
    if (c.held) continue;
    c.x += c.v * dt;
    c.v = Math.sign(c.v) * Math.max(0, Math.abs(c.v) - decel * dt);
    if (Math.abs(c.x) > wall && c.x * c.v > 0) c.v *= -PLAY.edge;
  }
  const overlap = one.x + PLAY.reach - two.x;
  if (overlap <= 0) return;
  // A held cart does not give way.
  const m1 = one.held ? 1e9 : one.m;
  const m2 = two.held ? 1e9 : two.m;
  const closing = one.v - two.v;
  if (closing > 0) {
    const impulse = ((1 + PLAY.bounce) * closing * m1 * m2) / (m1 + m2);
    one.v -= impulse / m1;
    two.v += impulse / m2;
  }
  one.x -= (overlap * m2) / (m1 + m2);
  two.x += (overlap * m1) / (m1 + m2);
  // Neither can be pushed out of reach.
  two.x = Math.min(two.x, wall);
  one.x = Math.max(Math.min(one.x, two.x - PLAY.reach), Math.min(-wall, one.x));
}
