// Images used by the page templates. `npm run assets:optimize` writes public/assets/web/<name>.<type> from
// `source` at `width` pixels. Entries with `render` are stills of the 3D kit; scripts/render-kit.mjs makes
// them from the same code that draws the live scene. `size` is printed so the browser reserves space.
const render = (width, height) => ({ render: true, size: [width, height] });
export const images = {
  emblem: { source: 'corelab-emblem.jpg', width: 160, size: [160, 160] },
  wordmark: { source: 'corelab-wordmark.jpg', width: 900, size: [900, 450] },
  // A capture of the running moment-luc lesson, see docs/ORIGIN-STORY.md.
  'lab-screen': { source: 'corelab-lab-screen.png', width: 1400, size: [1600, 1000] },
  // Article pages as they looked on 25 December 2026, see docs/ORIGIN-STORY.md.
  'press-nld': { source: 'press-nld.png', width: 1300, size: [1980, 1120] },
  'press-giaoduc': { source: 'press-giaoduc.png', width: 1300, size: [1384, 1550] },
  'press-vov': { source: 'press-vov.png', width: 1300, size: [1560, 1380] },
  'press-dantri': { source: 'press-dantri.png', width: 1300, size: [1448, 796] },
  'press-thoidai': { source: 'press-thoidai.png', width: 1300, size: [1692, 952] },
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
  'class-boxes': render(2400, 1200),
  'class-boxes-given': render(1720, 860),
  'hook-drawn': render(900, 2000),
  'hook-solid': render(900, 2000),
  'steel-nut': render(260, 240),
  // The homepage ruler without 3D: one picture for each number of nuts.
  ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`reading-${i + 2}`, render(1200, 900)])),
};
