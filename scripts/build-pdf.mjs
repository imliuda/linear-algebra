#!/usr/bin/env node
/**
 * Build a printable PDF from the static site.
 * Usage: node scripts/build-pdf.mjs [--limit N] [--out dist/pdf/textbook.pdf]
 * Requires Google Chrome at CHROME_PATH or /usr/bin/google-chrome.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';
import { PDFDocument } from 'pdf-lib';

const root = process.cwd();
const args = process.argv.slice(2);
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : 0;
const outArg = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'dist/pdf/textbook.pdf';
const outFile = path.resolve(root, outArg);
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const urls = [];
for (const c of book.chapters) {
  urls.push(c.route);
  for (const s of c.sections) urls.push(s.route);
  urls.push(`${c.route}exercises/`, `${c.route}summary/`);
}
const picked = limit > 0 ? urls.slice(0, limit) : urls;
const port = 4400;
const base = `http://127.0.0.1:${port}`;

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
  const page = await browser.newPage();
  const merged = await PDFDocument.create();
  for (let i = 0; i < picked.length; i += 1) {
    await page.goto(base + picked[i], { waitUntil: 'load' });
    const bytes = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' } });
    const doc = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
    if ((i + 1) % 20 === 0) console.log(`printed ${i + 1}/${picked.length}`);
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, await merged.save());
  console.log(`PDF written: ${outFile} (${picked.length} source pages)`);
  await browser.close();
} finally {
  stop();
}
