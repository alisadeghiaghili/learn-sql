/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The boot splash (index.html) carries a __APP_VERSION__ placeholder; inject
// the package version at build/dev time so it can never drift from package.json.
const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8'),
) as { version: string };

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'splash-version',
      transformIndexHtml(html: string) {
        return html.replace('__APP_VERSION__', `v${version}`);
      },
    },
  ],
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
