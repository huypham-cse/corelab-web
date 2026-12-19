import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
export default defineConfig({
  plugins: [tailwindcss()],
  base: './',
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        readdirSync('.')
          .filter((f) => f.endsWith('.html'))
          .map((f) => [f.replace('.html', ''), resolve(f)]),
      ),
    },
  },
});
