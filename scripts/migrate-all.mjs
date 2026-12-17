#!/usr/bin/env node
/**
 * Bulk-migrate every old chapter into the new 1-core + 3-topics structure.
 * This is a mechanical migration: text, formulas, tables and examples are kept;
 * interactive lab DOM is removed and linked back to the legacy page.
 *
 * Run after the polished chapter 12 exists. It will not overwrite chapter 12.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const oldFile = path.resolve(root, '../线性代数·结构与本质（互动图解增补版）.html');
const outlinePath = path.join(root, 'src/data/outline.json');
const bookPath = path.join(root, 'src/data/book.json');
const legacyPath = path.join(root, 'src/data/legacy-map.json');
const publicDir = path.join(root, 'public');

const raw = fs.readFileSync(oldFile, 'utf8');
const $ = cheerio.load(raw, { decodeEntities: false });
const outline = JSON.parse(fs.readFileSync(outlinePath, 'utf8'));
const oldBook = fs.existsSync(bookPath) ? JSON.parse(fs.readFileSync(bookPath, 'utf8')) : { chapters: [] };
const oldChapter12 = oldBook.chapters.find((c) => c.number === 12);
const oldChapter1 = oldBook.chapters.find((c) => c.number === 1);
const oldChapter2 = oldBook.chapters.find((c) => c.number === 2);
const oldChapter3 = oldBook.chapters.find((c) => c.number === 3);
const oldChapter4 = oldBook.chapters.find((c) => c.number === 4);
const oldChapter5 = oldBook.chapters.find((c) => c.number === 5);
const oldChapter6 = oldBook.chapters.find((c) => c.number === 6);
const oldChapter7 = oldBook.chapters.find((c) => c.number === 7);
const oldChapter8 = oldBook.chapters.find((c) => c.number === 8);
const oldChapter9 = oldBook.chapters.find((c) => c.number === 9);
const oldChapter10 = oldBook.chapters.find((c) => c.number === 10);
const oldChapter11 = oldBook.chapters.find((c) => c.number === 11);
const oldChapter13 = oldBook.chapters.find((c) => c.number === 13);
const oldTopicA1 = oldBook.chapters.find((c) => c.label === 'A1');
const oldTopicA3 = oldBook.chapters.find((c) => c.label === 'A3');
const oldTopicB1 = oldBook.chapters.find((c) => c.label === 'B1');
const legacy = fs.existsSync(legacyPath) ? JSON.parse(fs.readFileSync(legacyPath, 'utf8')) : { anchors: {} };

const route = {
  core: (n) => `/book/core/${String(n).padStart(2, '0')}/`,
  topic: (v, n) => `/book/topics/${v}/${String(n).padStart(2, '0')}/`,
  content: {
    core: (n) => `core/${String(n).padStart(2, '0')}`,
    topic: (v, n) => `topics/${v}/${String(n).padStart(2, '0')}`,
  },
};

const sources = {
  '01': [{ old: 1 }],
  '02': [{ old: 7 }],
  '03': [{ old: 4 }, { old: 5 }],
  '04': [{ old: 2 }],
  '05': [{ old: 3 }, { old: 6 }],
  '06': [{ old: 8 }],
  '07': [{ old: 9 }],
  '08': [{ old: 11 }, { old: 12 }],
  '09': [{ old: 13 }, { old: 14 }],
  '10': [{ old: 15 }, { old: 16 }],
  '11': [{ old: 17 }, { old: 18 }],
  '12': [],
  '13': [{ old: 10 }, { old: 22 }],
  '14': [],
  A1: [{ old: 23, only: ['23.4', '23.5', '23.6'] }],
  A2: [{ old: 23, only: ['23.1', '23.2', '23.3', '23.7', '23.8', '23.9', '23.10', '23.11', '23.12'] }],
  A3: [{ old: 21, only: ['21.1', '21.2', '21.3'] }],
  A4: [{ old: 21, only: ['21.4', '21.5', '21.6', '21.7', '21.8'] }],
  A5: [{ old: 22 }],
  A6: [],
  B1: [{ old: 24 }],
  B2: [{ old: 25 }],
  B3: [{ old: 26 }],
  B4: [{ old: 27 }],
  B5: [],
  C1: [{ old: 28 }],
  C2: [{ old: 29 }],
  C3: [{ old: 30 }],
  C4: [{ old: 31, only: ['31.1', '31.2', '31.3', '31.4', '31.5', '31.6'] }],
  C5: [{ old: 31, only: ['31.7', '31.8', '31.9', '31.10', '31.11', '31.12', '31.13', '31.14'] }],
  C6: [{ old: 31, only: ['31.15', '31.16', '31.17', '31.18', '31.19'] }],
};

const synthesis = {
  '14': `## 这一章怎么用

这一章不引入新的数学工具，而是把前面学过的东西串成一个完整案例。建议选一个具体系统（传感器、相机、机械臂、排期系统），按下面的顺序走一遍：

1. 用向量和矩阵描述状态与测量；
2. 用最小二乘或伪逆从数据中恢复参数；
3. 用 SVD/PCA 判断哪些方向可靠、哪些可以压缩；
4. 用条件数和误差界检查结果是否可信；
5. 写一页报告，说明模型、假设、误差和失败情形。

<p><a href="/book/core/09/">复习最小二乘</a> · <a href="/book/core/12/">复习 SVD 与伪逆</a> · <a href="/book/core/13/">复习条件数</a> · <a href="/#outline">回到全书目录</a></p>`,
  A6: `## 数据案例

这个专题不新增数学，而是把 A3、A4、A5 用到真实数据上。可以选：

- 图像压缩：比较不同 k 的重构误差与存储量；
- 推荐系统：用低秩/矩阵补全处理缺失评分；
- 传感器网络：用 PCA 和 Mahalanobis 距离做异常检测；
- 基因数据：用 PCA 看样本在主成分平面上的分布。

<p><a href="/book/topics/a/03/">低秩与压缩</a> · <a href="/book/topics/a/04/">统计几何与 PCA</a> · <a href="/book/topics/a/05/">数值稳定性</a></p>`,
  B5: `## 应用专题

这个专题把 B1–B4 放进同一个工程场景：网络流、投入产出、批处理排期或控制系统。建议按“建模 → 可行性 → 最优性 → 对偶解释 → 动态演化”的顺序写一份案例分析。

<p><a href="/book/topics/b/01/">仿射与凸几何</a> · <a href="/book/topics/b/02/">线性规划与对偶</a> · <a href="/book/topics/b/03/">线性动态系统</a> · <a href="/book/topics/b/04/">Fourier 与信号</a></p>`,
};

function cleanTitle(text) {
  const m = text.match(/^(\d+\.\d+)\s*(.*)$/);
  return m ? { number: m[1], title: m[2].trim() } : { number: '', title: text.trim() };
}

function collectIds(node) {
  const ids = [];
  if (node.attribs?.id) ids.push(node.attribs.id);
  $(node).find('[id]').each((_, el) => ids.push($(el).attr('id')));
  return [...new Set(ids.filter(Boolean))];
}

function parseArticle(n) {
  const article = $(`article.chapter[data-chapter="${n}"]`);
  const title = article.find('h2').first().text().trim();
  const intro = article.find('p.chapter-intro').first().text().trim();
  const sections = [];
  let current = null;

  const start = (heading, node) => {
    const { number, title: t } = cleanTitle(heading);
    current = { oldNumber: number, title: t, ids: collectIds(node), nodes: [], hasLab: false };
    sections.push(current);
  };

  article.children().each((_, el) => {
    const $el = $(el);
    const tag = el.tagName?.toLowerCase();
    const cls = $el.attr('class') || '';
    if (tag === 'h3') {
      start($el.text(), el);
      return;
    }
    if (tag === 'section') {
      const h = $el.find('h3').first();
      if (h.length) {
        start(h.text(), el);
        const clone = $el.clone();
        clone.find('h3').first().remove();
        clone.removeAttr('id');
        current.nodes.push(clone);
        return;
      }
      if (cls.includes('ix-lab') || cls.includes('threadlab')) {
        if (current) current.hasLab = true;
        return;
      }
    }
    if (cls.includes('threadlab') || cls.includes('ix-lab')) {
      if (current) current.hasLab = true;
      return;
    }
    if (!current) return;
    if (cls.includes('lesson-bottom') || cls.includes('chapter-bridge') || cls.includes('legacy-anchor')) return;
    if (cls.includes('meta') && tag === 'p') return;
    current.nodes.push($el.clone());
  });

  if (!sections.length) {
    start(`${n}.1 ${title}`, article[0]);
    article.children().each((_, el) => current.nodes.push($(el).clone()));
  }
  return { n, title, intro, sections };
}

function clean(body) {
  const $f = cheerio.load(body, { decodeEntities: false }, false);
  $f('script, style, svg, input, button, noscript').remove();
  $f('.lab, .six-note, .threadlab, .ix-lab').remove();
  $f('.lesson-bottom, .chapter-bridge, .legacy-anchor, .links').remove();
  $f('[data-edit]').removeAttr('data-edit');
  $f('div').each((_, el) => {
    const $el = $f(el);
    if (!$el.text().trim() && !$el.find('img,math,table').length) $el.remove();
  });
  return $f.html();
}

const oldData = new Map();
for (let n = 1; n <= 31; n++) oldData.set(n, parseArticle(n));

function chapterInfo() {
  const list = [];
  let n = 0;
  const volumes = [
    { key: 'core', data: outline.volumes.find((v) => v.id === 'core'), route: 'core' },
    { key: 'a', data: outline.volumes.find((v) => v.id === 'a'), route: 'topic' },
    { key: 'b', data: outline.volumes.find((v) => v.id === 'b'), route: 'topic' },
    { key: 'c', data: outline.volumes.find((v) => v.id === 'c'), route: 'topic' },
  ];
  for (const v of volumes) {
    v.data.chapters.forEach((c, i) => {
      n += 1;
      const isCore = v.key === 'core';
      const label = isCore ? String(c.number).padStart(2, '0') : c.number;
      const num = isCore ? c.number : n;
      const routePath = isCore ? route.core(num) : route.topic(v.key, i + 1);
      const contentPath = isCore ? route.content.core(num) : route.content.topic(v.key, i + 1);
      list.push({ ...c, label, number: num, volume: v.data.label, isCore, key: v.key, routePath, contentPath });
    });
  }
  return list;
}

const chapters = chapterInfo();
const allChapterRecords = [];

for (const c of chapters) {
  if (['01','02','03','04','05','06','07','08','09','10','11','12','13','14','A1','A2','A3','A4','A5','A6','B1','B2','B3','B4','B5','C1','C2','C3','C4','C5','C6'].includes(c.label)) continue; // polished/rewritten chapters are preserved
  const dir = path.join(root, 'src/content/book', c.contentPath);
  fs.mkdirSync(dir, { recursive: true });
  const src = sources[c.label] || [];
  const pieces = [];
  const tocItems = [];
  const legacyIds = [];
  const migrationLink = src.length
    ? `<div class="migration-note"><strong>迁移说明</strong><p>本页由旧版第 ${src.map((s) => s.old).join('、')} 章机械迁移，正文、公式、表格和例题已保留；图表与交互请打开旧版对应位置。文字尚未按新结构逐段重写。</p><p><a href="/legacy/original.html#ch${src[0].old}">打开旧版对应章节 →</a></p></div>`
    : '';
  for (const s of src) {
    const old = oldData.get(s.old);
    legacyIds.push(`ch${s.old}`, ...old.sections.flatMap((x) => x.ids));
    pieces.push(`<h2 id="ch${s.old}">旧版第 ${s.old} 章 · ${old.title}</h2>`);
    for (const section of old.sections) {
      if (s.only && !s.only.includes(section.oldNumber)) continue;
      const id = section.ids[0] ? ` id="${section.ids[0]}"` : '';
      pieces.push(`<h3${id}>${section.title}</h3>`);
      if (section.ids[0]) tocItems.push([section.ids[0], section.title]);
      pieces.push(clean(cheerio.load(`<div>${section.nodes.map((n) => $.html(n)).join('')}</div>`).html()));
      if (section.hasLab) {
        pieces.push(`<div class="lab-callout"><strong>旧版交互图</strong><p>这一节的动态图/实验保留在旧版页面。</p><p><a href="/legacy/original.html#${section.ids[0] || `ch${s.old}`}">打开旧版对应位置 →</a></p></div>`);
      }
    }
  }
  const toc = tocItems.length > 1
    ? `<details class="page-toc" data-pagefind-ignore><summary>本章小节</summary><ol>${tocItems.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ol></details>`
    : '';
  const body = `${migrationLink}\n${toc}\n${pieces.join('\n')}\n${synthesis[c.label] || ''}`;
  const front = [
    '---',
    `title: ${JSON.stringify(c.title)}`,
    `chapter: ${c.number}`,
    `chapterLabel: ${JSON.stringify(c.label)}`,
    `chapterTitle: ${JSON.stringify(c.title)}`,
    `part: ${JSON.stringify(c.volume)}`,
    `volume: ${JSON.stringify(c.volume)}`,
    'kind: "chapter"',
    'objectives: []',
    'prerequisites: []',
    'keywords: []',
    `difficulty: ${JSON.stringify(c.isCore ? 'core' : 'advanced')}`,
    `estimatedMinutes: ${c.isCore ? 45 : 60}`,
    `legacyIds: [${[...new Set(legacyIds)].map((x) => JSON.stringify(x)).join(', ')}]`,
    `order: ${c.number}`,
    '---',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'index.md'), front + body + '\n', 'utf8');
  allChapterRecords.push({
    id: `${c.key}-${c.label}`,
    number: c.number,
    label: c.label,
    volume: c.volume,
    title: c.title,
    intro: c.summary,
    route: c.routePath,
    sections: [],
    quality: 'migrated',
  });
}

// Add the rewritten chapter 1/2 records.
const core1 = chapters.find((c) => c.label === '01');
if (oldChapter1) {
  allChapterRecords.push({ ...oldChapter1, quality: 'rewritten' });
}
if (oldChapter2) {
  allChapterRecords.push({ ...oldChapter2, quality: 'rewritten' });
}
if (oldChapter3) {
  allChapterRecords.push({ ...oldChapter3, quality: 'rewritten' });
}
if (oldChapter4) {
  allChapterRecords.push({ ...oldChapter4, quality: 'rewritten' });
}
for (const oldCh of [oldChapter5, oldChapter6, oldChapter7, oldChapter8, oldChapter9, oldChapter10, oldChapter11, oldChapter13, oldTopicA1, oldTopicA3, oldTopicB1]) {
  if (oldCh) allChapterRecords.push({ ...oldCh, quality: 'rewritten' });
}

// Add the polished chapter 12 record.
const core12 = chapters.find((c) => c.label === '12');
allChapterRecords.push({
  id: 'core-12',
  number: 12,
  label: '12',
  volume: '核心册',
  title: oldChapter12?.title || core12.title,
  intro: oldChapter12?.intro || core12.summary,
  route: '/book/core/12/',
  sections: oldChapter12?.sections || [],
  quality: 'polished',
});
allChapterRecords.sort((a, b) => a.number - b.number);

const book = {
  title: outline.title,
  englishTitle: oldBook.englishTitle ?? 'Understanding Linear Algebra',
  subtitle: '核心册 + 3 个专题册 · 迁移版',
  edition: '0.2.0',
  language: 'zh-CN',
  chapters: allChapterRecords,
};
fs.writeFileSync(bookPath, JSON.stringify(book, null, 2) + '\n', 'utf8');

// Mark outline chapters as available and add routes/quality.
const chapterByLabel = new Map(chapters.map((c) => [c.label, c]));
for (const volume of outline.volumes) {
  for (const c of volume.chapters) {
    const info = volume.id === 'core'
      ? chapters.find((x) => x.number === c.number)
      : chapterByLabel.get(String(c.number));
    if (!info) continue;
    c.status = 'available';
    c.route = info.routePath;
    c.quality = info.label === '12' ? 'polished' : ['01','02','03','04','05','06','07','08','09','10','11','12','13','14','A1','A2','A3','A4','A5','A6','B1','B2','B3','B4','B5','C1','C2','C3','C4','C5','C6'].includes(info.label) ? 'rewritten' : 'migrated';
  }
}
fs.writeFileSync(outlinePath, JSON.stringify(outline, null, 2) + '\n', 'utf8');

// Primary old chapter -> new chapter route, used for legacy anchors.
const primary = {
  1: '/book/core/01/', 2: '/book/core/04/', 3: '/book/core/05/', 4: '/book/core/03/',
  5: '/book/core/03/', 6: '/book/core/05/', 7: '/book/core/02/', 8: '/book/core/06/',
  9: '/book/core/07/', 10: '/book/core/13/', 11: '/book/core/08/', 12: '/book/core/08/',
  13: '/book/core/09/', 14: '/book/core/09/', 15: '/book/core/10/', 16: '/book/core/10/',
  17: '/book/core/11/', 18: '/book/core/11/', 19: '/book/core/12/', 20: '/book/core/12/',
  21: '/book/core/12/', 22: '/book/core/13/', 23: '/book/topics/a/01/', 24: '/book/topics/b/01/',
  25: '/book/topics/b/02/', 26: '/book/topics/b/03/', 27: '/book/topics/b/04/',
  28: '/book/topics/c/01/', 29: '/book/topics/c/02/', 30: '/book/topics/c/03/',
  31: '/book/topics/c/06/',
};
legacy.anchors = legacy.anchors || {};
for (let n = 1; n <= 31; n++) {
  const art = $(`article.chapter[data-chapter="${n}"]`);
  art.find('[id]').each((_, el) => {
    const id = $(el).attr('id');
    if (!id || legacy.anchors[id]) return;
    if (n === 31) {
      const sec = oldData.get(31).sections.find((s) => s.ids.includes(id));
      const num = Number((sec?.oldNumber || '').split('.')[1] || 0);
      legacy.anchors[id] = num <= 6 ? '/book/topics/c/04/' : num <= 14 ? '/book/topics/c/05/' : '/book/topics/c/06/';
    } else {
      legacy.anchors[id] = primary[n];
    }
  });
  legacy.anchors[`ch${n}`] = n === 31 ? '/book/topics/c/04/' : primary[n];
}
legacy.chapters = legacy.chapters || {};
fs.writeFileSync(legacyPath, JSON.stringify(legacy, null, 2) + '\n', 'utf8');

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
fs.writeFileSync(path.join(publicDir, 'legacy.html'), legacyHtml, 'utf8');

console.log(`Migrated ${allChapterRecords.length} chapters.`);
console.log(`Legacy anchors: ${Object.keys(legacy.anchors).length}`);
