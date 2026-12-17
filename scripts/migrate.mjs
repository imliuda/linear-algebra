#!/usr/bin/env node
/**
 * Migrate one chapter from the legacy single-file HTML into the Astro content tree.
 *
 * Usage:
 *   node scripts/migrate.mjs --chapter 19 --new-chapter 12 --out src/content/book/core/12
 *
 * The script is intentionally conservative:
 *   - it keeps the original HTML inside Markdown (Astro renders it),
 *   - it strips interactive lab DOM and links to the new lab route,
 *   - it rewrites in-chapter #anchors to the new section routes,
 *   - it writes a legacy-id -> new-route map for the compatibility page.
 *
 * The output is a starting point, not a finished chapter. Edit the generated
 * Markdown afterwards; the migration keeps the structure so nothing is lost.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = path.resolve(root, arg('src', '../线性代数·结构与本质（互动图解增补版）.html'));
const oldChapter = Number(arg('chapter', 19));
const newChapter = Number(arg('new-chapter', 12));
const outDir = path.resolve(root, arg('out', `src/content/book/core/${String(newChapter).padStart(2, '0')}`));
const dataDir = path.resolve(root, 'src/data');
const publicDir = path.resolve(root, 'public');
const chapterSlug = String(newChapter).padStart(2, '0');
const chapterRoute = `/book/core/${chapterSlug}/`;
const labRoute = arg('lab', '/book/labs/svd/');
const force = process.argv.includes('--force');
if (!force && oldChapter === 19 && newChapter === 12 && fs.existsSync(path.join(outDir, '06.md'))) {
  console.error('Chapter 12 has been manually merged into 6 sections.');
  console.error('Refusing to regenerate it with the old 9-section migration.');
  console.error('If you really want to start over, remove src/content/book/core/12 and rerun with --force.');
  process.exit(1);
}


// Sample-chapter metadata. Keep it here so a re-run is reproducible.
// In a real migration this would come from an editorial spreadsheet or CMS.
const sectionMeta = {
  '19.1': {
    objectives: ['能说明特征分解在非方阵、不可对角化矩阵上的局限', '能说出 SVD 用两组正交基分别描述输入和输出'],
    minutes: 15,
  },
  '19.2': {
    objectives: ['能把“输出长度最大”写成 AᵀA 的 Rayleigh 商', '能解释 AᵀA 为什么自然出现'],
    minutes: 20,
  },
  '19.3': {
    objectives: ['能写出奇异值、右奇异向量、左奇异向量的定义', '能由 AᵀA 的特征值求奇异值'],
    minutes: 20,
  },
  '19.4': {
    objectives: ['能用 AᵀA 的正交特征基解释最大、最小增益', '能说明零奇异值对应的核方向'],
    minutes: 20,
  },
  '19.5': {
    objectives: ['能对 2×2 矩阵手算 U、Σ、V', '能逐列验证 AV=UΣ'],
    minutes: 25,
  },
  '19.6': {
    objectives: ['能写出完整、薄、截断 SVD 的形状', '能说明 U、V 的正交性与 Σ 的对角结构'],
    minutes: 20,
  },
  '19.7': {
    objectives: ['能复述用谱定理构造 SVD 的证明路线', '能说明零奇异值如何补齐正交基'],
    minutes: 25,
    difficulty: 'optional',
  },
  '19.8': {
    objectives: ['能用奇异值判断秩与条件数', '能解释小奇异值为什么会放大测量误差'],
    minutes: 20,
  },
  '19.9': {
    objectives: ['能对 A(t)=[[2,t],[t,2]] 求奇异值并解释退化', '能把对称矩阵的 SVD 与特征分解对应起来'],
    minutes: 20,
  },
};

const html = fs.readFileSync(source, 'utf8');
const $ = cheerio.load(html, { decodeEntities: false });
const article = $(`article.chapter[data-chapter="${oldChapter}"]`);
if (!article.length) {
  console.error(`Chapter ${oldChapter} not found in ${source}`);
  process.exit(1);
}

const chapterTitle = article.find('h2').first().text().trim();
const chapterIntro = article.find('p.chapter-intro').first().text().trim();
const sections = [];
let current = null;

function cleanTitle(text) {
  const m = text.match(/^(\d+\.\d+)\s*(.*)$/);
  return m ? { number: m[1], title: m[2].trim() } : { number: '', title: text.trim() };
}

function newSection(titleText, legacyIds = []) {
  const { number, title } = cleanTitle(titleText);
  const meta = sectionMeta[number] || {};
  current = {
    oldNumber: number,
    title,
    legacyIds: [...new Set(legacyIds.filter(Boolean))],
    nodes: [],
    labs: 0,
    meta,
  };
  sections.push(current);
}

function collectIds(node) {
  const ids = [];
  const push = (v) => v && ids.push(v);
  if (node.attribs?.id) push(node.attribs.id);
  $(node).find('[id]').each((_, el) => push($(el).attr('id')));
  return [...new Set(ids)];
}

function appendNode(node) {
  const $node = $(node);
  const tag = node.tagName?.toLowerCase();
  const cls = $node.attr('class') || '';

  // A heading always starts a new section, even when it is nested inside a
  // <section class="concept-unit"> or <section class="thread">.
  if (tag === 'h3') {
    newSection($node.text(), collectIds(node));
    return;
  }
  if (tag === 'section') {
    const heading = $node.find('h3').first();
    if (heading.length) {
      newSection(heading.text(), collectIds(node));
      const clone = $node.clone();
      clone.find('h3').first().remove();
      clone.removeAttr('id');
      if (cls.includes('concept-unit')) clone.attr('data-migrated', 'concept-unit');
      current.nodes.push(clone);
      return;
    }
    if (cls.includes('ix-lab') || cls.includes('threadlab')) {
      current.labs += 1;
      current.nodes.push(
        $(
          `<div class="lab-callout"><strong>互动实验</strong><p>这一节的交互图已经拆成独立页面，阅读正文后可以去操作。</p><p><a href="${labRoute}">打开对应实验 →</a></p></div>`
        )[0]
      );
      return;
    }
  }

  if (cls.includes('threadlab') || cls.includes('ix-lab')) {
    if (!current) return;
    current.labs += 1;
    current.nodes.push(
      $(
        `<div class="lab-callout"><strong>互动实验</strong><p>这一节的交互图已经拆成独立页面，阅读正文后可以去操作。</p><p><a href="${labRoute}">打开对应实验 →</a></p></div>`
      )[0]
    );
    return;
  }

  if (!current) {
    // Content before the first heading belongs to the chapter intro.
    return;
  }

  if (cls.includes('lesson-bottom') || cls.includes('chapter-bridge') || cls.includes('legacy-anchor')) {
    return;
  }
  if (cls.includes('meta') && tag === 'p') return;

  current.nodes.push($node.clone());
}

article.children().each((_, el) => appendNode(el));

// If a chapter has no h3 at all, keep a single section.
if (!sections.length) {
  newSection(`${oldChapter}.1 ${chapterTitle}`, [article.attr('id')]);
  article.children().each((_, el) => current.nodes.push($(el).clone()));
}

// Build the anchor map. Every old id in the chapter points at a new section.
const sectionRoute = (i) => `${chapterRoute}${String(i + 1).padStart(2, '0')}/`;
const anchorMap = { [`ch${oldChapter}`]: chapterRoute };
sections.forEach((section, i) => {
  for (const id of section.legacyIds) anchorMap[id] = sectionRoute(i);
  section.route = sectionRoute(i);
  section.id = `core-${String(newChapter).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
  section.slug = String(i + 1).padStart(2, '0');
});

// Serialize the body, rewrite anchors, strip interactive leftovers.
function serialize(section) {
  const wrapper = $('<div></div>');
  for (const node of section.nodes) wrapper.append($(node));
  wrapper.find('script, style, noscript, input, button').remove();
  wrapper.find('svg').remove();
  wrapper.find('[id]').each((_, el) => {
    const $el = $(el);
    const id = $el.attr('id');
    if (anchorMap[id]) $el.attr('data-legacy-id', id);
  });
  wrapper.find('a[href^="#"]').each((_, el) => {
    const href = $(el).attr('href');
    const id = href?.slice(1);
    if (id && anchorMap[id]) $(el).attr('href', anchorMap[id]);
  });
  wrapper.find('a[href^="#"]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href || href === '#') {
      $(el).replaceWith($('<span>').text($(el).text()));
      return;
    }
    if (href === '#top') return;
    if (href === '#outline') {
      $(el).attr('href', '/');
      return;
    }
    // The target chapter has not been migrated yet. Keep the link visible but
    // mark it so the layout can explain why it does not jump.
    $(el).addClass('legacy-missing');
    $(el).attr('data-legacy-href', href);
    $(el).attr('title', '该章节尚未迁移到新版');
  });
  // Remove empty wrappers left by the legacy page.
  wrapper.find('div').each((_, el) => {
    const $el = $(el);
    if (!$el.text().trim() && !$el.find('img,math,svg,table').length) $el.remove();
  });
  return wrapper.html()?.trim() || '';
}

function yamlString(value) {
  return JSON.stringify(value);
}

function frontmatter(section, index) {
  const meta = section.meta || {};
  const lines = [
    '---',
    `title: ${yamlString(section.title)}`,
    `chapter: ${newChapter}`,
    `section: ${index + 1}`,
    `chapterTitle: ${yamlString(chapterTitle)}`,
    `part: "核心册"`,
    `kind: "section"`,
    `objectives: [${(meta.objectives || []).map(yamlString).join(', ')}]`,
    `prerequisites: []`,
    `keywords: []`,
    `difficulty: ${yamlString(meta.difficulty || 'core')}`,
    `estimatedMinutes: ${meta.minutes || 20}`,
    `legacyIds: [${section.legacyIds.map(yamlString).join(', ')}]`,
    `order: ${index + 1}`,
    '---',
    '',
  ];
  return lines.join('\n');
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const sectionRecords = [];
sections.forEach((section, i) => {
  const body = serialize(section);
  const filename = path.join(outDir, `${section.slug}.md`);
  if (fs.existsSync(filename) && fs.readFileSync(filename, 'utf8').includes('<!-- manual-rewrite -->')) {
    console.log(`skip ${path.relative(root, filename)} (manual-rewrite marker)`);
  } else {
    fs.writeFileSync(filename, frontmatter(section, i) + body + '\n', 'utf8');
    console.log(`wrote ${path.relative(root, filename)}`);
  }
  sectionRecords.push({
    id: section.id,
    number: `${newChapter}.${i + 1}`,
    oldNumber: section.oldNumber,
    title: section.title,
    slug: section.slug,
    route: section.route,
    legacyIds: section.legacyIds,
    estimatedMinutes: section.meta?.minutes || 20,
    difficulty: section.meta?.difficulty || 'core',
  });
});

const writeManifest = !process.argv.includes('--no-manifest');
if (writeManifest) {
const bookPath = path.join(dataDir, 'book.json');
let book = {
  title: '理解线性代数：空间、变换与计算',
  englishTitle: 'Understanding Linear Algebra',
  subtitle: '核心册 · 样章',
  edition: '0.1.0',
  language: 'zh-CN',
  chapters: [],
};
if (fs.existsSync(bookPath) && !process.argv.includes('--fresh')) {
  try {
    book = { ...book, ...JSON.parse(fs.readFileSync(bookPath, 'utf8')) };
  } catch (e) {
    console.warn('Could not read existing book.json; starting a new manifest.');
  }
}
book.chapters = (book.chapters || []).filter((c) => c.number !== newChapter);
book.chapters.push({
  id: `core-${chapterSlug}`,
  number: newChapter,
  title: chapterTitle,
  intro: chapterIntro,
  route: chapterRoute,
  sections: sectionRecords,
});
book.chapters.sort((a, b) => a.number - b.number);
fs.writeFileSync(bookPath, JSON.stringify(book, null, 2) + '\n', 'utf8');

const legacyPath = path.join(dataDir, 'legacy-map.json');
let legacy = { anchors: {} };
if (fs.existsSync(legacyPath)) {
  try { legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8')); } catch (e) {}
}
legacy.anchors = { ...(legacy.anchors || {}), ...anchorMap };
legacy.chapters = { ...(legacy.chapters || {}), [String(oldChapter)]: { route: chapterRoute, sections: sectionRecords } };
fs.writeFileSync(legacyPath, JSON.stringify(legacy, null, 2) + '\n', 'utf8');

// A small compatibility page for old hash links. Hash fragments are not sent to
// the server, so this must be a client-side redirect.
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
}

console.log(`\nMigrated chapter ${oldChapter} -> ${newChapter}: ${sections.length} sections`);
console.log(`Wrote src/data/book.json, src/data/legacy-map.json, public/legacy.html`);
console.log(`Next: edit ${path.relative(root, outDir)}/*.md and add the chapter landing page.`);
