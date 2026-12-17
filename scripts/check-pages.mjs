#!/usr/bin/env node
// node scripts/check-pages.mjs [https://owner.github.io/repo/]
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

// Serve only the project subdirectory. A fallback at / would hide broken URLs.
const mount = (process.env.SITE_BASE ?? '/linear-algebra').replace(/\/$/, '') + '/';
const dist = path.resolve('dist') + path.sep;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm',
};
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(dist, url.slice(mount.length) + (url.endsWith('/') ? 'index.html' : ''));
    if (!url.startsWith(mount) || !file.startsWith(dist)) return res.writeHead(404).end();
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
try {
  let base = process.argv[2];
  if (!base) {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = 'http://127.0.0.1:' + server.address().port + mount;
  }
  base = base.replace(/\/$/, '') + '/';
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.on('requestfailed', r => {
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(r.failure()?.errorText + ' ' + r.url());
  });

  const chapter = base + 'book/core/01/';
  const section = chapter + '01/';
  await page.goto(base + '#volume-structure', { waitUntil: 'commit' });
  await page.waitForURL(base + 'contents/#volume-structure');
  await page.locator('#volume-structure details[open]').nth(3).waitFor();
  await page.goto(base);
  await page.locator('a.secondary').click();
  await page.waitForURL(base + 'contents/');
  await page.locator('.toc-unit h3 a').first().click();
  await page.waitForURL(chapter);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href').then(href => new URL(href).pathname), new URL(chapter).pathname);
  assert.equal(await page.locator('.side-chapter a[aria-current="page"]').first().getAttribute('href'), new URL(chapter).pathname);
  const grid = page.getByRole('button', { name: '斜格', exact: true });
  await grid.scrollIntoViewIfNeeded();
  await page.locator('astro-island:not([ssr]) #paper-grid-title').waitFor();
  await grid.click();
  assert.equal(await grid.getAttribute('aria-pressed'), 'true');
  await page.goto(base);
  await page.locator('#resume').click();
  await page.waitForURL(chapter);
  await page.goto(base + 'legacy.html#l01-s1', { waitUntil: 'commit' });
  await page.waitForURL(section);

  await page.fill('#side-search-input', '最小二乘');
  await page.press('#side-search-input', 'Enter');
  await page.waitForURL(url => url.href.startsWith(base + 'search/?') && url.searchParams.get('q') === '最小二乘');
  await page.locator('#results a').nth(1).waitFor();
  const hits = await page.locator('#results a').evaluateAll(links => links.map(a => a.href));
  for (const hit of hits) assert.ok(hit.startsWith(base), hit);
  await page.fill('#q', '1.1');
  await page.press('#q', 'Enter');
  await page.locator('#results a:first-child h2').filter({ hasText: /^1\.1\s/ }).waitFor();
  assert.equal(page.url(), base + 'search/?q=1.1');
  await page.locator('#results a').first().click();
  await page.waitForURL(section);
  assert.deepEqual(errors, []);
  console.log('Pages 目录、交互、续读、旧书签及两种搜索通过', base);
} finally {
  await browser.close();
  if (server.listening) server.close();
}
