import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
export default defineConfig({
  root: 'web',
  publicDir: '../public',
  envDir: '..',
  resolve: { alias: { '/src': resolve('src') } },
  plugins: [tailwindcss()],
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries(
        readdirSync('web')
          .filter((f) => f.endsWith('.html'))
          .map((f) => [f.replace('.html', ''), resolve('web', f)]),
      ),
    },
  },
});
