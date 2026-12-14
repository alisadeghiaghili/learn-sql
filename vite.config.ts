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
    {
      name: 'preload-wasm',
      // The SQLite/WASM engine (~670 KB) is the largest boot asset, but its
      // URL is only known after the bundle is written. Preloading it from
      // index.html starts the fetch during HTML parse instead of after the
      // entry chunk has downloaded and parsed — the single biggest win for
      // time-to-engine on mobile. `crossorigin="anonymous"` is REQUIRED:
      // sql.js fetches with credentials:"same-origin" in cors mode, and
      // without the attribute Chromium does not match the preload to that
      // request — the wasm downloads twice (measured). The asset is public
      // and same-origin, so anonymous CORS costs nothing.
      transformIndexHtml: {
        order: 'post' as const,
        handler(html: string, ctx: { bundle?: Record<string, { fileName: string }> }) {
          const wasm = Object.values(ctx.bundle ?? {}).find((c) =>
            c.fileName.endsWith('.wasm'),
          );
          if (!wasm) return html;
          return html.replace(
            '</head>',
            `    <link rel="preload" as="fetch" crossorigin="anonymous" href="./${wasm.fileName}">\n  </head>`,
          );
        },
      },
    },
  ],
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        // Keep the engine's asset/chunk filenames opaque: a `sql-wasm-*`
        // name would advertise the stack in view-source (the preload link)
        // and in the bundle's import graph. Filenames stay content-hashed,
        // so caching is unaffected.
        assetFileNames: (asset) =>
          asset.name?.endsWith('.wasm')
            ? 'assets/e-[hash][extname]'
            : 'assets/[name]-[hash][extname]',
        chunkFileNames: (chunk) =>
          chunk.name.startsWith('sql-wasm')
            ? 'assets/e-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
