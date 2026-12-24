// The four 3D scenes of story.html, drawn on one canvas that stays behind the page. Each scene is a
// function of its scroll position, and is framed inside the rectangle its page section reserves for it.
import { contactShadow, kitBox, pending, THREE } from './parts.js';
import { hookeRig } from './rigs.js';
import { roomDrawing } from './room.js';
import { clamp, createStage, dimension, ease, frameView, mixView, reducedMotion } from './stage.js';

const span = (t, from, to) => ease(clamp((t - from) / (to - from)));
const FOV = 26;
// Same frame as the handbook drawing (640 × 420, 20 units per centimetre) and as still `board-front`.
const FLAT = { dir: [0, 0, 1], at: [0, 10.01, 0], w: 32, h: 21, fov: 4 };
const LIFTED = { dir: [-0.44, 0.14, 0.9], at: [0, 9.6, -1], w: 32, h: 21, fov: FOV };
const MACRO = { dir: [0.1, 0.03, 1], at: [0, 8.95, 0.4], w: 8.6, h: 6.4, fov: 14 };
// The room and the box share one camera, so that one can turn into the other.
export const ROOM = { dir: [13, 33, 46], at: [0, 6.6, 0.6], w: 40, h: 36, fov: FOV };
const CLOSE = [
  { dir: [10, 27, 46], at: [0, 6.8, 0.5], w: 38, h: 33, fov: FOV },
  { dir: [-4, 42, 17], at: [-9.8, 0.6, 5], w: 11.5, h: 9, fov: FOV },
  { dir: [-13, 28, 38], at: [-4.2, 1.6, -4.2], w: 22, h: 14, fov: FOV },
  { dir: [6, 40, 26], at: [0.4, 0, 18.4], w: 25, h: 18, fov: FOV },
];
const ROOM_VIEWS = [ROOM, ROOM, ROOM, ...CLOSE];
const HERO = { dir: [19, 27, 46], at: [0, 1.6, 0], w: 36, h: 24, fov: FOV }; // First frame of the homepage.

/** `onTurn` hears how far the opening figure has turned from the flat drawing, 0–1. */
export function createOriginStage(host, { onTurn = () => {} } = {}) {
  const stage = createStage(host);
  stage.camera.far = 4000;
  stage.renderer.localClippingEnabled = true;
  let scene = '';
  let slot = null; // DOM element that the subject fills
  let goal = 0;
  const at = {}; // eased position of each scene
  let lift = 0; // how far the opening has turned by itself
  let band = { n: 6, length: 8 };

  function look({ fov, ...view }) {
    const { camera, size } = stage;
    camera.fov = fov;
    const s = slot.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    frameView(stage, view, {
      cx: (s.left + s.width / 2 - h.left) / size.width,
      cy: (s.top + s.height / 2 - h.top) / size.height,
      rw: s.width / size.width,
      rh: s.height / size.height,
    });
  }
  // Interpolating the tangent keeps the subject the same size while the flat view gains depth.
  const between = (a, b, t) => {
    const tan = (v) => Math.tan((v * Math.PI) / 360);
    return {
      ...mixView(a, b, t),
      fov: (Math.atan(tan(a.fov) + (tan(b.fov) - tan(a.fov)) * t) * 360) / Math.PI,
    };
  };

  let hooke;
  const hookeScene = () => {
    if (!hooke) {
      hooke = hookeRig();
      hooke.show(99, true);
      stage.scene.add(hooke.group);
    }
    return hooke;
  };
  let kit;
  let room;
  const rise = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
  const shadow = contactShadow(30, 20, 0.4);
  const sizes = [
    dimension([-15, 0.1, 12], [15, 0.1, 12]),
    dimension([17.2, 0.1, -10], [17.2, 0.1, 10]),
    dimension([-16.6, 0, 10], [-16.6, 5.1, 10], [1, 0, 0]),
  ];
  stage.scene.add(shadow, ...sizes);
  const kitScene = () => {
    if (!kit) {
      kit = kitBox();
      room = roomDrawing();
      stage.scene.add(kit.root, room.group);
      kit.root.traverse(({ material }) => {
        if (!material) return;
        for (const m of [material].flat()) Object.assign(m, { clippingPlanes: [rise], clipShadows: true });
      });
    }
    return kit;
  };

  const near = (from, to) => () => scene === 'room' && at.room > from && at.room < to;
  const plan = near(0.86, 1.14);
  const real = near(1.9, 2.3);
  stage.setLabels([
    { text: 'Bảng', kind: 'size', at: () => [-2, 9.4, -9.85], offset: [0, -34], when: plan },
    { text: 'Bàn thí nghiệm', kind: 'size', at: () => [-9.4, 4, -2], offset: [-30, 40], when: plan },
    { text: 'Tủ dụng cụ', kind: 'size', at: () => [12, 8.4, -5], offset: [30, -40], when: plan },
    { text: 'Danh sách đồ', at: () => [-2, 17, -14], offset: [-60, -40], when: real },
    { text: 'Xe lăn bằng bìa', at: () => [-9.4, 3.5, -2], offset: [-40, 44], when: real },
    { text: 'Tâm quay từ nắp chai', at: () => [10.1, 1.5, -5.5], offset: [30, -50], when: real },
    { text: '30 cm', kind: 'size', at: () => [0, 0.1, 12], offset: [0, 0], when: () => sizes[0].visible },
    { text: '20 cm', kind: 'size', at: () => [17.2, 0.1, 0], offset: [0, 0], when: () => sizes[0].visible },
    { text: '5 cm', kind: 'size', at: () => [-16.6, 2.5, 10], offset: [0, 0], when: () => sizes[0].visible },
  ]);

  const draw = {
    open(q) {
      hookeScene().set(band, true);
      const turn = span(Math.max(lift * 0.34, clamp(q)), 0.05, 0.95);
      onTurn(turn);
      look(between(FLAT, LIFTED, turn));
    },
    try() {
      hookeScene().set(band, true);
      look(MACRO);
    },
    room(q) {
      kitScene();
      const grown = span(q, 1.3, 1.92);
      rise.constant = grown >= 1 ? 1000 : -0.05 + grown * 27;
      kit.set({ lid: 1, book: 1 });
      kit.root.visible = grown > 0;
      shadow.material.opacity = 0.4 * grown;
      room.set({ draw: clamp((q - 0.25) / 0.65), sink: span(q, 1.08, 1.5), fade: span(q, 1.5, 1.85) });
      const i = Math.min(ROOM_VIEWS.length - 2, Math.floor(q));
      look(mix(ROOM_VIEWS[i], ROOM_VIEWS[i + 1], span(q - i, 0.1, 0.9)));
    },
    end(q) {
      kitScene();
      rise.constant = 1000;
      kit.root.visible = true;
      const closing = span(q, 0.05, 0.62);
      kit.set({ lid: 1 - closing });
      shadow.material.opacity = 0.4;
      room.group.visible = false;
      look(HERO);
    },
  };
  const mix = (a, b, t) => ({ ...mixView(a, b, t), fov: FOV });

  stage.onFrame((dt) => {
    if (!scene || !slot) return false;
    const from = at[scene] ?? goal;
    const gap = goal - from;
    const settled = reducedMotion.matches || Math.abs(gap) < 0.001;
    at[scene] = settled ? goal : from + gap * (1 - Math.exp(-dt * 8));
    const kitOn = scene === 'room' || scene === 'end';
    if (hooke) hooke.group.visible = !kitOn;
    if (kit) kit.root.visible = room.group.visible = kitOn;
    shadow.visible = kitOn;
    for (const line of sizes) line.visible = scene === 'end' && at.end > 0.66;
    draw[scene](at[scene]);
    return !settled;
  });

  stage.start();
  return {
    stage,
    /** Resolves when the textures requested so far have loaded. */
    ready: () => Promise.all(pending),
    /** Builds the box ahead of time, so that scrolling to it does not stall. */
    prepare: () => {
      kitScene();
      kit.root.visible = room.group.visible = false;
    },
    show(name, element, position) {
      scene = name;
      slot = element;
      goal = position;
      stage.request();
    },
    setLift(value) {
      lift = value;
      stage.request();
    },
    setBand(next) {
      band = next;
      stage.request();
    },
    /** Vertical position in the window of a reading on the vertical scale in centimetres. */
    readingAt(cm) {
      const v = new THREE.Vector3(0.9, 18.31 - cm, 0).project(stage.camera);
      return ((1 - v.y) / 2) * stage.size.height + host.getBoundingClientRect().top;
    },
  };
}
