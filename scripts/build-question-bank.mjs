#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const rows = [];
for (const c of book.chapters) {
  const base = path.join(root, 'src/content/book', c.route.replace('/book/', '').replace(/\/$/, ''));
  const file = ['exercises.mdx', 'exercises.md'].map((f) => path.join(base, f)).find(fs.existsSync);
  if (!file) continue;
  const text = fs.readFileSync(file, 'utf8');
  const re = /<Exercise\s+number="([^"]+)"\s+type="([^"]+)"\s+difficulty=\{(\d+)\}>([\s\S]*?)<\/Exercise>/g;
  let m;
  while ((m = re.exec(text))) {
    const body = m[4];
    const slots = { answer: '' };
    const question = body.replace(/<Fragment slot="(answer|hint)">([\s\S]*?)<\/Fragment>/g, (_, name, content) => {
      slots[name] = content.trim();
      return '';
    }).trim();
    rows.push({ number: m[1], type: m[2], difficulty: Number(m[3]), chapter: c.label, chapterTitle: c.title, question, ...slots });
  }
}
rows.sort((a, b) => a.chapter.localeCompare(b.chapter, 'zh', { numeric: true }) || a.number.localeCompare(b.number, 'zh', { numeric: true }));
const outDir = path.join(root, 'dist/exports');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'question-bank.json'), JSON.stringify({ count: rows.length, items: rows }, null, 2) + '\n');
const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
const columns = ['number', 'chapter', 'chapterTitle', 'type', 'difficulty', 'question', 'answer', 'hint'];
const csv = [columns.join(','), ...rows.map((r) => columns.map((column) => q(r[column] ?? '')).join(','))].join('\n');
fs.writeFileSync(path.join(outDir, 'question-bank.csv'), csv + '\n');
console.log(`question bank: ${rows.length} questions`);
