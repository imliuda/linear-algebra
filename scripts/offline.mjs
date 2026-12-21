// Both formats consume the same published pages and static illustrations.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { preview } from 'astro';
import { siteBase } from './site-base.mjs';
import { chromium } from 'playwright-core';
import { load } from 'cheerio';

export const book = JSON.parse(fs.readFileSync('src/data/book.json', 'utf8'));
export const notice = fs.readFileSync('dist/exports/NOTICE.txt', 'utf8');
export const pages = [
  { route:'/preface/', standalone:true, title:'前言 · 线性代数研究什么？' },
  ...book.chapters.flatMap(c => {
    const prefix = c.label.replace(/^0/, '');
    return [
      ...(c.label === 'A1' ? [{ route:'/review/', standalone:true, title:'全书回望 · 重新认识线性代数' }] : []),
      { route:c.route, title:prefix + '　' + c.title, chapter:true },
      ...c.sections.map(s => ({ route:s.route, title:s.number + '　' + s.title })),
      ...(c.hasExercises !== false ? [
        { route:c.route+'exercises/', title:prefix+'　习题与答案' },
        { route:c.route+'summary/', title:prefix+'　小结与自测' },
      ] : []),
    ];
  }),
  { route:'/book/labs/svd/', standalone:true, title:'实验 · 单位圆的像' },
];
if (pages.length !== 288 || new Set(pages.map(p => p.route)).size !== pages.length) {
  throw Error('请核对已发布的章、节和附录清单');
}
export const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const site = process.env.SITE_URL || '';
export const cache = '.astro/offline';
export const browserOptions = { executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome', args:['--no-sandbox'] };

export async function prepare(entries) {
  fs.mkdirSync(cache, {recursive:true});
  const stamp = createHash('sha256').update(fs.readFileSync(new URL(import.meta.url)));
  for (const f of fs.readdirSync('dist/_astro').sort()) stamp.update(f);
  const version = stamp.digest('hex');
  for (const [i, p] of entries.entries()) {
    const html = fs.readFileSync('dist'+p.route+'index.html');
    p.id = 'p'+String(i).padStart(3,'0');
    p.key = createHash('sha256').update(version).update(p.title).update(html).digest('hex');
    p.file = cache+'/'+p.id+'.json';
    if (fs.existsSync(p.file)) {
      const stored = JSON.parse(fs.readFileSync(p.file,'utf8'));
      if (stored.key === p.key && stored.images.every(f => fs.existsSync(cache+'/'+f))) Object.assign(p, stored);
    }
  }
  const pending = entries.filter(p => !p.html);
  if (!pending.length) return;
  const server = await preview({ server:{host:'127.0.0.1',port:4457} });
  const base = 'http://127.0.0.1:'+server.server.address().port+siteBase;
  const browser = await chromium.launch(browserOptions);
  try {
    async function worker() {
      const tab = await browser.newPage({ viewport:{width:1280,height:960},reducedMotion:'reduce',deviceScaleFactor:1.5 });
      while (pending.length) {
        const p = pending.shift();
        const response = await tab.goto(base+p.route,{waitUntil:'load'});
        if (!response.ok() || !await tab.locator('article h1').count()) throw Error('无法打印 '+p.route);
        await tab.evaluate(async () => {
          document.querySelectorAll('article details').forEach(el => el.open = true);
          document.querySelectorAll('article img').forEach(el => el.loading='eager');
          await document.fonts.ready;
        });
        const pics = tab.locator('article astro-island, article .article-body svg:not(astro-island svg, .katex svg)');
        const images = [];
        for (const [i, el] of (await pics.all()).entries()) {
          const file = p.id+'-'+i+'.png';
          await el.evaluate(node => {
            if (node.tagName==='ASTRO-ISLAND') node.style.display='block';
            node.scrollIntoView({block:'center'});
          });
          await el.evaluate(node => new Promise((resolve,reject) => {
            if (!node.hasAttribute('ssr')) return resolve();
            node.addEventListener('astro:hydrate',resolve,{once:true});
            setTimeout(()=>node.hasAttribute('ssr') ? reject(Error('实验未就绪')) : resolve(),8000);
          }));
          await el.screenshot({path:cache+'/'+file,animations:'disabled',timeout:10000});
          images.push(file);
        }
        const data = await tab.evaluate(({images,title}) => {
          const article = document.querySelector('article');
          const body = article.querySelector('.article-body') || article;
          article.querySelector('h1').textContent = title;
          const illustrations = article.querySelectorAll('astro-island, .article-body svg:not(astro-island svg, .katex svg)');
          if (illustrations.length !== images.length) throw Error('图数变化');
          illustrations.forEach((el,i) => {
            const image=document.createElement('img');
            image.setAttribute('src',images[i]);
            image.alt=el.querySelector('h3,h4')?.textContent || el.getAttribute('aria-label') || el.querySelector('title')?.textContent || '图示';
            // The authored figure already owns its caption and print layout.
            if (el.matches('figure.math-figure > svg')) {
              if (el.id) image.id = el.id;
              el.replaceWith(image);
              return;
            }
            const fig=document.createElement('figure');
            const caption=document.createElement('figcaption');
            caption.textContent=(el.tagName==='ASTRO-ISLAND'?'实验初始状态 · ':'图示 · ')+image.alt;
            for (const target of [el,...el.querySelectorAll('[id]')]) {
              if (!target.id) continue;
              const anchor=document.createElement('span');
              anchor.id=target.id;
              fig.append(anchor);
            }
            fig.append(image,caption);
            el.replaceWith(fig);
          });
          article.querySelectorAll('.page-toc,.progress-box,.report,.pager,.article-meta,.article-kicker,.math-src,style,script,link,[hidden],button').forEach(e=>e.remove());
          for (const d of article.querySelectorAll('details')) {
            const s = d.querySelector(':scope > summary');
            const box = document.createElement('div');
            box.className = 'solution '+d.className;
            if (d.id) box.id=d.id;
            if (s) {
              const heading=document.createElement('strong');
              heading.className='solution-title';
              if (d.classList.contains('answer')) heading.textContent='参考答案';
              else if (d.classList.contains('exercise-hint')) heading.textContent='提示';
              else heading.append(...s.childNodes);
              s.replaceWith(heading);
            }
            box.append(...d.childNodes);
            d.replaceWith(box);
          }
          for (const a of article.querySelectorAll('a[href]')) {
            if (a.href.startsWith(location.origin+'/')) a.setAttribute('href',a.pathname+a.search+a.hash);
          }
          const math = article.querySelectorAll('.katex').length;
          if (!body.textContent.trim() || article.querySelector('.katex-error')) throw Error('正文缺失或公式错误 '+location.pathname);
          const partTitle = article.querySelector('[data-part-title]')?.dataset.partTitle;
          return { html:article.innerHTML, partTitle, math };
        },{images, title:p.title});
        Object.assign(p,data,{images});
        fs.writeFileSync(p.file,JSON.stringify(p));
        if (pending.length % 30 === 0) console.log('待处理页面', pending.length);
      }
    }
    await Promise.all([worker(),worker(),worker()]);
  } finally {
    await browser.close();
    await server.stop();
  }
}

// Compare the exported exercises against the bank parsed from the source MDX.
// Equal totals alone cannot detect a duplicated exercise or a misplaced hint.
export function verify(entries, bank = JSON.parse(fs.readFileSync('dist/exports/question-bank.json', 'utf8'))) {
  if (!bank.count || bank.count !== bank.items.length) throw Error('题库为空或题数不符');
  const expected = new Map();
  for (const row of bank.items) {
    const id = 'exercise-' + row.number;
    if (!row.number || expected.has(id)) throw Error('题库题号缺失或重复 ' + id);
    if (!row.answer?.trim()) throw Error('题库缺少答案 ' + id);
    expected.set(id, Boolean(row.hint?.trim()));
  }
  const seen = new Set();
  for (const p of entries) {
    if (!p.html.includes('exercise-')) continue;
    const $ = load(p.html, null, false);
    $('section.exercise').each((_, el) => {
      const exercise = $(el);
      const id = exercise.attr('id');
      if (!expected.has(id) || seen.has(id)) throw Error(p.route + ' 题号未知或重复 ' + id);
      seen.add(id);
      for (const [selector, count] of [['.answer', 1], ['.exercise-hint', Number(expected.get(id))]]) {
        const block = exercise.children(selector);
        block.children('summary, .solution-title').remove();
        if (block.length !== count || (count && !block.text().trim())) {
          throw Error(p.route + '#' + id + ' ' + selector + ' 缺失、为空或数量不符');
        }
      }
    });
  }
  const missing = [...expected.keys()].filter(id => !seen.has(id));
  if (missing.length) throw Error('缺少习题 ' + missing.join(', '));
  return {count: seen.size, hints: [...expected.values()].filter(Boolean).length};
}
