// Homepage: the kit story, the ruler that can be read, and the paper-to-screen comparison.
import { calm, canShow3d } from '../lib/device.js';
import { hookeLength } from '../lab/models.js';

const decimals = (value, digits) =>
  new Intl.NumberFormat('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

function initReading(section) {
  const band = section.querySelector('[data-big-ruler]');
  const svg = band.querySelector('svg');
  const needle = band.querySelector('.big-needle');
  const grown = band.querySelector('.big-delta');
  const nuts = [...section.querySelectorAll('[data-nut]')];
  const out = (name) => section.querySelector(`[data-${name}]`);
  let from = 7.45; // centimetres at the left edge
  let across = 1.2; // centimetres visible
  let count = 2;
  let shown = hookeLength(2);
  let speed = 0;
  let frame = 0;
  let last = 0;

  const board = section.querySelector('[data-reading-board]');
  const still = board.querySelector('img');
  let live;
  if (canShow3d())
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import('../kit/reading.js')
          .then(({ createReading }) => {
            const reading = createReading(board, count);
            live = reading.hang;
            // The picture stays until the first frame is ready to take its place.
            reading.ready.then(() => (still.hidden = true));
          })
          .catch(() => {
            /* The pictures stay in use. */
          });
      },
      { rootMargin: '600px' },
    ).observe(board);

  const x = (cm) => ((cm - from) / across) * band.clientWidth;
  function draw() {
    const width = band.clientWidth;
    const height = band.clientHeight;
    // Phones show less of the scale, so the millimetres stay wide enough to read.
    across = width < 700 ? 1.02 : 1.2;
    from = width < 700 ? 7.52 : 7.45;
    const parts = [];
    for (let half = Math.ceil(from * 20); half <= (from + across) * 20; half++) {
      const cm = half / 20;
      const major = half % 20 === 0;
      const middle = half % 10 === 0;
      const mm = half % 2 === 0;
      const tall = major ? 0.52 : middle ? 0.42 : mm ? 0.3 : 0.15;
      parts.push(
        `<path d="M${x(cm)} 0V${height * tall}" stroke="#c9d8f7" stroke-width="${major ? 5 : mm ? 2.5 : 1.2}"/>`,
      );
      if (x(cm) > 24 && x(cm) < width - 24 && (major || (mm && (middle || width >= 700)))) {
        const size = major ? Math.min(76, height * 0.27) : Math.min(22, height * 0.09);
        parts.push(
          `<text x="${x(cm) + (major ? 14 : 0)}" y="${major ? height * 0.52 : height * tall + size * 1.15}" text-anchor="${major ? 'start' : 'middle'}" font-size="${size}" font-weight="${major ? 800 : 650}" fill="${major ? '#fff' : '#c9d8f7'}">${major ? cm : decimals(cm, 1)}</text>`,
        );
      }
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.innerHTML = parts.join('');
    place();
  }
  function place() {
    needle.style.transform = `translateX(${x(shown)}px)`;
    const start = hookeLength(2);
    const extra = Math.round((shown - start) * 20) / 20;
    grown.style.left = x(start) + 'px';
    grown.style.width = Math.max(0, x(shown) - x(start)) + 'px';
    grown.firstChild.textContent = extra >= 0.1 ? `+${decimals(extra, 2)} cm` : '';
    // The scale is marked every half millimetre, so that is the finest honest reading.
    out('length').textContent = decimals(Math.round(shown * 20) / 20, 2);
  }
  // The band is a lightly damped spring, so the needle overshoots before it settles.
  function tick(now) {
    const dt = Math.min(0.03, (now - last) / 1000 || 0.016);
    last = now;
    const target = hookeLength(count);
    speed += (170 * (target - shown) - 11 * speed) * dt;
    shown += speed * dt;
    if (Math.abs(target - shown) < 0.0006 && Math.abs(speed) < 0.004) {
      shown = target;
      speed = 0;
      frame = 0;
    } else frame = requestAnimationFrame(tick);
    place();
  }
  function hang(n) {
    count = Math.max(2, n);
    nuts.forEach((button, i) => button.setAttribute('aria-pressed', String(i < count)));
    out('count').textContent = count;
    if (live) live(count);
    else still.src = still.src.replace(/reading-\d+/, `reading-${count}`);
    const extra = Math.round((hookeLength(count) - hookeLength(2)) * 20) / 20;
    out('delta').textContent =
      count === 2
        ? 'Đây là mốc. Hãy treo thêm.'
        : `Dài thêm ${decimals(extra, 2)} cm so với lúc treo 2 đai ốc. Tính ra mỗi đai ốc kéo thêm khoảng ${decimals((extra * 10) / (count - 2), 1)} mm.`;
    if (calm()) {
      shown = hookeLength(count);
      place();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  nuts.forEach((button, i) => button.addEventListener('click', () => hang(i + 1 === count ? i : i + 1)));
  new ResizeObserver(draw).observe(band);
}

/** Two carts to pull and let go. The room for them is reserved only where they can be shown. */
function initTrack(track) {
  if (!canShow3d()) return;
  track.dataset.live = '';
  let carts;
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('../kit/carts.js')
        .then(({ createCarts }) => {
          carts = createCarts(track.querySelector('.track-stage'));
          if (calm()) return;
          // One push when the band comes into view shows that they roll.
          new IntersectionObserver(
            ([seen], once) => {
              if (!seen.isIntersecting) return;
              once.disconnect();
              carts.push();
            },
            { threshold: 0.8 },
          ).observe(track);
        })
        .catch(() => delete track.dataset.live);
    },
    { rootMargin: '500px' },
  ).observe(track);
  track.querySelector('button').addEventListener('click', () => carts?.push());
}

function initWipe(figure) {
  figure.querySelector('input').addEventListener('input', (event) => {
    delete figure.dataset.enter;
    figure.style.setProperty('--cut', event.target.value + '%');
  });
}

/** Drawn boxes near the pointer turn into real ones. One slow pass on first sight shows it on phones too. */
function initLamp(field) {
  const section = field.closest('.giving');
  const lamp = field.lastElementChild;
  let goal = [0.3, 0.7, 0]; // x and y as fractions of the picture, and how far the lamp is open
  let now = goal;
  let frame = 0;
  let tour = 0; // when the pass started, 0 when there is none
  function tick(time) {
    if (tour) {
      const t = Math.min(1, Math.max(0, time - tour) / 3600);
      goal = [0.05 + t * 0.75, 0.7 - Math.sin(t * Math.PI) * 0.22, t < 1 ? 1 : 0];
      if (t === 1) tour = 0;
    }
    now = now.map((v, i) => (calm() ? goal[i] : v + (goal[i] - v) * 0.13));
    lamp.style.setProperty('--x', now[0] * 100 + '%');
    lamp.style.setProperty('--y', now[1] * 100 + '%');
    lamp.style.setProperty('--r', now[2]);
    frame = tour || now.some((v, i) => Math.abs(v - goal[i]) > 0.001) ? requestAnimationFrame(tick) : 0;
  }
  function move(next) {
    goal = next;
    frame ||= requestAnimationFrame(tick);
  }
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    tour = 0;
    const box = field.getBoundingClientRect();
    move([(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, 1]);
  });
  section.addEventListener('pointerleave', () => {
    if (!tour) move([goal[0], goal[1], 0]);
  });
  if (calm()) return;
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      tour = performance.now();
      move(goal);
    },
    { threshold: 0.45 },
  ).observe(field);
}

export function initHome() {
  const story = document.querySelector('.kit-story');
  if (!story) return;
  initReading(document.querySelector('.reading-band'));
  initWipe(document.querySelector('[data-wipe]'));
  initTrack(document.querySelector('[data-track]'));
  initLamp(document.querySelector('[data-lamp]'));
  // A phone held sideways is too short for a pinned scene with text, so it reads as a normal page.
  const short = matchMedia('(max-height: 479px)');
  let failed = !canShow3d();
  let started = false;
  function apply() {
    const still = failed || short.matches;
    story.toggleAttribute('data-still', still);
    story.querySelectorAll('.contents button').forEach((button) => (button.tabIndex = still ? -1 : 0));
    if (still || started) return;
    started = true;
    import('../kit/story.js')
      .then(({ initKitStory }) => initKitStory(story))
      .catch(() => {
        failed = true;
        apply();
      });
  }
  short.addEventListener('change', apply);
  apply();
}
