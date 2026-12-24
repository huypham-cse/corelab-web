import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { images } from '../src/templates/images.mjs';

const output = 'public/assets/web';
mkdirSync(output, { recursive: true });
for (const [name, { source, width }] of Object.entries(images)) {
  if (!source) continue; // Stills of the 3D kit come from scripts/render-kit.mjs.
  const { size } = await sharp(`public/assets/${source}`)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95, effort: 6 })
    .toFile(`${output}/${name}.webp`);
  console.log(`${name}.webp ${Math.round(size / 1024)} KB`);
}
// Browsers request the icon on every page, so it gets its own small PNG.
await sharp('public/assets/' + images.emblem.source)
  .resize(64)
  .png({ palette: true })
  .toFile(`${output}/favicon.png`);
