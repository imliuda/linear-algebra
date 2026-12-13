#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import katex from 'katex';

const root = process.cwd();
const dist = path.join(root, 'dist');
let pages = 0;
let formulas = 0;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderText = (text) => {
  const re = /(?<!\\)(\$\$[\s\S]*?\$\$|\$[^$\n]*?\$)/g;
  let last = 0;
  let out = '';
  let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index));
    const raw = m[1];
    const display = raw.startsWith('$$');
    const tex = display ? raw.slice(2, -2) : raw.slice(1, -1);
    try {
      out += katex.renderToString(tex, { throwOnError: false, displayMode: display });
      formulas += 1;
    } catch {
      out += esc(raw);
    }
    last = m.index + raw.length;
  }
  out += esc(text.slice(last));
  return out;
};

const walk = (node, $) => {
  for (const child of $(node).contents().toArray()) {
    if (child.type === 'text') {
      if (!child.data.includes('$')) continue;
      if ($(child).parent().closest('code, pre, script, style, .katex, .math-src').length) continue;
      const html = renderText(child.data);
      if (html !== esc(child.data)) $(child).replaceWith(html);
    } else if (child.type === 'tag') {
      walk(child, $);
    }
  }
};

const walkDir = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walkDir(f);
    else if (e.name.endsWith('.html')) {
      const html = fs.readFileSync(f, 'utf8');
      if (!html.includes('$')) continue;
      const $ = cheerio.load(html, { decodeEntities: false });
      walk($.root()[0], $);
      fs.writeFileSync(f, $.html());
      pages += 1;
    }
  }
};
walkDir(dist);
console.log(`raw math: ${formulas} formulas in ${pages} pages`);
