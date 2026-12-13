#!/usr/bin/env node
/**
 * Integrate the batch-written chapters 13-31 into book.json, outline.json and
 * the legacy anchor map. It only touches chapters whose index + 6 sections exist.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const bookPath = path.join(root, 'src/data/book.json');
const outlinePath = path.join(root, 'src/data/outline.json');
const legacyPath = path.join(root, 'src/data/legacy-map.json');
const book = JSON.parse(fs.readFileSync(bookPath, 'utf8'));
const outline = JSON.parse(fs.readFileSync(outlinePath, 'utf8'));
const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));

const configs = [
  { n: 13, label: '13', volume: '核心册', dir: 'core/13', route: '/book/core/13/', old: [10, 22, 23] },
  { n: 14, label: '14', volume: '核心册', dir: 'core/14', route: '/book/core/14/', old: [] },
  { n: 15, label: 'A1', volume: '专题 A', dir: 'topics/a/01', route: '/book/topics/a/01/', old: [23] },
  { n: 16, label: 'A2', volume: '专题 A', dir: 'topics/a/02', route: '/book/topics/a/02/', old: [23] },
  { n: 17, label: 'A3', volume: '专题 A', dir: 'topics/a/03', route: '/book/topics/a/03/', old: [21] },
  { n: 18, label: 'A4', volume: '专题 A', dir: 'topics/a/04', route: '/book/topics/a/04/', old: [21] },
  { n: 19, label: 'A5', volume: '专题 A', dir: 'topics/a/05', route: '/book/topics/a/05/', old: [22] },
  { n: 20, label: 'A6', volume: '专题 A', dir: 'topics/a/06', route: '/book/topics/a/06/', old: [21, 23] },
  { n: 21, label: 'B1', volume: '专题 B', dir: 'topics/b/01', route: '/book/topics/b/01/', old: [24] },
  { n: 22, label: 'B2', volume: '专题 B', dir: 'topics/b/02', route: '/book/topics/b/02/', old: [25] },
  { n: 23, label: 'B3', volume: '专题 B', dir: 'topics/b/03', route: '/book/topics/b/03/', old: [26] },
  { n: 24, label: 'B4', volume: '专题 B', dir: 'topics/b/04', route: '/book/topics/b/04/', old: [27] },
  { n: 25, label: 'B5', volume: '专题 B', dir: 'topics/b/05', route: '/book/topics/b/05/', old: [24, 25, 26, 27] },
  { n: 26, label: 'C1', volume: '专题 C', dir: 'topics/c/01', route: '/book/topics/c/01/', old: [28] },
  { n: 27, label: 'C2', volume: '专题 C', dir: 'topics/c/02', route: '/book/topics/c/02/', old: [29] },
  { n: 28, label: 'C3', volume: '专题 C', dir: 'topics/c/03', route: '/book/topics/c/03/', old: [30] },
  { n: 29, label: 'C4', volume: '专题 C', dir: 'topics/c/04', route: '/book/topics/c/04/', old: [31] },
  { n: 30, label: 'C5', volume: '专题 C', dir: 'topics/c/05', route: '/book/topics/c/05/', old: [31] },
  { n: 31, label: 'C6', volume: '专题 C', dir: 'topics/c/06', route: '/book/topics/c/06/', old: [31] },
];

function front(file) {
  const s = fs.readFileSync(file, 'utf8');
  const m = s.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split('\n')) {
    const mm = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!mm) continue;
    let v = mm[2];
    if (v.startsWith('[')) { try { v = JSON.parse(v); } catch (e) {} }
    else if (v.startsWith('"')) { try { v = JSON.parse(v); } catch (e) {} }
    out[mm[1]] = v;
  }
  return out;
}

let integrated = 0;
for (const c of configs) {
  const dir = path.join(root, 'src/content/book', c.dir);
  const indexFile = path.join(dir, 'index.mdx');
  if (!fs.existsSync(indexFile)) continue;
  const sectionFiles = Array.from({ length: 6 }, (_, i) => path.join(dir, `${String(i + 1).padStart(2, '0')}.mdx`));
  if (!sectionFiles.every((f) => fs.existsSync(f))) {
    console.log('skip (incomplete)', c.dir);
    continue;
  }
  fs.rmSync(path.join(dir, 'index.md'), { force: true });
  const idx = front(indexFile);
  const sections = sectionFiles.map((f, i) => {
    const m = front(f);
    return {
      id: `core-${String(c.n).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
      number: `${c.n}.${i + 1}`,
      oldNumber: '',
      title: m.title || `第 ${i + 1} 节`,
      slug: String(i + 1).padStart(2, '0'),
      route: `${c.route}${String(i + 1).padStart(2, '0')}/`,
      legacyIds: Array.isArray(m.legacyIds) ? m.legacyIds : [],
      estimatedMinutes: Number(m.estimatedMinutes) || 35,
      difficulty: m.difficulty || 'advanced',
    };
  });
  const chapter = {
    id: `chapter-${c.n}`,
    number: c.n,
    label: c.label,
    volume: c.volume,
    title: idx.title || `第 ${c.n} 章`,
    intro: '',
    route: c.route,
    sections,
    quality: 'rewritten',
  };
  const existing = book.chapters.find((x) => x.number === c.n);
  chapter.intro = existing?.intro || '';
  book.chapters = book.chapters.filter((x) => x.number !== c.n);
  book.chapters.push(chapter);
  book.chapters.sort((a, b) => a.number - b.number);

  const oc = outline.volumes.flatMap((v) => v.chapters).find((x) =>
    vKey(x, vFor(outline, c)) === c.label
  ) || null;
  // Simpler: match by label for topics, by numeric number for core.
  const oVolume = outline.volumes.find((v) => v.label === c.volume);
  const oChapter = oVolume?.chapters.find((x) => (c.volume === '核心册' ? x.number === c.n : x.number === c.label));
  if (oChapter) {
    oChapter.status = 'available';
    oChapter.route = c.route;
    oChapter.quality = 'rewritten';
  }

  for (const section of sections) {
    for (const id of section.legacyIds) legacy.anchors[id] = section.route;
  }
  for (const old of c.old) legacy.anchors[`ch${old}`] = c.route;
  integrated += 1;
  console.log('integrated', c.dir, 'sections', sections.length);
}

function vFor() { return null; }
function vKey(x) { return x.number; }

fs.writeFileSync(bookPath, JSON.stringify(book, null, 2) + '\n');
fs.writeFileSync(outlinePath, JSON.stringify(outline, null, 2) + '\n');
fs.writeFileSync(legacyPath, JSON.stringify(legacy, null, 2) + '\n');
const html = `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>正在跳转到新版…</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:42rem;margin:4rem auto;padding:0 1.2rem;color:#20313a}a{color:#176d60}</style></head><body><p>旧版单页已经拆分。正在根据原来的锚点跳转到新版章节…</p><p id="fallback">如果没有自动跳转，请<a href="/">回到首页</a>。</p><script>const map = ${JSON.stringify(legacy.anchors)};const id = location.hash.slice(1);location.replace(map[id] || '/');</script></body></html>`;
fs.writeFileSync(path.join(root, 'public/legacy.html'), html);
console.log('total integrated', integrated);
