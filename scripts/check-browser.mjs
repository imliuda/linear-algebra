#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8').replace(/\/\/# sourceMappingURL=.*$/gm, '');
const root = process.cwd();
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const port = 4399;
const base = `http://127.0.0.1:${port}`;

const urls = [];
for (const c of book.chapters) {
  urls.push(c.route);
  for (const s of c.sections) urls.push(s.route);
  if (c.hasExercises !== false) urls.push(`${c.route}exercises/`);
  if (c.hasSummary !== false) urls.push(`${c.route}summary/`);
}
urls.push('/', '/contents/', '/paths/', '/search/', '/book/labs/svd/', '/404.html');

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(port)], {
  cwd: root, detached: true, stdio: 'ignore',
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

  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push({ url: page.url(), text: m.text() }); });
  page.on('pageerror', (e) => consoleErrors.push({ url: page.url(), text: e.message }));

  const violations = [];
  let katexErrors = 0;
  for (const url of urls) {
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    katexErrors += await page.locator('.katex-error').count();
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      return await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
    });
    for (const v of result.violations) {
      violations.push({ url, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length });
    }
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const overflows = [];
  for (const url of urls) {
    await mobile.goto(base + url, { waitUntil: 'load' });
    const [sw, cw] = await mobile.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (sw > cw + 1) overflows.push({ url, scrollWidth: sw, clientWidth: cw });
  }

  const byRule = {};
  for (const v of violations) byRule[v.id] = (byRule[v.id] || 0) + v.nodes;
  console.log(JSON.stringify({
    pages: urls.length,
    consoleErrors: consoleErrors.length,
    consoleErrorExamples: consoleErrors.slice(0, 12),
    katexErrors,
    mobileOverflows: overflows.length,
    axeViolations: violations.length,
    axeNodes: Object.values(byRule).reduce((a, b) => a + b, 0),
    byRule,
    examples: violations.slice(0, 12),
  }, null, 2));

  await browser.close();
  if (consoleErrors.length || katexErrors || overflows.length || violations.length) process.exitCode = 1;
} finally {
  stop();
}
