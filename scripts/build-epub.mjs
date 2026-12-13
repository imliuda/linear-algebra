#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const out = path.join(root, 'dist/epub/textbook.epub');
fs.mkdirSync(path.dirname(out), { recursive: true });

const clean = (text) => text
  .replace(/^---[\s\S]*?---/, '')
  .replace(/^import .*;$/gm, '')
  .replace(/<Exercise[^>]*>/g, '')
  .replace(/<\/Exercise>/g, '')
  .replace(/<Fragment[^>]*>/g, '')
  .replace(/<\/Fragment>/g, '')
  .replace(/<[A-Z][A-Za-z0-9]*\s[^>]*\/>/g, '')
  .replace(/\s+client:(?:visible|load|idle)/g, '')
  .trim();

const chunks = [];
for (const c of book.chapters) {
  chunks.push(`\n\n# ${c.label ?? c.number} ${c.title}\n`);
  const dir = path.join(root, 'src/content/book', c.route.replace('/book/', '').replace(/\/$/, ''));
  for (const s of c.sections) {
    const f = [`${s.slug}.md`, `${s.slug}.mdx`].map((x) => path.join(dir, x)).find(fs.existsSync);
    if (!f) continue;
    chunks.push(`\n\n## ${s.number} ${s.title}\n\n${clean(fs.readFileSync(f, 'utf8'))}\n`);
  }
  const ex = ['exercises.md', 'exercises.mdx'].map((x) => path.join(dir, x)).find(fs.existsSync);
  if (ex) chunks.push(`\n\n## ${c.label ?? c.number} 习题与答案\n\n${clean(fs.readFileSync(ex, 'utf8'))}\n`);
  const sm = ['summary.md', 'summary.mdx'].map((x) => path.join(dir, x)).find(fs.existsSync);
  if (sm) chunks.push(`\n\n## ${c.label ?? c.number} 小结与自测\n\n${clean(fs.readFileSync(sm, 'utf8'))}\n`);
}

const tmp = path.join(os.tmpdir(), 'linear-algebra-textbook.md');
fs.writeFileSync(tmp, chunks.join('\n'));
execFileSync('pandoc', [tmp, '-o', out, '--toc', '--mathml', '--metadata', `title=${book.title}`, '--metadata', 'lang=zh-CN'], { stdio: 'inherit' });
const size = fs.statSync(out).size;
console.log(`EPUB written: ${path.relative(root, out)} (${(size / 1024 / 1024).toFixed(1)} MB)`);
