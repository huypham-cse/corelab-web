// Behaviour of story.html. Everything here is an addition: without it the page is a readable article.
import { hookeLength } from '../lab/models.js';
import { $, $$ } from '../lib/dom.js';
import { canShow3d } from '../lib/device.js';
import { finishIntro } from '../lib/intro.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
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
    if (calm.matches) {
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
    hang(n) {
      band.n = n;
      wake();
    },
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

function initTrial(section, view) {
  const figure = $('[data-figure]', section);
  const slot = $('[data-slot]', section);
  const guess = $('#guess', section);
  const adds = $$('[data-add]', section);
  const reset = $('[data-reset]', section);
  const result = $('[data-result]', section);
  const lines = { guess: $('[data-guess-line]', section), was: $('[data-was-line]', section) };
  const move = drawingOf(figure, 4);
  function heightOf(cm) {
    const box = slot.getBoundingClientRect();
    if (view.world && view.scene === 'try') return view.world.readingAt(cm) - box.top;
    const matrix = $('svg', figure).getScreenCTM();
    return matrix ? matrix.d * (44 + cm * 20) + matrix.f - box.top : 0;
  }
  function placeLines() {
    lines.guess.style.transform = `translateY(${heightOf(Number(guess.value))}px)`;
    lines.was.style.transform = `translateY(${heightOf(hookeLength(2))}px)`;
  }
  const spring = createBand(2, (band) => {
    move(band);
    if (view.scene === 'try') view.world?.setBand({ n: band.n, length: band.length });
  });
  function say(text = '') {
    result.replaceChildren(
      ...text
        .split('\n')
        .filter(Boolean)
        .map((part, i) => {
          const p = document.createElement('p');
          p.textContent = part;
          if (!i) p.className = 'o-reading';
          return p;
        }),
    );
  }
  function update() {
    const value = number(Number(guess.value), 2) + ' cm';
    $('[data-guess]', section).textContent = value;
    guess.setAttribute('aria-valuetext', value);
    $('span', lines.guess).textContent = 'Bạn đoán ' + number(Number(guess.value), 2);
    placeLines();
  }
  function hang(extra) {
    adds.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i < extra));
      button.disabled = i !== extra;
    });
    guess.disabled = extra > 0;
    reset.hidden = lines.was.hidden = !extra;
    section.dataset.extra = extra;
    spring.hang(2 + extra);
    if (extra === 1) say('Thêm một chiếc: kim xuống khoảng 1 mm.\nCòn một chiếc nữa.');
    else if (extra === 2) {
      // The scale is marked every half millimetre, so that is the finest honest reading.
      const read = Math.round(hookeLength(4) * 20) / 20;
      const off = Math.round((Number(guess.value) - read) * 100) / 10;
      const verdict =
        Math.abs(off) < 0.75
          ? 'Bạn đoán trúng rồi.'
          : `Bạn đoán ${off > 0 ? 'dài hơn' : 'ngắn hơn'} ${number(Math.abs(off), off % 1 ? 1 : 0)} mm. Đoán rồi đo lại mới biết, thí nghiệm là vậy.`;
      say(
        `${number(read, 2)} cm. Dài thêm 2 mm.\n${verdict}\nMỗi đai ốc kéo sợi thun dài thêm khoảng 1 mm. Trong giới hạn đàn hồi, độ giãn tỉ lệ thuận với lực kéo: đó là định luật Hooke.\nBạn vừa tự mình khám phá một hiện tượng Vật lí. Chúng mình muốn nhiều học sinh hơn cũng có khoảnh khắc này.`,
      );
    } else say();
    placeLines();
  }
  guess.addEventListener('input', update);
  adds.forEach((button, i) =>
    button.addEventListener('click', () => {
      hang(i + 1);
      (adds[i + 1] ?? reset).focus({ preventScroll: true });
    }),
  );
  reset.addEventListener('click', () => {
    hang(0);
    guess.focus({ preventScroll: true });
  });
  hang(0);
  update();
  return { spring, placeLines };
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
  if (calm.matches) return;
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
  const trial = initTrial(scenes.find((s) => s.name === 'try').section, view);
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
  const covers = (section) => {
    const box = section.getBoundingClientRect();
    return box.top <= innerHeight / 2 && box.bottom > innerHeight / 2;
  };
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
      if (calm.matches && name !== 'end') q = beat;
      if (calm.matches && name === 'end') q = beats - 1;
      if (parts.length > 1) for (const [node, on] of parts) node.toggleAttribute('data-on', on.includes(beat));
      things.forEach((node) => node.toggleAttribute('data-on', Number(node.dataset.thing) === beat));
      if (name === 'room') night = 1 - clamp((q - 1.15) / 0.6);
      if (name === 'room' && q < 1.5 && box.top < 60 && box.bottom > middle) tone = 'night';
      if (covers(section)) {
        if (view.scene !== name) {
          view.scene = name;
          if (name === 'open') opening.paint();
          if (name === 'try') trial.spring.paint();
        }
        view.world?.show(name, slot, q);
        if (name === 'try') requestAnimationFrame(trial.placeLines);
      } else if (view.scene === name) view.world?.show(name, slot, q);
    }
    if (view.scene === 'try' && scenes.some(({ name, section }) => name === 'try' && covers(section))) tone = 'board';
    root.style.setProperty('--night', String(night));
    page.dataset.tone = tone;
  }
  addEventListener('scroll', scroll, { passive: true });
  new ResizeObserver(scroll).observe(root);
  addEventListener('resize', scroll);

  // The next text of a pinned scene is one step of scrolling away, not somewhere else on the page.
  $('.o-cue a', root).addEventListener('click', (event) => {
    if (root.hasAttribute('data-still')) return;
    event.preventDefault();
    const { section } = scenes[0];
    scrollTo({ top: section.offsetHeight - innerHeight, behavior: calm.matches ? 'auto' : 'smooth' });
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
          const world = createOriginStage($('.o-stage', root), {
            onTurn: (turn) => root.style.setProperty('--turn', turn.toFixed(3)),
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
    if (calm.matches || scrollY > innerHeight / 2) return world.setLift(1);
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
