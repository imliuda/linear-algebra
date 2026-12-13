#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = [];
for (const dir of ['src/content/book/core', 'src/content/book/topics']) {
  const walk = (p) => {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const f = path.join(p, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name === 'exercises.md') files.push(f);
    }
  };
  walk(path.join(root, dir));
}

const typeOf = (q) => {
  if (/证明|推导|为什么|解释|说明|判断.*是否/.test(q)) return '证明';
  if (/建模|设计|项目|报告|数据|开放|案例/.test(q)) return '建模';
  if (/计算|求|解|写出|验证|估计|化简/.test(q)) return '计算';
  return '概念';
};
const difficultyOf = (q, type) => {
  if (type === '证明' || type === '建模') return 3;
  if (q.length > 220) return 3;
  if (q.length < 90) return 1;
  return 2;
};

let total = 0;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)---\n/);
  if (!fm) { console.log('skip no frontmatter', file); continue; }
  const label = (fm[1].match(/^chapterLabel:\s*"?([^"\n]+)"?/m) || [])[1] || '?';
  const bodyStart = fm[0].length;
  const body = src.slice(bodyStart);
  const first = body.indexOf('### ');
  if (first < 0) { console.log('skip no exercises', file); continue; }
  const preamble = body.slice(0, first).trimEnd();
  const chunks = body.slice(first).split(/^###\s+(\d+)[.、]\s*(.+)\n/gm);
  // chunks: ['', num, title, text, num, title, text...]
  const exercises = [];
  for (let i = 1; i < chunks.length; i += 3) {
    const num = chunks[i];
    const title = chunks[i + 1].trim();
    let text = chunks[i + 2].trim();
    const m = text.match(/<details>\s*<summary>答案<\/summary>([\s\S]*?)<\/details>/);
    let question = text;
    let answer = '';
    if (m) {
      answer = m[1].trim();
      question = text.slice(0, m.index).trim();
    } else {
      // fallback: last paragraph as answer? keep whole as question
    }
    const qtext = `${question}\n\n**${title}**`;
    const type = typeOf(question);
    const diff = difficultyOf(question, type);
    exercises.push({ num, title, question, answer, type, diff });
  }
  if (!exercises.length) { console.log('skip parse empty', file); continue; }
  const rel = path.relative(path.dirname(file), path.join(root, 'src/components/ui/Exercise.astro')).replaceAll(path.sep, '/');
  const out = `---${fm[1]}---\n\nimport Exercise from '${rel}';\n\n${preamble}\n\n` + exercises.map((e) => {
    const body = `${e.question}\n\n${e.answer ? `<Fragment slot="answer">\n${e.answer}\n</Fragment>` : ''}`.trim();
    return `<Exercise number="${label}.${e.num}" type="${e.type}" difficulty={${e.diff}}>\n${body}\n</Exercise>`;
  }).join('\n\n') + '\n';
  const dest = file.replace(/\.md$/, '.mdx');
  fs.writeFileSync(dest, out);
  fs.unlinkSync(file);
  total += exercises.length;
  console.log('converted', path.relative(root, dest), exercises.length);
}
console.log('total exercises', total);
