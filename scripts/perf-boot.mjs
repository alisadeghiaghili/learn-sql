/**
 * Mobile boot profiler (working script, not part of the app).
 *
 * Serves ./dist, opens it under Pixel-5 emulation with 4x CPU throttling and
 * ~8 Mbit/30 ms network, and reports when the app becomes usable:
 *   - bytes transferred per asset class
 *   - DOMContentLoaded
 *   - boot splash dismissed (engine live)
 *   - SQL editor visible (first interaction possible)
 *
 * Usage: node scripts/perf-boot.mjs [--dir dist] [--cpu 4] [--mbit 8]
 */

import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

let dir = path.resolve('dist');
let cpuRate = 4;
let mbit = 8;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--dir') dir = path.resolve(argv[(i += 1)]);
  else if (argv[i] === '--cpu') cpuRate = Number(argv[(i += 1)]);
  else if (argv[i] === '--mbit') mbit = Number(argv[(i += 1)]);
}

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.map': 'application/json',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.join(dir, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(dir)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' });
const context = await browser.newContext({ ...devices['Pixel 5'] });
const page = await context.newPage();

const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 30,
  downloadThroughput: (mbit * 1024 * 1024) / 8,
  uploadThroughput: (2 * 1024 * 1024) / 8,
});

const t0 = Date.now();
const marks = {};
await page.goto(`http://localhost:${port}/`, { waitUntil: 'commit' });

// Splash dismissed = engine live + min-visible elapsed.
await page.waitForFunction(
  () => !document.getElementById('boot-splash') || document.getElementById('boot-splash').classList.contains('bs-done'),
  { timeout: 60_000, polling: 100 },
);
marks.splashDone = Date.now() - t0;

// Editor visible = first interaction possible.
await page.waitForSelector('textarea[aria-label="SQL editor"]', { timeout: 30_000 });
marks.editorVisible = Date.now() - t0;

const resources = await page.evaluate(() =>
  performance
    .getEntriesByType('resource')
    .map((e) => ({ name: e.name.split('/').pop(), type: e.initiatorType, bytes: e.transferSize })),
);

const byExt = {};
for (const r of resources) {
  const ext = (r.name.match(/\.(js|wasm|css|woff2?|json|svg)$/) ?? [, 'other'])[1];
  byExt[ext] = (byExt[ext] ?? 0) + r.bytes;
}

console.log(
  JSON.stringify(
    {
      cpuThrottle: cpuRate,
      networkMbps: mbit,
      marks,
      transferredKB: Object.fromEntries(
        Object.entries(byExt).map(([k, v]) => [k, Math.round(v / 1024)]),
      ),
      totalTransferredKB: Math.round(Object.values(byExt).reduce((a, b) => a + b, 0) / 1024),
    },
    null,
    2,
  ),
);

await browser.close();
server.close();