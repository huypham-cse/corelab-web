// The homepage story: scrolling opens the kit, separates its layers, stands the box up as a measuring
// board and then builds the six experiments on it. Storyboard: docs/DESIGN.md.
import { calm } from '../lib/device.js';
import { kitBox, contactShadow, pending } from './parts.js';
import { restState, rigFactories } from './rigs.js';
import { clamp, createStage, dimension, ease, frameView, mixRegion, mixView } from './stage.js';
import { collision, orbit, ramp } from '../lab/models.js';

const span = (t, from, to) => ease(clamp((t - from) / (to - from)));
// Subject size and direction for each chapter, in centimetres.
const VIEWS = [
  { dir: [19, 27, 46], at: [0, 1.6, 0], w: 36, h: 24 },
  { dir: [15, 30, 50], at: [0, 8, -3], w: 40, h: 30 },
  { dir: [5, 47, 38], at: [-1.5, 0.5, 5.5], w: 37, h: 33 },
  { dir: [27, 20, 50], at: [0, 10, -1], w: 42, h: 32 },
  { dir: [13, 6, 46], at: [0, 9.8, -2], w: 34, h: 22 },
];
const WIDE = [
  { cx: 0.735, cy: 0.65, rw: 0.47, rh: 0.62 }, // .opening .chapter-still in home.css repeats these numbers
  { cx: 0.69, cy: 0.55, rw: 0.52, rh: 0.86 },
  { cx: 0.29, cy: 0.54, rw: 0.49, rh: 0.86 },
  { cx: 0.67, cy: 0.53, rw: 0.56, rh: 0.86 },
  { cx: 0.67, cy: 0.54, rw: 0.54, rh: 0.72 },
  { cx: 0.67, cy: 0.54, rw: 0.52, rh: 0.72 },
];
// Where the standing box waits while the carts use the table: x, z.
const BOX_PLACE = {
  'bao-toan-co-nang': [2, -17],
  'va-cham': [0, -22],
  'luc-huong-tam': [3, -27],
};

// Short demonstrations, played once when an experiment comes into view.
const demos = {
  'moment-luc': (t) => ({ d2: 2 + 3.7 * span(t, 0.8, 2.4) }),
  'tong-hop-luc': (t) => ({ spread: 3.2 + 1.8 * span(t, 0.8, 2.2) }),
  'dinh-luat-hooke': (t) => ({ n: Math.min(10, 2 + 2 * Math.floor(Math.max(0, t - 0.6) / 0.8)) }),
  'bao-toan-co-nang': (() => {
    const model = ramp({ height: 7 });
    return (t) => ({ mark: Math.max(6, model.mark(Math.max(0, t - 0.9) * 0.4)) });
  })(),
  'va-cham': (() => {
    const model = collision({ type: 'soft', speed: 0.5 });
    return (t) => model.at(Math.min(Math.max(0, t - 0.9) * 0.4, 0.62));
  })(),
  'luc-huong-tam': (() => {
    const model = orbit({ speed: 0.6 });
    return (t) => ({ distance: 100 * model.distance(Math.min(Math.max(0, t - 0.9) * 0.6, model.timeFor(0.93))) });
  })(),
};
// How far past its stop each chapter keeps its text, before the box crosses that side of the screen.
const LEAVE = [0.42, 0.34, 0.34, 0.16, 0.44];
const DEMO_SECONDS = 6.5;

export function initKitStory(root) {
  const host = root.querySelector('.stage');
  const chapters = [...root.querySelectorAll('[data-chapter]')];
  const items = [...root.querySelectorAll('[data-experiment]')];
  const pointer = root.querySelector('.story-ruler [data-needle]');
  const rulerLinks = [...root.querySelectorAll('.story-ruler a')];
  const stops = [...root.querySelectorAll('.story-stop')];
  const stage = createStage(host);
  const ids = items.map((item) => item.dataset.experiment);
  const wide = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)');
  // On upright screens the text sits at the bottom, so the box gets whatever height each chapter leaves free.
  let tall = [];
  const texts = chapters.map((chapter) => chapter.querySelector('.chapter-text'));
  function fitTall() {
    const height = host.clientHeight || 1;
    tall = texts.map((text) => {
      const free = clamp((height - text.offsetHeight - 34) / height, 0.2, 0.8);
      return { cx: 0.5, cy: free / 2, rw: 0.9, rh: free * 0.84 };
    });
    stage.request();
  }

  const kit = kitBox();
  stage.scene.add(kit.root);
  const shadow = contactShadow(30, 20, 0.4);
  stage.scene.add(shadow);
  const sizes = [
    dimension([-15, 0.1, 12], [15, 0.1, 12]),
    dimension([17.2, 0.1, -10], [17.2, 0.1, 10]),
    dimension([-16.6, 0, 10], [-16.6, 5.1, 10], [1, 0, 0]),
  ];
  stage.scene.add(...sizes);
  const sheet = [dimension([-14, 0.4, 1.4], [14, 0.4, 1.4]), dimension([16.4, 0.8, 0], [16.4, 19.2, 0], [1, 0, 0])];
  stage.scene.add(...sheet);

  let goal = 0; // position from scrolling: 0–4 chapters, 5–11 experiments
  let shown = -1; // position on screen, eased towards goal
  const near =
    (chapter, reach = 0.16) =>
    () =>
      Math.abs(shown - chapter) < reach;
  stage.setLabels([
    { text: '30 cm', kind: 'size', at: () => [0, 0.1, 12], offset: [0, 0], when: near(0) },
    { text: '20 cm', kind: 'size', at: () => [17.2, 0.1, 0], offset: [0, 0], when: near(0) },
    { text: '5 cm', kind: 'size', at: () => [-16.6, 2.5, 10], offset: [0, 0], when: near(0) },
    { text: '2 xe lăn lắp sẵn', at: () => [-4.3, 4, -4], offset: [-20, -58], when: near(2) },
    { text: 'Tâm quay', at: () => [10.1, 2.4, -5.5], offset: [54, -40], when: near(2) },
    { text: '10 đai ốc, 6 dây thun', at: () => [-11, 2, 5], offset: [-40, 66], when: near(2) },
    { text: 'Thước nhựa 20 cm', at: () => [11.5, 1.9, 2], offset: [-6, -36], when: near(2) },
    { text: '2 dải đo', at: () => [8.5, 1, 6], offset: [60, 44], when: near(2) },
    { text: 'Sổ tay gập đôi', at: () => [0, 18.2, 3], offset: [-120, -36], when: near(3) },
    { text: 'Dụng cụ', at: () => [-9.4, 11.6, -1], offset: [-90, -20], when: near(3) },
    { text: 'Tấm nền in thước', at: () => [-9, 6.4, 9], offset: [-60, 46], when: near(3) },
    { text: 'Điểm C', at: () => [0, 18.31, 0], offset: [96, -40], when: near(4) },
    { text: '28 cm', kind: 'size', at: () => [0, 0.4, 1.4], offset: [0, 0], when: near(4) },
    { text: '18,4 cm', kind: 'size', at: () => [16.4, 10, 0], offset: [0, 0], when: near(4) },
  ]);

  // Rigs are heavy, so each is built the first time it is close.
  const rigs = {};
  function rigFor(id) {
    if (!rigs[id]) {
      const rig = rigFactories[id]();
      if (rig.usesBox) rig.group.children[0].children.forEach((mesh) => (mesh.visible = false));
      rig.set({ ...restState[id], ...demos[id](0) }, true);
      rig.show(-1, true);
      rig.group.visible = false;
      stage.warm(rig.group);
      stage.scene.add(rig.group);
      rigs[id] = rig;
    }
    return rigs[id];
  }
  let active = null;
  let clock = 0;
  const boxAt = [0, 0];

  function measure() {
    const top = -root.getBoundingClientRect().top;
    const offsets = stops.map((stop) => stop.offsetTop);
    let i = 0;
    while (i < offsets.length - 1 && top >= offsets[i + 1]) i++;
    const next = offsets[i + 1] ?? offsets[i] + 1;
    goal = Math.max(0, i + clamp((top - offsets[i]) / (next - offsets[i])));
    if (calm()) goal = Math.round(Math.min(goal, 4)) + (goal > 4.5 ? Math.max(0, Math.floor(goal - 4.5) + 0.5) : 0);
    stage.request();
  }
  let currentChapter = -1;
  let currentPhase = '';
  let currentItem = -1;
  function text() {
    const chapter = Math.min(5, Math.round(Math.min(goal, 5)));
    const item = clamp(Math.floor(goal - 4.5), 0, 5);
    const offset = goal - chapter;
    const phase = offset > (LEAVE[chapter] ?? 9) ? 'past' : offset < -0.36 ? 'next' : 'on';
    if (chapter !== currentChapter || phase !== currentPhase) {
      currentChapter = chapter;
      currentPhase = phase;
      chapters.forEach((el, i) => {
        el.dataset.state = i === chapter ? phase : i < chapter ? 'past' : 'next';
      });
      rulerLinks.forEach((link, i) =>
        i === chapter ? link.setAttribute('aria-current', 'step') : link.removeAttribute('aria-current'),
      );
    }
    if (item !== currentItem) {
      currentItem = item;
      items.forEach((el, i) => el.toggleAttribute('data-on', i === item));
    }
  }

  function pose(p) {
    const q = Math.min(p, 4);
    const i = Math.min(3, Math.floor(q));
    const t = q - i;
    const e = span(t, 0.1, 0.9);
    const state = { lid: 0, book: 0, layers: 0, stand: 0, empty: 0 };
    if (i === 0) state.lid = e;
    if (i === 1) Object.assign(state, { lid: 1, book: e });
    if (i === 2) Object.assign(state, { lid: 1, book: 1 - span(t, 0.08, 0.55), layers: span(t, 0.42, 0.92) });
    if (i === 3)
      Object.assign(state, {
        lid: 1 - span(t, 0.34, 0.66),
        layers: 1,
        empty: span(t, 0.05, 0.5),
        stand: span(t, 0.6, 0.95),
      });
    kit.set(state);
    shadow.material.opacity = 0.4 * (1 - state.stand);
    sizes.forEach((g) => (g.visible = p < 0.16));
    sheet.forEach((g) => (g.visible = p > 3.84 && p < 4.16));

    const region = (k) => (wide.matches ? WIDE[k] : tall[k]);
    let view = mixView(VIEWS[i], VIEWS[i + 1], e);
    let place = mixRegion(region(i), region(i + 1), e);
    if (p > 4) {
      const u = span(p - 4, 0.15, 0.6);
      view = mixView(VIEWS[4], rigView, u);
      place = mixRegion(region(4), region(5), u);
    }
    frameView(stage, view, place);
  }
  let rigView = VIEWS[4];

  stage.onFrame((dt) => {
    const still = calm();
    if (shown < 0 || still) shown = goal;
    else {
      const gap = goal - shown;
      shown = Math.abs(gap) < 0.0008 ? goal : shown + gap * (1 - Math.exp(-dt * 9));
    }
    let moving = shown !== goal;
    if (goal > 3.2) ids.slice(0, 1).forEach(rigFor);
    const index = shown < 4.35 ? -1 : clamp(Math.floor(shown - 4.5), 0, 5);
    const id = ids[index];
    if (id !== active) {
      if (active) rigs[active].show(-1, still);
      active = id;
      clock = 0;
      if (id) {
        const rig = rigFor(id);
        rig.set({ ...restState[id], ...demos[id](0) }, true);
        rig.show(9, still);
        rig.group.visible = true;
        if (ids[index + 1]) setTimeout(() => rigFor(ids[index + 1]), 500);
      }
    }
    for (const [key, rig] of Object.entries(rigs)) {
      if (!rig.group.visible) continue;
      if (rig.step(dt)) moving = true;
      else if (key !== active) rig.group.visible = false;
    }
    if (active) {
      const rig = rigs[active];
      clock = still ? DEMO_SECONDS : clock + dt;
      if (clock <= DEMO_SECONDS + dt || still) rig.set(demos[active](clock), still);
      if (rig.animate(dt) || (clock < DEMO_SECONDS && !still)) moving = true;
      const k = still ? 1 : 1 - Math.exp(-dt * 5);
      rigView = mixView(rigView, rig.views.angle, k);
      if (Math.abs(rigView.w - rig.views.angle.w) + Math.abs(rigView.dir[0] - rig.views.angle.dir[0]) > 0.02)
        moving = true;
    }
    const target = (active && BOX_PLACE[active]) || [0, 0];
    target.forEach((v, k) => {
      const gap = v - boxAt[k];
      boxAt[k] = still || Math.abs(gap) < 0.01 ? v : boxAt[k] + gap * (1 - Math.exp(-dt * 5));
      if (boxAt[k] !== v) moving = true;
    });
    kit.root.position.set(boxAt[0], 0, boxAt[1]);
    pose(shown);
    if (pointer) pointer.style.setProperty('--at', String(Math.min(shown, 5) / 5));
    return moving;
  });

  addEventListener(
    'scroll',
    () => {
      measure();
      text();
    },
    { passive: true },
  );
  stage.onResize = () => {
    fitTall();
    measure();
    text();
  };
  // Links inside a chapter that is not showing bring it into view when they receive focus.
  root.addEventListener('focusin', (event) => {
    const chapter = chapters.indexOf(event.target.closest('[data-chapter]'));
    const item = items.indexOf(event.target.closest('[data-experiment]'));
    const wanted = chapter === 5 && item >= 0 ? 5 + item : chapter;
    if (chapter < 0 || !event.target.matches(':focus-visible')) return;
    if (chapter !== currentChapter || (chapter === 5 && item >= 0 && item !== currentItem)) jump(wanted, 'auto');
  });
  function jump(index, behavior) {
    const stop = stops[index];
    if (!stop) return;
    scrollTo({
      top: scrollY + root.getBoundingClientRect().top + stop.offsetTop,
      behavior: calm() ? 'auto' : behavior,
    });
  }
  rulerLinks.forEach((link, i) =>
    link.addEventListener('click', (event) => {
      event.preventDefault();
      jump(i, 'smooth');
    }),
  );
  items.forEach((item, i) => item.querySelector('button')?.addEventListener('click', () => jump(5 + i, 'smooth')));
  const textSize = new ResizeObserver(fitTall);
  texts.forEach((text) => textSize.observe(text));
  stage.start();
  Promise.all([stage.ready, ...pending]).then(() => {
    host.dataset.ready = 'true';
    stage.request();
  });
  return stage;
}
