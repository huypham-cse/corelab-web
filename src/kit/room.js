// A school laboratory drawn in line, sized so that it stands exactly where the open kit box will be.
// Benches sit on the two carts, the cabinet on the hub, the front tables on the bags and the strips.
// Everything is drawn with a pen: lines that grow, and faces that only hide what is behind them.
import { THREE } from './parts.js';
import { clamp, ease } from './stage.js';

const X = 14.85;
const Z = 9.85;
const WALL = 11;

// Where the outline of a round body falls for the camera of this scene.
const SIDE = [0.962, -0.272];

export function roomDrawing() {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true });
  const strong = material.clone();
  // Faces are drawn into the depth buffer only, so a table hides the lines behind it but nothing of the kit.
  const hidden = new THREE.MeshBasicMaterial({
    colorWrite: false,
    transparent: true,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 6,
  });
  const geometry = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const up = new THREE.Vector3(0, 1, 0);
  const lines = [];
  const faces = [];
  // Each solid shrinks from its height in the room to the height of the kit part below it.
  const solids = [];

  /** A pen that draws one solid. Points are [x, y, z] in centimetres; order says when a line appears. */
  function pen(height, low) {
    const holder = new THREE.Group();
    group.add(holder);
    const own = [];
    solids.push({ holder, low: low / height, own });
    const face = (shape, order, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(shape, hidden);
      mesh.position.set(x, y, z);
      mesh.renderOrder = 5;
      mesh.userData.order = order;
      holder.add(mesh);
      faces.push(mesh);
      return mesh;
    };
    const line = (points, order, radius = 0.05) => {
      for (let i = 1; i < points.length; i++) {
        const from = new THREE.Vector3(...points[i - 1]);
        const step = new THREE.Vector3(...points[i]).sub(from);
        const turn = new THREE.Quaternion().setFromUnitVectors(up, step.clone().normalize());
        const item = { from, turn, length: step.length(), radius, order: order + i * 0.01 };
        own.push(item);
        lines.push(item);
      }
    };
    const block = (x0, x1, y0, y1, z0, z1, order, radius) => {
      const ring = (y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]]; // prettier-ignore
      line(ring(y1), order, radius);
      line(ring(y0), order + 0.03, radius);
      for (const [x, , z] of ring(0).slice(1)) line([[x, y0, z], [x, y1, z]], order + 0.02, radius); // prettier-ignore
      face(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), order, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    };
    const circle = (x, y, z, r, order, radius = 0.03, n = 14) =>
      line(
        Array.from({ length: n + 1 }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
        }),
        order,
        radius,
      );
    /** Glassware and other round things from a profile of [radius, height, drawn as a rim]. */
    const turned = (x, y, z, profile, order, radius = 0.03) => {
      for (const q of [-1, 1])
        line(
          profile.map(([r, h]) => [x + q * r * SIDE[0], y + h, z + q * r * SIDE[1]]),
          order,
          radius,
        );
      for (const [r, h, rim] of profile) if (rim) circle(x, y + h, z, r, order + 0.02, radius);
      const outline = profile.map(([r, h]) => new THREE.Vector2(Math.max(0.001, r), h));
      face(new THREE.LatheGeometry(outline, 16), order, x, y, z);
    };
    return { line, block, circle, turned, face };
  }
  const rect = (a0, a1, b0, b1, at) => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1), at(a0, b0)];
  const thin = 0.028;

  // ---- Shell of the room
  const walls = pen(WALL, 5);
  walls.line([[-X, 0, Z], [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]], 0, 0.085); // prettier-ignore
  walls.line([[-X, 0, Z], [-X, WALL, Z], [-X, WALL, -Z], [X, WALL, -Z], [X, WALL, Z], [X, 0, Z]], 0.12, 0.085); // prettier-ignore
  for (const x of [-X, X]) walls.line([[x, 0, -Z], [x, WALL, -Z]], 0.14, 0.085); // prettier-ignore
  walls.line([[-X, 0.5, Z], [-X, 0.5, -Z], [X, 0.5, -Z]], 0.2, thin); // prettier-ignore

  // ---- Blackboard: double frame, hinge line, tray with chalk and duster, and a lesson in progress
  const back = (z) => (x, y) => [x, y, z];
  const board = back(-Z + 0.12);
  walls.line(rect(-9.4, 5.4, 4.0, 10.1, board), 0.3);
  walls.line(rect(-9, 5, 4.4, 9.7, board), 0.33, 0.035);
  for (const [x, y, q, r] of [[-9.4, 4, 0.4, 0.4], [5.4, 4, -0.4, 0.4], [5.4, 10.1, -0.4, -0.4], [-9.4, 10.1, 0.4, -0.4]]) walls.line([board(x, y), board(x + q, y + r)], 0.35, thin); // prettier-ignore
  walls.line([board(-2, 4.4), board(-2, 9.7)], 0.36, thin);
  walls.block(-8.4, 4.4, 3.55, 3.8, -Z + 0.1, -Z + 0.8, 0.37, 0.035);
  walls.block(-7.6, -6.3, 3.8, 4.2, -Z + 0.25, -Z + 0.7, 0.4, thin);
  for (const x of [1.2, 2, 2.5]) walls.line([[x, 3.9, -Z + 0.5], [x + 0.45, 3.9, -Z + 0.5]], 0.4, 0.06); // prettier-ignore
  const chalk = (points, order, radius = thin) => walls.line(points.map(([x, y]) => board(x, y)), order, radius); // prettier-ignore
  // Left half: a cart on a slope with its weight. Right half: force against stretch, and the law itself.
  chalk([[-8.3, 5.2], [-3, 5.2], [-3, 8.2], [-8.3, 5.2]], 0.5); // prettier-ignore
  chalk([[-6.2, 6.5], [-4.9, 7.24], [-5.35, 8.05], [-6.65, 7.31], [-6.2, 6.5]], 0.54); // prettier-ignore
  chalk([[-5.77, 7.28], [-5.77, 5.7]], 0.57); // prettier-ignore
  chalk([[-6, 6.05], [-5.77, 5.7], [-5.54, 6.05]], 0.58); // prettier-ignore
  chalk([[-7.3, 5.2], [-7.25, 5.5], [-7.45, 5.68]], 0.58); // prettier-ignore
  chalk([[-1.2, 9.1], [-1.2, 5.3], [1.7, 5.3]], 0.52); // prettier-ignore
  chalk([[-1.4, 8.75], [-1.2, 9.1], [-1, 8.75]], 0.54); // prettier-ignore
  chalk([[1.4, 5.5], [1.7, 5.3], [1.4, 5.1]], 0.54); // prettier-ignore
  chalk([[-1.2, 5.3], [1.3, 8.3]], 0.56, 0.035); // prettier-ignore
  for (const [x, y] of [[-0.6, 6.02], [0, 6.74], [0.6, 7.46]]) chalk(rect(x - 0.11, x + 0.11, y - 0.11, y + 0.11, (a, b) => [a, b]), 0.6); // prettier-ignore
  const law = [
    [
      [2.05, 7.2],
      [2.05, 8.4],
      [2.6, 8.4],
    ],
    [
      [2.05, 7.85],
      [2.45, 7.85],
    ],
    [
      [2.75, 7.6],
      [3.05, 7.6],
    ],
    [
      [2.75, 7.95],
      [3.05, 7.95],
    ],
    [
      [3.25, 7.2],
      [3.25, 8.4],
    ],
    [
      [3.65, 8.05],
      [3.25, 7.65],
      [3.68, 7.2],
    ],
    [
      [3.85, 7.2],
      [4.2, 8.2],
      [4.5, 7.2],
      [3.85, 7.2],
    ],
    [
      [4.62, 7.35],
      [4.82, 8.2],
      [4.74, 8.4],
      [4.66, 8.2],
      [4.68, 7.3],
      [4.85, 7.25],
    ],
  ];
  law.forEach((points, i) => chalk(points, 0.6 + i * 0.008, 0.035));
  chalk([[2.3, 6.4], [4.4, 6.4]], 0.64); // prettier-ignore
  chalk([[2.3, 6], [3.7, 6]], 0.65); // prettier-ignore

  // ---- Clock over the cabinet
  const dial = Array.from({ length: 19 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  });
  for (const r of [0.85, 0.7]) walls.line(dial.map(([c, d]) => [7.2 + r * c, 9.6 + r * d, -Z + 0.15]), 0.44, thin); // prettier-ignore
  walls.line([[7.2, 10.1, -Z + 0.15], [7.2, 9.6, -Z + 0.15], [7.55, 9.4, -Z + 0.15]], 0.5, thin); // prettier-ignore

  // ---- Windows with a deep frame, four panes, a sill and handles
  const left = (x) => (z, y) => [x, y, z];
  for (const z of [-6.8, 0.4]) {
    const near = left(-X + 0.1);
    walls.line(rect(z, z + 5.6, 4, 9.8, near), 0.32);
    walls.line(rect(z + 0.3, z + 2.7, 4.3, 9.5, near), 0.35, thin);
    walls.line(rect(z + 2.9, z + 5.3, 4.3, 9.5, near), 0.36, thin);
    for (const a of [z + 0.3, z + 2.9]) walls.line([near(a, 7.7), near(a + 2.4, 7.7)], 0.38, thin); // prettier-ignore
    for (const a of [z + 2.45, z + 3.15]) walls.line([near(a, 6.3), near(a, 6.9)], 0.42, 0.045); // prettier-ignore
    walls.block(-X + 0.05, -X + 0.8, 3.7, 4, z - 0.3, z + 5.9, 0.4, 0.035);
  }
  // ---- Door with a window and a handle
  const right = left(X - 0.1);
  walls.line([right(8.2, 0), right(8.2, 8.9), right(3, 8.9), right(3, 0)], 0.36);
  walls.line([right(7.8, 0), right(7.8, 8.5), right(3.4, 8.5), right(3.4, 0)], 0.38, thin);
  walls.line(rect(4.3, 6.9, 5.2, 7.7, right), 0.42, thin);
  walls.line(rect(4.3, 6.9, 1, 3.6, right), 0.43, thin);
  walls.line([right(7.4, 4.3), right(6.8, 4.3)], 0.45, 0.06);

  // ---- Furniture
  function table(x0, x1, z0, z1, height, low, order) {
    const it = pen(height, low);
    it.block(x0, x1, height - 0.32, height, z0, z1, order);
    const inset = 0.35;
    for (const x of [x0 + inset, x1 - inset - 0.3])
      for (const z of [z0 + inset, z1 - inset - 0.3])
        it.block(x, x + 0.3, 0, height - 0.32, z, z + 0.3, order + 0.06, thin);
    // Rail for the feet, and a drawer under the top.
    const y = height * 0.24;
    it.line([[x0 + inset + 0.15, y, z0 + 0.65], [x0 + inset + 0.15, y, z1 - 0.65]], order + 0.1, 0.035); // prettier-ignore
    it.line([[x1 - inset - 0.15, y, z0 + 0.65], [x1 - inset - 0.15, y, z1 - 0.65]], order + 0.1, 0.035); // prettier-ignore
    it.line([[x0 + inset + 0.15, y, (z0 + z1) / 2], [x1 - inset - 0.15, y, (z0 + z1) / 2]], order + 0.11, 0.035); // prettier-ignore
    const middle = (x0 + x1) / 2;
    it.block(middle - 1.5, middle + 1.5, height - 1.15, height - 0.32, z1 - 0.9, z1 - 0.12, order + 0.1, thin);
    it.line([[middle - 0.4, height - 0.75, z1 - 0.1], [middle + 0.4, height - 0.75, z1 - 0.1]], order + 0.12, 0.05); // prettier-ignore
    return it;
  }
  function stool(it, x, z, order) {
    it.turned(x, 0, z, [[0.82, 2.05, true], [0.82, 2.3, true], [0.001, 2.3]], order); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const [c, d] = [Math.cos(a), Math.sin(a)];
      it.line([[x + 0.55 * c, 2.05, z + 0.55 * d], [x + 0.85 * c, 0, z + 0.85 * d]], order + 0.03, 0.035); // prettier-ignore
    }
    it.circle(x, 0.75, z, 0.74, order + 0.05, thin, 12);
  }

  // ---- Apparatus. Each stands on a table top at height y.
  const beaker = (it, x, y, z, order, r = 0.5, h = 1.15) => {
    it.turned(x, y, z, [[r, 0, true], [r, h], [r * 1.1, h + 0.06, true]], order); // prettier-ignore
    it.circle(x, y + h * 0.55, z, r, order + 0.04, 0.022);
  };
  const flask = (it, x, y, z, order, k = 1) => {
    it.turned(x, y, z, [[0.72 * k, 0, true], [0.72 * k, 0.12 * k], [0.24 * k, 1.15 * k], [0.24 * k, 1.65 * k], [0.32 * k, 1.72 * k, true]], order); // prettier-ignore
    it.circle(x, y + 0.5 * k, z, 0.55 * k, order + 0.04, 0.022);
  };
  const roundFlask = (it, x, y, z, order) => {
    const body = Array.from({ length: 9 }, (_, i) => {
      const a = -Math.PI / 2 + (i / 8) * (Math.PI * 0.87);
      return [Math.max(0.05, 0.62 * Math.cos(a)), 0.72 + 0.62 * Math.sin(a)];
    });
    it.turned(x, y, z, [...body, [0.18, 2], [0.25, 2.06, true]], order);
    it.circle(x, y + 0.75, z, 0.62, order + 0.04, 0.022);
  };
  const cylinderGlass = (it, x, y, z, order) => {
    it.turned(x, y, z, [[0.45, 0, true], [0.45, 0.1, true], [0.24, 0.12], [0.24, 2.3], [0.29, 2.36, true]], order); // prettier-ignore
    for (let i = 1; i < 7; i++) it.line([[x - 0.1, y + 0.3 * i, z + 0.24], [x + 0.12, y + 0.3 * i, z + 0.21]], order + 0.05, 0.02); // prettier-ignore
  };
  /** Clamp stand. What hangs from it: a pendulum, or a spring with weights beside a ruler. */
  const stand = (it, x, y, z, order, load) => {
    it.block(x - 0.9, x + 0.9, y, y + 0.16, z - 0.6, z + 0.6, order, 0.035);
    it.line([[x - 0.5, y + 0.16, z], [x - 0.5, y + 4, z]], order + 0.03, 0.06); // prettier-ignore
    it.line([[x - 0.75, y + 3.6, z], [x + 1.15, y + 3.6, z]], order + 0.05, 0.045); // prettier-ignore
    it.block(x - 0.68, x - 0.32, y + 3.42, y + 3.78, z - 0.18, z + 0.18, order + 0.05, thin);
    const hx = x + 0.95;
    if (load === 'pendulum') {
      it.line([[hx, y + 3.6, z], [hx + 0.55, y + 1.45, z]], order + 0.08, thin); // prettier-ignore
      it.line([[hx, y + 3.6, z], [hx, y + 1.4, z]], order + 0.09, 0.014); // prettier-ignore
      const ball = Array.from({ length: 9 }, (_, i) => {
        const a = -Math.PI / 2 + (i / 8) * Math.PI;
        return [Math.max(0.001, 0.34 * Math.cos(a)), 0.34 * Math.sin(a)];
      });
      it.turned(hx + 0.62, y + 1.15, z, ball, order + 0.1);
    } else {
      const coil = Array.from({ length: 23 }, (_, i) => [hx + (i === 0 || i === 22 ? 0 : i % 2 ? 0.2 : -0.2), y + 3.5 - i * 0.075, z]); // prettier-ignore
      it.line(coil, order + 0.07, 0.024);
      it.line([[hx, y + 1.85, z], [hx, y + 1.5, z]], order + 0.09, thin); // prettier-ignore
      for (const h of [1.2, 0.9]) it.turned(hx, y + h, z, [[0.32, 0, true], [0.32, 0.26, true]], order + 0.1); // prettier-ignore
      it.line(rect(x + 0.1, x + 0.42, y + 0.3, y + 3.4, back(z)), order + 0.08, 0.024);
      for (let i = 1; i < 10; i++) it.line([[x + 0.42, y + 0.3 + i * 0.31, z], [x + (i % 5 ? 0.3 : 0.2), y + 0.3 + i * 0.31, z]], order + 0.1, 0.018); // prettier-ignore
    }
  };
  const tubes = (it, x, y, z, order) => {
    for (const h of [0.35, 1]) it.block(x - 1.1, x + 1.1, y + h, y + h + 0.1, z - 0.25, z + 0.25, order, thin); // prettier-ignore
    for (const q of [-1.1, 1.1]) it.line([[x + q, y, z - 0.25], [x + q, y + 1.1, z - 0.25], [x + q, y + 1.1, z + 0.25], [x + q, y, z + 0.25], [x + q, y, z - 0.25]], order + 0.02, 0.035); // prettier-ignore
    for (const q of [-0.7, -0.23, 0.24, 0.71]) it.turned(x + q, y + 0.2, z, [[0.02, 0], [0.14, 0.12], [0.14, 1.4], [0.18, 1.45, true]], order + 0.05, 0.024); // prettier-ignore
  };
  const microscope = (it, x, y, z, order) => {
    it.block(x - 0.6, x + 0.6, y, y + 0.2, z - 0.65, z + 0.75, order, 0.035);
    it.line([[x, y + 0.2, z - 0.4], [x, y + 1.1, z - 0.75], [x, y + 2, z - 0.55], [x, y + 2.35, z - 0.1]], order + 0.03, 0.09); // prettier-ignore
    it.block(x - 0.5, x + 0.5, y + 0.95, y + 1.05, z - 0.45, z + 0.5, order + 0.05, thin);
    it.line([[x - 0.17, y + 1.25, z + 0.3], [x - 0.17, y + 2.75, z - 0.35], [x + 0.17, y + 2.75, z - 0.35], [x + 0.17, y + 1.25, z + 0.3], [x - 0.17, y + 1.25, z + 0.3]], order + 0.07, 0.035); // prettier-ignore
    it.circle(x + 0.32, y + 0.75, z - 0.6, 0.2, order + 0.08, thin, 10);
  };
  const balance = (it, x, y, z, order) => {
    it.turned(x, y, z, [[0.7, 0, true], [0.7, 0.14, true], [0.1, 0.2], [0.07, 2.2]], order); // prettier-ignore
    it.line([[x - 1.35, y + 2.05, z], [x, y + 2.25, z], [x + 1.35, y + 2.05, z]], order + 0.04, 0.05); // prettier-ignore
    for (const q of [-1.35, 1.35]) {
      for (const s2 of [-0.45, 0.45]) it.line([[x + q, y + 2.05, z], [x + q + s2, y + 0.85, z]], order + 0.06, 0.022); // prettier-ignore
      it.turned(
        x + q,
        y + 0.68,
        z,
        [
          [0.2, 0],
          [0.5, 0.17, true],
        ],
        order + 0.07,
      );
    }
    it.block(x + 1.15, x + 1.5, y + 0.8, y + 1.2, z - 0.15, z + 0.15, order + 0.09, 0.024);
  };
  const meter = (it, x, y, z, order) => {
    it.block(x - 0.85, x + 0.85, y, y + 1.5, z - 0.5, z + 0.5, order, 0.035);
    const face = back(z + 0.52);
    it.line(rect(x - 0.65, x + 0.65, y + 0.65, y + 1.32, face), order + 0.04, 0.024);
    it.line([0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (0.82 - i * 0.107); return face(x + 0.5 * Math.cos(a), y + 0.62 + 0.55 * Math.sin(a)); }), order + 0.05, 0.02); // prettier-ignore
    it.line([face(x, y + 0.7), face(x + 0.25, y + 1.12)], order + 0.06, 0.024);
    for (const q of [-0.4, 0, 0.4]) it.line(dial.filter((_, i) => i % 2 === 0).map(([c, d]) => face(x + q + 0.13 * c, y + 0.33 + 0.13 * d)), order + 0.06, 0.022); // prettier-ignore
  };
  const slope = (it, x, y, z, order) => {
    const [w, h] = [3.3, 1.35];
    const wedge = [[0, 0], [w, 0], [w, h]]; // prettier-ignore
    for (const q of [-0.6, 0.6]) it.line([...wedge, wedge[0]].map(([a, b]) => [x + a, y + b, z + q]), order, 0.035); // prettier-ignore
    for (const [a, b] of wedge) it.line([[x + a, y + b, z - 0.6], [x + a, y + b, z + 0.6]], order + 0.03, 0.035); // prettier-ignore
    const solidOf = (points, depth, at) => {
      const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
      it.face(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), at, x, y, z - depth / 2);
    };
    solidOf(wedge, 1.2, order);
    // The cart: only the side that faces the room shows its wheels.
    const on = (u, v) => [(u * w - v * h) / 3.565, (u * h + v * w) / 3.565];
    const body = [on(1.35, 0.32), on(2.75, 0.32), on(2.75, 0.95), on(1.35, 0.95)];
    solidOf(body, 0.8, order + 0.06);
    for (const q of [-0.4, 0.4]) it.line([...body, body[0]].map(([a, b]) => [x + a, y + b, z + q]), order + 0.06, thin); // prettier-ignore
    for (const [a, b] of body) it.line([[x + a, y + b, z - 0.4], [x + a, y + b, z + 0.4]], order + 0.08, thin); // prettier-ignore
    for (const u of [1.7, 2.4]) for (const r of [0.27, 0.08]) it.line(dial.filter((_, i) => i % 2 === 0).map(([c, d]) => { const [a, b] = on(u + r * c, 0.28 + r * d); return [x + a, y + b, z + 0.46]; }), order + 0.09, 0.028); // prettier-ignore
  };
  const notebook = (it, x, y, z, order) => {
    it.line([[x - 0.8, y + 0.05, z - 0.55], [x + 0.8, y + 0.05, z - 0.55], [x + 0.8, y + 0.05, z + 0.55], [x - 0.8, y + 0.05, z + 0.55], [x - 0.8, y + 0.05, z - 0.55]], order, 0.03); // prettier-ignore
    it.line([[x, y + 0.05, z - 0.55], [x, y + 0.05, z + 0.55]], order + 0.02, 0.024); // prettier-ignore
    for (const q of [-0.25, 0, 0.25]) for (const a of [-0.65, 0.15]) it.line([[x + a, y + 0.05, z + q], [x + a + 0.5, y + 0.05, z + q]], order + 0.04, 0.018); // prettier-ignore
  };

  const bench1 = table(-14, -4.8, -7.3, -1.6, 4, 3.5, 0.42);
  stand(bench1, -11.4, 4, -5.2, 0.62, 'pendulum');
  microscope(bench1, -7.7, 4, -4.6, 0.66);
  notebook(bench1, -12.3, 4, -2.8, 0.72);
  const bench2 = table(-3.8, 5.4, -7.3, -1.6, 4, 3.5, 0.44);
  stand(bench2, -1.6, 4, -5.2, 0.64, 'spring');
  tubes(bench2, 2.8, 4, -4.4, 0.68);
  beaker(bench2, 0.6, 4, -2.7, 0.74, 0.42, 0.9);

  const front1 = table(-14.2, -7.6, 2.2, 6.9, 4, 1.5, 0.5);
  balance(front1, -11.7, 4, 3.6, 0.7);
  flask(front1, -8.7, 4, 3.6, 0.74, 0.9);
  notebook(front1, -9.6, 4, 5.7, 0.78);
  const front2 = table(-6.4, 0.6, 2.2, 6.9, 4, 1.4, 0.54);
  slope(front2, -5.6, 4, 3.7, 0.72);
  cylinderGlass(front2, -0.6, 4, 3.4, 0.78);
  notebook(front2, -2, 4, 5.8, 0.8);
  const front3 = table(2.2, 9.6, 2.2, 6.9, 4, 0.4, 0.58);
  meter(front3, 3.8, 4, 3.6, 0.74);
  roundFlask(front3, 6.2, 4, 3.6, 0.78);
  beaker(front3, 8, 4, 3.6, 0.8);
  notebook(front3, 7.2, 4, 5.8, 0.82);

  const stools = pen(2.3, 0.3);
  for (const x of [-12.5, -9.3, -4.6, -1.3, 4.1, 7.6]) stool(stools, x, 8.6, 0.62);
  stool(stools, 12.2, 5.6, 0.7);
  stool(stools, 12.2, 0.4, 0.72);

  // ---- Cabinet with glass doors, shelves and what stands on them
  const cabinet = pen(8.4, 1.6);
  const [c0, c1, cz] = [6.9, 13.9, -4.6];
  const front = back(cz + 0.02);
  cabinet.block(c0, c1, 0, 8.4, -9.4, cz, 0.46);
  cabinet.line([front(c0, 2.7), front(c1, 2.7)], 0.56, 0.035);
  for (const [a, b] of [
    [c0, (c0 + c1) / 2],
    [(c0 + c1) / 2, c1],
  ]) {
    cabinet.line(rect(a + 0.22, b - 0.15, 3, 8.1, front), 0.58, thin);
    cabinet.line(rect(a + 0.22, b - 0.15, 0.4, 2.45, front), 0.59, thin);
  }
  cabinet.line([front((c0 + c1) / 2, 0), front((c0 + c1) / 2, 8.4)], 0.57, 0.035);
  for (const q of [-0.32, 0.32]) {
    cabinet.line([front((c0 + c1) / 2 + q, 5), front((c0 + c1) / 2 + q, 5.9)], 0.62, 0.05);
    cabinet.line([front((c0 + c1) / 2 + q, 1.3), front((c0 + c1) / 2 + q, 1.8)], 0.62, 0.05);
  }
  for (const y of [4.7, 6.4]) for (const [a, b] of [[c0 + 0.22, 10.25], [10.55, c1 - 0.15]]) cabinet.line([front(a, y), front(b, y)], 0.62, thin); // prettier-ignore
  const seen = (points, order) => cabinet.line(points.map(([x, y]) => front(x, y)), order, 0.022); // prettier-ignore
  const bottle = (x, y, k = 1) => seen([[x - 0.28 * k, y], [x + 0.28 * k, y], [x + 0.28 * k, y + 0.75 * k], [x + 0.1 * k, y + 0.95 * k], [x + 0.1 * k, y + 1.2 * k], [x - 0.1 * k, y + 1.2 * k], [x - 0.1 * k, y + 0.95 * k], [x - 0.28 * k, y + 0.75 * k], [x - 0.28 * k, y]], 0.7); // prettier-ignore
  const cone = (x, y, k = 1) => seen([[x - 0.45 * k, y], [x + 0.45 * k, y], [x + 0.13 * k, y + 0.8 * k], [x + 0.13 * k, y + 1.15 * k], [x - 0.13 * k, y + 1.15 * k], [x - 0.13 * k, y + 0.8 * k], [x - 0.45 * k, y]], 0.72); // prettier-ignore
  const crate = (x0, x1, y, h) =>
    seen(
      rect(x0, x1, y, y + h, (a, b) => [a, b]),
      0.74,
    );
  for (const x of [7.6, 8.35, 9.1]) bottle(x, 6.4);
  cone(7.8, 4.7);
  cone(9.2, 4.7, 0.9);
  crate(7.3, 8.6, 3, 1.1);
  bottle(9.2, 3, 0.9);
  crate(10.8, 11.9, 6.4, 0.9);
  cone(12.9, 6.4);
  bottle(11.1, 4.7);
  bottle(11.8, 4.7, 0.8);
  crate(12.4, 13.4, 4.7, 1.2);
  for (let i = 0; i < 7; i++) crate(10.8 + i * 0.36, 11.16 + i * 0.36, 3, 1.35);
  // On top of the cabinet: two boxes.
  cabinet.block(7.6, 9.9, 8.4, 9.3, -8.4, -6, 0.7, 0.035);
  cabinet.block(11, 12.6, 8.4, 9.7, -8.2, -6.2, 0.72, 0.035);

  // One instanced mesh per solid and weight keeps the drawing at a dozen or so draw calls.
  const batches = [];
  for (const { holder, own } of solids)
    for (const heavy of [true, false]) {
      const items = own.filter((item) => item.radius > 0.08 === heavy);
      if (!items.length) continue;
      const mesh = new THREE.InstancedMesh(geometry, heavy ? strong : material, items.length);
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      holder.add(mesh);
      batches.push({ mesh, items });
    }

  const latest = Math.max(...lines.map((line) => line.order));
  const matrix = new THREE.Matrix4();
  const size = new THREE.Vector3();
  let drawn = -1;
  return {
    group,
    /** draw 0–1 traces the lines, sink 0–1 lowers the walls to the rim of the box, fade 0–1 removes them. */
    set({ draw, sink, fade }) {
      group.visible = draw > 0 && fade < 1;
      if (draw !== drawn) {
        drawn = draw;
        const reached = (order) => ease(clamp((draw * 1.3 - order / latest) / 0.3));
        for (const { mesh, items } of batches) {
          items.forEach(({ from, turn, length, radius, order }, i) => {
            const t = reached(order);
            const r = t > 0.001 ? radius : 0;
            mesh.setMatrixAt(i, matrix.compose(from, turn, size.set(r, Math.max(0.001, t * length), r)));
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
        for (const face of faces) face.visible = reached(face.userData.order) > 0.5;
      }
      for (const { holder, low } of solids) holder.scale.y = 1 + (low - 1) * sink;
      strong.opacity = 1 - fade;
      material.opacity = 0.86 * (1 - fade);
      strong.color.set('#ffffff').lerp(new THREE.Color('#0b2c7d'), sink);
      material.color.copy(strong.color);
    },
  };
}
