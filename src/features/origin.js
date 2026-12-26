// Behaviour of story.html. Everything here is an addition: without it the page is a readable article.
import { hookeLength } from '../lab/models.js';
import { $, $$ } from '../lib/dom.js';
import { calm, canShow3d } from '../lib/device.js';
import { finishIntro } from '../lib/intro.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const number = (value, digits) =>
  value.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** A rubber band with a load: overshoots, then settles. `paint` runs on every change. */
function createBand(start, paint) {
  const band = { n: start, length: hookeLength(start), pull: 0 };
  let speed = 0;
  let last = 0;
  let frame = 0;
  function tick(now) {
    const dt = Math.min(0.03, (now - last) / 1000 || 0.016);
    last = now;
    const goal = hookeLength(band.n) + band.pull;
    speed += ((goal - band.length) * 190 - speed * 5.2) * dt;
    band.length += speed * dt;
    const still = Math.abs(goal - band.length) < 0.002 && Math.abs(speed) < 0.02;
    if (still) band.length = goal;
    frame = still ? 0 : requestAnimationFrame(tick);
    paint(band);
  }
  function wake() {
    if (calm()) {
      band.length = hookeLength(band.n) + band.pull;
      speed = 0;
      paint(band);
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  return {
    band,
    paint: () => paint(band),
    pull(cm) {
      band.pull = cm;
      wake();
    },
  };
}

/** Moves the hanging parts of a handbook drawing: 20 units per centimetre, point C at y = 44. */
function drawingOf(figure, drawnFor) {
  const line = $('[data-band]', figure);
  const load = $('[data-hanging]', figure);
  const nuts = $$('rect', load);
  return ({ n, length }) => {
    line.setAttribute('d', `M320 44L320 ${44 + length * 20}`);
    load.setAttribute('transform', `translate(0 ${(length - hookeLength(drawnFor)) * 20})`);
    nuts.forEach((nut, i) => nut.toggleAttribute('hidden', i >= n));
  };
}

function initOpening(section, view) {
  const button = $('[data-touch]', section);
  const move = drawingOf($('[data-figure]', section), 6);
  const spring = createBand(6, (band) => {
    move(band);
    if (view.scene === 'open') view.world?.setBand({ n: band.n, length: band.length });
  });
  let held = 0;
  const release = () => {
    if (!held) return;
    held = 0;
    spring.pull(0);
  };
  button.addEventListener('pointerdown', () => {
    held = 1;
    section.dataset.touched = '';
    spring.pull(0.9);
  });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(name, release);
  button.addEventListener('keydown', (event) => {
    if (event.repeat || !['Enter', ' '].includes(event.key)) return;
    section.dataset.touched = '';
    spring.pull(0.9);
    setTimeout(() => spring.pull(0), 160);
  });
  return spring;
}

/** The box follows the pointer: sideways round it, up and down over and under it. */
function initSpin(slot, view) {
  const RATE = 0.0075; // radians per pixel
  let last = null;
  let speed = [0, 0];
  slot.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button') || !view.world) return;
    last = event;
    speed = [0, 0];
    slot.setPointerCapture(event.pointerId);
    slot.dataset.held = '';
    slot.dataset.turned = '';
    view.world.spin(0, 0, true);
  });
  slot.addEventListener('pointermove', (event) => {
    if (!last) return;
    const dt = Math.max(1, event.timeStamp - last.timeStamp) / 1000;
    const step = [(last.clientX - event.clientX) * RATE, (event.clientY - last.clientY) * RATE];
    if (event.pointerType === 'touch') step[1] = 0; // Up and down belongs to scrolling on a phone.
    speed = speed.map((v, i) => v + (step[i] / dt - v) * Math.min(1, dt * 20));
    view.world.spin(...step, true);
    last = event;
  });
  const release = (event) => {
    if (!last) return;
    const paused = calm() || event.timeStamp - last.timeStamp > 80;
    last = null;
    delete slot.dataset.held;
    view.world.spin(0, 0, false, ...(paused ? [0, 0] : speed.map((v) => clamp(v, -7, 7))));
  };
  slot.addEventListener('pointerup', release);
  slot.addEventListener('pointercancel', release);
  const button = $('[data-turn]', slot);
  button.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [0.26, 0], ArrowRight: [-0.26, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[event.key];
    if (!step) return;
    event.preventDefault();
    slot.dataset.turned = '';
    view.world?.spin(...step, false);
  });
  button.addEventListener('click', () => {
    slot.dataset.turned = '';
    if (calm()) view.world?.spin(Math.PI / 2, 0, false);
    else view.world?.spin(0, 0, false, 4.1);
  });
}

function initNumbers(root) {
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        seen.unobserve(target);
        target.dataset.seen = '';
      }),
    { threshold: 0.25 },
  );
  $$('[data-watch]', root).forEach((node) => seen.observe(node));
  const counter = $('[data-count]', root);
  const total = Number(counter.dataset.count);
  if (calm()) return;
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const start = performance.now();
    const step = (now) => {
      const t = clamp((now - start) / 1500);
      counter.textContent = number(total * (1 - (1 - t) ** 3), 2);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }).observe(counter);
}

export function initOrigin() {
  const root = $('.origin');
  const page = document.documentElement;
  const view = { world: null, scene: '' };
  const scenes = $$('[data-scene]', root).map((section) => ({
    section,
    name: section.dataset.scene,
    slot: $('[data-slot]', section),
    beats: Number(section.style.getPropertyValue('--beats')) || 1,
    parts: $$('[data-beat]', section).map((node) => [node, node.dataset.beat.split(' ').map(Number)]),
    things: $$('[data-thing]', section),
  }));
  const opening = initOpening(scenes.find((s) => s.name === 'open').section, view);
  initSpin(scenes.find((s) => s.name === 'open').slot, view);
  initNumbers(root);

  const links = $$('.plumb a');
  const chapters = links.map((link) => $(link.getAttribute('href')));
  const plumb = $('.plumb');
  let current = 0;
  function progress() {
    const line = innerHeight * 0.4;
    const tops = chapters.map((node) => node.getBoundingClientRect().top);
    const i = Math.max(
      0,
      tops.findLastIndex((top) => top <= line),
    );
    const end = document.documentElement.scrollHeight - innerHeight - scrollY;
    const next = tops[i + 1] ?? Math.max(line + 1, end + line);
    const part = i === tops.length - 1 ? 0 : clamp((line - tops[i]) / (next - tops[i]));
    plumb.style.setProperty('--at', ((i + part) / (tops.length - 1)).toFixed(4));
    if (i !== current) {
      links[current].removeAttribute('aria-current');
      links[i].setAttribute('aria-current', 'step');
      current = i;
    }
    if (i === tops.length - 1) finishIntro();
  }
  // Set where they are read: on the root, each change would restyle the whole article.
  const stageHost = $('.o-stage', root);
  const paper = $('.o-open [data-slot]', root);
  let shownNight;
  function scroll() {
    progress();
    const middle = innerHeight / 2;
    let tone = '';
    let night = 0;
    for (const { section, name, slot, beats, parts, things } of scenes) {
      const box = section.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const travel = box.height - innerHeight;
      let q = travel > 4 ? clamp(-box.top / travel) * (beats - 1) : 0;
      const beat = Math.round(q);
      if (calm() && name !== 'end') q = beat;
      if (calm() && name === 'end') q = beats - 1;
      if (parts.length > 1) for (const [node, on] of parts) node.toggleAttribute('data-on', on.includes(beat));
      things.forEach((node) => node.toggleAttribute('data-on', Number(node.dataset.thing) === beat));
      if (name === 'room') night = 1 - clamp((q - 1.15) / 0.6);
      if (name === 'room' && q < 1.5 && box.top < 60 && box.bottom > middle) tone = 'night';
      if (box.top <= middle && box.bottom > middle) {
        if (view.scene !== name) {
          view.scene = name;
          if (name === 'open') opening.paint();
        }
        view.world?.show(name, slot, q);
      } else if (view.scene === name) view.world?.show(name, slot, q);
    }
    if (night !== shownNight) stageHost.style.setProperty('--night', (shownNight = night));
    if (page.dataset.tone !== tone) page.dataset.tone = tone;
  }
  addEventListener('scroll', scroll, { passive: true });
  new ResizeObserver(scroll).observe(root);
  addEventListener('resize', scroll);

  // The next text of a pinned scene is one step of scrolling away, not somewhere else on the page.
  $('.o-cue a', root).addEventListener('click', (event) => {
    if (root.hasAttribute('data-still')) return;
    event.preventDefault();
    const { section } = scenes[0];
    scrollTo({ top: section.offsetHeight - innerHeight, behavior: calm() ? 'auto' : 'smooth' });
  });

  // Leaving for any page of the site counts as having seen the introduction.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="./"]');
    if (link) finishIntro();
  });

  // A phone held sideways is too short for pinned scenes, so it reads the page with pictures.
  const short = matchMedia('(max-height: 479px)');
  let failed = !canShow3d();
  let started = false;
  function apply() {
    root.toggleAttribute('data-still', failed || short.matches);
    if (!failed && !short.matches && !started) {
      started = true;
      import('../kit/origin.js')
        .then(async ({ createOriginStage }) => {
          const world = createOriginStage(stageHost, {
            onTurn: (turn) => paper.style.setProperty('--turn', turn.toFixed(3)),
          });
          view.world = world;
          // Draw the first scene unseen, then let it replace the drawing it lines up with.
          world.setBand({ n: 6, length: hookeLength(6) });
          scroll();
          if (!view.scene) world.prepare();
          await world.ready();
          root.dataset.live = '';
          rise(world);
          (window.requestIdleCallback ?? setTimeout)(() => world.prepare());
          scroll();
        })
        .catch((error) => {
          console.error(error);
          view.world = null;
          failed = true;
          apply();
        });
    }
    scroll();
  }
  // The printed figure starts to lift off the page by itself, a moment after it has been read.
  function rise(world) {
    if (calm() || scrollY > innerHeight / 2) return world.setLift(1);
    const start = performance.now() + 700;
    const step = (now) => {
      const t = clamp((now - start) / 2200);
      world.setLift(t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  short.addEventListener('change', apply);
  apply();
}
