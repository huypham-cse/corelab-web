// CoreLab kit parts, ported from the project's own 3D model ("Mô hình 3D hộp kit CoreLab hoàn thiện").
// One unit is one centimetre. Sizes, colours and construction follow that model; materials are refined.
import * as THREE from 'three';

export const CART = { length: 10, width: 6, height: 3, clearance: 0.5, wheel: 1.5, board: 0.3 };
export const C_POINT = 18.31; // Height of point C when the box stands on its long edge.
const { length: L, width: W, board: D, clearance: GAM, wheel: RW } = CART;
const HO = 1;
const XO = 3;
const XI = 2;
const CAP = 1.2;
const AXLE = 10.5;
const STRAW = 6.8;
const TRACK = 4.17;

const loader = new THREE.TextureLoader();
const assetBase = new URL('./assets/kit/', document.baseURI).href;
export const pending = [];
const textureCallbacks = new Set();
export const whenTextureLoads = (callback) => textureCallbacks.add(callback);
const prints = {};
export function print(name) {
  if (!prints[name]) {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.62, envMapIntensity: 0.6 });
    pending.push(
      new Promise((resolve) => {
        const texture = loader.load(
          assetBase + name + '.webp',
          () => {
            for (const callback of textureCallbacks) callback();
            resolve();
          },
          undefined,
          resolve,
        );
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        material.map = texture;
      }),
    );
    prints[name] = material;
  }
  return prints[name];
}

function canvasTexture(width, height, draw, repeat = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
// Deterministic noise keeps rendered stills identical between runs.
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const fibres = canvasTexture(
  512,
  512,
  (c, w, h) => {
    c.fillStyle = '#f7f3ee';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = random() * w;
      const y = random() * h;
      const angle = random() * Math.PI;
      const size = 3 + random() * 12;
      c.strokeStyle = random() > 0.5 ? 'rgba(90,55,20,.07)' : 'rgba(255,255,255,.16)';
      c.lineWidth = 0.6 + random();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size * 0.4);
      c.stroke();
    }
  },
  true,
);
// The cut edge of corrugated board: two liners with the wave between them.
const flutes = canvasTexture(
  128,
  64,
  (c, w, h) => {
    c.fillStyle = '#8f6a40';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e3bd8c';
    c.lineWidth = 9;
    c.beginPath();
    for (let x = -4; x <= w + 4; x += 2) c.lineTo(x, h / 2 + Math.cos((x / w) * Math.PI * 2) * h * 0.3);
    c.stroke();
    c.fillStyle = '#dcb281';
    c.fillRect(0, 0, w, 9);
    c.fillRect(0, h - 9, w, 9);
  },
  true,
);

const standard = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...options });
export const materials = {
  kraft: standard('#cba578', { map: fibres, roughness: 0.92 }),
  kraftDark: standard('#b98f62', { map: fibres, roughness: 0.94 }),
  edge: standard('#f2ddc2', { map: flutes, roughness: 0.95 }),
  wood: standard('#e8c890', { roughness: 0.7 }),
  straw: standard('#e0483c', { roughness: 0.35 }),
  cap: standard('#1e5aa8', { roughness: 0.38 }),
  white: standard('#ffffff', { roughness: 0.55 }),
  paper: standard('#fbfcfe', { roughness: 0.85 }),
  steel: standard('#c9d0da', { metalness: 0.7, roughness: 0.34, envMapIntensity: 1.7 }),
  wire: standard('#7d899c', { metalness: 0.8, roughness: 0.3 }),
  navy: standard('#14306a', { roughness: 0.5 }),
  ink: standard('#10264f', { roughness: 0.4 }),
  pin: standard('#d9481c', { roughness: 0.3 }),
  rubber: standard('#e08e00', { roughness: 0.55 }),
  thread: standard('#7a5230', { roughness: 0.9 }),
  black: standard('#14161c', { side: THREE.DoubleSide, roughness: 0.6 }),
  redLine: standard('#c8380f', { roughness: 0.6 }),
  foam: standard('#eef1f6', { roughness: 0.9 }),
  bag: standard('#9aa7b8', {
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    roughness: 0.15,
  }),
  acrylic: standard('#a9cdf0', { transparent: true, opacity: 0.34, roughness: 0.15 }),
};

export function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = !(Array.isArray(material) ? material[0] : material).transparent;
  parent.add(mesh);
  return mesh;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cylinder = (r, h, segments = 28, r2 = r) => new THREE.CylinderGeometry(r, r2, h, segments);
const cylinderZ = (r, h) => cylinder(r, h).rotateX(Math.PI / 2);

// A corrugated board: flat faces show paper fibre, thin faces show the flutes, both at true scale.
function board(w, h, d, dark = false) {
  const geometry = box(w, h, d);
  const thin = Math.min(w, h, d);
  const uv = geometry.attributes.uv;
  const sizes = [
    [d, h, w],
    [d, h, w],
    [w, d, h],
    [w, d, h],
    [w, h, d],
    [w, h, d],
  ];
  const face = dark ? materials.kraftDark : materials.kraft;
  const list = sizes.map(([u, v], side) => {
    const isEdge = Math.min(u, v) === thin && Math.max(u, v) > thin * 2;
    const swap = isEdge && u < v;
    for (let i = side * 4; i < side * 4 + 4; i++) {
      const a = uv.getX(i);
      const b = uv.getY(i);
      if (swap) uv.setXY(i, (b * v) / 0.7, a);
      else if (isEdge) uv.setXY(i, (a * u) / 0.7, b);
      else uv.setXY(i, (a * u) / 14, (b * v) / 14);
    }
    return isEdge ? materials.edge : face;
  });
  return [geometry, list];
}
export const addBoard = (parent, [w, h, d], x, y, z, dark) => add(parent, ...board(w, h, d, dark), x, y, z);

export function plane(parent, material, w, h, x, y, z, rx = -Math.PI / 2, ry = 0) {
  const mesh = add(parent, new THREE.PlaneGeometry(w, h), material, x, y, z);
  mesh.rotation.set(rx, ry, 0);
  mesh.castShadow = false;
  return mesh;
}

const hexagon = new THREE.Shape();
for (let i = 0; i < 6; i++) {
  const a = (i * Math.PI) / 3;
  hexagon[i ? 'lineTo' : 'moveTo'](0.72 * Math.cos(a), 0.72 * Math.sin(a));
}
hexagon.closePath();
hexagon.holes.push(new THREE.Path().absarc(0, 0, 0.4, 0, Math.PI * 2, true));
const nutGeometry = new THREE.ExtrudeGeometry(hexagon, {
  depth: 0.54,
  bevelEnabled: true,
  bevelSize: 0.03,
  bevelThickness: 0.04,
  bevelSegments: 2,
  curveSegments: 18,
})
  .rotateX(-Math.PI / 2)
  .translate(0, 0.04, 0);
export const NUT_HEIGHT = 0.62;
export const nut = (parent, x, y, z) => add(parent, nutGeometry, materials.steel, x, y, z);

const capShape = new THREE.Shape();
for (let i = 0; i <= 120; i++) {
  const a = (i / 60) * Math.PI;
  const r = RW - (i % 2 ? 0.06 : 0) - 0.03;
  capShape[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a));
}
const capGeometry = new THREE.ExtrudeGeometry(capShape, {
  depth: CAP - 0.08,
  bevelEnabled: true,
  bevelSize: 0.03,
  bevelThickness: 0.04,
  bevelSegments: 1,
}).translate(0, 0, -CAP / 2 + 0.04);
export function bottleCap(parent, x, y, z) {
  const cap = add(parent, capGeometry, materials.cap, x, y, z);
  cap.rotation.x = Math.PI / 2;
  return cap;
}

const wallUV = {
  generateTopUV: (geometry, vertices, a, b, c) =>
    [a, b, c].map((i) => new THREE.Vector2(vertices[i * 3] / 14, vertices[i * 3 + 1] / 14)),
  generateSideWallUV: (geometry, vertices, a, b, c, d) => {
    const horizontal = Math.abs(vertices[a * 3 + 1] - vertices[b * 3 + 1]) < 0.01;
    return [a, b, c, d].map(
      (i) => new THREE.Vector2(vertices[i * 3 + (horizontal ? 0 : 1)] / 0.7, vertices[i * 3 + 2] / D),
    );
  },
};
function cartWall(length, height, holes) {
  const shape = new THREE.Shape();
  shape.moveTo(0.01, 0);
  shape.lineTo(length - 0.01, 0);
  shape.lineTo(length - 0.01, height);
  shape.lineTo(0.01, height);
  shape.closePath();
  for (const [u, v, r] of holes) shape.holes.push(new THREE.Path().absellipse(u, v, r, r, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(shape, {
    depth: D,
    bevelEnabled: false,
    curveSegments: 18,
    UVGenerator: wallUV,
  }).translate(0, 0, -D);
}
function axle() {
  const group = new THREE.Group();
  add(group, cylinderZ(0.3, STRAW), materials.straw);
  const spin = new THREE.Group();
  group.add(spin);
  add(spin, cylinderZ(0.15, AXLE), materials.wood);
  for (const side of [-1, 1]) {
    const wheel = new THREE.Group();
    wheel.position.z = side * TRACK;
    spin.add(wheel);
    add(wheel, capGeometry, materials.cap);
    // The raised rim of a real bottle cap, and the painted line that makes rotation visible.
    const rim = add(wheel, new THREE.TorusGeometry(1.12, 0.05, 6, 36), materials.cap, 0, 0, side * (CAP / 2 + 0.01));
    rim.castShadow = false;
    add(wheel, box(0.2, 0.95, 0.05), materials.white, 0, 0.72, side * (CAP / 2 + 0.03)).castShadow = false;
    add(wheel, cylinderZ(0.27, 0.25), materials.white, 0, 0, side * (CAP / 2 + 0.14));
  }
  return { group, spin };
}
/** The rolling cart. `label` prints a number on both long walls. */
export function cart({ label } = {}) {
  const group = new THREE.Group();
  const halfL = L / 2;
  const holes = [
    [halfL - XO, HO, 0.33],
    [halfL + XO, HO, 0.33],
  ];
  const inner = [
    [halfL - XI, HO, 0.33],
    [halfL + XI, HO, 0.33],
  ];
  const shell = new THREE.Group();
  shell.position.y = GAM;
  group.add(shell);
  const wall = (length, list, x, z, turn, dark) => {
    const mesh = add(
      shell,
      cartWall(length, CART.height, list),
      [dark ? materials.kraftDark : materials.kraft, materials.edge],
      x,
      0,
      z,
    );
    mesh.rotation.y = turn;
    return mesh;
  };
  wall(L, holes, -halfL, W / 2, 0);
  wall(L, [...holes, ...inner], halfL, -W / 2, Math.PI);
  wall(W - 2 * D, [], halfL, W / 2 - D, Math.PI / 2, true);
  wall(W - 2 * D, [], -halfL, -W / 2 + D, -Math.PI / 2, true);
  addBoard(shell, [L - 2 * D, D, W - 2 * D], 0, D / 2, 0, true);
  // Orange rings mark holes 3 and 7, as in the handbook.
  for (const x of [-XI, XI]) {
    const ring = add(shell, new THREE.TorusGeometry(0.36, 0.045, 8, 28), standard('#f08a1c'), x, HO, -W / 2 - 0.01);
    ring.castShadow = false;
  }
  for (const z of [W / 2 + 0.012, -W / 2 - 0.012])
    add(shell, box(0.12, CART.height - 0.04, 0.02), materials.redLine, 0, CART.height / 2, z).castShadow = false;
  if (label) {
    const texture = canvasTexture(128, 128, (c) => {
      c.fillStyle = '#0b2c7d';
      c.font = '800 104px "Montserrat Variable", Montserrat, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, 64, 70);
    });
    const decal = new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.9 });
    plane(shell, decal, 1.5, 1.5, -1.3, 2.1, W / 2 + 0.02, 0);
  }
  const axles = [-1, 1].map((side) => {
    const part = axle();
    group.add(part.group);
    return { ...part, side };
  });
  const nuts = [-1, 0, 1].map((i) => nut(group, i * 1.55, GAM + D + 0.01, 0));
  return {
    group,
    /** steer: 0 straight, 1 axles aimed at the pivot. travel: distance rolled towards +x, in cm. */
    set({ steer = 0, travel = 0, nuts: count = 0 } = {}) {
      const near = XO - (XO - XI) * steer;
      for (const { group: g, spin, side } of axles) {
        g.position.set((side * (XO + near)) / 2, GAM + HO, 0);
        g.rotation.y = Math.atan2(side * (XO - near), W);
        spin.rotation.z = -travel / RW;
      }
      nuts.forEach((mesh, i) => (mesh.visible = i < count));
    },
  };
}

/** Where a pin sits when it is pushed in until its head touches the box. */
export const PIN_FLUSH = -1.1;
export function pushPin() {
  const group = new THREE.Group();
  add(group, cylinderZ(0.05, 2), materials.wire, 0, 0, 0.2);
  add(group, cylinderZ(0.42, 0.16), materials.pin, 0, 0, 1.2);
  const grip = add(group, cylinder(0.24, 0.6, 24, 0.34).rotateX(Math.PI / 2), materials.pin, 0, 0, 1.55);
  grip.castShadow = true;
  add(group, cylinderZ(0.36, 0.1), materials.pin, 0, 0, 1.88);
  return group;
}
/** A strand that can be stretched between two points. */
export function strand(material, radius = 0.09) {
  const mesh = new THREE.Mesh(cylinder(1, 1, 10), material);
  mesh.castShadow = true;
  const up = new THREE.Vector3(0, 1, 0);
  const direction = new THREE.Vector3();
  mesh.userData.stretch = (a, b, r = radius) => {
    direction.subVectors(b, a);
    const length = direction.length();
    mesh.position.addVectors(a, b).multiplyScalar(0.5);
    mesh.scale.set(r, length, r);
    mesh.quaternion.setFromUnitVectors(up, direction.divideScalar(length));
  };
  return mesh;
}
export const ring = (material, radius, tube) => {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 28), material);
  mesh.castShadow = true;
  return mesh;
};
const hookPoints = [];
for (let i = 0; i <= 40; i++) {
  const t = i / 40;
  const upper = t < 0.5;
  const a = upper ? Math.PI * (1.15 - t * 2 * 1.65) : Math.PI * (0.5 + (t - 0.5) * 2 * 1.65);
  hookPoints.push(new THREE.Vector3(0.42 * Math.cos(a), (upper ? 0.55 : -0.55) + 0.55 * Math.sin(a), 0));
}
const hookGeometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hookPoints), 60, 0.06, 8);
export const sHook = () => {
  const mesh = new THREE.Mesh(hookGeometry, materials.wire);
  mesh.castShadow = true;
  return mesh;
};
/** Nuts threaded on a short string below a hook. The origin is the top of the hook. */
export function hangingLoad(max) {
  const group = new THREE.Group();
  const hook = sHook();
  hook.position.y = -1;
  group.add(hook);
  const string = strand(materials.thread, 0.05);
  group.add(string);
  const nuts = Array.from({ length: max }, () => nut(group, 0, 0, 0));
  const a = new THREE.Vector3(0, -1.9, 0);
  const b = new THREE.Vector3();
  group.userData.setNuts = (count) => {
    nuts.forEach((mesh, i) => {
      mesh.visible = i < count;
      mesh.position.y = -2.35 - (i + 1) * NUT_HEIGHT;
      mesh.rotation.y = i * 0.37;
    });
    string.visible = count > 0;
    string.userData.stretch(a, b.set(0, -2.4 - count * NUT_HEIGHT, 0));
  };
  group.userData.setNuts(0);
  return group;
}
export function needle() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.85, 0);
  shape.lineTo(0, 0.32);
  shape.lineTo(0.85, 0);
  shape.lineTo(0, -0.32);
  shape.closePath();
  return new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false }), materials.black);
}

function rulerTexture(width, height, length, { margin, background, color = '#111', numbers = 1 }) {
  return canvasTexture(width, height, (c) => {
    if (background) {
      c.fillStyle = background;
      c.fillRect(0, 0, width, height);
    }
    const mm = (width - margin * 2) / (length * 10);
    c.fillStyle = c.strokeStyle = color;
    c.font = `700 ${Math.round(height * 0.24)}px "Montserrat Variable", Montserrat, sans-serif`;
    c.textAlign = 'center';
    for (let i = 0; i <= length * 10; i++) {
      c.lineWidth = i % 10 ? 2 : 4;
      c.beginPath();
      c.moveTo(margin + i * mm, 0);
      c.lineTo(margin + i * mm, height * (i % 10 ? (i % 5 ? 0.06 : 0.1) : 0.14));
      c.stroke();
      if (i % (10 * numbers) === 0) c.fillText(String(i / 10), margin + i * mm, height * 0.78); // Below the numbers printed on the box.
    }
  });
}
/** The 20 cm plastic ruler of the kit. Its top edge is at y = 0, centred on mark 10. */
export function plasticRuler() {
  const group = new THREE.Group();
  add(group, box(21, 2.6, 0.14), materials.acrylic, 0, -1.3, 0);
  const face = new THREE.MeshStandardMaterial({
    map: rulerTexture(2100, 260, 20, { margin: 50, color: '#0b2c7d' }),
    transparent: true,
    roughness: 0.3,
  });
  plane(group, face, 21, 2.6, 0, -1.3, 0.08, 0);
  return group;
}
/** Paper measuring strip; the hole at 0 is the origin and the strip runs towards +x. */
export function measuringStrip() {
  const texture = canvasTexture(1330, 170, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 1330, 170);
    c.strokeStyle = c.fillStyle = '#111';
    c.lineWidth = 5;
    c.strokeRect(3, 3, 1324, 164);
    c.beginPath();
    c.arc(70, 85, 26, 0, 7);
    c.stroke();
    c.font = '700 44px "Montserrat Variable", Montserrat, sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i <= 120; i++) {
      c.lineWidth = i % 10 ? 2 : 4;
      c.beginPath();
      c.moveTo(70 + i * 10, 3);
      c.lineTo(70 + i * 10, i % 10 ? (i % 5 ? 22 : 34) : 50);
      if (i) c.stroke();
      if (i && i % 10 === 0) c.fillText(String(i / 10), 70 + i * 10, 110);
    }
  });
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(13.3, 1.7).translate(5.95, 0, 0), material);
  mesh.receiveShadow = true;
  return mesh;
}
export function protractor(radius = 3.4) {
  const size = 1024;
  const texture = canvasTexture(size, size / 2, (c) => {
    c.translate(size / 2, size / 2);
    c.strokeStyle = c.fillStyle = '#0b2c7d';
    c.beginPath();
    c.arc(0, 0, size / 2 - 4, Math.PI, 0);
    c.closePath();
    c.fillStyle = 'rgba(190,216,245,.72)';
    c.fill();
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = '#0b2c7d';
    c.font = '700 34px "Montserrat Variable", Montserrat, sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i <= 180; i++) {
      const a = Math.PI + (i * Math.PI) / 180;
      const inner = size / 2 - 4 - (i % 10 ? (i % 5 ? 14 : 24) : 38);
      c.lineWidth = i % 10 ? 1.5 : 3;
      c.beginPath();
      c.moveTo(Math.cos(a) * (size / 2 - 4), Math.sin(a) * (size / 2 - 4));
      c.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
      c.stroke();
      if (i % 30 === 0 && i % 180) {
        c.save();
        c.translate(Math.cos(a) * (inner - 34), Math.sin(a) * (inner - 34));
        c.rotate(a + Math.PI / 2);
        c.fillText(String(i), 0, 12);
        c.restore();
      }
    }
  });
  const material = new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.3 });
  return new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius).translate(0, radius / 2, 0), material);
}

/** Foam base board with the printed ruler. Its underside is at y = 0 and mark 14 at x = 0. */
export function baseBoard() {
  const group = new THREE.Group();
  add(group, box(28.5, 0.5, 18.5), materials.foam, 0, 0.25, 0);
  plane(group, print('base'), 28.5, 18.5, 0, 0.505, 0);
  return group;
}

/** The complete box with every item inside, and setters for each movement. */
export function kitBox({ contents = true } = {}) {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  root.add(shell);
  addBoard(shell, [30, 0.3, 20], 0, 0.15, 0);
  for (const q of [-1, 1]) {
    addBoard(shell, [30, 4.7, 0.3], 0, 2.65, q * 9.85);
    addBoard(shell, [0.3, 4.7, 19.4], q * 14.85, 2.65, 0);
  }
  plane(shell, print('front'), 29.4, 4.4, 0, 2.45, 10.012, 0);
  plane(shell, print('back'), 29.4, 4.4, 0, 2.45, -10.012, 0, Math.PI);
  plane(shell, print('side-right'), 19.4, 4.4, 15.012, 2.45, 0, 0, Math.PI / 2);
  plane(shell, print('side-left'), 19.4, 4.4, -15.012, 2.45, 0, 0, -Math.PI / 2);
  plane(shell, print('board'), 28, 18.4, 0, -0.012, 0, Math.PI / 2);
  const lid = new THREE.Group();
  lid.position.set(0, 5, -10);
  shell.add(lid);
  addBoard(lid, [30, 0.3, 20], 0, 0, 10);
  plane(lid, print('lid'), 29.4, 19.4, 0, 0.162, 10);
  if (contents) plane(lid, print('lid-inside'), 28.4, 18.8, 0, -0.162, 10, Math.PI / 2);
  const tongue = new THREE.Group();
  tongue.position.set(0, -0.05, 19.58);
  lid.add(tongue);
  addBoard(tongue, [28.6, 0.2, 4], 0, 0, 2, true);
  const ears = [-1, 1].map((q) => {
    const g = new THREE.Group();
    g.position.set(q * 14.58, -0.05, 0);
    lid.add(g);
    addBoard(g, [3.6, 0.2, 16], q * 1.8, 0, 9.8, true);
    return [g, q];
  });

  const base = contents ? baseBoard() : null;
  const tools = new THREE.Group();
  const handbook = new THREE.Group();
  if (contents) {
    root.add(base, tools, handbook);
    fillTools(tools);
    add(handbook, box(21, 0.18, 14.85), materials.paper, 0, 0.09, 0);
    plane(handbook, print('handbook-cover'), 21, 14.85, 0, 0.187, 0);
    add(handbook, box(21.02, 0.19, 0.12), standard('#dfe5ee'), 0, 0.095, -7.4);
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const box3d = {
    root,
    base,
    tools,
    handbook,
    /**
     * lid 0–1 opens the lid, book 0–1 lays the handbook in front, layers 0–1 separates the three layers,
     * stand 0–1 turns the underside to the viewer, empty 0–1 carries the contents out of the box.
     */
    set({ lid: open = 0, book = 0, layers = 0, stand = 0, empty = 0 }) {
      lid.rotation.x = -open * 1.95;
      // Near the rim the tongue folds a little further, as a hand would push it, so it clears the front wall.
      const tuck = 0.3 * Math.sin(Math.PI * Math.min(1, (open * 1.95) / 0.5));
      tongue.rotation.x = (Math.PI / 2) * (1 - open * 0.45) + tuck;
      for (const [g, q] of ears) g.rotation.z = ((-q * Math.PI) / 2) * (1 - open * 0.5);
      shell.rotation.x = (-stand * Math.PI) / 2;
      shell.position.y = stand * 10 + Math.sin(stand * Math.PI) * 3;
      if (!contents) return;
      const arc = Math.sin(empty * Math.PI) * 6;
      const away = empty * empty * (3 - 2 * empty);
      base.position.set(-away * 70, 0.3 + layers * 5.5 + arc, -0.15 + away * 8);
      tools.position.set(away * 70, 0.8 + layers * 8.5 + arc, away * 10);
      handbook.position.set(
        away * 10,
        mix(4.32, 0.02, book) + Math.sin(book * Math.PI) * 7 + layers * 13.5 + empty * 45,
        mix(-1.9, 19, book),
      );
      base.visible = tools.visible = handbook.visible = empty < 0.995;
      if (handbook.visible) handbook.visible = !(open < 0.02 && layers < 0.01);
    },
  };
  box3d.set({});
  return box3d;
}

// Layout of the tool layer, taken from the packing plan printed inside the lid.
function fillTools(group) {
  for (const x of [-9.4, 0.8]) {
    const c = cart();
    c.set();
    c.group.position.set(x, 0, -4.35);
    group.add(c.group);
  }
  addBoard(group, [8, 0.3, 8], 10.1, 0.15, -5.5);
  bottleCap(group, 10.1, 0.9, -5.5);
  add(group, cylinder(0.17, 0.02), materials.ink, 10.1, 1.52, -5.5);
  bottleCap(group, 12.4, 0.9, -8);
  const rod = (length, x, z, material = materials.wood, radius = 0.15) => {
    const mesh = add(group, cylinder(radius, length), material, x, radius + 0.01, z);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  rod(7, 10.1, -1.1);
  rod(4, 10.1, -0.5, materials.straw, 0.3);
  rod(25, -1.8, 1.15);
  rod(15, -6.8, 1.55);
  const pen = rod(12, 7, 2.95, standard('#1c3f8f', { roughness: 0.32 }), 0.8);
  rod(4.4, 12.2, 2.95, materials.ink, 0.85).position.y = pen.position.y = 0.86;
  rod(0.5, 0.75, 2.95, materials.white, 0.6).position.y = 0.86;
  const bag = (x0, x1, z0, z1, h, name) => {
    const mesh = add(group, box(x1 - x0, h, z1 - z0), materials.bag, (x0 + x1) / 2, h / 2 + 0.01, (z0 + z1) / 2);
    mesh.renderOrder = 2;
    add(group, box(x1 - x0, 0.12, 0.35), standard('#6fa8dc'), (x0 + x1) / 2, h * 0.6, z0 + 0.2);
    plane(group, print(name), 4.2, 4.4, name === 'bag-b' ? (x0 + x1) / 2 : x1 - 2.2, h + 0.03, z1 - 2.3);
  };
  bag(-14.35, -7.4, 2.2, 9.2, 1.5, 'bag-b');
  bag(-7.2, 0.9, 4.1, 9.2, 1.4, 'bag-c');
  for (let i = 0; i < 10; i++) nut(group, -13.4 + (i % 4) * 1.62, 0.03, 3.4 + Math.floor(i / 4) * 1.35);
  const flatRing = (radius, tube, material, x, y, z) => {
    const mesh = add(group, new THREE.TorusGeometry(radius, tube, 6, 36), material, x, y, z);
    mesh.rotation.x = Math.PI / 2;
  };
  const bands = ['#d9a441', '#c8553d', '#3f8f6b'].map((c) => standard(c, { roughness: 0.5 }));
  for (let i = 0; i < 6; i++)
    flatRing(1.9, 0.09, bands[i % 3], -11.6 + (i % 4) * 0.45, 0.8 + i * 0.05, 6.9 + (i % 3) * 0.12);
  for (let i = 0; i < 4; i++) flatRing(1.1, 0.1, standard('#e9dfc8'), -9.2, 0.15 + i * 0.18, 7.4);
  for (let i = 0; i < 4; i++)
    paperClip(group, -6.65 + (i % 2) * 0.95, 0.12 + (i > 1 ? 0.15 : 0), 5.9 + (i > 1 ? 0.25 : 0));
  // The ruler lies across bag C and the pen.
  const ruler = plasticRuler();
  ruler.rotation.x = -Math.PI / 2;
  ruler.position.set(4.1, 1.78, 2);
  group.add(ruler);
  const pins = ['#c81f17', '#1e5aa8', '#e8a317'].map((c) => standard(c, { roughness: 0.35 }));
  for (let i = 0; i < 6; i++) {
    const x = -6.6 + (i % 3) * 1.1;
    const z = 7.7 + Math.floor(i / 3) * 0.9;
    add(group, cylinder(0.28, 0.7, 24, 0.36), pins[i % 3], x, 0.4, z);
    add(group, cylinder(0.4, 0.1), pins[i % 3], x, 0.78, z);
  }
  for (const q of [0, 1]) add(group, box(3.8, 0.12, 2), standard(q ? '#e9edf3' : '#2b2f38'), -1.3, 0.2 + q * 0.3, 6.8);
  for (const q of [0, 1]) {
    const strip = measuringStrip();
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(1.8, 0.06, 5.1 + q * 1.9);
    group.add(strip);
    const pointer = needle();
    pointer.rotation.x = -Math.PI / 2;
    pointer.position.set(5 + q * 2, 0.05, 8.6);
    group.add(pointer);
  }
}
function paperClip(parent, x, y, z) {
  const group = new THREE.Group();
  for (const [r, l] of [
    [0.36, 1.7],
    [0.24, 1.1],
  ])
    for (const q of [-1, 1]) {
      add(group, cylinder(0.045, l, 8), materials.wire, q * r, 0, 0).rotation.x = Math.PI / 2;
      add(group, new THREE.TorusGeometry(r, 0.045, 6, 16, Math.PI), materials.wire, 0, 0, (q * l) / 2).rotation.x =
        (q * Math.PI) / 2;
    }
  group.position.set(x, y, z);
  parent.add(group);
}

export function books(parent, colors = ['#2c8a64', '#c8380f', '#1e5aa8', '#e8a317', '#5e4796']) {
  const pages = standard('#f4efe4');
  const items = colors.map((color, i) => {
    const group = new THREE.Group();
    const cover = standard(color, { roughness: 0.6 });
    add(group, box(11.6, 0.7, 15.6), pages);
    add(group, box(12, 0.12, 16.4), cover, 0, 0.44, 0);
    add(group, box(12, 0.12, 16.4), cover, 0, -0.44, 0);
    add(group, box(0.14, 1, 16.4), cover, 6, 0, 0);
    group.rotation.y = [0.05, -0.04, 0.03, -0.06, 0.02][i % 5];
    parent.add(group);
    return group;
  });
  return (height) =>
    items.forEach((group, i) => {
      const thickness = height / items.length;
      group.scale.y = thickness;
      group.position.y = (i + 0.5) * thickness;
    });
}

/** A soft patch of occlusion where an object meets the table. */
export function contactShadow(w, d, opacity = 0.34) {
  const texture = canvasTexture(256, 256, (c) => {
    c.filter = 'blur(16px)';
    c.fillStyle = '#0a1c46';
    c.fillRect(40, 40, 176, 176);
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry((w * 256) / 176, (d * 256) / 176),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  mesh.renderOrder = -1;
  return mesh;
}
export { THREE, standard };
