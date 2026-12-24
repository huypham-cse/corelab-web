// Images used by the page templates. `npm run assets:optimize` writes public/assets/web/<name>.<type> from
// `source` at `width` pixels. Entries with `render` are stills of the 3D kit; scripts/render-kit.mjs makes
// them from the same code that draws the live scene. `size` is printed so the browser reserves space.
const render = (width, height) => ({ render: true, size: [width, height] });
export const images = {
  emblem: { source: 'corelab-emblem.jpg', width: 160, size: [160, 160] },
  wordmark: { source: 'corelab-wordmark.jpg', width: 900, size: [900, 450] },
  // A capture of the running moment-luc lesson, see docs/ORIGIN-STORY.md.
  'lab-screen': { source: 'corelab-lab-screen.png', width: 1400, size: [1600, 1000] },
  'room-lines': render(1200, 1000),
  'room-kit': render(1200, 1000),
  'kit-hero': render(1400, 1000),
  'kit-open': render(1200, 1000),
  'kit-inside': render(1200, 1000),
  'kit-layers': render(1200, 1000),
  'kit-board': render(1200, 900),
  'board-front': render(1280, 840),
  'moment-luc': render(1000, 700),
  'tong-hop-luc': render(1000, 700),
  'bao-toan-co-nang': render(1000, 700),
  'va-cham': render(1000, 700),
  'luc-huong-tam': render(1000, 700),
  'dinh-luat-hooke': render(1000, 700),
};
