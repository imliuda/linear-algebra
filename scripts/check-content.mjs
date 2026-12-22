#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const problems = [];
let sectionCount = 0;
let exerciseCount = 0;
const exerciseNumbers = new Set();

for (const c of book.chapters) {
  const dir = path.join(root, 'src/content/book', c.route.replace('/book/', '').replace(/\/$/, ''));
  const find = (base) => ['.md', '.mdx'].map((ext) => path.join(dir, base + ext)).find(fs.existsSync);
  // URLs are permanent. Numbering follows the contents, including reordered chapters.
  const prefix = c.label.replace(/^0/, '');
  for (const file of fs.readdirSync(dir).filter(name => /\.mdx?$/.test(name))) {
    const source = fs.readFileSync(path.join(dir,file),'utf8');
    const label = source.split(/^---\s*$/m)[1]?.match(/^chapterLabel:\s*"([^"]+)"/m)?.[1];
    if (label !== c.label) problems.push(c.route+file+' 缺少正确的章标签 '+c.label);
    if (source.includes('\\begin{pmatrix}')) problems.push(c.route+file+' 矩阵应使用 bmatrix');
  }
  if (!find('index')) problems.push(`${c.label}: 缺少章首页`);
  for (const s of c.sections) {
    sectionCount += 1;
    const f = find(s.slug);
    if (!f) { problems.push(`${c.label}.${s.slug}: 缺少节文件`); continue; }
    const text = fs.readFileSync(f, 'utf8');
    if (f.endsWith('.md') && /^import\s.+\sfrom\s|<[A-Z]\w*\b[^>]*\bclient:/m.test(text)) {
      problems.push(s.route + ': 普通 Markdown 无法加载交互组件，请使用 .mdx');
    }
    const front = text.split(/^---\s*$/m)[1] || '';
    const chapter = front.match(/^chapter:\s*(\d+)/m)?.[1];
    const section = front.match(/^section:\s*(\d+)/m)?.[1];
    if (Number(chapter) !== c.number || s.number !== prefix + '.' + section) {
      problems.push(`${s.route}: 章号或节号与目录 ${s.number} 不符`);
    }
    if (!front.includes('title: ' + JSON.stringify(s.title)) ||
        !front.includes('chapterTitle: ' + JSON.stringify(c.title))) {
      problems.push(`${s.route}: 章名或节名与目录不符`);
    }
    const headings = text.matchAll(/^(?:## |<h2\b[^>]*>)([A-C附]?\d*\.\d+\.\d+)\s/gm);
    let ordinal = 0;
    for (const [, heading] of headings) {
      const expected = s.number + '.' + (++ordinal);
      if (heading !== expected) problems.push(`${s.route}: 小节 ${heading} 应为 ${expected}`);
    }
    if (/<math\b/.test(text)) problems.push(`${c.label}.${s.slug}: 仍含 MathML`);
    if (text.includes('/legacy/original.html#')) problems.push(`${c.label}.${s.slug}: 仍含旧版实验链接`);
    if (/^## .*旧版实验/m.test(text)) problems.push(`${c.label}.${s.slug}: 标题仍写“旧版实验”`);
    const dollars = (text.replace(/^---[\s\S]*?---/, '').match(/\$\$/g) || []).length;
    if (dollars % 2) problems.push(`${c.label}.${s.slug}: $$ 数量不成对`);
  }
  const isAppendix = c.volume === '附录';
  const ex = find('exercises');
  if (!ex && !isAppendix) problems.push(`${c.label}: 缺少习题页`);
  else if (ex) {
    const text = fs.readFileSync(ex, 'utf8');
    const n = (text.match(/<Exercise\s/g) || []).length;
    exerciseCount += n;
    for (const [, props, body] of text.matchAll(/<Exercise\b([^>]+)>([\s\S]*?)<\/Exercise>/g)) {
      if (/difficulty=\{3\}/.test(props) && !/<Fragment slot="hint">\s*[^<\s]/.test(body)) {
        problems.push(c.label + ': 挑战题缺少独立提示 ' + props.match(/number="([^"]+)"/)?.[1]);
      }
    }
    let ordinal = 0;
    for (const [, number] of text.matchAll(/<Exercise\b[^>]*?\bnumber="([^"]+)"/g)) {
      const expected = prefix + '.' + (++ordinal);
      if (number !== expected) problems.push(`${c.route}: 题号 ${number} 应为 ${expected}`);
      if (exerciseNumbers.has(number)) problems.push(`${c.label}: 习题号 ${number} 重复`);
      exerciseNumbers.add(number);
    }
    if (n < 8) problems.push(`${c.label}: 习题只有 ${n} 道`);
    if (!text.includes('components/ui/Exercise.astro')) problems.push(`${c.label}: 习题未使用 Exercise 组件`);
  }
  const sm = find('summary');
  if (!sm && !isAppendix) problems.push(`${c.label}: 缺少小结`);
  else if (sm) {
    const text = fs.readFileSync(sm, 'utf8');
    const n = (text.match(/<details\b/g) || []).length;
    let ordinal = 0;
    for (const [, number] of text.matchAll(/^### (\d+)\. /gm)) {
      if (Number(number) !== ++ordinal) problems.push(`${c.label}: 小结条目 ${number} 应为 ${ordinal}`);
    }
    if (n < 5) problems.push(`${c.label}: 小结自测只有 ${n} 个`);
  }
}

const allFiles = [...book.chapters.flatMap((c) => {
  const dir = path.join(root, 'src/content/book', c.route.replace('/book/', '').replace(/\/$/, ''));
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(md|mdx)$/.test(f)).map((f) => path.join(dir, f)) : [];
}), path.join(root, 'src/content/book', 'topics')];
for (const f of allFiles) {
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) continue;
  const text = fs.readFileSync(f, 'utf8');
  if (text.includes('/legacy/original.html#')) problems.push(`${path.relative(root, f)}: 仍含旧版内容链接`);
  if (/^## .*旧版实验/m.test(text)) problems.push(`${path.relative(root, f)}: 仍含“旧版实验”标题`);
}

if (book.chapters.length !== 32) problems.push(`章节数不是 32，而是 ${book.chapters.length}`);
if (sectionCount !== 191) problems.push(`节数不是 191，而是 ${sectionCount}`);

if (problems.length) {
  console.error(`内容检查失败：${problems.length} 个问题`);
  for (const p of problems.slice(0, 50)) console.error('- ' + p);
  process.exit(1);
}
console.log(`内容检查通过：${book.chapters.length} 章 / ${sectionCount} 节 / ${exerciseCount} 道习题`);
