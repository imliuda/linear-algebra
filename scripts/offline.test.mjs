import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { pages, verify } from './offline.mjs';
import { frontMatter } from './edition.mjs';
import { load } from 'cheerio';

test('整本书的习题页与本次生成的题库逐题一致', () => {
  const entries = pages.filter(p => p.route.endsWith('/exercises/')).map(({route}) => ({
    route, html: fs.readFileSync('dist' + route + 'index.html', 'utf8'),
  }));
  verify(entries);
});

test('离线选读路线展开所有折叠区并保留各站链接', () => {
  const live = load(fs.readFileSync('dist/paths/index.html', 'utf8'));
  const offline = load(frontMatter(pages).find(p => p.route === '/paths/').html);
  const links = $ => $('article a[href]').toArray().map(a => $(a).attr('href'));
  assert.equal(offline('details').length, 0);
  assert.ok(links(live).length);
  assert.deepEqual(links(offline), links(live));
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
