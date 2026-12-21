#!/usr/bin/env node
/**
 * Check internal links in the built site. Run after `npm run build`.
 * Usage: node scripts/check-links.mjs
 */
import { siteBase } from './site-base.mjs';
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

if (fs.existsSync(path.join(dist,'legacy/original.html'))) {
  throw Error('交付目录包含迁移存档');
}

const files = walk(dist);
const broken = [];
const seen = new Set();
const bookIds = new Map();
const bookAnchors = new Map();
const { chapters } = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const lessons = new Set(chapters.flatMap(chapter => chapter.sections.map(s => s.route)));
const readingPage = pathname => /^\/(?:book|review|preface)\//.test(pathname);

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(html);
  const pageDir = path.dirname(file);
  const pathname = '/' + path.relative(dist, file).split(path.sep).join('/');
  const route = pathname.replace(/index\.html$/, '');
  // The lead and conclusion belong to the whole lesson. Hidden objectives,
  // exercise answers and prose inside the first subsection don't qualify.
  if (lessons.delete(route)) {
    const headings = $('.article-body > h2');
    const prose = 'p:not([hidden], [data-pagefind-ignore], .report)';
    const lead = headings.first().prevAll(prose);
    const close = headings.last().nextAll('hr').last().nextAll(prose);
    if (!lead.text().trim() || !close.text().trim()) {
      throw Error(route + ' 缺少首个小标题之前的引入或整节结尾的正文');
    }
  }
  const inBook = readingPage(pathname);
  if (inBook) {
    const ids = new Set();
    $('[id]').each((_,el) => {
      const key = $(el).attr('id');
      if (ids.has(key)) throw new Error('重复的页内锚点 '+file+'#'+key);
      ids.add(key);
    });
    bookIds.set(file, ids);
  }
  $('a[href], link[href], script[src], img[src], form[action], astro-island[component-url], astro-island[renderer-url]').each((_, el) => {
    for (const name of ['href', 'src', 'action', 'component-url', 'renderer-url']) {
      const url = $(el).attr(name);
      if (!url || url.startsWith('//')) continue;
      if (url.startsWith('/') && !url.startsWith(siteBase + '/')) {
        throw Error('站内链接缺少部署路径 ' + file + ' → ' + url);
      }
      checkLink(url.startsWith('/') ? url.slice(siteBase.length) : url, el);
    }
  });
  function checkLink(raw, el) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) return;
    if (el.tagName === 'a' && raw.includes('#')) {
      const fragment = decodeURIComponent(raw.slice(raw.indexOf('#') + 1));
      const url = new URL(raw, 'https://textbook.local/' + path.relative(dist, file).split(path.sep).join('/'));
      if (fragment && url.origin === 'https://textbook.local' && readingPage(url.pathname)) {
        const target = path.join(dist, decodeURIComponent(url.pathname));
        const page = target.endsWith('.html') ? target : path.join(target, 'index.html');
        bookAnchors.set(page + '#' + fragment, { file, raw, page, fragment });
      }
    }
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
  }
}

if (lessons.size) throw Error('未检查到以下正文页 ' + [...lessons].join(', '));
for (const { file, raw, page, fragment } of bookAnchors.values()) {
  if (!bookIds.get(page)?.has(fragment)) {
    broken.push({ page: path.relative(dist, file), href: raw, target: path.relative(dist, page) + '#' + fragment });
  }
}

if (broken.length) {
  console.error(`Found ${broken.length} broken internal link(s):`);
  for (const b of broken) console.error(`  ${b.page} -> ${b.href}  (missing ${b.target})`);
  process.exit(1);
}
console.log(`Checked ${files.length} HTML pages and ${bookAnchors.size} book anchors: no broken internal links.`);
