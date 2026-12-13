#!/usr/bin/env node
/**
 * Fill the legacy anchor map for every id in the old chapters 19/20/21.
 * This catches lab DOM ids, chapter anchors and note ids that are not listed
 * in a section's frontmatter legacyIds.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const oldFile = path.resolve(root, '../线性代数·结构与本质（互动图解增补版）.html');
const mapPath = path.join(root, 'src/data/legacy-map.json');
const legacy = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
const original = cheerio.load(fs.readFileSync(oldFile, 'utf8'), { decodeEntities: false });

const route = (n) => `/book/core/12/${String(n).padStart(2, '0')}/`;
const defaults = { 19: route(1), 20: route(5), 21: route(6) };

for (const ch of [19, 20, 21]) {
  original(`article.chapter[data-chapter="${ch}"] [id]`).each((_, el) => {
    const id = original(el).attr('id');
    if (!id || legacy.anchors[id]) return;
    if (ch === 19) {
      if (id === 'l34') legacy.anchors[id] = route(1);
      else if (id.startsWith('eng-19-8')) legacy.anchors[id] = route(4);
      else if (/^(lab-svd|svd-|ss$|sa$|six-|ix-wide|intuition-wide|la-note-19-5)/.test(id)) legacy.anchors[id] = route(2);
      else legacy.anchors[id] = defaults[ch];
    } else {
      legacy.anchors[id] = defaults[ch];
    }
  });
}
legacy.anchors.ch19 = '/book/core/12/';
legacy.anchors.ch20 = route(5);
legacy.anchors.ch21 = route(6);

fs.writeFileSync(mapPath, JSON.stringify(legacy, null, 2) + '\n', 'utf8');

const legacyHtml = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>正在跳转到新版…</title>
<style>body{font:16px/1.7 system-ui,sans-serif;max-width:42rem;margin:4rem auto;padding:0 1.2rem;color:#20313a}a{color:#176d60}</style>
</head>
<body>
<p>旧版单页已经拆分。正在根据原来的锚点跳转到新版章节…</p>
<p id="fallback">如果没有自动跳转，请<a href="/">回到首页</a>。</p>
<script>
const map = ${JSON.stringify(legacy.anchors)};
const id = location.hash.slice(1);
const target = map[id] || '/';
location.replace(target);
</script>
</body>
</html>`;
fs.writeFileSync(path.join(root, 'public/legacy.html'), legacyHtml, 'utf8');

console.log(`Legacy anchors: ${Object.keys(legacy.anchors).length}`);
