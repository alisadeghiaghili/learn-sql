/**
 * Headless smoke test for the LearnSQL UI.
 *
 * Usage:
 *   node scripts/smoke.mjs               # serves ./dist and tests it
 *   node scripts/smoke.mjs --dir <dir>   # serves <dir> (e.g. the hardened build)
 *   node scripts/smoke.mjs <baseURL>     # tests an already-running server
 *
 * The deploy workflow runs `--dir dist` after the BLA harden step, so this is
 * also the post-harden gate: a bundle that hardening broke (English default
 * lost, dead engine, page errors) fails the deploy. Console messages are
 * reported but never fail the run — hardened decoys emit benign 404s;
 * only page errors and the explicit checks below are authoritative.
 */

import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// --- arguments: --dir <dir> (self-hosted) or a baseURL positional ---
let dir = null;
let base = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--dir') dir = path.resolve(argv[(i += 1)]);
  else if (!argv[i].startsWith('--')) base = argv[i];
}
if (!dir && !base) dir = path.resolve('dist');

let server = null;
if (dir) {
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    console.error(`smoke: no index.html in ${dir} — run the build first (or pass a baseURL)`);
    process.exit(1);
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
    '.png': 'image/png',
  };
  server = http.createServer((req, res) => {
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
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      res.end(data);
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/`;
}

const checks = [];
const record = (name, ok, detail = '') => {
  checks.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
} catch {
  // No system Chrome on this machine: fall back to the bundled chromium
  // (first time only: `npx playwright install chromium`).
  browser = await chromium.launch({ headless: true });
}

const pageErrors = [];
const consoleErrors = [];
let exitCode = 0;

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.brand', { timeout: 15_000 });

  // English default (#88): the session must open in English no matter what.
  const langState = await page.evaluate(() => ({
    htmlLang: document.documentElement.lang,
    stored: localStorage.getItem('learnsql.lang'),
    langBtn: document.querySelector('.lang-btn span')?.textContent?.trim() ?? '',
    title: document.querySelector('.level-title')?.textContent?.trim() ?? '',
  }));
  record('html lang is "en"', langState.htmlLang === 'en', langState.htmlLang);
  record('learnsql.lang storage is "en"', langState.stored === 'en', String(langState.stored));
  record('language button shows EN', langState.langBtn === 'EN', langState.langBtn);
  record('toolbar opens in English (Sandbox)', langState.title.includes('Sandbox'), langState.title);

  // Welcome dialog on first load.
  const welcomeVisible = await page.$('.welcome-title');
  const welcomeText = welcomeVisible ? await page.textContent('.welcome-body') : '';
  if (welcomeVisible) {
    record('welcome dialog shows the publisher', (welcomeText || '').includes('Ali Sadeghi Aghili'));
    await page.click('.welcome-modal button:has-text("Sandbox")');
    await page.waitForSelector('.welcome-title', { state: 'detached', timeout: 5_000 });
  }

  // The schema panel populates only when the SQL engine (wasm) is live.
  await page.waitForSelector('.table-card', { timeout: 30_000 });
  const tables = await page.$$eval('.table-card h3', (nodes) =>
    nodes.map((n) => n.childNodes[0]?.textContent?.trim() || n.textContent || ''),
  );
  record('SQL engine booted (schema tables rendered)', tables.length > 0, tables.join(', '));

  // Run a query from the editor.
  await page.fill('.sql-editor-textarea', "SELECT name, city FROM customers WHERE city = 'London';");
  await page.click('.editor-toolbar button.primary');
  await page.waitForSelector('.data-grid td', { timeout: 15_000 });
  const rows = await page.$$eval('.data-grid tbody tr', (trs) =>
    trs.map((tr) => tr.textContent || ''),
  );
  record('query runs and returns rows', rows.length > 0, `${rows.length} row(s)`);

  // Levels modal: open and enter the first challenge.
  await page.click('.toolbar-actions button:has-text("Levels")');
  await page.waitForSelector('.level-row', { timeout: 5_000 });
  await page.click('.level-row');
  await page.waitForSelector('.modal', { timeout: 10_000 });
  record('level intro dialog opens', true);

  try {
    fs.mkdirSync(path.dirname('output/playwright/learn-sql-smoke.png'), { recursive: true });
    await page.screenshot({ path: 'output/playwright/learn-sql-smoke.png', fullPage: true });
  } catch {
    // screenshot is best-effort
  }

  record('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  if (consoleErrors.length) {
    console.log(`note: ${consoleErrors.length} console error(s) (non-fatal), e.g. ${consoleErrors[0]}`);
  }
} catch (err) {
  record('smoke run completed', false, String(err).slice(0, 300));
} finally {
  await browser.close();
  server?.close();
}

exitCode = checks.some((c) => !c.ok) ? 1 : 0;
process.exit(exitCode);