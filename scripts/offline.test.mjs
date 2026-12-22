import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { book, pages, site, verify } from './offline.mjs';
import { frontMatter, offlineLink } from './edition.mjs';
import { siteBase } from './site-base.mjs';
import { load } from 'cheerio';

test('许可文件自带 UTF-8 标记，离线版只保留正文', () => {
  const file = fs.readFileSync('dist/exports/NOTICE.txt', 'utf8');
  assert.ok(file.startsWith(`\uFEFF《${book.title}》`));
  const rights = frontMatter(pages).find(p => p.id === 'rights');
  assert.equal(load(rights.html)('pre').text(), file.slice(1));
});

test('网页和离线版封面都指向前言的 AI 编写说明，随书许可也保留说明', () => {
  const home = load(fs.readFileSync('dist/index.html', 'utf8'));
  const preface = load(fs.readFileSync('dist/preface/index.html', 'utf8'));
  const cover = load(frontMatter(pages).find(p => p.id === 'cover').html);
  const target = '/preface/#writing-note';
  assert.equal(home('.byline a').attr('href'), siteBase + target);
  assert.equal(cover('.cover a').attr('href'), target);
  assert.ok(home('.byline').text().includes(book.authorship));
  assert.equal(cover('.cover a').text(), book.authorship);
  assert.match(preface('#writing-note').text(), /人工智能（AI）撰写/);
  assert.match(fs.readFileSync('dist/exports/NOTICE.txt', 'utf8'), /人工智能（AI）撰写/);
});

test('整本书的习题页与本次生成的题库逐题一致', () => {
  const entries = pages.filter(p => p.route.endsWith('/exercises/')).map(({route}) => ({
    route, html: fs.readFileSync('dist' + route + 'index.html', 'utf8'),
  }));
  verify(entries);
});

test('白帆实验按原图、第一至第七层给齐预算内的全部图和字节数', () => {
  const $ = load(fs.readFileSync('dist/book/topics/a/03/03/index.html','utf8'));
  const sheet = $('template[data-offline="landscape-budget-title"]').contents();
  const figures = sheet.find('figure');
  assert.equal(figures.length, 8);
  figures.each((k, el) => {
    const path = '/preface/landscape/' + (k || 'original') + '.png';
    assert.equal($(el).find('img[data-offline-png]').attr('src'), siteBase + path);
    assert.ok(fs.existsSync('dist' + path));
    if (k) assert.equal($(el).find('figcaption').text(), k + ' 层 · ' + 836*k + ' 字节');
  });
});

test('第一段动画比较两次估计，第二段先交预报，再跳转到独立的核对处', () => {
  const $ = load(fs.readFileSync('dist/book/topics/c/03/06/index.html','utf8'));
  const comparison = $('template[data-offline="residual-audit-title"]').contents();
  assert.deepEqual(comparison.find('tbody tr td:nth-child(2)').toArray().map(el=>$(el).text()), ['8.14090','7.92389']);
  const task = $('template[data-offline="blind-forecast-title"]').contents();
  assert.equal(task.find('tbody tr').length, 4);
  assert.match(task.text(), /6\.90000.*8\.62812.*8\.43723/);
  assert.doesNotMatch(task.text(), /实测 8\.5/);
  assert.equal(task.find('a').attr('href'), '#forecast-result');
  const result = $('template[data-offline=""]').contents().find('#forecast-result');
  assert.match(result.text(), /实测 8\.5 厘米.*1\.60 厘米/);
  assert.equal(result.find('a').attr('href'), '#blind-forecast-title');
});

test('离线选读路线展开所有折叠区并保留各站链接', () => {
  const live = load(fs.readFileSync('dist/paths/index.html', 'utf8'));
  const offline = load(frontMatter(pages).find(p => p.route === '/paths/').html);
  const links = $ => $('article a[href]').toArray().map(a => $(a).attr('href'));
  assert.equal(offline('details').length, 0);
  assert.equal(offline('.path ol > li > a > span:first-child').length, 0);
  assert.ok(links(live).length);
  assert.deepEqual(links(offline), links(live));
});

test('第十二章的首页链接指向已发布网页，未配置站点时保留可读名称', () => {
  const link = offlineLink(siteBase + '/', pages);
  if (site && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(site).hostname)) {
    assert.equal(link.external, new URL(siteBase + '/', site).href);
  } else {
    assert.equal(link.resource, '首页');
  }
});

const row = {number:'1.1', answer:'4', hint:'相加'};
const bank = {count:2, items:[row, {number:'1.2', answer:'6'}]};
const question = (id, hint = false, answer = '4') =>
  `<section class="exercise" id="exercise-${id}">
    ${hint ? '<div class="solution exercise-hint">相加</div>' : ''}
    <div class="solution answer"><strong class="solution-title">参考答案</strong>${answer}</div>
  </section>`;
const entry = html => [{route:'/test/', html}];
const first = question('1.1', true);
const second = question('1.2', false, '6');

test('合法增删习题后，以同次题库为准', () => {
  assert.deepEqual(verify(entry(first), {count:1, items:[row]}), {count:1, hints:1});
  assert.deepEqual(verify(entry(first + second), bank), {count:2, hints:1});
});

test('总数相同也能发现题号重复、提示错位和只剩标题的答案', () => {
  assert.throws(() => verify(entry(first + first), bank), /重复/);
  assert.throws(() => verify(entry(question('1.1') + question('1.2', true)), bank), /exercise-hint/);
  assert.throws(() => verify(entry(first + question('1.2', false, '')), bank), /answer/);
  assert.throws(() => verify(entry(first), bank), /缺少习题 exercise-1\.2/);
  assert.throws(() => verify(entry(first), {count:2, items:[row]}), /题数不符/);
});

test('离线读者能从封面进入自测、读完还原任务并用原图逐格核对', () => {
  const cover = load(frontMatter(pages).find(p => p.id === 'cover').html);
  for (const target of ['/review/#restore-choice','/book/appendix/04/#try-again','/book/appendix/04/#route-core']) {
    assert.equal(cover('a[href="'+target+'"]').length,1);
    const [route,id] = target.split('#');
    const $ = load(fs.readFileSync('dist'+route+'index.html','utf8'));
    assert.equal($('#'+id).length,1);
  }
  const review = load(fs.readFileSync('dist/review/index.html','utf8'));
  const task = review('template[data-offline="restore-lab"]').contents();
  assert.deepEqual(task.find('tbody tr td:first-child').toArray().map(td=>review(td).text()),['(6, 6)','(7, 5)','(8, 4)','(10, 2)']);
  assert.equal(task.find('tbody td').length,16);
});
