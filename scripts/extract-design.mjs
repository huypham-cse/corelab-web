import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { XMLParser } from 'fast-xml-parser';
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  textNodeName: 'textContent',
  parseAttributeValue: false,
});
const output = 'public/assets';
fs.mkdirSync(output, { recursive: true });
const hashes = new Map();
const frames = {};
function visit(node, fn, tag = '') {
  if (Array.isArray(node)) return node.forEach((x) => visit(x, fn, tag));
  if (!node || typeof node !== 'object') return;
  fn(node, tag);
  for (const [key, value] of Object.entries(node)) if (typeof value === 'object') visit(value, fn, key);
}
for (const filename of fs.readdirSync('design/figma').filter((f) => f.endsWith('.svg'))) {
  const svg = parser.parse(fs.readFileSync(path.join('design/figma', filename), 'utf8')).svg;
  const frame = { width: +svg.width, height: +svg.height, images: [], text: [], shapes: [], colors: {} };
  visit(svg, (node, tag) => {
    if (tag === 'image') {
      const href = node['xlink:href'] || node.href;
      if (!href?.startsWith('data:')) return;
      const [, type, b64] = href.match(/^data:image\/([^;]+);base64,([\s\S]+)$/) || [];
      if (!b64) return;
      const buffer = Buffer.from(b64, 'base64');
      const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 12);
      const file = hashes.get(hash) || `figma-${hash}.${type === 'jpeg' ? 'jpg' : type}`;
      if (!hashes.has(hash)) fs.writeFileSync(path.join(output, file), buffer);
      hashes.set(hash, file);
      frame.images.push({ id: node.id, width: +node.width, height: +node.height, file });
    }
    if (tag === 'text')
      frame.text.push({
        id: node.id,
        font: node['font-family'],
        size: +node['font-size'],
        weight: node['font-weight'] || '400',
        fill: node.fill,
        spans: node.tspan,
      });
    if (tag === 'rect') {
      const { id, x, y, width, height, rx, fill, stroke } = node;
      frame.shapes.push({ id, x, y, width, height, rx, fill, stroke });
    }
    if (node.fill?.startsWith('#')) frame.colors[node.fill] = (frame.colors[node.fill] || 0) + 1;
  });
  frames[filename.replace('.svg', '')] = frame;
}
fs.writeFileSync('design/manifest.json', JSON.stringify(frames, null, 2));
console.log(
  JSON.stringify(
    {
      uniqueImages: hashes.size,
      frames: Object.fromEntries(
        Object.entries(frames).map(([name, f]) => [name, { width: f.width, height: f.height, images: f.images }]),
      ),
    },
    null,
    2,
  ),
);
