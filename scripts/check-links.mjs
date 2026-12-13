#!/usr/bin/env node
/**
 * Check internal links in the built site. Run after `npm run build`.
 * Usage: node scripts/check-links.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function existsAsPage(base) {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return true;
  if (fs.existsSync(path.join(base, 'index.html'))) return true;
  if (fs.existsSync(base + '.html')) return true;
  return false;
}

const files = walk(dist);
const broken = [];
const seen = new Set();

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(html);
  const pageDir = path.dirname(file);
  $('a[href], link[href], script[src], img[src]').each((_, el) => {
    const raw = $(el).attr('href') || $(el).attr('src');
    if (!raw) return;
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) return;
    if (raw.startsWith('#')) return;

    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) return;
    const decoded = decodeURIComponent(clean);
    const target = decoded.startsWith('/')
      ? path.join(dist, decoded)
      : path.resolve(pageDir, decoded);
    const key = target + '|' + raw;
    if (seen.has(key)) return;
    seen.add(key);
    if (!existsAsPage(target)) {
      broken.push({ page: path.relative(dist, file), href: raw, target: path.relative(dist, target) });
    }
  });
}

if (broken.length) {
  console.error(`Found ${broken.length} broken internal link(s):`);
  for (const b of broken) console.error(`  ${b.page} -> ${b.href}  (missing ${b.target})`);
  process.exit(1);
}
console.log(`Checked ${files.length} HTML pages: no broken internal links.`);
