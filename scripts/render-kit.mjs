// Renders the stills listed in src/templates/images.mjs from the same code as the live 3D scene.
// Run it after changing src/kit/. It needs Playwright with Chromium, which is not a project dependency:
//   npx playwright@latest install chromium && npm install --no-save playwright && npm run assets:render
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { createServer } from 'vite';
import { images } from '../src/templates/images.mjs';

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright');
const only = process.argv.slice(2);
const output = 'public/assets/web';
mkdirSync(output, { recursive: true });

const page = `<!doctype html><body style="margin:0"><div id="host" style="position:relative"></div><style>.stage-labels{display:none}canvas{position:absolute}</style>
<script type="module">import { renderStill } from '/src/kit/stills.js'; window.renderStill = renderStill;</script>`;
const server = await createServer({
  configFile: 'vite.config.js',
  logLevel: 'error',
  server: { port: 0, host: '127.0.0.1' },
  plugins: [
    {
      name: 'render-page',
      configureServer(s) {
        s.middlewares.use('/__render', async (request, response) => {
          response.setHeader('content-type', 'text/html');
          response.end(await s.transformIndexHtml('/__render', page));
        });
      },
    },
  ],
});
await server.listen();
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const tab = await browser.newPage();
tab.on('pageerror', (error) => console.error(error));
await tab.goto(`http://127.0.0.1:${server.httpServer.address().port}/__render`);
await tab.waitForFunction(() => window.renderStill);
for (const [name, { render, size }] of Object.entries(images)) {
  if (!render || (only.length && !only.includes(name))) continue;
  const data = await tab.evaluate(([n, s]) => window.renderStill(n, s), [name, size]);
  const { size: bytes } = await sharp(Buffer.from(data.split(',')[1], 'base64'))
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toFile(`${output}/${name}.webp`);
  console.log(`${name}.webp ${Math.round(bytes / 1024)} KB`);
}
await browser.close();
await server.close();
