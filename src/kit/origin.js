// The three 3D scenes of story.html, drawn on one canvas that stays behind the page. Each scene is a
// function of its scroll position, and is framed inside the rectangle its page section reserves for it.
import { calm } from '../lib/device.js';
import { contactShadow, kitBox, pending, THREE } from './parts.js';
import { hookeRig } from './rigs.js';
import { roomDrawing } from './room.js';
import { clamp, createStage, dimension, ease, frameView, mixView } from './stage.js';

const span = (t, from, to) => ease(clamp((t - from) / (to - from)));
const FOV = 26;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
// Same frame as the handbook drawing (640 × 420, 20 units per centimetre) and as still `board-front`.
const FLAT = { dir: [0, 0, 1], at: [0, 10.01, 0], w: 32, h: 21, fov: 4 };
const LIFTED = { dir: [-0.44, 0.14, 0.9], at: [0, 9.6, -1], w: 32, h: 21, fov: FOV };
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
  const spin = { yaw: 0, pitch: 0, vy: 0, vp: 0, held: false }; // the camera walks round the opening box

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

  // The lamp walks with the viewer, so every side of the box can be read.
  const lamp = stage.key.position.clone();
  const sun = (yaw) => stage.key.position.copy(lamp).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);

  const draw = {
    open(q) {
      rise.constant = 1000; // This box shares its materials with the kit, so the cut would hide it too.
      hookeScene().set(band, true);
      const turn = span(Math.max(lift * 0.34, clamp(q)), 0.05, 0.95);
      onTurn(turn);
      const view = between(FLAT, LIFTED, turn);
      // Scrolling on brings the box back to the pose that the next scene expects.
      const free = 1 - span(q, 0.1, 0.7);
      if (free < 0.01) Object.assign(spin, { yaw: 0, pitch: 0, vy: 0, vp: 0 });
      const [x, y, z] = view.dir;
      const reach = Math.hypot(x, y, z);
      const yaw = Math.atan2(x, z) + spin.yaw * free;
      const pitch = Math.asin(y / reach) + spin.pitch * free;
      view.dir = [
        reach * Math.cos(pitch) * Math.sin(yaw),
        reach * Math.sin(pitch),
        reach * Math.cos(pitch) * Math.cos(yaw),
      ];
      // The box is 5 cm deep behind the board, so it turns about its own middle.
      const away = (1 - Math.cos(spin.yaw * free)) / 2 + Math.abs(Math.sin(spin.pitch * free)) / 2;
      view.at = [view.at[0], view.at[1], view.at[2] - Math.min(1, away * 2) * 1.8];
      // Past the top the picture is upside down on purpose: that is how the lid comes to be read the right way up.
      stage.camera.up.set(0, Math.cos(pitch) < 0 ? -1 : 1, 0);
      sun(spin.yaw * free + (Math.cos(pitch) < 0 ? Math.PI : 0));
      look(view);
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
    const settled = calm() || Math.abs(gap) < 0.001;
    at[scene] = settled ? goal : from + gap * (1 - Math.exp(-dt * 8));
    const kitOn = scene === 'room' || scene === 'end';
    if (hooke) hooke.group.visible = !kitOn;
    if (kit) kit.root.visible = room.group.visible = kitOn;
    shadow.visible = kitOn;
    for (const line of sizes) line.visible = scene === 'end' && at.end > 0.66;
    let turning = false;
    if (scene === 'open' && !spin.held && (spin.vy || spin.vp)) {
      spin.yaw += spin.vy * dt;
      spin.pitch = wrap(spin.pitch + spin.vp * dt);
      const slow = Math.exp(-dt * 2.6);
      spin.vy *= slow;
      spin.vp *= slow;
      if (Math.hypot(spin.vy, spin.vp) < 0.02) spin.vy = spin.vp = 0;
      turning = true;
    }
    if (scene !== 'open') {
      stage.camera.up.set(0, 1, 0);
      sun(0);
    }
    draw[scene](at[scene]);
    return !settled || turning;
  });

  stage.start();
  return {
    stage,
    /** Resolves when the textures requested so far have loaded. */
    ready: () => Promise.all([stage.ready, ...pending]),
    /** Builds the box ahead of time, so that scrolling to it does not stall. */
    prepare: () => {
      kitScene();
      kit.root.visible = room.group.visible = false;
      stage.warm(kit.root, [rise]);
      stage.warm(room.group);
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
    /** Turns the opening box by hand, in radians. A released box keeps turning and slows down. */
    spin(yaw, pitch, held, vy = 0, vp = 0) {
      // With the box upside down, left and right on screen have changed places.
      const side = Math.cos(spin.pitch) < 0 ? -1 : 1;
      Object.assign(spin, { yaw: spin.yaw + yaw * side, held, vy: vy * side, vp });
      // Turns past a full circle are dropped, so the way back is never more than half a turn.
      spin.yaw = wrap(spin.yaw);
      spin.pitch = wrap(spin.pitch + pitch);
      stage.request();
    },
    setBand(next) {
      band = next;
      stage.request();
    },
  };
}
