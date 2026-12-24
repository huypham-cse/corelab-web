// A school laboratory drawn in line, sized so that it stands exactly where the open kit box will be.
// Benches sit on the two carts, the cabinet on the hub, the front tables on the bags and the strips.
import { THREE } from './parts.js';
import { clamp, ease } from './stage.js';

const X = 14.85;
const Z = 9.85;
const WALL = 11;

export function roomDrawing() {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true });
  const strong = material.clone();
  const geometry = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const up = new THREE.Vector3(0, 1, 0);
  const lines = [];
  // Each solid shrinks from its height in the room to the height of the kit part below it.
  const solids = [];
  function solid(height, low) {
    const holder = new THREE.Group();
    group.add(holder);
    solids.push({ holder, low: low / height });
    return (points, order, radius = 0.05) => {
      for (let i = 1; i < points.length; i++) {
        const from = new THREE.Vector3(...points[i - 1]);
        const step = new THREE.Vector3(...points[i]).sub(from);
        const mesh = new THREE.Mesh(geometry, radius > 0.06 ? strong : material);
        mesh.position.copy(from);
        mesh.quaternion.setFromUnitVectors(up, step.clone().normalize());
        mesh.userData = { length: step.length(), radius, order: order + i * 0.02 };
        holder.add(mesh);
        lines.push(mesh);
      }
    };
  }
  const walls = solid(WALL, 5);
  walls([[-X, 0, Z], [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]], 0, 0.085); // prettier-ignore
  walls([[-X, 0, Z], [-X, WALL, Z], [-X, WALL, -Z], [X, WALL, -Z], [X, WALL, Z], [X, 0, Z]], 0.12, 0.085); // prettier-ignore
  for (const x of [-X, X]) walls([[x, 0, -Z], [x, WALL, -Z]], 0.14, 0.085); // prettier-ignore
  const frame = (a, b, at) => [at(a[0], a[1]), at(b[0], a[1]), at(b[0], b[1]), at(a[0], b[1]), at(a[0], a[1])];
  walls(
    frame([-9, 4.2], [5, 9.4], (x, y) => [x, y, -Z]),
    0.3,
  ); // blackboard
  walls([[-9, 3.8, -Z + 0.5], [5, 3.8, -Z + 0.5]], 0.36); // prettier-ignore
  for (const z of [-6.5, 0.5]) {
    walls(
      frame([z, 4.2], [z + 5, 9.4], (a, y) => [-X, y, a]),
      0.34,
    );
    walls([[-X, 4.2, z + 2.5], [-X, 9.4, z + 2.5]], 0.38); // prettier-ignore
  }
  walls([[X, 0, 7.6], [X, 8.4, 7.6], [X, 8.4, 3.4], [X, 0, 3.4]], 0.36); // prettier-ignore

  function table(x0, x1, z0, z1, height, low, order) {
    const line = solid(height, low);
    line([[x0, height, z0], [x1, height, z0], [x1, height, z1], [x0, height, z1], [x0, height, z0]], order); // prettier-ignore
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) line([[x, 0, z], [x, height, z]], order + 0.08); // prettier-ignore
    return line;
  }
  function stool(line, x, z, order, height = 2) {
    const round = Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return [x + 0.75 * Math.cos(a), height, z + 0.75 * Math.sin(a)];
    });
    line(round, order, 0.04);
    line([[x, 0, z], [x, height, z]], order, 0.04); // prettier-ignore
  }
  for (const x of [-9.4, 0.8]) {
    const line = table(x - 4.6, x + 4.6, -7.3, -1.6, 4, 3.5, 0.42);
    // A stand with something hanging from it: the experiment is already there.
    line([[x - 1.4, 4, -5], [x + 1.4, 4, -5]], 0.6, 0.04); // prettier-ignore
    line([[x, 4, -5], [x, 7.4, -5], [x + 1.7, 7.4, -5], [x + 1.7, 5.4, -5]], 0.62, 0.04); // prettier-ignore
  }
  table(-14.2, -7.6, 3, 8.6, 4, 1.5, 0.5);
  table(-6.4, 0.6, 3.6, 8.6, 4, 1.4, 0.54);
  table(2.2, 9.6, 3.6, 8.6, 4, 0.4, 0.58);
  const stools = solid(2, 0.3);
  for (const x of [-12.5, -9.3, -4.6, -1.3, 4, 7.6]) stool(stools, x, 1.6, 0.6);
  const cabinet = table(6.6, 13.8, -9.2, -4.2, 8.4, 1.6, 0.46);
  cabinet([[10.2, 0, -4.2], [10.2, 8.4, -4.2]], 0.6); // prettier-ignore
  for (const y of [2.8, 5.6]) cabinet([[6.6, y, -4.2], [13.8, y, -4.2]], 0.62, 0.04); // prettier-ignore

  const latest = Math.max(...lines.map((line) => line.userData.order));
  return {
    group,
    /** draw 0–1 traces the lines, sink 0–1 lowers the walls to the rim of the box, fade 0–1 removes them. */
    set({ draw, sink, fade }) {
      group.visible = draw > 0 && fade < 1;
      for (const mesh of lines) {
        const { order, length, radius } = mesh.userData;
        const t = ease(clamp((draw * 1.3 - (order / latest) * 1) / 0.3));
        mesh.visible = t > 0.001;
        mesh.scale.set(radius, Math.max(0.001, t * length), radius);
      }
      for (const { holder, low } of solids) holder.scale.y = 1 + (low - 1) * sink;
      strong.opacity = 1 - fade;
      material.opacity = 0.8 * (1 - fade);
      strong.color.set('#ffffff').lerp(new THREE.Color('#0b2c7d'), sink);
      material.color.copy(strong.color);
    },
  };
}
