#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const root = process.cwd();
const dist = path.join(root, 'dist');
let pages = 0;
let formulas = 0;
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name.endsWith('.html')) {
      const html = fs.readFileSync(f, 'utf8');
      if (!html.includes('class="katex"')) continue;
      const $ = cheerio.load(html, { decodeEntities: false });
      $('.katex').each((_, el) => {
        if ($(el).closest('[data-pagefind-ignore], .answer').length) return;
        if ($(el).parent().hasClass('katex-display') && $(el).parent().prev().hasClass('math-src')) return;
        const tex = $(el).find('annotation[encoding="application/x-tex"]').first().text();
        if (!tex) return;
        $(el).after(`<span class="math-src" aria-hidden="true">${tex.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`);
        formulas += 1;
      });
      fs.writeFileSync(f, $.html());
      pages += 1;
    }
  }
};
walk(dist);
console.log(`formula text: ${formulas} snippets in ${pages} pages`);
