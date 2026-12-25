// The six handbook set-ups, assembled from kit parts. Each rig is driven only by numbers from
// src/lab/models.js, so the picture and the measurements can never disagree.
import {
  add,
  addBoard,
  baseBoard,
  books,
  bottleCap,
  box,
  C_POINT,
  cart,
  contactShadow,
  cylinder,
  hangingLoad,
  kitBox,
  materials,
  measuringStrip,
  needle,
  PIN_FLUSH,
  plasticRuler,
  protractor,
  pushPin,
  ring,
  standard,
  strand,
  THREE,
} from './parts.js';
import { BOARD_CM, concurrent, hookeLength, lever, LOOPS, ramp } from '../lab/models.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FRONT = 0.85; // Nuts hang this far out, so they do not cut into the box.
const FLAT = 0.16; // The ruler and the bands lie almost on the printed scale.
// Seen from far away through a long lens, a part in front of the scale covers the mark it stands at.
const LONG_LENS = 5;
const redMark = new THREE.MeshBasicMaterial({ color: '#d81e05', depthTest: false, transparent: true });

/** Wraps parts so that they can drop in one stage at a time. */
function assembly() {
  const group = new THREE.Group();
  const pieces = [];
  return {
    group,
    piece(stage, rise = 5) {
      const holder = new THREE.Group();
      group.add(holder);
      pieces.push({ holder, stage, rise, value: 1, target: 1, delay: 0 });
      return holder;
    },
    /** Show every piece up to this stage. Instant places them without motion. */
    show(stage, instant = false) {
      let order = 0;
      for (const p of pieces) {
        const target = p.stage <= stage ? 1 : 0;
        if (target !== p.target) p.delay = target ? order++ * 0.09 : 0;
        p.target = target;
        if (instant) p.value = target;
      }
      if (instant) this.step(0);
    },
    step(dt) {
      let moving = false;
      for (const p of pieces) {
        if (p.delay > 0) {
          p.delay -= dt;
          moving = true;
        } else if (p.value !== p.target) {
          p.value += Math.sign(p.target - p.value) * Math.min(Math.abs(p.target - p.value), dt * 2.4);
          moving = true;
        }
        const e = 1 - (1 - p.value) ** 3;
        p.holder.visible = p.value > 0.001;
        p.holder.position.y = (1 - e) * p.rise;
        p.holder.scale.setScalar(0.6 + 0.4 * e);
      }
      return moving;
    },
  };
}
export function standingBox() {
  const kit = kitBox({ contents: false });
  kit.set({ stand: 1 });
  const shadow = contactShadow(30, 5, 0.4);
  shadow.position.z = -2.5;
  kit.root.add(shadow);
  return kit.root;
}
function bandParts(parent) {
  const line = strand(materials.rubber, 0.1);
  const loops = [ring(materials.rubber, 0.24, 0.05), ring(materials.rubber, 0.24, 0.05)];
  const knots = [0, 1].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), materials.thread));
  parent.add(line, ...loops, ...knots);
  return (from, to) => {
    const direction = V(0, 0, 0).subVectors(to, from).normalize();
    // Lengths are measured from the centre of the pin to the lower knot.
    line.userData.stretch(from, to);
    loops[0].position.copy(from);
    loops[1].position.copy(to).addScaledVector(direction, 0.3);
    knots[0].position.copy(from).addScaledVector(direction, 0.3);
    knots[1].position.copy(to);
  };
}

/** Two round bands left whole: each is a flat loop, two strands with a bend around the pin and the hook. */
function loopParts(parent) {
  const r = 0.17;
  const strands = [0, 1].map(() => strand(materials.rubber, 0.075));
  const bends = [0, 1].map(() => new THREE.Mesh(new THREE.TorusGeometry(r, 0.075, 8, 18, Math.PI), materials.rubber));
  const group = new THREE.Group();
  group.add(...strands, ...bends);
  parent.add(group);
  const place = (from, to) => {
    const along = V(0, 0, 0).subVectors(to, from).normalize();
    const side = V(-along.y, along.x, 0).normalize().multiplyScalar(r);
    strands.forEach((mesh, i) => {
      const offset = side.clone().multiplyScalar(i ? -1 : 1);
      mesh.userData.stretch(from.clone().add(offset), to.clone().add(offset));
    });
    bends[0].position.copy(from);
    bends[1].position.copy(to);
    const angle = Math.atan2(along.y, along.x);
    bends[0].rotation.z = angle + Math.PI / 2;
    bends[1].rotation.z = angle - Math.PI / 2;
  };
  return { group, place };
}

export function leverRig() {
  const a = assembly();
  const board = a.piece(0);
  board.add(standingBox());
  const pinHolder = a.piece(1);
  const pin = pushPin();
  pin.position.set(0, C_POINT, PIN_FLUSH);
  pinHolder.add(pin);
  const rulerHolder = a.piece(2);
  const string = [strand(materials.thread, 0.06), strand(materials.thread, 0.06)];
  const pivot = new THREE.Group();
  pivot.position.set(0, C_POINT - 10, FLAT);
  rulerHolder.add(pivot, ...string);
  string[0].userData.stretch(V(-0.05, C_POINT, FLAT), V(-0.05, C_POINT - 10, FLAT + 0.12));
  string[1].userData.stretch(V(0.05, C_POINT, FLAT), V(0.05, C_POINT - 10, FLAT - 0.1));
  pivot.add(plasticRuler());
  add(pivot, box(0.14, 2.75, 0.26), materials.thread, 0, -1.3, 0);
  const loads = [a.piece(3), a.piece(4)].map((holder) => {
    const load = hangingLoad(4);
    // The mark to read at: a thin red line through the middle of the hook, across both scales.
    const mark = add(load, box(0.05, 2.1, 0.02), redMark, 0, -0.72, FLAT + 0.1 - FRONT);
    mark.renderOrder = 5;
    mark.castShadow = false;
    holder.add(load);
    return load;
  });
  let tilt = 0;
  let goal = 0;
  let speed = 0;
  const state = {};
  const layout = () => {
    pivot.rotation.z = -tilt;
    loads.forEach((load, i) => {
      const side = i ? 1 : -1;
      const d = side * (i ? state.d2 : state.d1);
      load.position.set(d * Math.cos(tilt), C_POINT - 10 - d * Math.sin(tilt) + 0.42, FRONT);
    });
  };
  return {
    ...a,
    stages: 4,
    set(next, instant) {
      Object.assign(state, next);
      loads[0].userData.setNuts(state.n1);
      loads[1].userData.setNuts(state.n2);
      loads[1].visible = state.n2 > 0;
      goal = lever(state).tilt;
      if (instant) {
        tilt = goal;
        speed = 0;
      }
      layout();
    },
    animate(dt) {
      if (Math.abs(goal - tilt) < 1e-4 && Math.abs(speed) < 1e-4) return false;
      speed += ((goal - tilt) * 42 - speed * 5) * dt;
      tilt += speed * dt;
      layout();
      return true;
    },
    grips: [
      { object: loads[0], move: (p) => ({ d1: -p.x }) },
      { object: loads[1], move: (p) => ({ d2: p.x }) },
    ],
    views: {
      angle: { dir: [17, 9, 44], at: [0, 9.4, -1], w: 34, h: 23 },
      front: { dir: [0, 0.6, 50], at: [0, 9.8, 0], w: 32, h: 21.5, fov: LONG_LENS },
      near: { dir: [0, 0.6, 50], at: [0, 7.8, 0], w: 21, h: 9.5, fov: LONG_LENS },
    },
    usesBox: true,
    labels: [
      { text: 'Ghim ở điểm C', at: () => [0, C_POINT, 1.6], offset: [96, -18], stage: 1 },
      { text: 'Vạch 10 trên hộp', at: () => [11, C_POINT - 10, 0], offset: [44, -34], stage: 0 },
      { text: 'Vạch 10 của thước', at: () => [0, C_POINT - 10, 0.3], offset: [-150, -78], stage: 2 },
      { text: 'd₁', kind: 'value', at: () => [-state.d1 / 2, C_POINT - 9.6, 1], offset: [0, -14], stage: 3 },
      {
        text: 'd₂',
        kind: 'value',
        at: () => [state.d2 / 2, C_POINT - 9.6, 1],
        offset: [0, -14],
        stage: 4,
        when: () => state.n2 > 0,
      },
    ],
  };
}

export function forcesRig() {
  const a = assembly();
  a.piece(0).add(standingBox());
  const top = C_POINT - 1;
  const pinHolder = a.piece(1);
  const pins = [pushPin(), pushPin()];
  pinHolder.add(...pins);
  const bandHolder = a.piece(2, 3);
  const bands = [loopParts(bandHolder), loopParts(bandHolder)];
  const loadHolder = a.piece(3, 3);
  const load = hangingLoad(8);
  loadHolder.add(load);
  const toolHolder = a.piece(4);
  const strips = [measuringStrip(), measuringStrip()];
  const arc = protractor();
  toolHolder.add(...strips, arc);
  let current;
  const target = {};
  const state = {};
  const layout = () => {
    if (state.calibrate) {
      const { band, nuts } = state.calibrate;
      const { a: short, b: long } = LOOPS[band];
      const length = short + ((nuts - 2) * (long - short)) / 6;
      pins[0].position.set(0, C_POINT, PIN_FLUSH);
      const knot = V(0, C_POINT - length, FRONT);
      bands[band].place(V(0, C_POINT, FLAT), knot);
      load.position.set(0, knot.y - 0.2, FRONT);
      load.userData.setNuts(nuts);
      return;
    }
    const { x, y, spread, drop } = current;
    const at = [V(-spread, top, FLAT + 0.3), V(spread, top - drop, FLAT + 0.3)];
    const knot = V(x, top + y, FRONT);
    at.forEach((p, i) => {
      pins[i].position.set(p.x, p.y, PIN_FLUSH);
      bands[i].place(p, knot);
      strips[i].position.set(p.x, p.y, 0.08 + i * 0.04);
      strips[i].rotation.z = Math.atan2(knot.y - p.y, knot.x - p.x);
    });
    arc.position.set(knot.x, knot.y, 0.2);
    load.position.set(knot.x, knot.y - 0.2, FRONT);
    load.userData.setNuts(8);
  };
  return {
    ...a,
    stages: 4,
    set(next, instant) {
      Object.assign(state, next);
      state.calibrate = next.calibrate; // Absent means that both pins are back.
      const solved = concurrent(state);
      Object.assign(target, { x: solved.x, y: solved.y, spread: state.spread, drop: state.drop });
      if (!current || instant) current = { ...target };
      const single = Boolean(state.calibrate);
      pins[1].visible = !single;
      bands.forEach(({ group }, i) => (group.visible = !single || i === state.calibrate.band));
      toolHolder.children.forEach((mesh) => (mesh.visible = !single && state.tools !== false));
      layout();
    },
    animate(dt) {
      let moving = false;
      for (const key of Object.keys(target)) {
        const gap = target[key] - current[key];
        if (Math.abs(gap) > 1e-4) {
          current[key] += gap * (1 - Math.exp(-dt * 9));
          moving = true;
        } else current[key] = target[key];
      }
      if (moving) layout();
      return moving;
    },
    grips: [
      { object: pins[0], move: (p) => ({ spread: -p.x }) },
      { object: pins[1], move: (p) => ({ spread: p.x }) },
    ],
    views: {
      angle: { dir: [15, 8, 44], at: [0, 9.6, -1], w: 34, h: 23 },
      front: { dir: [0, 0.6, 50], at: [0, 9.8, 0], w: 32, h: 21.5, fov: LONG_LENS },
      near: { dir: [0, 0.6, 50], at: [0, 13.4, 0], w: 15, h: 11, fov: LONG_LENS },
    },
    usesBox: true,
    labels: [
      {
        text: 'Vòng 1',
        at: () => [current.x / 2 - current.spread / 2, top + current.y / 2, 1],
        offset: [-78, 6],
        stage: 2,
        when: () => !state.calibrate,
      },
      {
        text: 'Vòng 2',
        at: () => [current.x / 2 + current.spread / 2, top + (current.y - current.drop) / 2, 1],
        offset: [78, 6],
        stage: 2,
        when: () => !state.calibrate,
      },
      {
        text: 'Nút O',
        at: () => [current.x, top + current.y, 1],
        offset: [88, 30],
        stage: 3,
        when: () => !state.calibrate,
      },
      {
        text: '8 đai ốc',
        at: () => [current.x, top + current.y - 5, 1.4],
        offset: [-84, 10],
        stage: 3,
        when: () => !state.calibrate,
      },
      {
        text: 'Góc α',
        kind: 'value',
        at: () => [current.x, top + current.y + 2.6, 1],
        offset: [0, -4],
        stage: 4,
        when: () => !state.calibrate,
      },
    ],
  };
}

export function hookeRig() {
  const a = assembly();
  a.piece(0).add(standingBox());
  const pinHolder = a.piece(1);
  const pin = pushPin();
  pin.position.set(0, C_POINT, PIN_FLUSH);
  pinHolder.add(pin);
  const band = bandParts(a.piece(1, 3));
  const lower = a.piece(2, 3);
  const pointer = needle();
  pointer.position.z = FRONT + 0.1;
  const load = hangingLoad(10);
  lower.add(pointer, load);
  let length = 7.6;
  let goal = 7.6;
  let speed = 0;
  const state = { n: 2 };
  const layout = () => {
    const y = C_POINT - length;
    band(V(0, C_POINT, FLAT + 0.1), V(0, y + 0.08, FRONT));
    pointer.position.y = y;
    load.position.set(0, y - 0.18, FRONT);
  };
  layout();
  return {
    ...a,
    stages: 2,
    length: () => length,
    settled: () => Math.abs(goal - length) < 0.004 && Math.abs(speed) < 0.02,
    set(next, instant) {
      Object.assign(state, next);
      load.userData.setNuts(state.n);
      // A caller that moves the band itself, as the origin story does, passes the length in centimetres.
      goal = state.length ?? hookeLength(Math.max(2, state.n));
      if (instant) {
        length = goal;
        speed = 0;
      }
      layout();
    },
    animate(dt) {
      if (Math.abs(goal - length) < 1e-4 && Math.abs(speed) < 1e-3) {
        length = goal;
        return false;
      }
      speed += ((goal - length) * 150 - speed * 3.4) * dt;
      length += speed * dt;
      layout();
      return true;
    },
    grips: [],
    views: {
      angle: { dir: [15, 8, 44], at: [0, 9.4, -1], w: 34, h: 23 },
      front: { dir: [0, 0.6, 50], at: [0, 9.8, 0], w: 32, h: 21.5, fov: LONG_LENS },
      near: { dir: [0, 0, 50], at: [0, 10.4, 0], w: 10, h: 8.5, fov: LONG_LENS },
    },
    usesBox: true,
    labels: [
      { text: 'Điểm C, ngang số 0', at: () => [0, C_POINT, 1.6], offset: [110, -16], stage: 1 },
      { text: 'Sợi thun', at: () => [0, C_POINT - 3.6, 1], offset: [-96, 0], stage: 1 },
      { text: 'Kim chỉ', at: () => [0.7, C_POINT - length, 1], offset: [92, -4], stage: 2 },
      { text: 'Vạch 10', at: () => [-9, C_POINT - 10, 0], offset: [-30, 34], stage: 0 },
    ],
  };
}

export function rampRig() {
  const a = assembly();
  const bookHolder = a.piece(0);
  const stack = new THREE.Group();
  bookHolder.add(stack);
  const setBooks = books(stack);
  const bookShadow = contactShadow(12, 16.4, 0.42);
  stack.add(bookShadow);
  const tilting = a.piece(1);
  const slope = new THREE.Group();
  tilting.add(slope);
  const board = baseBoard();
  board.position.x = BOARD_CM / 2;
  slope.position.x = -BOARD_CM / 2;
  slope.add(board);
  const cartHolder = a.piece(2);
  const slopeForCart = new THREE.Group();
  slopeForCart.position.x = -BOARD_CM / 2;
  cartHolder.add(slopeForCart);
  const rolling = cart();
  slopeForCart.add(rolling.group);
  const state = { mark: 24, nuts: 0, height: 7 };
  const point = (mark, up = 0.5) => {
    const sin = state.height / BOARD_CM;
    const cos = Math.sqrt(1 - sin * sin);
    const s = mark + 0.25;
    return [-BOARD_CM / 2 + s * cos - up * sin, s * sin + up * cos, 0];
  };
  return {
    ...a,
    stages: 2,
    set(next) {
      Object.assign(state, next);
      const { sin } = ramp(state);
      const angle = Math.asin(sin);
      slope.rotation.z = slopeForCart.rotation.z = angle;
      // The board rests on the near edge of the top book.
      const contact = BOARD_CM - 4;
      setBooks(contact * sin - 0.02);
      stack.position.x = -BOARD_CM / 2 + contact * Math.cos(angle) + 6;
      rolling.group.position.set(state.mark + 0.25, 0.5, 0);
      rolling.set({ travel: state.mark - 24, nuts: state.nuts });
    },
    animate: () => false,
    grips: [],
    views: {
      angle: { dir: [-15, 20, 44], at: [1.5, 3.6, 0], w: 38, h: 19 },
      front: { dir: [0, 9, 50], at: [1.5, 4.2, 0], w: 37, h: 17 },
      near: { dir: [-8, 13, 27], at: [-4, 3, 1], w: 19, h: 13 },
    },
    labels: [
      {
        text: 'Xuất phát, vạch 24',
        at: () => {
          const p = point(24);
          return [p[0], p[1], 9];
        },
        offset: [30, 58],
        stage: 1,
      },
      {
        text: 'Đoạn đo 10 cm',
        at: () => {
          const p = point(9);
          return [p[0], p[1], 9];
        },
        offset: [-20, 50],
        stage: 1,
      },
      {
        text: 'Chồng sách',
        at: () => [stack.position.x + 6, state.height / 2, 6],
        offset: [20, 74],
        stage: 0,
        when: () => innerWidth >= 900,
      },
      {
        text: 'Vạch giữa xe',
        at: () => {
          const p = point(state.mark, 4);
          return [p[0], p[1], 3];
        },
        offset: [-70, -46],
        stage: 2,
      },
    ],
  };
}

export function collisionRig() {
  const a = assembly();
  const rulerHolder = a.piece(0);
  const board = baseBoard();
  board.rotation.x = Math.PI / 2;
  board.position.set(0, 9.25, -5.2);
  rulerHolder.add(board);
  const boardShadow = contactShadow(28.5, 1.4, 0.4);
  boardShadow.position.z = -5;
  rulerHolder.add(boardShadow);
  const holders = [a.piece(1), a.piece(2)];
  const carts = [cart({ label: '1' }), cart({ label: '2' })];
  carts.forEach((c, i) => {
    holders[i].add(c.group);
    c.group.add(contactShadow(10, 7, 0.3));
  });
  const velcro = [
    add(carts[0].group, box(0.12, 1.8, 3.6), materials.black, 5.06, 2, 0),
    add(carts[1].group, box(0.12, 1.8, 3.6), standard('#dfe3ea'), -5.06, 2, 0),
  ];
  const bumper = new THREE.Group();
  for (const z of [-1.8, 1.8]) add(bumper, cylinder(0.06, 1.7).rotateZ(Math.PI / 2), materials.wire, 5.75, 2.4, z);
  add(bumper, cylinder(0.09, 3.7).rotateX(Math.PI / 2), materials.rubber, 6.5, 2.4, 0);
  carts[0].group.add(bumper);
  const state = { x1: 2, x2: 12, type: 'soft', nuts2: 0 };
  return {
    ...a,
    stages: 2,
    set(next) {
      Object.assign(state, next);
      const soft = state.type === 'soft';
      velcro.forEach((mesh) => (mesh.visible = soft));
      bumper.visible = !soft;
      carts[0].group.position.x = state.x1 - 14 - 5;
      carts[1].group.position.x = state.x2 - 14 + 5;
      carts[0].set({ travel: state.x1 });
      carts[1].set({ travel: state.x2, nuts: state.nuts2 });
    },
    animate: () => false,
    grips: [],
    views: {
      angle: { dir: [-12, 12, 50], at: [-2.5, 7.6, -1], w: 40, h: 23 },
      front: { dir: [0, 4, 54], at: [-2, 8, 0], w: 40, h: 22 },
      near: { dir: [-4, 9, 30], at: [-3, 3, 0], w: 24, h: 11 },
    },
    labels: [
      { text: 'Tấm nền dựng làm thước', at: () => [8, 17.5, -4.8], offset: [20, -26], stage: 0 },
      { text: 'Đầu xe 1', at: () => [state.x1 - 14, 3.6, 0], offset: [-56, -44], stage: 1 },
      { text: 'Đuôi xe 2', at: () => [state.x2 - 14, 3.6, 0], offset: [40, -56], stage: 2 },
    ],
  };
}

export function orbitRig() {
  const a = assembly();
  const hub = a.piece(0);
  addBoard(hub, [8, 0.3, 8], 0, 0.15, 0);
  hub.add(contactShadow(8, 8, 0.36));
  bottleCap(hub, 0, 0.9, 0);
  add(hub, cylinder(0.15, 7), materials.wood, 0, 3.6, 0);
  add(hub, cylinder(0.3, 4), materials.straw, 0, 3.6, 0);
  bottleCap(hub, 0, 6.3, 0);
  for (let i = 0; i < 4; i++) {
    const strip = add(hub, box(2.2, 0.04, 6.4), standard('#efe6cf', { transparent: true, opacity: 0.8 }), 0, 0.33, 0);
    strip.rotation.y = (i * Math.PI) / 2;
    strip.position.set(Math.sin((i * Math.PI) / 2) * 4.4, 0.06, Math.cos((i * Math.PI) / 2) * 4.4);
    strip.scale.z = 0.98;
    strip.rotation.y += Math.PI / 2;
  }
  const dashes = new THREE.Group();
  const dash = new THREE.MeshBasicMaterial({ color: '#1e5aa8' });
  const circle = Array.from({ length: 48 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.13), dash);
    m.rotation.set(-Math.PI / 2, 0, (i / 48) * Math.PI * 2);
    dashes.add(m);
    return m;
  });
  // Where cart 2 goes: the tangent at the red line.
  const tangent = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.16), new THREE.MeshBasicMaterial({ color: '#c8380f' }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(1 + i * 1.8, 0.034, 0);
    tangent.add(m);
  }
  dashes.add(tangent);
  const startLine = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 8), new THREE.MeshBasicMaterial({ color: '#c8380f' }));
  startLine.rotation.x = -Math.PI / 2;
  dashes.add(startLine);
  a.piece(1, 0).add(dashes);
  const cartHolder = a.piece(2);
  const turning = new THREE.Group();
  cartHolder.add(turning);
  const rolling = cart();
  turning.add(rolling.group);
  rolling.group.add(contactShadow(10, 7, 0.3));
  const rodHolder = a.piece(3);
  const turningRod = new THREE.Group();
  rodHolder.add(turningRod);
  const stick = add(turningRod, cylinder(0.15, 1).rotateX(Math.PI / 2), materials.wood, 0, 3.66, 0);
  const tape = add(turningRod, box(1.2, 0.08, 1.2), standard('#efe6cf'), 0, 3.72, 0);
  const state = { distance: 0, nuts: 0, rod: true, r: 15 };
  return {
    ...a,
    stages: 3,
    set(next) {
      Object.assign(state, next);
      const { distance, rod, nuts, r } = state; // distance in cm along the path, r in cm
      turningRod.visible = rod;
      tangent.visible = !rod;
      circle.forEach((m, i) => {
        const angle = (i / 48) * Math.PI * 2;
        m.position.set(Math.sin(angle) * r, 0.03, Math.cos(angle) * r);
      });
      startLine.position.set(0, 0.035, r);
      tangent.position.z = r;
      stick.scale.z = r;
      stick.position.z = r / 2;
      tape.position.z = r - 0.3;
      const angle = rod ? distance / r : 0;
      turning.rotation.y = turningRod.rotation.y = angle;
      rolling.group.position.set(rod ? 0 : distance, 0, r);
      // Both axles keep pointing at the hub: steer is 1 at 15 cm, the only radius the real kit has.
      rolling.set({ steer: rod ? 18 / (r + 3) : 0, travel: distance, nuts });
    },
    animate: () => false,
    grips: [],
    /** The camera is framed again when this changes. */
    frame: () => `${state.rod} ${state.r}`,
    get views() {
      const { r, rod } = state;
      // Cart 2 runs 26 cm along the tangent, so the picture has to reach from the circle to its bumper.
      const wide = rod ? 0 : 7;
      const k = Math.max(1, r / 15);
      return {
        angle: { dir: [-20, 40, 50], at: [wide, 1, k], w: rod ? 41 * k : 62, h: rod ? 30 * k : 38 },
        front: { dir: [0, 78, 0.6], at: [wide, 0, 0], w: rod ? 40 * k : 54, h: 42 * k },
        near: { dir: [-13, 20, 36], at: [wide * 1.6, 2, r - 6], w: rod ? 24 : 50, h: 17 },
      };
    },
    labels: [
      { text: 'Tâm quay', at: () => [0, 7, 0], offset: [-40, -48], stage: 0 },
      {
        text: 'Que nối, bán kính r',
        at: () => {
          const p = Math.min(1, state.distance / state.r);
          return [Math.sin(p) * state.r * 0.53, 3.7, Math.cos(p) * state.r * 0.53];
        },
        offset: [120, -34],
        stage: 3,
        when: () => state.rod && state.distance < 1,
      },
      { text: 'Vạch tính vòng', at: () => [0, 0, state.r + 4], offset: [-96, 4], stage: 1 },
      { text: 'Tiếp tuyến', at: () => [31, 0, state.r], offset: [-20, 40], stage: 1, when: () => !state.rod },
    ],
  };
}

export const rigFactories = {
  'moment-luc': leverRig,
  'tong-hop-luc': forcesRig,
  'bao-toan-co-nang': rampRig,
  'va-cham': collisionRig,
  'luc-huong-tam': orbitRig,
  'dinh-luat-hooke': hookeRig,
};
export const restState = {
  'moment-luc': { n1: 2, d1: 3, n2: 1, d2: 5.7 },
  'tong-hop-luc': { spread: 5, drop: 0, tools: true },
  'bao-toan-co-nang': { height: 7, nuts: 0, mark: 24 },
  'va-cham': { type: 'soft', x1: 2, x2: 12, nuts2: 0 },
  'luc-huong-tam': { distance: 0, nuts: 0, rod: true, r: 15 },
  'dinh-luat-hooke': { n: 6 },
};
