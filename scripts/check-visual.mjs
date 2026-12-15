#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const port = 4402;
const base = `http://127.0.0.1:${port}`;
const update = process.argv.includes('--update');
const dir = process.env.VISUAL_DIR || path.join(process.cwd(), 'tests/visual');
fs.mkdirSync(dir, { recursive: true });
const targets = [
  { name: 'home', url: '/', viewport: true },
  { name: 'core13-03', url: '/book/core/13/03/', viewport: true },
  { name: 'pca-lab', url: '/book/topics/a/04/02/', selector: '.vector-lab' },
  { name: 'condition-lab', url: '/book/topics/a/05/03/', selector: '.vector-lab' },
  { name: 'matrix-power-lab', url: '/book/topics/b/03/01/', selector: '.vector-lab' },
  { name: 'rotation-lab', url: '/book/topics/c/04/', selector: '[aria-labelledby="rotation-lab-title"]' },
  { name: 'arm-lab', url: '/book/topics/c/06/02/', selector: '[aria-labelledby="arm-lab-title"]' },
];

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(port)], {
  cwd: process.cwd(), detached: true, stdio: 'ignore',
});
const stop = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let ready = false;
  for (let i = 0; i < 80; i += 1) {
    try { const r = await fetch(base + '/'); if (r.ok) { ready = true; break; } } catch {}
    await sleep(250);
  }
  if (!ready) throw new Error('preview server did not start');
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let failed = 0;
  for (const t of targets) {
    await page.goto(base + t.url, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const file = path.join(dir, `${t.name}.png`);
    let buffer;
    if (t.selector) {
      const el = page.locator(t.selector).first();
      await el.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      await el.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
      buffer = await el.screenshot();
    } else {
      buffer = await page.screenshot({ fullPage: false });
    }
    if (update) {
      fs.writeFileSync(file, buffer);
      console.log(`BASELINE ${t.name}`);
      continue;
    }
    const a = PNG.sync.read(fs.readFileSync(file));
    const b = PNG.sync.read(buffer);
    if (a.width !== b.width || a.height !== b.height) {
      console.log(`FAIL ${t.name} size ${a.width}x${a.height} -> ${b.width}x${b.height}`);
      failed += 1;
      continue;
    }
    const diff = new PNG({ width: a.width, height: a.height });
    const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.12 });
    const ratio = n / (a.width * a.height);
    if (ratio > 0.01) {
      fs.writeFileSync(path.join(dir, `diff-${t.name}.png`), PNG.sync.write(diff));
      console.log(`FAIL ${t.name} diff ${(ratio * 100).toFixed(2)}%`);
      failed += 1;
    } else {
      console.log(`PASS ${t.name} diff ${(ratio * 100).toFixed(2)}%`);
    }
  }
  console.log(`\nvisual: ${targets.length - failed}/${targets.length} passed`);
  await browser.close();
  if (failed) process.exitCode = 1;
} finally {
  stop();
}
