// Homepage: the kit story, the ruler that can be read, and the paper-to-screen comparison.
import { hookeLength } from '../lab/models.js';

const decimals = (value, digits) =>
  new Intl.NumberFormat('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

function initReading(section) {
  const band = section.querySelector('[data-big-ruler]');
  const svg = band.querySelector('svg');
  const needle = band.querySelector('.big-needle');
  const nuts = [...section.querySelectorAll('[data-nut]')];
  const out = (name) => section.querySelector(`[data-${name}]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let from = 7.45; // centimetres at the left edge
  let across = 1.2; // centimetres visible
  let count = 2;
  let shown = hookeLength(2);
  let speed = 0;
  let frame = 0;
  let last = 0;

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
        `<path d="M${x(cm)} 0V${height * tall}" stroke="#14284b" stroke-width="${major ? 5 : mm ? 2.5 : 1.2}"/>`,
      );
      if (x(cm) > 24 && x(cm) < width - 24 && (major || (mm && (middle || width >= 700)))) {
        const size = major ? Math.min(76, height * 0.27) : Math.min(22, height * 0.09);
        parts.push(
          `<text x="${x(cm) + (major ? 14 : 0)}" y="${major ? height * 0.52 : height * tall + size * 1.15}" text-anchor="${major ? 'start' : 'middle'}" font-size="${size}" font-weight="${major ? 800 : 650}" fill="${major ? '#0b2c7d' : '#3b4b69'}">${major ? cm : decimals(cm, 1)}</text>`,
        );
      }
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.innerHTML = parts.join('');
    place();
  }
  function place() {
    needle.style.transform = `translateX(${x(shown)}px)`;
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
    const extra = Math.round((hookeLength(count) - hookeLength(2)) * 20) / 20;
    out('delta').textContent =
      count === 2
        ? 'Đây là mốc. Hãy treo thêm.'
        : `Dài thêm ${decimals(extra, 2)} cm so với lúc treo 2 đai ốc. Tính ra mỗi đai ốc kéo thêm khoảng ${decimals((extra * 10) / (count - 2), 1)} mm.`;
    if (calm.matches) {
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

function initWipe(figure) {
  figure.querySelector('input').addEventListener('input', (event) => {
    figure.style.setProperty('--cut', event.target.value + '%');
  });
}

export function initHome() {
  const story = document.querySelector('.kit-story');
  if (!story) return;
  initReading(document.querySelector('.reading-band'));
  initWipe(document.querySelector('[data-wipe]'));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  // Phones with little memory or a data-saving connection get the pictures instead of the 3D download.
  const light = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  // A phone held sideways is too short for a pinned scene with text, so it reads as a normal page.
  const short = matchMedia('(max-height: 479px)');
  let failed = !context || light;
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
