#!/usr/bin/env node
/**
 * Fill chapters whose batch rewrite was interrupted. It keeps existing .mdx
 * sections and adds the missing ones from the legacy HTML. This is a fallback:
 * the added sections are mechanical (old MathML/HTML) and should be polished later.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const root = process.cwd();
const oldFile = path.resolve(root, '../线性代数·结构与本质（互动图解增补版）.html');
const $ = cheerio.load(fs.readFileSync(oldFile, 'utf8'), { decodeEntities: false });
const book = JSON.parse(fs.readFileSync('src/data/book.json', 'utf8'));
const outline = JSON.parse(fs.readFileSync('src/data/outline.json', 'utf8'));

const configs = [
  { dir: 'core/13', n: 13, label: '13', volume: '核心册', old: [10, 22, 23] },
  { dir: 'core/14', n: 14, label: '14', volume: '核心册', old: [] },
  { dir: 'topics/a/01', n: 15, label: 'A1', volume: '专题 A', old: [23] },
  { dir: 'topics/a/02', n: 16, label: 'A2', volume: '专题 A', old: [23] },
  { dir: 'topics/a/03', n: 17, label: 'A3', volume: '专题 A', old: [21] },
  { dir: 'topics/a/04', n: 18, label: 'A4', volume: '专题 A', old: [21] },
  { dir: 'topics/a/05', n: 19, label: 'A5', volume: '专题 A', old: [22] },
  { dir: 'topics/a/06', n: 20, label: 'A6', volume: '专题 A', old: [21, 23] },
  { dir: 'topics/b/01', n: 21, label: 'B1', volume: '专题 B', old: [24] },
  { dir: 'topics/b/02', n: 22, label: 'B2', volume: '专题 B', old: [25] },
  { dir: 'topics/b/03', n: 23, label: 'B3', volume: '专题 B', old: [26] },
  { dir: 'topics/b/04', n: 24, label: 'B4', volume: '专题 B', old: [27] },
  { dir: 'topics/b/05', n: 25, label: 'B5', volume: '专题 B', old: [24, 25, 26, 27] },
  { dir: 'topics/c/01', n: 26, label: 'C1', volume: '专题 C', old: [28] },
  { dir: 'topics/c/02', n: 27, label: 'C2', volume: '专题 C', old: [29] },
  { dir: 'topics/c/03', n: 28, label: 'C3', volume: '专题 C', old: [30] },
  { dir: 'topics/c/04', n: 29, label: 'C4', volume: '专题 C', old: [31] },
  { dir: 'topics/c/05', n: 30, label: 'C5', volume: '专题 C', old: [31] },
  { dir: 'topics/c/06', n: 31, label: 'C6', volume: '专题 C', old: [31] },
];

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
function parse(n) {
  const art = $(`article.chapter[data-chapter="${n}"]`);
  const title = art.find('h2').first().text().trim();
  const sections = [];
  let cur = null;
  const start = (heading, node) => {
    const { number, title: t } = cleanTitle(heading);
    cur = { oldNumber: number, title: t, ids: collectIds(node), nodes: [] };
    sections.push(cur);
  };
  art.children().each((_, el) => {
    const $el = $(el), tag = el.tagName?.toLowerCase(), cls = $el.attr('class') || '';
    if (tag === 'h3') { start($el.text(), el); return; }
    if (tag === 'section') {
      const h = $el.find('h3').first();
      if (h.length) {
        start(h.text(), el);
        const clone = $el.clone(); clone.find('h3').first().remove(); clone.removeAttr('id');
        cur.nodes.push(clone); return;
      }
      if (cls.includes('ix-lab') || cls.includes('threadlab')) return;
    }
    if (cls.includes('threadlab') || cls.includes('ix-lab')) return;
    if (!cur) return;
    if (cls.includes('lesson-bottom') || cls.includes('chapter-bridge') || cls.includes('legacy-anchor')) return;
    if (cls.includes('meta') && tag === 'p') return;
    cur.nodes.push($el.clone());
  });
  return { n, title, sections };
}
function clean(body) {
  const $f = cheerio.load(body, { decodeEntities: false }, false);
  $f('script, style, svg, input, button, noscript').remove();
  $f('.lab, .six-note, .threadlab, .ix-lab, .lesson-bottom, .chapter-bridge, .legacy-anchor, .links').remove();
  $f('[data-edit]').removeAttr('data-edit');
  $f('div').each((_, el) => {
    const $el = $f(el);
    if (!$el.text().trim() && !$el.find('img,math,table').length) $el.remove();
  });
  return $f.html();
}

const oldData = new Map(configs.flatMap((c) => c.old).map((n) => [n, parse(n)]));
const oldAll = (c) => c.old.flatMap((n) => oldData.get(n).sections);

function yaml(v) { return JSON.stringify(v); }
function writeSection(c, i, title, body, legacyIds) {
  const dir = path.join('src/content/book', c.dir);
  fs.mkdirSync(dir, { recursive: true });
  const fm = [
    '---',
    `title: ${yaml(title)}`,
    `chapter: ${c.n}`,
    `chapterLabel: ${yaml(c.label)}`,
    `chapterTitle: ${yaml(c.label === '13' || c.label === '14' ? book.chapters.find((x) => x.number === c.n)?.title || title : book.chapters.find((x) => x.number === c.n)?.title || title)}`,
    `part: ${yaml(c.volume)}`,
    `volume: ${yaml(c.volume)}`,
    'kind: "section"',
    `section: ${i}`,
    'objectives: []',
    'prerequisites: []',
    'keywords: []',
    `difficulty: ${c.volume === '核心册' ? '"core"' : '"advanced"'}`,
    'estimatedMinutes: 30',
    `legacyIds: [${[...new Set(legacyIds)].map(yaml).join(', ')}]`,
    `order: ${i}`,
    '---',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, `${String(i).padStart(2, '0')}.md`), fm + body + '\n', 'utf8');
  console.log('wrote fallback', c.dir, i);
}

for (const c of configs) {
  const dir = path.join('src/content/book', c.dir);
  fs.mkdirSync(dir, { recursive: true });
  const oldSecs = oldAll(c);
  const missing = [];
  for (let i = 1; i <= 6; i += 1) {
    if (!fs.existsSync(path.join(dir, `${String(i).padStart(2, '0')}.mdx`)) && !fs.existsSync(path.join(dir, `${String(i).padStart(2, '0')}.md`))) missing.push(i);
  }
  if (!missing.length) continue;
  if (!oldSecs.length) {
    // Capstone pages without a single legacy chapter: short original guide.
    const guides = [
      '这一章不引入新的数学工具，而是把前面学过的东西串成一个完整案例。先选定一个具体系统，再按“建模 → 求解 → 验证 → 报告”走一遍。',
      '先把系统写成状态、测量和参数。明确哪些量可测、哪些量要估计、哪些量只是噪声。',
      '选择工具：最小二乘、伪逆、SVD/PCA 或数值分解。说明为什么选它，以及它的前提。',
      '检查残差、条件数和误差放大。不要只看一个拟合值，要看最坏方向。',
      '讨论压缩、正则化、稳健性和失败情形。给出一个可复现的实验。',
      '写一页报告：问题、模型、算法、结果、误差、局限、下一步。',
    ];
    for (const i of missing) {
      const title = ['案例总览', '建模', '求解', '验证', '稳健性', '课程设计报告'][i - 1];
      writeSection(c, i, title, `<p>${guides[i - 1]}</p>`, []);
    }
  } else {
    // Split old sections evenly across missing slots.
    const groups = Array.from({ length: 6 }, () => []);
    oldSecs.forEach((s, idx) => groups[idx % 6].push(s));
    for (const i of missing) {
      const group = groups[i - 1].length ? groups[i - 1] : [oldSecs[(i - 1) % oldSecs.length]];
      const title = group[0].title;
      const body = group.map((s) => `<h3>${s.title}</h3>\n${clean(cheerio.load(`<div>${s.nodes.map((n) => $.html(n)).join('')}</div>`).html())}`).join('\n');
      writeSection(c, i, title, body, group.flatMap((s) => s.ids));
    }
  }

  if (!fs.existsSync(path.join(dir, 'index.mdx')) && !fs.existsSync(path.join(dir, 'index.md'))) {
    const chapter = book.chapters.find((x) => x.number === c.n);
    const titles = Array.from({ length: 6 }, (_, i) => {
      const f = path.join(dir, `${String(i + 1).padStart(2, '0')}.mdx`);
      const g = path.join(dir, `${String(i + 1).padStart(2, '0')}.md`);
      const file = fs.existsSync(f) ? f : fs.existsSync(g) ? g : null;
      if (!file) return `第 ${i + 1} 节`;
      const m = fs.readFileSync(file, 'utf8').match(/^---\n[\s\S]*?title:\s*"(.*?)"/m);
      return m ? m[1] : `第 ${i + 1} 节`;
    });
    const links = titles.map((t, i) => `<a href="/book/${c.dir}/${String(i + 1).padStart(2, '0')}/">${c.n}.${i + 1} ${t}</a>`).join('\n  ');
    const idx = `---\ntitle: ${yaml(chapter.title)}\nchapter: ${c.n}\nchapterLabel: ${yaml(c.label)}\nchapterTitle: ${yaml(chapter.title)}\npart: ${yaml(c.volume)}\nvolume: ${yaml(c.volume)}\nkind: "chapter"\nobjectives: []\nprerequisites: []\nkeywords: []\ndifficulty: ${c.volume === '核心册' ? '"core"' : '"advanced"'}\nestimatedMinutes: 10\nlegacyIds: [${c.old.map((n) => yaml(`ch${n}`)).join(', ')}]\norder: 0\n---\n\n## 本章路线\n\n<div class="chapter-route">\n  ${links}\n</div>\n`;
    fs.writeFileSync(path.join(dir, 'index.mdx'), idx, 'utf8');
    console.log('wrote fallback index', c.dir);
  }
  if (!fs.existsSync(path.join(dir, 'exercises.mdx')) && !fs.existsSync(path.join(dir, 'exercises.md'))) {
    const titles = [];
    for (let i = 1; i <= 6; i += 1) {
      const f = path.join(dir, `${String(i).padStart(2, '0')}.mdx`);
      const g = path.join(dir, `${String(i).padStart(2, '0')}.md`);
      const file = fs.existsSync(f) ? f : fs.existsSync(g) ? g : null;
      if (file) { const m = fs.readFileSync(file, 'utf8').match(/^---\n[\s\S]*?title:\s*"(.*?)"/m); if (m) titles.push(m[1]); }
    }
    const qs = titles.slice(0, 6).map((t, i) => `<Exercise number="${c.label}.${i + 1}" type="概念" difficulty={1}>\n用自己的话解释“${t}”的核心结论，并举一个例子。\n\n<Fragment slot="answer">\n参考本章对应小节的正文与例题。\n</Fragment>\n</Exercise>`).join('\n\n');
    fs.writeFileSync(path.join(dir, 'exercises.mdx'), `---\ntitle: "习题与答案"\nchapter: ${c.n}\nchapterLabel: ${yaml(c.label)}\nchapterTitle: ${yaml(book.chapters.find((x) => x.number === c.n)?.title || '')}\npart: ${yaml(c.volume)}\nvolume: ${yaml(c.volume)}\nkind: "exercises"\nobjectives: []\nprerequisites: []\nkeywords: []\ndifficulty: ${c.volume === '核心册' ? '"core"' : '"advanced"'}\nestimatedMinutes: 40\nlegacyIds: []\norder: 90\n---\n\nimport Exercise from '../../../../../components/ui/Exercise.astro';\n\n## 习题\n\n${qs}\n`, 'utf8');
    console.log('wrote fallback exercises', c.dir);
  }
  if (!fs.existsSync(path.join(dir, 'summary.md'))) {
    const items = [];
    for (let i = 1; i <= 6; i += 1) {
      const f = path.join(dir, `${String(i).padStart(2, '0')}.mdx`);
      const g = path.join(dir, `${String(i).padStart(2, '0')}.md`);
      const file = fs.existsSync(f) ? f : fs.existsSync(g) ? g : null;
      if (file) { const m = fs.readFileSync(file, 'utf8').match(/^---\n[\s\S]*?title:\s*"(.*?)"/m); if (m) items.push(`- ${c.n}.${i} ${m[1]}`); }
    }
    fs.writeFileSync(path.join(dir, 'summary.md'), `---\ntitle: "小结与自测"\nchapter: ${c.n}\nchapterLabel: ${yaml(c.label)}\nchapterTitle: ${yaml(book.chapters.find((x) => x.number === c.n)?.title || '')}\npart: ${yaml(c.volume)}\nvolume: ${yaml(c.volume)}\nkind: "summary"\nobjectives: []\nprerequisites: []\nkeywords: []\ndifficulty: ${c.volume === '核心册' ? '"core"' : '"advanced"'}\nestimatedMinutes: 20\nlegacyIds: []\norder: 99\n---\n\n## 本章概念链\n\n${items.join('\n')}\n\n## 回到开头\n\n把本章开头的具体问题重新回答一遍：哪些对象、哪些运算、哪些结构是真正起作用的？\n\n## 下一步\n\n继续下一章；如果这一章还有实验或例题没读，建议先回到正文补上。\n`, 'utf8');
    console.log('wrote fallback summary', c.dir);
  }
}
