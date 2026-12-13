#!/usr/bin/env node
import { preview } from 'astro';
import { chromium } from 'playwright-core';

const port = 4401;
const server = await preview({ server: { host: '127.0.0.1', port } });
const base = 'http://127.0.0.1:' + server.server.address().port;

async function setRange(locator, value) {
  await locator.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

try {
  const chrome = process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || chrome, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const checks = [];
  const check = (name, ok, detail = '') => { checks.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

  await page.goto(base + '/');
  check('首页依次介绍学科、写作初衷、特色、范围、读者与收获', await page.locator('main > section').evaluateAll(
    sections => sections.map(s=>s.getAttribute('aria-labelledby')).join(' ') ===
      'subject-heading purpose-heading approach-heading scope-heading readers-heading outcomes-heading journey-heading'));
  check('首页正文静态展示，不含答题、目录或动画', await page.locator(
    'main .toc-unit, main astro-island, main video, main canvas, main button, main form, main input, #resume').count()===0 &&
    await page.evaluate(()=>document.getAnimations().length===0));
  check('结尾的阅读入口指向前言', await page.locator('.journey a').getAttribute('href')==='/preface/');
  await page.getByRole('link',{name:'章节目录',exact:true}).click();
  const titles = page.locator('.toc-unit h3 a');
  const filterTitles = page.locator('#toc-search');
  check('目录按正式章名和小节编排', new URL(page.url()).pathname==='/contents/' &&
    await titles.count()===32 && await page.locator('.toc-unit li a').count()===191 &&
    await page.locator('.study-links a').count()===62 &&
    (await titles.nth(1).innerText()).includes('矩阵与线性映射'));
  await page.getByRole('button',{name:'全部展开'}).click();
  check('展开后可进入全部小节',await page.locator('.toc-unit li a:visible').count()===191);
  await page.getByRole('button',{name:'全部收起'}).click();
  await filterTitles.fill('2.1');
  const exactSection = page.locator('.toc-unit li a:visible');
  check('2.1 精确命中小节，避开 12.1 和 A2.1',await exactSection.count()===1 &&
    await exactSection.getAttribute('href')==='/book/core/03/01/');
  await filterTitles.fill('矩阵与线性映射');
  check('章名命中后显示全章',await exactSection.count()===6);
  await filterTitles.fill('');
  check('取消筛选恢复原有展开状态',await exactSection.count()===0);
  await filterTitles.fill('1.2');
  await exactSection.click();
  await page.getByRole('link',{name:'全书目录',exact:true}).click();
  check('目录可回到上次打开的小节',await page.locator('#resume').getAttribute('href')==='/book/core/01/scale/');
  await page.getByRole('link',{name:'数学读本首页'}).click();
  await page.getByRole('link',{name:'从前言开始阅读'}).click();
  const openingMenu = page.locator('#side-children-preface');
  check('前言分四幕展开九个问题', new URL(page.url()).pathname === '/preface/' &&
    await openingMenu.locator('.side-act').count()===4 && await page.locator('.act-heading').count()===4 &&
    await openingMenu.locator('a:visible').count()===9 && await page.locator('.exploration .explore-links').count()===9);
  await page.locator('#photo astro-island:not([ssr])').waitFor({state:'attached'});
  await page.getByRole('button',{name:'左右互换',exact:true}).click();
  check('交换亮度后点同步移动',(await page.locator('#photo figcaption').innerText()).includes('(2, 3)'));
  await openingMenu.getByText('矩阵与变换').click();
  await page.locator('#grid > summary').click();
  await page.locator('#grid astro-island:not([ssr]) .cover-grid').waitFor();
  await page.locator('#grid').getByRole('button', {name:'压成直线'}).click();
  check('前言选读方格纸', (await page.locator('#grid .cover-grid p').innerText()).includes('同一条直线'));
  await openingMenu.getByText('消失的差别').click();
  await page.locator('#loss astro-island:not([ssr])').first().waitFor({state:'attached'});
  await page.getByRole('button',{name:'各给一半',exact:true}).click();
  check('照片和坐标同步重合',(await page.locator('#loss figcaption').first().innerText()).includes('两个点重合'));
  await openingMenu.getByText('重复一百次').click();
  await page.locator('.repeat-lab').scrollIntoViewIfNeeded();
  await page.locator('#eigen astro-island:not([ssr]) .repeat-lab').waitFor();
  await page.getByRole('button',{name:'100 次',exact:true}).click();
  check('一百次后仍保留精确的差',(await page.locator('.change-bars').innerText()).includes('100 次方'));
  await openingMenu.getByText('分解与压缩').click();
  await page.locator('#compression astro-island:not([ssr]) .scene-lab').waitFor();
  await page.getByRole('button',{name:'12 层',exact:true}).click();
  const sceneImages = await page.locator('#compression img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
    await img.decode();
    return img.naturalWidth===128;
  })));
  check('四幅图都能加载',sceneImages.length===4 && sceneImages.every(Boolean));
  check('重建图使用所选层数', (await page.locator('#compression img').last().getAttribute('src')).endsWith('/12.png'));
  await page.getByRole('navigation',{name:'翻页'}).getByRole('link',{name:/下一页/}).click();
  check('前言翻页进入第一章', new URL(page.url()).pathname==='/book/core/01/');
  await page.goto(base + '/');
  await page.evaluate(() => { location.hash = 'volume-structure'; });
  await page.waitForURL('**/contents/#volume-structure');
  await page.locator('#volume-structure details[open]').waitFor();
  check('旧篇章书签引向对应目录', (await page.locator('#volume-structure h3 a').first().getAttribute('href')) === '/book/core/04/');
  await page.getByRole('link',{name:'选读路线'}).click();
  check('按问题选读有独立入口', new URL(page.url()).pathname === '/paths/' &&
    await page.locator('.path ol').count() === 3);

  await page.goto(base + '/book/core/01/');
  await page.locator('summary').filter({ hasText: /^本章目录$/ }).click();
  const chapterContents = page.getByRole('navigation', { name: '本章目录', exact: true });
  await chapterContents.getByRole('link', { name: '小结与自测' }).click();
  await page.getByRole('navigation', { name: '翻页' }).getByRole('link', { name: /下一页/ }).click();
  check('先用试画认识线性映射', new URL(page.url()).pathname === '/book/core/03/');
  await page.getByRole('navigation', { name: '翻页' }).getByRole('link', { name: /上一页/ }).click();
  check('从试画回到刚读完的小结', new URL(page.url()).pathname === '/book/core/01/summary/');

  for (const [from, to] of [['03/03/', '03/04/'], ['03/summary/', '02/'], ['02/summary/', '04/']]) {
    await page.goto(base + '/book/core/' + from);
    const pager = page.getByRole('navigation', { name: '翻页' });
    await pager.getByRole('link', { name: /下一页/ }).click();
    check('跨单元顺读 ' + from, new URL(page.url()).pathname === '/book/core/' + to);
    await pager.getByRole('link', { name: /上一页/ }).click();
    check('跨单元回读 ' + to, new URL(page.url()).pathname === '/book/core/' + from);
  }

  await page.goto(base + '/book/core/01/exercises/');
  const exercise = page.locator('[id="exercise-1.8"]');
  const hint = exercise.locator('.exercise-hint');
  const answer = exercise.locator('.answer');
  await hint.locator('summary').click();
  check('打开第一步提示后答案仍折叠', await hint.evaluate(el => el.open) && !(await answer.evaluate(el => el.open)));
  await answer.locator('summary').click();
  await hint.locator('summary').click();
  check('收起提示后可单独读答案', !(await hint.evaluate(el => el.open)) && await answer.evaluate(el => el.open));

  await page.goto(base + '/book/topics/a/04/02/', { waitUntil: 'load' });
  let lab = page.locator('.vector-lab').first();
  await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  let text = await lab.locator('.svd-readout').innerText();
  check('PCA 45° 保留九成总方差', (await lab.locator('.svd-readout dd').allTextContents()).join('|') === '6|90%|2', text.replace(/\n/g, ' / '));
  await lab.getByRole('button', { name: '135°' }).click(); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('PCA 135° 保留一成总方差', (await lab.locator('.svd-readout dd').allTextContents()).join('|') === '0.67|10%|18', text.replace(/\n/g, ' / '));

  await page.goto(base + '/book/topics/a/05/03/', { waitUntil: 'load' });
  lab = page.locator('.vector-lab').first(); await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  await lab.locator('input[type=range]').first().fill('0.01').catch(async () => { await lab.locator('input[type=range]').first().focus(); await page.keyboard.press('Home'); }); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('条件数 s=0.01', text.includes('100'), text.replace(/\n/g, ' / '));

  await setRange(lab.getByRole('slider', { name: /噪声方向/ }), 90);
  await page.waitForFunction(() => document.querySelector('#condition-lab-title')?.closest('section')?.querySelectorAll('.svd-readout dd')[2]?.textContent === '100');
  check('弱方向的绝对误差放大 100 倍', (await lab.locator('.svd-readout dd').allTextContents()).join('|') === '100|(0, 0.1)|100');

  await page.goto(base + '/book/topics/a/05/04/', { waitUntil: 'load' });
  lab = page.locator('.vector-lab').first();
  await lab.scrollIntoViewIfNeeded();
  await page.locator('astro-island:not([ssr]) #ridge-lab-title').waitFor();
  await setRange(lab.getByRole('slider', { name: /读数噪声/ }), 0);
  check('零噪声时岭解仍有收缩', (await lab.locator('.svd-readout dd').allTextContents()).join('|') === '0.001|0.000001|(1, 1)|(0.999999, 0.5)');
  await setRange(lab.getByRole('slider', { name: /惩罚强度/ }), 0);
  check('取消惩罚后岭解回到直接解', await lab.locator('.svd-readout dd').last().innerText() === '(1, 1)');

  await page.goto(base + '/book/topics/b/03/01/', { waitUntil: 'load' });
  lab = page.locator('.vector-lab').first(); await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  await lab.getByRole('button', { name: '临界', exact: true }).click(); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('谱半径临界', /谱半径\s*1(?!\.)/.test(text) || text.includes('谱半径\n1'), text.replace(/\n/g, ' / '));

  await page.goto(base + '/book/topics/c/06/02/', { waitUntil: 'load' });
  lab = page.locator('.vector-lab').first(); await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  await lab.getByRole('button', { name: '伸直' }).click(); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('机械臂奇异', text.includes('det J\n0') || /det J\s*0/.test(text), text.replace(/\n/g, ' / '));

  await page.goto(base + '/book/core/09/01/', { waitUntil: 'load' });
  lab = page.locator('[aria-labelledby="nearest-title"]'); await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  const position = lab.getByRole('slider');
  await position.focus();
  await position.press('ArrowRight');
  await position.press('ArrowRight');
  check('直线最近点的距离平方和内积', await lab.locator('dd').nth(2).innerText() === '0.8' && await lab.locator('dd').nth(3).innerText() === '0');

  async function openExperiment(route, titleId) {
    await page.goto(base + route);
    const experiment = page.locator('section[aria-labelledby="' + titleId + '"]');
    await experiment.scrollIntoViewIfNeeded();
    await experiment.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
    return experiment;
  }

  await page.goto(base + '/book/core/12/');
  await page.getByRole('link', { name: /读前试一题/ }).click();
  check('奇异值章节提供对应自测', new URL(page.url()).hash === '#check-svd' && await page.locator('#check-svd').count() === 1);

  lab = await openExperiment('/book/core/06/06/', 'machines-title');
  const screens = page.locator('#two-machines').locator('figure');
  const beforeMove = await screens.allInnerTexts();
  await setRange(lab.getByRole('slider').last(), -1);
  check('沿核移动只改变输入', (await lab.innerText()).includes('(-0.5, 1.5)') &&
    (await screens.allInnerTexts()).join() === beforeMove.join());
  await lab.getByRole('button', {name:'目标 (3, 0)'}).click();
  await setRange(lab.getByRole('slider').first(), 3);
  check('同核不同像', (await screens.first().innerText()).includes('目标在线外') && (await screens.last().innerText()).includes('刚好命中'));

  lab = await openExperiment('/book/core/09/04/', 'machines-title');
  check('甲的最短残差', (await screens.first().innerText()).includes('残差 (1, -1)') &&
    (await screens.first().innerText()).includes('误差平方和 2 · 最小'));
  await setRange(lab.getByRole('slider').first(), 3);
  check('乙的最短残差', (await screens.last().innerText()).includes('残差 (0, 1)') &&
    (await screens.last().innerText()).includes('误差平方和 1 · 最小'));

  lab = await openExperiment('/book/core/12/05/', 'machines-title');
  const fixed = await screens.last().innerText();
  await setRange(lab.getByRole('slider'), 0);
  check('均分时读数不变且输入最短', fixed === await screens.last().innerText() &&
    (await lab.innerText()).includes('输入长度平方 4.5') && (await lab.innerText()).includes('长度平方最小'));

  lab = await openExperiment('/preface/', 'two-trials');
  await lab.getByRole('button', { name: '还缺一个条件' }).click();
  const output = lab.locator('figcaption').last();
  check('按两列预测', (await output.innerText()).includes('(8, 7)'));
  await lab.getByRole('button', { name: /高度另加/ }).click();
  check('非线性项改变第三张试画单', (await output.innerText()).includes('(8, 13)'));
  await setRange(lab.getByRole('slider').first(), 0);
  check('只沿轴试画看不出区别', (await output.innerText()).includes('(2, 4)'));

  lab = await openExperiment('/book/core/03/06/', 'investigation-title');
  await setRange(lab.getByRole('slider'), -2);
  check('反向共线也会压平', (await lab.innerText()).includes('只记住了差'));
  lab = await openExperiment('/book/core/06/06/', 'investigation-title');
  await setRange(lab.getByRole('slider').last(), 1);
  check('不同的输入给出同一张单', (await lab.innerText()).includes('找到了'));
  await lab.getByRole('button', { name: '落空' }).click();
  await lab.getByRole('button', { name: '(3, 1)' }).click();
  check('不可达目标', (await lab.innerText()).includes('两个读数必相等'));
  lab = await openExperiment('/book/core/09/', 'investigation-title');
  await setRange(lab.getByRole('slider'), 2);
  check('可达直线上的最近点', (await lab.innerText()).includes('平方误差 2。'));
  lab = await openExperiment('/book/core/12/04/', 'investigation-title');
  await setRange(lab.getByRole('slider'), 3);
  check('负特征值对应输出翻向', (await lab.innerText()).includes('第二轴翻向'));
  await lab.getByRole('button', { name: '误差', exact: true }).click();
  await lab.getByRole('button', { name: 't = 1.999', exact: true }).click();
  await lab.getByRole('button', { name: '沿差方向' }).click();
  check('绝对与相对误差分开计算', (await lab.innerText()).includes('误差为 1。') && (await lab.innerText()).includes('3999'));
  await lab.getByRole('button', { name: 't = 2', exact: true }).click();
  check('退化点不除以零', (await lab.innerText()).includes('找不到精确解'));

  lab = await openExperiment('/book/core/05/', 'day-title');
  await setRange(lab.getByRole('slider').first(), 4);
  await setRange(lab.getByRole('slider').last(), 4);
  check('两根轴精确还原四段记录', (await lab.innerText()).includes('四段都对上了'));
  await lab.getByRole('button', { name: '第三段多一次' }).click();
  await setRange(lab.getByRole('slider').first(), 4.25);
  check('改变一格后达到最小平方误差', (await lab.innerText()).includes('0.75。已经最近了'));
  await page.getByRole('navigation', { name: '按问题选读' }).getByRole('link', { name: /检验拟合/ }).click();
  check('车流实验定位到投影迁移题', new URL(page.url()).hash === '#exercise-9.13' && await page.locator('[id="exercise-9.13"]').count() === 1);

  lab = await openExperiment('/book/core/03/', 'plotter-trial-title');
  for (const [input, left, right] of [
    ['(1, 0)', '(2, 1)', '(2, 1)'], ['(0, 1)', '(1, 2)', '(1, 2)'],
    ['(1, 1)', '(3, 3)', '(3, 4)'], ['(1, −1)', '(1, −1)', '(1, −2)'],
    ['(3, 1)', '(7, 5)', '(7, 8)'],
  ]) {
    await lab.getByRole('button', { name: input, exact: true }).click();
    check('绘图仪试画 · ' + input, (await lab.locator('dd').allTextContents()).join('|') === [left,right].join('|'));
  }
  lab = await openExperiment('/book/core/03/03/', 'cols-title');
  await setRange(lab.getByRole('slider').first(), 2);
  check('矩阵第一列给出三项读数的增量', (await lab.locator('tr.sum td').allTextContents()).join('|') === '输出|6|2|2');

  lab = await openExperiment('/book/core/03/01/', 'linear-title');
  const squareVerdict = lab.locator('tbody tr').last().locator('td').last();
  for (const [a, b, verdict] of [[1, 2, '否'], [0, 2, '是'], [-1, 0, '是'], [-1, 1, '否']]) {
    await setRange(lab.getByRole('slider').nth(0), a);
    await setRange(lab.getByRole('slider').nth(1), b);
    check('平方函数加法试验 · ' + [a,b].join(', '), await squareVerdict.innerText() === verdict);
  }

  lab = await openExperiment('/book/core/03/04/', 'compose-title');
  await setRange(lab.getByRole('slider').first(), 3);
  await setRange(lab.getByRole('slider').last(), -3);
  for (const [name, result] of [['先拉伸再旋转', '(3, 6)'], ['先旋转再拉伸', '(6, 3)']]) {
    await lab.getByRole('button', { name }).click();
    const pointInGrid = await lab.locator('svg circle').last().evaluate(el => {
      const { x, y, width, height } = el.ownerSVGElement.viewBox.baseVal;
      return el.cx.baseVal.value > x && el.cx.baseVal.value < x + width
        && el.cy.baseVal.value > y && el.cy.baseVal.value < y + height;
    });
    check('极端输入的终点在图中 · ' + name, pointInGrid && await lab.locator('dd').last().innerText() === result);
  }

  lab = await openExperiment('/book/core/03/04/', 'cell-title');
  for (const [cell, value] of [['C11','4'], ['C12','5'], ['C21','10'], ['C22','9']]) {
    await lab.getByRole('button', { name: cell }).click();
    const highlighted = lab.locator('.cell-table').last().locator('td.hi');
    check('乘积只标出所选格子 · ' + cell, await highlighted.count() === 1 && await highlighted.innerText() === value);
  }

  lab = await openExperiment('/book/topics/b/03/01/', 'dynamics-lab-title');
  for (const [a,b,k,radius,angle,length] of [
    [0,1,4,'1','90°','1'], [0,0.9,4,'0.9','90°','0.66'],
    [-1,1,2,'1.41','135°','2'], [0,0,1,'0','无方向','0'],
    [0,0,0,'0','无方向','1'], [1,0.01,1,'1.00005','0.57°','1'],
    [0.01,0,2,'0.01','0°','1.00e-4'],
  ]) {
    const sliders = lab.getByRole('slider');
    await setRange(sliders.nth(0),a);
    await setRange(sliders.nth(1),b);
    await setRange(sliders.nth(2),k);
    const readout = await lab.locator('dd').allTextContents();
    check('矩阵幂 · (' + a + ', ' + b + ') 第 ' + k + ' 步', readout.join('|') === [radius,angle,length].join('|'),readout.join(' / '));
  }
  for (const [i,value] of [1.1,1.1,20].entries()) await setRange(lab.getByRole('slider').nth(i),value);
  const trajectoryVisible = await lab.locator('svg').evaluate(svg => {
    const pts = Array.from(svg.querySelector('polyline').points);
    const last = svg.querySelector('circle[fill="none"]');
    return pts.length === 21 && pts.every(p => p.x > 6 && p.x < 414 && p.y > 6 && p.y < 354) &&
      Math.abs(last.cx.baseVal.value - pts[20].x) < 0.001 && Math.abs(last.cy.baseVal.value - pts[20].y) < 0.001;
  });
  check('高速增长轨迹的所有步数与终点可见',trajectoryVisible);

  lab = await openExperiment('/book/topics/b/03/04/', 'two-state-title');
  for (const [model,start,k,current,stationary] of [
    ['天气转移',100,2,'(70%, 30%)','60%'], ['天气转移',0,2,'(45%, 55%)','60%'],
    ['每步互换',100,3,'(0%, 100%)','50%'], ['每步互换',50,3,'(50%, 50%)','50%'],
    ['各留原地',35,12,'(35%, 65%)','任意占比'], ['A 只进不出',0,2,'(43.75%, 56.25%)','100%'],
    ['A 只进不出',100,0,'(100%, 0%)','100%'],
  ]) {
    await lab.getByRole('button',{name:model,exact:true}).click();
    await setRange(lab.getByRole('slider').nth(0),start);
    await setRange(lab.getByRole('slider').nth(1),k);
    const readout = await lab.locator('dd').allTextContents();
    const graph = await lab.locator('svg').evaluate(el => ({
      selected: +el.querySelector('circle[fill="none"]').getAttribute('cy'),
      stationary: el.querySelector('line[stroke-dasharray]') !== null,
    }));
    const p = parseFloat(current.slice(1)) / 100;
    check(model + ' · 从 ' + start + '% 到第 ' + k + ' 步', readout.join('|') === current + '|' + stationary &&
      Math.abs(graph.selected - (178 - 144*p)) < 0.002 && graph.stationary === (stationary !== '任意占比'),readout.join(' / '));
  }

  lab = await openExperiment('/book/topics/b/02/02/', 'pivot-walk-title');
  const selectPivot = name => lab.getByRole('button', { name, exact: true }).click();
  const planMatches = async (point, value) => (await lab.locator('dd').allTextContents()).slice(0, 2).join('|') === point + '|' + value;
  await selectPivot('y 进入');
  await selectPivot('s₃ 离开');
  check('换基 · 过长的步会导致负余量', (await lab.locator('.svd-note').innerText()).includes('s₂ 会变为 -2') && await planMatches('(0, 0)', 0));
  await selectPivot('s₁ 离开');
  check('换基 · 不减少的余量不限制步长', (await lab.locator('.svd-note').innerText()).includes('没有给出步长上限'));
  await selectPivot('s₂ 离开');
  await selectPivot('x 进入');
  await selectPivot('s₃ 离开');
  check('换基 · 先生产乙的路线', await planMatches('(2, 4)', 16) && await lab.getByText('z = 16 − s₂ − 2s₃', { exact: true }).count() === 1);
  await selectPivot('退回一步');
  check('换基 · 恢复上一本字典', await planMatches('(0, 4)', 12));
  await selectPivot('重新排班');
  for (const [enter, leave, point, value] of [
    ['x', 's₁', '(4, 0)', 8], ['y', 's₃', '(4, 2)', 14], ['s₁', 's₂', '(2, 4)', 16],
  ]) {
    await selectPivot(enter + ' 进入');
    await selectPivot(leave + ' 离开');
    check('换基 · 先生产甲到 ' + point, await planMatches(point, value));
  }
  await selectPivot('包装上限 4');
  await selectPivot('y 进入');
  await selectPivot('s₂ 离开');
  await selectPivot('x 进入');
  await selectPivot('s₃ 离开');
  check('换基 · 零步长换基并达到上界', await planMatches('(0, 4)', 12) &&
    (await lab.locator('.svd-note').innerText()).includes('步长 0，收益增加 0') && await lab.getByRole('button', { name: /进入$/ }).count() === 0);
  await selectPivot('重新排班');
  await selectPivot('y 进入');
  await selectPivot('s₃ 离开');
  check('换基 · 并列时另一项也可离开', await planMatches('(0, 4)', 12) && await lab.getByRole('button', { name: /进入$/ }).count() === 0);

  lab = await openExperiment('/book/topics/b/02/06/', 'capacity-value-title');
  for (const [hours, batch, upper, whole, earned] of [
    [0,'(0, 0)',0,'(0, 0)',0], [4,'(4, 0)',16,'(4, 0)',16],
    [6,'(10/3, 4/3)',20,'(2, 2)',18], [7,'(3, 2)',22,'(3, 2)',22],
    [15,'(1/3, 22/3)',38,'(0, 7)',35], [16,'(0, 8)',40,'(0, 8)',40], [18,'(0, 8)',40,'(0, 8)',40],
  ]) {
    await setRange(lab.getByRole('slider'), hours);
    const readings = await lab.locator('dd').allTextContents();
    const markersCoincide = await lab.locator('svg').evaluate(el => {
      const ring = el.querySelector('circle[fill="none"]');
      const dot = el.querySelector('circle[r="5"]');
      return ring.getAttribute('cy') === dot.getAttribute('cy') && ring.getAttribute('cx') === dot.getAttribute('cx');
    });
    check('扩产 · ' + hours + ' 小时的分批与整件利润', markersCoincide === (upper === earned) &&
      readings.join('|') === [batch, upper + ' 元', whole, earned + ' 元'].join('|'), readings.join(' / '));
  }

  lab = await openExperiment('/book/topics/b/01/05/', 'separating-line-title');
  for (const [target, angle, support, reading, gap, verdict, lines] of [
    ['斜边外', 0, '4.000', '4.000', '0.000', '目标落在支撑线上', 0],
    ['斜边外', 45, '2.828', '4.243', '1.414', '可以严格分离', 1],
    ['顶点外', 0, '4.000', '6.000', '2.000', '可以严格分离', 1],
    ['边上', 45, '2.828', '2.828', '0.000', '目标落在支撑线上', 0],
    ['内部', -90, '0.000', '-1.000', '-1.000', '这个方向无法排除目标', 0],
  ]) {
    await lab.getByRole('button', { name: target, exact: true }).click();
    await setRange(lab.getByRole('slider'), angle);
    const fields = await lab.locator('dd').allTextContents();
    check('三角形投影与分离 · '+[target, angle], fields.join('|') === [support,reading,gap,verdict].join('|')
      && await lab.locator('line[stroke-dasharray]').count() === lines);
  }

  lab = await openExperiment('/book/topics/b/01/', 'meeting-map-title');
  for (const [rule, target, expected, computed, displacement] of [
    ['两人中点','(3, 2)','(4, 1)','(4, 1)','(0, 0)'],
    ['2P − Q','(0, −1)','(1, −2)','(1, −2)','(0, 0)'],
    ['P + 2Q','(10, 7)','(11, 6)','(13, 4)','(2, −2)'],
  ]) {
    await lab.getByRole('button',{name:rule,exact:true}).click();
    const sameLocation = await lab.locator('svg').evaluate(el => {
      const [old, actual] = Array.from(el.querySelectorAll(':scope > circle'));
      return ['cx','cy'].every(key => old.getAttribute(key) === actual.getAttribute(key));
    });
    check('集合地点 · ' + rule, (await lab.locator('dd').allTextContents()).join('|') === [target,expected,computed,displacement].join('|') &&
      sameLocation === (displacement === '(0, 0)'));
  }

  lab = await openExperiment('/book/topics/b/01/02/', 'affine-lab-title');
  for (const [b,c,shift,weights,position,inside] of [
    [0.25,0.5,false,'(0.25, 0.25, 0.5)','(0.5, 1)','是'],
    [0.25,0.5,true,'(0.25, 0.25, 0.5)','(1.5, 2)','是'],
    [0.5,0.5,false,'(0, 0.5, 0.5)','(1, 1)','是'],
    [1.5,1.5,true,'(−2, 1.5, 1.5)','(4, 4)','否'],
    [-0.5,-0.5,false,'(2, −0.5, −0.5)','(−1, −1)','否'],
  ]) {
    await setRange(lab.getByRole('slider').first(), b);
    await setRange(lab.getByRole('slider').last(), c);
    const toggle = lab.getByRole('button',{name:'整体平移 (1, 1)'});
    if (await toggle.getAttribute('aria-pressed') !== String(shift)) await toggle.click();
    const inView = await lab.locator('svg').evaluate(el => {
      const circle = el.querySelector(':scope > circle');
      const view = el.viewBox.baseVal;
      return circle.cx.baseVal.value > 6 && circle.cy.baseVal.value > 6 &&
        circle.cx.baseVal.value < view.width - 6 && circle.cy.baseVal.value < view.height - 6;
    });
    check('重心坐标 · ' + position, (await lab.locator('dd').allTextContents()).join('|') === [weights,position,inside].join('|') && inView);
  }
  await lab.getByRole('button',{name:'线段',exact:true}).click();
  await setRange(lab.getByRole('slider'), 1.5);
  check('线段的外推', (await lab.locator('dd').allTextContents()).join('|') === '(−0.5, 1.5)|(3, 0)|否' && await lab.locator('svg polygon').count() === 0);

  lab = await openExperiment('/book/topics/b/01/06/', 'simplex-lab-title');
  for (const [c1,c2,best,face] of [
    [1,1,'6','线段 (4,2) — (2,4)'],[1,1.1,'6.4','顶点 (2,4)'],[2,1,'10','顶点 (4,2)'],
    [1,0,'4','线段 (4,0) — (4,2)'],[-1,0,'0','线段 (0,0) — (0,4)'],[0,0,'0','整个五边形'],
  ]) {
    await setRange(lab.getByRole('slider').first(), c1);
    await setRange(lab.getByRole('slider').last(), c2);
    const perpendicular = await lab.locator('svg').evaluate(svg => {
      const line = svg.querySelector('line[clip-path]'), normal = svg.querySelector('line[marker-end]');
      if (!line || !normal) return !line && !normal ? null : false;
      const dx = l => l.x2.baseVal.value-l.x1.baseVal.value, dy = l => l.y2.baseVal.value-l.y1.baseVal.value;
      return Math.abs(dx(line)*dx(normal)+dy(line)*dy(normal)) < 0.1;
    });
    check('最大收益与最优面 · ' + c1 + ',' + c2, (await lab.locator('dd').allTextContents()).slice(0,2).join('|') === [best,face].join('|') &&
      perpendicular === (c1 || c2 ? true : null));
  }
  lab = await openExperiment('/book/topics/b/02/01/', 'simplex-lab-title');
  check('下一章仍从原生产收益出发', (await lab.locator('dd').allTextContents()).join('|') === '16|顶点 (2,4)|(2, 3)');

  lab = await openExperiment('/book/topics/a/01/04/', 'qr-lab-title');
  for (const [degrees, q2, r22] of [[-180, '无法归一化','0'], [-90,'(0, −1)','1.4'], [0,'无法归一化','0'], [90,'(0, 1)','1.4'], [180,'无法归一化','0']]) {
    await setRange(lab.getByRole('slider'), degrees);
    const out = await lab.locator('dd').allTextContents();
    check('QR 第二列的剩余分量 · ' + degrees, out[0] === q2 && out[2] === r22 &&
      (await lab.locator('svg').getByText('q₂', {exact: true}).count()) === (r22 === '0' ? 0 : 1));
  }

  lab = await openExperiment('/book/topics/a/01/', 'stretch-turn-title');
  for (const [angle, steps, tip, length, radii] of [
    [90, 0, '(0, 1)', '1', [1,1]], [90, 1, '(−2, 0)', '2', [2,1]],
    [90, 2, '(0, −2)', '2', [2,2]], [30, 1, '(−1, 0.866)', '1.323', [2,1]],
    [0, 3, '(0, −2)', '2', [4,2]], [-90, 4, '(0, −4)', '4', [4,4]],
  ]) {
    await setRange(lab.getByRole('slider').nth(0), angle);
    await setRange(lab.getByRole('slider').nth(1), steps);
    const fields = await lab.locator('dd').allTextContents();
    const axes = await lab.locator('ellipse').evaluate(el => [el.rx.baseVal.value, el.ry.baseVal.value]);
    check('连续伸缩和转向 · ' + [angle, steps].join(', '),
      fields.join('|') === [tip,length,Math.max(...radii)].join('|') && axes.every((v,i) => v === 29*radii[i]));
  }

  lab = await openExperiment('/book/topics/a/01/06/', 'sensitivity-title');
  for (const [epsilon, mode, old, updated, solution] of [
    ['10⁻²','多报','2.01','2.010001','(0.9999, 1.0001)'],
    ['10⁻⁴','少报','2.0001','2.000099','(1.01, 0.99)'],
    ['10⁻⁶','多报','2.000001','2.000002','(0, 2)'],
    ['10⁻⁸','多报','2.00000001','2.00000101','(−99, 101)'],
    ['10⁻⁸','少报','2.00000001','1.99999901','(101, −99)'],
    ['0','少报','2','1.999999','无解'],
    ['0','原读数','2','2','(2 − t, t)，t 任取实数'],
    ['10⁻⁸','原读数','2.00000001','2.00000001','(1, 1)'],
  ]) {
    await lab.getByRole('button', {name: 'ε = ' + epsilon, exact: true}).click();
    await lab.getByRole('button', {name: mode, exact: true}).click();
    check('分辨两项输入 · ' + epsilon + ' ' + mode,
      (await lab.locator('dd').allTextContents()).join('|') === [old, updated, solution].join('|') &&
      await lab.locator('circle[r="6"]').count() === (epsilon === '0' ? 0 : 1));
  }

  lab = await openExperiment('/book/core/01/', 'paper-grid-title');
  await lab.getByRole('button', {name:'斜格', exact:true}).click();
  check('换纸保持墨点不动', (await lab.getByRole('status').innerText()).includes('横步取 1 份，斜步取 2 份'));
  await lab.getByRole('button', {name:'压平'}).click();
  check('压平后不能到达线外', (await lab.getByRole('status').innerText()).includes('够不到'));
  await lab.getByRole('button', {name:'把 P 放到横线上'}).click();
  await setRange(lab.getByRole('slider').last(),2);
  check('压平后两份记录可到同一点', (await lab.getByRole('status').innerText()).includes('记录二是 (1, 2)'));

  lab = await openExperiment('/book/core/01/01/', 'origin-title');
  for (const [button, start, end] of [
    ['', '(2, 1)', '(5, 3)'], ['移动原点', '(1, 2)', '(4, 4)'],
    ['平移箭头', '(−2, 1)', '(1, 3)'], ['移动原点', '(−1, 0)', '(2, 2)'],
  ]) {
    if (button) await lab.getByRole('button', { name: button }).click();
    check('端点坐标与位移 · ' + start, (await lab.locator('dd').allTextContents()).join('|') === [start, end, '(3, 2)'].join('|'));
  }

  await lab.getByRole('button', {name:'原点放到 P'}).click();
  check('用箭尾作原点时位置读数与位移相同',
    (await lab.locator('dd').allTextContents()).join('|') === '(0, 0)|(3, 2)|(3, 2)');

  lab = await openExperiment('/book/core/01/scale/', 'scale-title');
  await lab.getByRole('button', {name:'(−0.5, −0.5)'}).click();
  await setRange(lab.getByRole('slider'),-.5);
  check('负半步命中反向目标', (await lab.getByRole('status').innerText()).includes('碰到了'));
  await lab.getByRole('button', {name:'(3, 2)'}).click();
  await setRange(lab.getByRole('slider'),3);
  check('同一倍数不能分别取 3 和 2', (await lab.locator('dd').allTextContents()).join('|')==='3|3' &&
    !(await lab.getByRole('status').innerText()).includes('碰到了'));

  lab = await openExperiment('/book/core/01/02/', 'va-title');
  const switchOrder = lab.getByRole('button', {name:'交换先后'});
  await switchOrder.click();
  check('交换两段路只移动拐点',
    (await lab.locator('dd').allTextContents()).join('|') === '(−1, 2)|(2, 1)|(1, 3)');
  await switchOrder.click();
  for (const [a, b] of [[2,2],[2,-2],[-2,2],[-2,-2],[0,0]]) {
    await setRange(lab.getByRole('slider').nth(0),a);
    await setRange(lab.getByRole('slider').nth(1),b);
    const tip = await lab.locator('svg circle').evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
    const answer = '('+[2*a-b,a+2*b].map(x=>String(x).replace('-','−')).join(', ')+')';
    check('数乘与加法 · '+[a,b],await lab.locator('dd').last().innerText()===answer &&
      tip[0]>=5 && tip[0]<=515 && tip[1]>=5 && tip[1]<=395);
  }
  lab = await openExperiment('/book/core/01/03/', 'span-title');
  for (const [s,t] of [[3,5],[0,0],[-4,-4],[8,8],[-4,8],[1.5,-2.5]]) {
    await setRange(lab.getByRole('slider').nth(0),s);
    await setRange(lab.getByRole('slider').nth(1),t);
    const correct = await lab.locator('svg').evaluate((svg,[s,t])=>{
      const arrows=[...svg.querySelectorAll('line[marker-end]')];
      const [result,first,second]=arrows;
      const x0=first.x1.baseVal.value,y0=first.y1.baseVal.value;
      const red=svg.querySelector('circle[stroke]'),scale=(red.cx.baseVal.value-x0)/8;
      const close=(a,b)=>Math.abs(a-b)<0.001;
      return close(red.cy.baseVal.value,y0-3*scale) && [
        [first,0,0,s,s],[second,s,s,s+t,s],[result,0,0,s+t,s],
      ].every(([line,x1,y1,x2,y2])=>close(line.x1.baseVal.value,x0+scale*x1)
        && close(line.x2.baseVal.value,x0+scale*x2) && close(line.y1.baseVal.value,y0-scale*y1)
        && close(line.y2.baseVal.value,y0-scale*y2) && line.x2.baseVal.value>0
        && line.x2.baseVal.value<520 && line.y2.baseVal.value>0 && line.y2.baseVal.value<400);
    },[s,t]);
    check('斜步横步首尾相接 · '+[s,t],correct);
  }
  await lab.getByRole('button', {name:'(2.5, 3)'}).click();
  await setRange(lab.getByRole('slider').first(),3);
  await setRange(lab.getByRole('slider').last(),-.5);
  check('先确定高度，再反向补半步', (await lab.getByRole('status').innerText()).includes('到达！'));

  lab = await openExperiment('/book/core/01/04/', 'dep-title');
  for (const [k,y,free,count,s,t] of [
    [0,1,null,'唯一一组','1','1'],[0.95,1,null,'唯一一组','−18','20'],
    [1.05,1,null,'唯一一组','22','−20'],[1,1,null,'无解','—','—'],
    [1,2,0,'无穷多组','2','0'],[1,2,3,'无穷多组','−1','3'],
    [1,2,-1,'无穷多组','3','−1'],[1,2,0.25,'无穷多组','1.75','0.25'],
    [0.95,2,null,'唯一一组','2','0'],[-2,2,null,'唯一一组','2','0'],
  ]) {
    await setRange(lab.getByRole('slider').first(),k);
    await lab.getByRole('combobox').selectOption(String(y));
    if (free!==null) await setRange(lab.getByRole('slider').nth(1),free);
    const fields=await lab.locator('dd').allTextContents();
    const correctTurn=free===null || await lab.locator('svg').evaluate((svg,free)=>{
      const green=svg.querySelector('circle[fill="var(--green)"]'),red=svg.querySelector('circle[stroke]');
      const arrow=svg.querySelector('line[marker-end]'),x0=arrow.x1.baseVal.value,y0=arrow.y1.baseVal.value;
      const scale=(red.cx.baseVal.value-x0)/2;
      return Math.abs(green.cx.baseVal.value-x0-(2-free)*scale)<0.001
        && Math.abs(green.cy.baseVal.value-y0+(2-free)*scale)<0.001;
    },free);
    check('目标与走法 · '+[k,y,free],fields.join('|')===[count,s,t,count==='无解'?'目标在线外':'(2, '+y+')'].join('|')
      && await lab.getByRole('slider').count()===(free===null?1:2) && correctTurn);
  }

  lab = await openExperiment('/book/core/01/05/', 'basis-test-title');
  const basisReport = () => lab.locator('dd').allTextContents().then(values => values.join('|'));
  const toggle = name => lab.getByRole('button', {name}).click();
  await toggle(/反向横步/);
  check('反向步不能新增独立方向', (await basisReport()).startsWith('水平轴|无穷多份'));
  await toggle(/反向横步/);
  await toggle(/斜步/);
  check('补入斜步既够用又没有冗余', (await basisReport()).startsWith('整个平面|唯一'));
  await toggle(/竖步/);
  check('加入第三支后仍能张成，但记录重复', (await basisReport()).startsWith('整个平面|无穷多份'));

  lab = await openExperiment('/book/core/01/05/', 'free-record-title');
  const heightField = lab.getByRole('slider', {name:/第三栏/});
  check('接线时高度跟随前两栏', await heightField.isDisabled() && (await heightField.inputValue()) === '2');
  await toggle('解除接线');
  await setRange(heightField,3);
  check('第三栏可以独立变化', (await lab.getByRole('status').innerText()).includes('(1, 1, 3)'));
  await toggle(/接回/);
  check('恢复约束后重新落回平面', (await lab.getByRole('status').innerText()).includes('(1, 1, 2)'));

  lab = await openExperiment('/book/core/01/06/', 'two-papers-title');
  for (const [shift, record, output] of [[1,1,5],[0,3,3],[-1,5,1],[.25,2.5,3.5]]) {
    await setRange(lab.getByRole('slider'), shift);
    check('固定箭头与固定记录 · '+shift, (await lab.locator('figure strong').allTextContents()).join('|') ===
      '步数 ('+record+', 2)|终点 ('+output+', 2)');
  }

  lab = await openExperiment('/book/topics/a/06/03/', 'bike-week-title');
  for (const [day, rank, hour, mean, reconstructed] of [
    [1, 1, 8, '352.1', '323.1'], [6, 1, 8, '100.8', '301.5'],
    [6, 2, 8, '100.8', '101.4'], [1, 3, 17, '439.0', '437.1'],
  ]) {
    await lab.getByRole('combobox').selectOption(String(day));
    await setRange(lab.getByRole('slider').nth(0), rank);
    await setRange(lab.getByRole('slider').nth(1), hour);
    const fields = await lab.locator('dd').allTextContents();
    const point = await lab.locator('circle').last().evaluate(el => el.cy.baseVal.value);
    check('训练期租借曲线 · '+[day, rank, hour], fields[0] === mean && fields[1] === reconstructed
      && Math.abs(point - (182 - Number(reconstructed)*0.25)) < 0.014);
  }
  lab = await openExperiment('/book/topics/a/02/03/', 'plate-iteration-title');
  for (const [k, residualView, center, largest, rightTop] of [
    [0, true, '0', '80', '0'], [1, false, '0', '30', '0'],
    [1, true, '0', '30', '0'], [2, false, '11.139', '20.253', '0'],
    [3, false, '20', '13.636', '3.182'], [5, false, '20', '0', '5.714'],
    [5, true, '20', '0', '0'],
  ]) {
    await setRange(lab.getByRole('slider'), k);
    await lab.getByRole('checkbox').setChecked(residualView);
    const cells = await lab.locator('svg g text:last-child').allTextContents();
    check('金属板逐步求稳态解 · ' + [k, residualView].join(', '),
      (await lab.locator('dd').allTextContents()).join('|') === [center, largest].join('|') &&
      cells[6] === rightTop && (k !== 1 || !residualView || cells[4] === '30'));
  }

  lab = await openExperiment('/book/topics/a/02/', 'plate-row-title');
  for (const [id, equation, count] of [
    [5, '4u5 − u2 − u4 − u6 − u8 = 0', 5],
    [1, '4u1 − u2 − u4 = 80', 3],
    [2, '4u2 − u1 − u3 − u5 = 80', 4],
    [9, '4u9 − u6 − u8 = 0', 3],
  ]) {
    const button = lab.getByRole('button', { name: '选择内点 ' + id, exact: true });
    await button.click();
    const fields = await lab.locator('dd').allTextContents();
    check('网格温度方程 · 内点 ' + id, fields[0] === equation && fields[1] === count + ' 个'
      && await button.getAttribute('aria-pressed') === 'true');
  }

  lab = await openExperiment('/book/core/14/', 'probe-bands-title');
  for (const [diagonal, limit, interval] of [
    [false, '0', '4.100'], [true, '0', '无公共位置'], [true, '0.1', '无公共位置'],
    [true, '0.12', '[3.980, 3.990]'], [true, '0.2', '[3.900, 4.183]'],
    [false, '0.2', '[3.900, 4.300]'],
  ]) {
    await lab.getByRole('checkbox').setChecked(diagonal);
    await lab.getByRole('combobox').selectOption(limit);
    check('测量带交集 · ' + [diagonal, limit].join(', '),
      await lab.locator('dd').last().innerText() === interval);
  }

  lab = await openExperiment('/book/core/14/05/', 'sort-boundary-title');
  for (const [shift, faults, group, position, halfWidth, distance, residual, decision] of [
    [82, false, '三只全用', '(4.82, 2)', '0.173', '0.18', '0', '进中箱'],
    [82, false, '水平＋竖直', '(4.82, 2)', '0.2', '0.18', '0（两路恰好求解）', '先复测'],
    [80, false, '水平＋斜向', '(4.8, 2)', '0.2', '0.2', '0（两路恰好求解）', '先复测'],
    [0, true, '三只全用', '(4, 2)', '0.173', '1', '0.2', '进中箱'],
    [0, true, '水平＋斜向', '(4.1, 1.7)', '0.2', '0.9', '0（两路恰好求解）', '进中箱'],
    [0, true, '斜向＋竖直', '(3.7, 2.1)', '0.346', '0.7', '0（两路恰好求解）', '进中箱'],
    [-140, false, '斜向＋竖直', '(2.6, 2)', '0.346', '0.4', '0（两路恰好求解）', '进左箱'],
    [150, false, '水平＋竖直', '(5.5, 2)', '0.2', '0.5', '0（两路恰好求解）', '进右箱'],
  ]) {
    await setRange(lab.getByRole('slider'), shift);
    await lab.getByRole('checkbox').setChecked(faults);
    await lab.getByRole('button', { name: group, exact: true }).click();
    const fields = await lab.locator('dd').allTextContents();
    const dot = await lab.locator('circle').evaluate(el => el.cx.baseVal.value);
    const x = Number(position.slice(1).split(',')[0]);
    check('按水平误差分箱 · '+[shift, faults, group], fields.slice(1).join('|') === [position,distance,halfWidth,residual,decision].join('|') &&
      Math.abs(dot - (38+(x-1.6)*76)) < 0.001);
  }
  lab = await openExperiment('/book/core/13/', 'pump-reading-title');
  for (const [time, tolerance, reading, interval, passes] of [
    ['0.99', '0.01', '9.98', '[0, 4]', false],
    ['0.95', '0.01', '9.9', '[1.6, 2.4]', true],
    ['0.99', '0.005', '9.98', '[1, 3]', false],
    ['0.5', '0.01', '9', '[1.96, 2.04]', true],
    ['0.99', '0', '9.98', '[2, 2]', true],
  ]) {
    await lab.getByLabel('乙泵第二次的运行时间').selectOption(time);
    await lab.getByLabel('每次读数最多偏离实际水量').selectOption(tolerance);
    const fields = await lab.locator('dd').allTextContents();
    check('乙泵流量范围 · ' + [time, tolerance].join(', '),
      fields[0] === '10，' + reading && fields[1] === '2 升 / 分钟' && fields[2] === interval &&
      fields[3] === (passes ? '能，整个范围都超过 1.5' : '还不能，范围包含 1.5'));
  }

  for (const route of ['/book/core/13/06/', '/book/topics/a/02/01/']) {
    lab = await openExperiment(route, 'sparse-lab-title');
    for (const [index, nnz, dense, csr, ratio] of [
      [0, '7', '72 B', '100 B', '0.72'], [1,'28','800 B','380 B','2.11'],
      [6, '2999998','8 TB','40 MB','200000.1'],
    ]) {
      await setRange(lab.getByRole('slider'),index);
      const fields = await lab.locator('dd').allTextContents();
      check('CSR 数值与索引的字节数 · '+[route,index], fields.join('|') === [nnz,dense,csr,ratio].join('|'));
    }
  }

  lab = await openExperiment('/book/core/12/', 'unit-image-title');
  for (const [mode, degrees, point, length, dx, dy] of [
    ['原装置', 0, '(2, 1)', '2.236', 2, 1],
    ['原装置', 90, '(2, −1)', '2.236', 2, -1],
    ['原装置', 45, '(2.828, 0)', '2.828', Math.sqrt(8), 0],
    ['输出转 90°', 45, '(0, 2.828)', '2.828', 0, Math.sqrt(8)],
    ['输出转 90°', -45, '(−1.414, 0)', '1.414', -Math.SQRT2, 0],
    ['只保留水平输出', -45, '(0, 0)', '0', 0, 0],
    ['只保留水平输出', 180, '(−2, 0)', '2', -2, 0],
  ]) {
    await lab.getByRole('button', { name: mode, exact: true }).click();
    await setRange(lab.getByRole('slider'), degrees);
    const fields = await lab.locator('dd').allTextContents();
    const dot = await lab.locator('circle').last().evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
    check('单位圆的输入与输出 · '+[mode, degrees], fields[1] === point && fields[2] === length &&
      Math.abs(dot[0] - (330 + 30 * dx)) < 0.001 && Math.abs(dot[1] - (125 - 30 * dy)) < 0.001);
  }

  lab = await openExperiment('/book/core/09/06/', 'probe-lab-title');
  for (const [angle, first, second, estimate, error, residual] of [
    [90, '0', '+0.01', '(1, 2.01)', '0.01', '0'],
    [1, '0', '+0.01', '(1, 2.573)', '0.573', '0'],
    [179, '0', '+0.01', '(1, 2.573)', '0.573', '0'],
    [30, '−0.01', '+0.01', '(0.99, 2.0373)', '0.0373', '0'],
    [0, '+0.01', '+0.01', '(1.01, 任意)', '无法确定', '0'],
    [0, '0', '+0.01', '(1.005, 任意)', '无法确定', '0.0071'],
    [180, '+0.01', '−0.01', '(1.01, 任意)', '无法确定', '0'],
    [180, '+0.01', '+0.01', '(1, 任意)', '无法确定', '0.0141'],
  ]) {
    await setRange(lab.getByRole('slider'), angle);
    await lab.getByRole('group', { name: '第一只的读数偏差' }).getByRole('button', { name: first, exact: true }).click();
    await lab.getByRole('group', { name: '第二只的读数偏差' }).getByRole('button', { name: second, exact: true }).click();
    const fields = await lab.locator('dd').allTextContents();
    check('探头标定 · '+[angle, first, second], fields.slice(1).join('|') === [estimate, error, residual].join('|'));
  }

  lab = await openExperiment('/book/core/05/03/', 'inverse-record-title');
  for (const [u,v,rule,c,expected] of [
    [3,8,'first',3,'不能'], [3,8,'second',4,'不能'],
    [3,6,'first',3,'可以'], [3,6,'second',3,'可以'],
    [-2,-4,'second',-2,'可以'], [8,16,'first',8,'可以'],
    [8,-4,'second',-2,'不能'], [-2,16,'first',-2,'不能'],
    [0,-1.5,'second',-0.75,'不能'], [0,0,'second',0,'可以'],
  ]) {
    await setRange(lab.getByRole('slider').nth(0),u);
    await setRange(lab.getByRole('slider').nth(1),v);
    await lab.getByRole('combobox').selectOption(rule);
    const fields = await lab.locator('dd').allTextContents();
    const textNumber = value=>String(value).replace('-','−');
    const pair = (x,y)=>'('+textNumber(x)+', '+textNumber(y)+')';
    const coords = await lab.locator('svg circle').evaluateAll(nodes=>nodes.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
    check('左逆与复测 · '+[u,v,rule], fields.join('|')===[pair(u,v),textNumber(c),pair(c,2*c),expected].join('|')
      && coords[0].join()===[78+30*c,225-25*c].join() && coords[1].join()===[78+30*u,225-12.5*v].join());
  }

  lab = await openExperiment('/book/core/02/01/', 'ledger-title');
  for (const [juice,milk,expected] of [
    [2,3,'只有各一杯那笔吻合'], [3,3,'两笔都需核对'], [2.5,3,'只有两杯果汁那笔吻合'],
    [3,2,'两笔都吻合'], [0,0,'两笔都需核对'], [5,5,'两笔都需核对'],
  ]) {
    await setRange(lab.getByRole('slider').nth(0),juice);
    await setRange(lab.getByRole('slider').nth(1),milk);
    const totals=[2*juice+milk,juice+milk];
    const fields=await lab.locator('dd').allTextContents();
    const dots=await lab.locator('svg circle').evaluateAll(nodes=>nodes.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
    const pair = xs => '('+xs.join(', ')+')';
    check('候选单价与两笔账单 · '+[juice,milk],fields.join('|')===[pair([juice,milk]),pair(totals),expected].join('|')
      && dots.map(pair).join('|')===[pair([juice,milk]),pair(totals),'(8, 5)'].join('|'));
  }

  lab = await openExperiment('/book/core/02/03/', 'elim-title');
  await lab.getByRole('button', { name: '下一步' }).click();
  check('消去 x 时同时标出两个改写的方程', await lab.locator('tr.changed').count() === 2);
  await setRange(lab.getByRole('slider'), 4);
  check('向上消 z 后保留 y 的回代步骤', (await lab.locator('tbody tr').first().locator('td').allTextContents()).join(',') === '1,1,0,3');
  await lab.getByRole('button', { name: '下一步' }).click();
  check('消元终点', await lab.getByRole('button', { name: '下一步' }).isDisabled() && await lab.locator('.elim-solution').isVisible());

  lab = await openExperiment('/book/core/02/04/', 'sys-title');
  for (const [k, b, equation, solution] of [[-1,8,'−3y = −2','≈ (4.333, 0.667)'],[0,8,'−2y = −2','(4, 1)'],[2,10,'0 = 0','无穷多解'],[2,11,'0 = 1','无解'],[2.25,14,'0.25y = 4','(−11, 16)']]) {
    await setRange(lab.getByRole('slider').first(), k);
    await setRange(lab.getByRole('slider').last(), b);
    check('消元后第二式 · ' + equation, (await lab.locator('dd').allTextContents()).join('|') === [equation, solution].join('|'));
  }
  check('图外仍有唯一交点', (await lab.locator('.svd-note').innerText()).includes('交点在当前方格之外'));

  lab = await openExperiment('/book/core/02/06/', 'circuit-title');
  for (const [button, potentials, bridge] of [
    ['', '(2/3, 1/3)', '1/3'], ['只在右侧注入', '(1/3, 2/3)', '−1/3'],
    ['两侧各注入 1', '(1, 1)', '0'], ['断开两条接地支路', '无稳态解', '无稳态读数'],
    ['左进 1，右出 1', '(1 + t, t)，t 任取实数', '1'], ['接通两条接地支路', '(1/3, −1/3)', '2/3'],
  ]) {
    if (button) await lab.getByRole('button', { name: button }).click();
    check('节点电压与桥上电流 · ' + potentials, (await lab.locator('dd').allTextContents()).join('|') === [potentials, bridge].join('|'));
  }

  lab = await openExperiment('/book/core/04/', 'poly-title');
  await setRange(lab.getByRole('slider').nth(1), 1);
  check('一次项改变后纵截距保持不变', (await lab.locator('dd').allTextContents()).join(',') === '2,2');
  await lab.getByRole('button', { name: '过原点的直线' }).click();
  check('章首页的标记点与过原点条件相符', (await lab.locator('svg').getByText('f(0)=0', { exact: true }).count()) === 1 &&
    (await lab.locator('dd').allTextContents()).join(',') === '0,2');

  await page.goto(base + '/book/core/04/01/');
  lab = page.locator('[aria-labelledby="sample-freedom-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  for (const [s, k, h] of [[-1, 2, '4'], [0, -2, '1'], [1, 2, '2'], [0.5, 0.5, '1.375'], [-1.5, -2, '−8']]) {
    await setRange(lab.getByRole('slider').nth(1), s);
    await setRange(lab.getByRole('slider').nth(0), k);
    check('两处固定后在第三处求值 · ' + s, (await lab.locator('dd').allTextContents()).join('|') === '(1, 2)|' + h &&
      (await lab.locator('.svd-note').innerText()).includes(s === 0 || s === 1 ? '重复' : '不同'));
  }

  lab = await openExperiment('/book/core/04/06/', 'poly-split-title');
  for (const [button, k, valid] of [
    ['第二张可写一次、二次项', -2, true], ['第二张可写一次、二次项', 1.5, true],
    ['第二张只写二次项', 1.5, false], ['第二张只写二次项', 3, true],
    ['第二张只写二次项', 5, false], ['第二张可写一次、二次项', 5, true],
  ]) {
    await lab.getByRole('button', { name: button }).click();
    await setRange(lab.getByRole('slider'), k);
    const coefficients = await lab.locator('tbody tr').evaluateAll(rows =>
      rows.map(row => [...row.querySelectorAll('td')].map(cell => Number(cell.textContent.replace('−', '-')))));
    check('多项式拆分 · ' + button + ' · ' + k, JSON.stringify(coefficients) === JSON.stringify([[2,k,0],[0,3-k,-1],[2,3,-1]])
      && (await lab.locator('.svd-note').innerText()).includes(valid ? '这份拆法符合约定' : '第二张仍有一次项'));
  }

  lab = await openExperiment('/book/core/05/', 'pixel-mix-title');
  for (const [left, right, rounds] of [[8,4,0], [8,4,1], [8,4,6], [1,12,6], [6,6,3], [0,0,0]]) {
    const sliders = lab.getByRole('slider');
    await setRange(sliders.nth(0), left);
    await setRange(sliders.nth(1), right);
    await setRange(sliders.nth(2), rounds);
    const mean = (left + right) / 2;
    const halfDifference = (left - right) / (2 ** (rounds + 1));
    const final = [mean + halfDifference, mean - halfDifference];
    const traces = await lab.locator('svg polyline').evaluateAll(lines => lines.map(line => {
      const path = line.points;
      return [path.numberOfItems, path.getItem(path.numberOfItems - 1).y];
    }));
    check('像素混合 · ' + [left,right,rounds].join(', '),
      (await lab.locator('dd').allTextContents()).join('|') === ['(' + final.join(', ') + ')', mean, halfDifference].join('|')
      && traces.length === 2 && traces.every(([length,y],j) => length === rounds + 1 && Math.abs(y - (204 - 14 * final[j])) < 0.001));
  }

  lab = await openExperiment('/book/core/05/01/', 'coord-title');
  const head = lab.locator('svg line[marker-end="url(#coord-v)"]');
  const tip = [await head.getAttribute('x2'), await head.getAttribute('y2')];
  for (const [basis, coordinates] of [['标准基', '(8, 3)'], ['斜基', '(3, 5)'], ['交换斜基顺序', '(5, 3)']]) {
    await lab.getByRole('button', { name: basis, exact: true }).click();
    const firstStep = lab.locator('svg line[marker-end="url(#coord-a)"]');
    const secondStep = lab.locator('svg line[marker-end="url(#coord-b)"]');
    const connected = (await firstStep.getAttribute('x2')) === (await secondStep.getAttribute('x1')) &&
      (await firstStep.getAttribute('y2')) === (await secondStep.getAttribute('y1'));
    const sameTip = tip[0] === (await secondStep.getAttribute('x2')) && tip[1] === (await secondStep.getAttribute('y2'));
    check('有序基拼出同一支箭头 · ' + basis, (await lab.locator('dd').last().innerText()) === coordinates && connected && sameTip);
  }

  await page.goto(base + '/book/core/05/04/');
  lab = page.locator('[aria-labelledby="dual-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  for (const [x, y, coordinates] of [[1, 1, '1,0'], [2, 2, '2,0'], [3, 2, '2,1']]) {
    await setRange(lab.getByRole('slider').nth(0), x);
    await setRange(lab.getByRole('slider').nth(1), y);
    check('读数函数 · (' + x + ',' + y + ')', (await lab.locator('dd').allTextContents()).join(',') === coordinates);
  }

  await page.goto(base + '/book/core/05/05/');
  lab = page.locator('[aria-labelledby="change-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  for (const [input, x] of [['标准基', '(2, 1)'], ['交换两轴', '(1, 2)'], ['斜基', '(1, 1)']]) {
    await lab.getByLabel('输入基', { exact: true }).selectOption({ label: input });
    for (const [output, y] of [['标准基', '(4, 10)'], ['交换两轴', '(10, 4)'], ['斜基', '(−6, 10)']]) {
      await lab.getByLabel('输出基', { exact: true }).selectOption({ label: output });
      const readout = await lab.locator('dd').allTextContents();
      check('双端换基 · ' + input + ' → ' + output, readout.join('|') === [x, y, '(4, 10)'].join('|'));
    }
  }

  lab = await openExperiment('/book/core/05/06/', 'pixel-weight-title');
  for (const [left, right, rounds, weight] of [
    [10, 4, 1, 1], [10, 4, 1, 2], [10, 4, 3, 2], [4, 10, 6, 2],
    [0, 12, 2, 0], [12, 0, 0, 3], [7, 7, 5, 3],
  ]) {
    const sliders = lab.getByRole('slider');
    await setRange(sliders.nth(0), left);
    await setRange(sliders.nth(1), right);
    await setRange(sliders.nth(2), rounds);
    await setRange(sliders.nth(3), weight);
    const floor = (left + 2 * right) / 3;
    const offset = (left - right) / (3 * 4 ** rounds);
    const a = floor + 2 * offset;
    const b = floor - offset;
    const initialSum = left + weight * right;
    const fields = await lab.locator('dd').allTextContents();
    const lineY = Number(await lab.locator('svg line[stroke-dasharray]').getAttribute('y1'));
    check('不同混合比例下的合计 · ' + [left, right, rounds, weight].join(', '),
      fields.join('|') === ['(' + [a, b].join(', ') + ')', initialSum, a + weight * b].join('|') &&
      Math.abs(lineY - (204 - 14 * initialSum / (1 + weight))) < 0.001);
  }

  lab = await openExperiment('/book/core/06/', 'hidden-move-title');
  for (const [s, probe, change, extra] of [
    [0, 'x+z', '(2, 1, 0)', '2'], [1, 'x+z', '(1, 0, 1)', '2'],
    [1, 'z', '(1, 0, 1)', '1'], [-2, 'z', '(4, 3, −2)', '−2'],
    [0.5, 'z', '(1.5, 0.5, 0.5)', '0.5'], [0.5, 'x+z', '(1.5, 0.5, 0.5)', '2'],
  ]) {
    await setRange(lab.getByRole('slider'), s);
    await lab.getByRole('combobox').selectOption(probe);
    const rows = await lab.locator('tbody tr td:last-child').allTextContents();
    check('旧表与补测 · ' + probe + ' · ' + s, rows.join('|') === [change, '(4, 8, 1)', extra].join('|'));
  }
  await page.goto(base + '/book/core/06/01/');
  lab = page.locator('[aria-labelledby="rank-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  for (const t of [-2, 0, 2]) {
    await setRange(lab.getByRole('slider'), t);
    const out = await lab.locator('dd').allTextContents();
    check('秩与可达读数 · ' + t,
      out[0] === '(0, ' + String(t).replace('-', '−') + ')' && out[1] === (t === 0 ? '1' : '2'));
  }

  lab = await openExperiment('/book/core/06/03/', 'free-title');
  for (const [button, y, anchor, point, delta, rhs] of [
    ['b = 5', 1, '(5, 0)', '(3, 1)', '(−2, 1)', '5'],
    ['b = 0', 1, '(0, 0)', '(−2, 1)', '(−2, 1)', '0'],
    ['b = −2', 4, '(−2, 0)', '(−10, 4)', '(−8, 4)', '−2'],
    ['b = −2', 0, '(−2, 0)', '(−2, 0)', '(0, 0)', '−2'],
    ['b = 5', -2, '(5, 0)', '(9, −2)', '(4, −2)', '5'],
  ]) {
    await lab.getByRole('button', { name: button, exact: true }).click();
    await setRange(lab.getByRole('slider'), y);
    const lines = lab.locator('svg > line');
    const endpoints = await lines.evaluateAll(els => els.map(el => ['x1','y1','x2','y2'].map(k => el.getAttribute(k)).join(',')));
    check('平移解线与核 · ' + button + '，y=' + y, (await lab.locator('dd').allTextContents()).join('|') === [anchor, point, delta, rhs].join('|') &&
      endpoints.length === 2 && (endpoints[0] === endpoints[1]) === (rhs === '0'));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await lab.getByRole('slider').focus();
  await page.keyboard.press('ArrowRight');
  const mobileWidth = await lab.evaluate(el => {
    const bounds = el.getBoundingClientRect();
    return bounds.left >= 0 && bounds.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1;
  });
  check('手机宽度下用键盘移动四分之一步', mobileWidth && (await lab.locator('dd').allTextContents())[1] === '(8.5, −1.75)');
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.goto(base + '/book/core/06/04/');
  lab = page.locator('[aria-labelledby="readings-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  const third = lab.getByRole('button', { name: '第三项抄录值加 1' });
  const fourth = lab.getByRole('button', { name: '第四项抄录值加 1' });
  for (const [a, b] of [[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]) {
    if (await third.getAttribute('aria-pressed') !== String(Boolean(a))) await third.click();
    if (await fourth.getAttribute('aria-pressed') !== String(Boolean(b))) await fourth.click();
    await setRange(lab.getByRole('slider'), a === b ? -0.5 : 3);
    const outputs = await lab.locator('tbody tr td:last-child').allTextContents();
    const notes = await lab.locator('dd').allTextContents();
    check('三输入四读数 · ' + a + ',' + b, outputs.join(',') === '3,2,5,4' &&
      notes[0] === (a === b ? '(3.5, 2.5, −0.5)' : '(0, −1, 3)') &&
      notes.slice(1).join(',') === [a, b].join(',') &&
      (await lab.locator('.svd-note').innerText()).includes(a || b ? '无解' : '相容'));
  }

  await page.goto(base + '/book/core/07/01/');
  lab = page.locator('[aria-labelledby="det-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  for (const [s, side] of [[-1, '(−1, 2)'], [-0.5, '(0, 2.5)'], [1, '(3, 4)']]) {
    await setRange(lab.getByRole('slider'), s);
    check('推移对边保持有向面积 · ' + s, (await lab.locator('dd').allTextContents()).join('|') === [side, '5', '5'].join('|'));
  }

  await page.goto(base + '/book/core/07/');
  lab = page.locator('[aria-labelledby="det-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  await setRange(lab.getByRole('slider').nth(0), 0);
  check('底边为零而高度非零', (await lab.locator('.svd-note').innerText()).includes('线段'));
  await setRange(lab.getByRole('slider').nth(1), 0);
  await setRange(lab.getByRole('slider').nth(2), 0);
  check('零矩阵把方格压成一点', (await lab.locator('.svd-note').innerText()).includes('原点'));

  lab = await openExperiment('/book/core/07/06/', 'det-parameter-title');
  for (const t of [-3, -2, -1, 0, 0.5, 1, 2, 3]) {
    await setRange(lab.getByRole('slider'), t);
    const [signedArea, winding] = await lab.locator('dd').allTextContents();
    const plot = await lab.locator('polygon').evaluate(el => {
      const corners = Array.from(el.points);
      const [origin, first, , second] = corners;
      // The SVG vertical axis points down. One coordinate unit spans 30 pixels.
      return ((first.y - origin.y) * (second.x - origin.x)
        - (first.x - origin.x) * (second.y - origin.y)) / (30 * 30);
    });
    const marker = await lab.locator('svg').nth(1).locator('circle').evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
    const det = 4 - t * t;
    check('绘图仪方格与曲线同步 · ' + t,
      plot === det && Number(signedArea.replace('−', '-')) === det &&
      winding === (det === 0 ? '压成线段' : det > 0 ? '逆时针' : '顺时针') &&
      marker[0] === 150 + 39 * t && marker[1] === 135 - 20 * det);
  }

  lab = await openExperiment('/book/core/08/', 'tolerance-title');
  for (const [name, shape, values] of [
    ['直线距离', 'circle', [5, 5]],
    ['逐轴行程', 'polygon', [7, 5]],
    ['最大轴偏差', 'rect', [4, 5]],
  ]) {
    const button = lab.getByRole('button', { name, exact: true });
    await button.click();
    for (const limit of [1, 4, 5, 7]) {
      await setRange(lab.getByRole('slider'), limit);
      const readings = await lab.locator('dd').allTextContents();
      const width = await lab.locator('svg g[fill-opacity] > '+shape).evaluate(el => el.getBBox().width);
      check('验收边界与两台定位台 · '+name+' '+limit,
        await button.getAttribute('aria-pressed') === 'true' && width === 42 * limit &&
        readings.every((v, i) => v === values[i]+' mm · '+(values[i] <= limit ? '合格' : '超限')));
    }
  }
  lab = await openExperiment('/book/core/08/02/', 'dot-title');
  for (const [deg, cosine, sign] of [[0, 1, '正'], [60, 0.5, '正'], [90, 0, '零'], [120, -0.5, '负'], [180, -1, '负']]) {
    await setRange(lab.getByRole('slider'), deg);
    const sides = await lab.locator('line[marker-end]').evaluateAll(lines => lines.map(el => [
      el.x2.baseVal.value - el.x1.baseVal.value, el.y2.baseVal.value - el.y1.baseVal.value,
    ]));
    const [a, b] = sides;
    const [reading, label] = await lab.locator('dd').allTextContents();
    check('单位箭头与内积 · '+deg, Math.abs(Math.hypot(...a) - Math.hypot(...b)) < 0.001 &&
      Math.abs(b[0] / a[0] - cosine) < 0.001 && Number(reading.replace('−', '-')) === cosine && label === sign);
  }

  lab = await openExperiment('/book/core/09/', 'speed-readings-title');
  const speedSliders = lab.getByRole('slider');
  for (const [common, split] of [[0, 0], [1, 0], [0, 1], [0, -2], [-2, -3], [2, 3]]) {
    await setRange(speedSliders.nth(0), common);
    await setRange(speedSliders.nth(1), split);
    const a = 60 + common - split, b = 64 + common + split;
    const mean = (a + b) / 2;
    const readings = await lab.locator('dd').allTextContents();
    const [projection, observation] = await lab.locator('svg circle').evaluateAll(nodes => nodes.map(el => [
      el.cx.baseVal.value, el.cy.baseVal.value,
    ]));
    check('速度表投影与参数 · '+[common, split],
      readings.join('|') === ['('+a+', '+b+')', mean, '('+mean+', '+mean+')', '('+(a-mean)+', '+(b-mean)+')'].join('|') &&
      projection[0] === 45 + 16 * (mean-54) && projection[1] === 290 - 16 * (mean-54) &&
      observation[0] === 45 + 16 * (a-54) && observation[1] === 290 - 16 * (b-54));
  }

  await page.goto(base + '/book/core/09/05/', { waitUntil: 'load' });
  lab = page.locator('.vector-lab').first(); await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  await lab.getByRole('button', { name: '最优直线' }).click(); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('最小二乘最优', await lab.locator('dd').first().innerText() === '0.2' && (await lab.locator('dd').allTextContents()).slice(-2).every(v => v === '0'), text.replace(/\n/g, ' / '));

  lab = await openExperiment('/book/core/10/', 'flip-direction-title');
  for (const s of [-2, 0, 0.75, 1, 1.25, 4]) {
    await setRange(lab.getByRole('slider'), s);
    const output = 2 * s - 3;
    const [inputPoint, outputPoint, targetPoint] = await lab.locator('svg circle').evaluateAll(nodes =>
      nodes.map(el => [el.cx.baseVal.value, el.cy.baseVal.value]));
    const readings = await lab.locator('dd').allTextContents();
    check('绘图仪中寻找反向箭头 · ' + s,
      readings.join('|') === ['('+s+', −3)', '('+output+', 3)', '('+(-s)+', 3)', Math.abs(output+s)+' 格'].join('|') &&
      inputPoint[0] === 184+23*s && inputPoint[1] === 193 &&
      outputPoint[0] === 184+23*output && outputPoint[1] === 55 &&
      targetPoint[0] === 184-23*s && targetPoint[1] === 55 &&
      (await lab.locator('.svd-note').innerText()).includes(s === 1 ? '两点重合' : '水平距离'));
  }

  await page.goto(base + '/book/core/10/01/');
  lab = page.locator('[aria-labelledby="eigen-lab-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  await lab.getByRole('button', { name: '竖直翻转' }).click();
  const angle = lab.getByRole('slider', { name: /输入方向/ });
  // Native range input follows the same React input path as a drag.
  const rotate = async degrees => angle.evaluate((el, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, degrees);
  await rotate(45);
  check('反射保持长度但一般不保持原直线', await lab.locator('dd').last().innerText() === '输出偏离原直线');
  await rotate(90);
  check('反向特征向量保留负倍率', (await lab.locator('dd').last().innerText()).includes('倍率 −1'));
  await lab.getByRole('button', { name: '压到横轴' }).click();
  check('非零输入可有零倍率', (await lab.locator('dd').last().innerText()).includes('倍率 0'));

  lab = await openExperiment('/book/core/11/', 'direction-score-title');
  for (const [name, b] of [['丙单', 2.25], ['甲单', 1], ['乙单', 2]]) {
    const button = lab.getByRole('button', { name, exact: true });
    await button.click();
    for (const s of [-3, -2.25, -2, -1, 0, 1]) {
      await setRange(lab.getByRole('slider'), s);
      const score = (s+b)**2 + 4 - b*b;
      const dd = await lab.locator('dd').allTextContents();
      const marker = await lab.locator('svg circle').evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
      check('校准单上的方向得分 · '+name+' '+s, dd[0] === String(5+2*b) &&
        dd[1] === '(1, '+String(s).replace('-', '−')+')' && Number(dd[2].replace('−','-')) === score &&
        marker[0] === 46+71*(s+3) && marker[1] === 220-18*score && await button.getAttribute('aria-pressed') === 'true');
    }
  }

  await page.goto(base + '/book/core/11/04/');
  lab = page.locator('[aria-labelledby="quad-lab-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  await lab.getByRole('button', { name: '双曲线' }).click();
  const contours = lab.locator('svg path');
  check('双曲线的两支分别描绘', (await contours.first().getAttribute('d')).split('M').length >= 3 && (await contours.last().getAttribute('d')).split('M').length >= 3);
  await lab.getByRole('button', { name: '退化' }).click();
  check('半正定情形只有正等高线', (await contours.first().getAttribute('d')).includes('L') && (await contours.last().getAttribute('d')) === '');

  await page.goto(base + '/book/labs/svd/');
  lab = page.locator('[aria-labelledby="svd-lab-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  await lab.getByRole('button', { name: '竖直翻转' }).click();
  check('反射的两个奇异值均为一', (await lab.locator('dd').allTextContents()).join(',') === '1,1,2,1');
  await lab.getByRole('button', { name: '秩 1' }).click();
  check('线段的短半轴为零', (await lab.locator('dd').allTextContents()).join(',') === '2,0,1,∞');
  await lab.getByRole('button', { name: '零矩阵' }).click();
  check('零矩阵退化成一个点', (await lab.locator('dd').allTextContents()).join(',') === '0,0,0,∞' && (await lab.locator('.svd-note').innerText()).includes('原点'));

  lab = await openExperiment('/book/topics/c/01/', 'weight-change-title');
  for (const [h,k,expected] of [
    [0.01,0,'2.02|0.02|0.0202|0.0002'], [0.005,0,'2.01|0.01|0.01005|0.00005'],
    [0.01,-0.02,'2|0|0|0'], [-0.1,-0.1,'1.7|−0.3|−0.255|0.045'],
    [0.1,0.1,'2.3|0.3|0.345|0.045'],
  ]) {
    await setRange(lab.getByRole('slider').first(),h);
    await setRange(lab.getByRole('slider').last(),k);
    const marker = await lab.locator('circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('权重试调 · (' + h + ', ' + k + ')', (await lab.locator('dd').allTextContents()).join('|') === expected &&
      Math.abs(marker[0]-(207+1450*h))<0.001 && Math.abs(marker[1]-(119-870*k))<0.001);
  }
  lab = await openExperiment('/book/topics/c/01/01/', 'linearization-lab-title');
  for (const [h,expected] of [
    [0,'0|0|0|未定义'], [0.01,'0.06|0.0601|0.0001|0.01'],
    [-1.5,'−9|−6.75|2.25|1.5'], [1.5,'9|11.25|2.25|1.5'],
  ]) {
    await setRange(lab.getByRole('slider'),h);
    const drawn = await lab.locator('svg').evaluate(el => {
      const curve = el.querySelector('polyline').points;
      const actual = el.querySelectorAll('circle')[2];
      const tangent = el.querySelector('circle[fill="none"]');
      return actual.cx.baseVal.value >= curve[0].x && actual.cx.baseVal.value <= curve[curve.length-1].x &&
        tangent.cx.baseVal.value === actual.cx.baseVal.value && tangent.cy.baseVal.value >= actual.cy.baseVal.value;
    });
    check('切线与余项 · h='+h, (await lab.locator('dd').allTextContents()).join('|')===expected && drawn);
  }

  lab = await openExperiment('/book/topics/c/01/06/', 'direction-check-title');
  for (const [dir,table,t,expected] of [
    ['只改左上角','表 A',0.1,'1|1.05|1'], ['只改左上角','表 B',0.1,'1|1.05|1'],
    ['交叉改两项','表 A',0.1,'−0.5|−0.3375|−0.5'], ['交叉改两项','表 B',0.1,'0.5|−0.3375|−0.5'],
    ['交叉改两项','表 A',0.01,'−0.5|−0.48375|−0.5'], ['交叉改两项','表 B',0.001,'0.5|−0.498375|−0.5'],
    ['保持隐藏输出','表 A',0.1,'0|0|0'], ['保持隐藏输出','表 B',0.1,'−0.5|0|0'],
  ]) {
    for (const name of [dir,table,'t = '+t]) await lab.getByRole('button',{name,exact:true}).click();
    const values = await lab.locator('dd').allTextContents();
    const [minus,base,plus] = (await lab.locator('table').last().locator('td').allTextContents()).map(v=>Number(v.replace('−','-')));
    check('梯度检查 · '+dir+' '+table+' t='+t,values.join('|')===expected && base===2.5 &&
      Math.abs((plus-minus)/(2*t)-Number(values[2].replace('−','-')))<0.00001);
  }

  lab = await openExperiment('/book/topics/b/05/06/', 'shipment-quote-title');
  for (const [order, purchases, shortages, delivered, cost, net] of [
    ['甲乙各一单位', [], '仓间运输', 5, 0, 0],
    ['甲乙各一单位', [2], '全部够用', 6, 2, 4],
    ['只装乙两单位', [2], '乙厂、共享产线', 5, 2, -2],
    ['只装乙两单位', [0,2], '共享产线', 5, 3, -3],
    ['只装乙两单位', [0,1,2], '全部够用', 6, 4, 2],
    ['只装乙两单位', [0,1,2,3], '全部够用', 6, 5, 1],
  ]) {
    await lab.getByRole('button', { name: order, exact: true }).click();
    for (let i = 0; i < 4; i++) await lab.getByRole('checkbox').nth(i).setChecked(purchases.includes(i));
    const fields = await lab.locator('dd').allTextContents();
    const qtyB = await lab.locator('tbody tr').nth(1).locator('td').first().textContent();
    check('换箱重算报价 · '+[order,purchases], fields.join('|') === [shortages, delivered+' 箱', cost+' 元', net+' 元'].join('|')
      && qtyB === (order === '甲乙各一单位' ? '12' : '13.556'));
  }
  await lab.getByRole('button', { name: '甲乙各一单位', exact: true }).click();
  for (let i = 0; i < 4; i++) await lab.getByRole('checkbox').nth(i).setChecked(i === 2);
  for (const [arrival, extend, expected] of [
    [20, false, '全部够用|6 箱|2 元|4 元'],
    [21, false, '小车往返|5 箱|2 元|-2 元'],
    [21, true, '全部够用|6 箱|3 元|3 元'],
  ]) {
    await setRange(lab.getByRole('slider', { name: /到发运仓/ }), arrival);
    await lab.getByRole('checkbox').nth(3).setChecked(extend);
    check('末箱到仓时刻与回仓期限 · '+[arrival, extend],
      (await lab.locator('dd').allTextContents()).join('|') === expected);
  }
  lab = await openExperiment('/book/topics/b/05/01/', 'freight-cut-title');
  for (const capacity of [0,1,2,3,4]) {
    await setRange(lab.getByRole('slider'), capacity);
    const flow = Math.min(4 + capacity, 6);
    for (const [name, bound, crossings] of [
      ['s',6,2], ['s、a',4+capacity,3], ['s、b',8,2], ['s、a、b',6,2],
    ]) {
      await lab.getByRole('button', {name,exact:true}).click();
      const out = await lab.locator('dd').allTextContents();
      const diagram = await lab.locator('svg > g > text').allTextContents();
      const edges = diagram.slice(0,5).map(pair=>pair.split(' / ').map(Number));
      const [sa,sb,ab,at,bt] = edges.map(edge=>edge[0]);
      const valid = edges.every(([load,cap])=>load>=0 && load<=cap) && sa===at+ab && sb+ab===bt && sa+sb===flow && at+bt===flow;
      check('运单与割 · 跨接容量 '+capacity+'，源侧 '+name, valid && out.join('|') === [flow,bound,bound-flow].map(v=>v+' 箱').join('|') &&
        await lab.locator('svg line[stroke-width="4"]').count() === crossings);
    }
  }
  lab = await openExperiment('/book/topics/b/05/04/', 'cart-arrival-title');
  for (const [plan,limit,k,position,speed,command] of [
    ['两拍方案',1,0,'0','0','尚未更新'], ['两拍方案',1,1,'0','1','1 / 1'],
    ['两拍方案',1,2,'1','0','−1 / −1'], ['两拍方案',0.5,2,'0.5','0','−1 / −0.5'],
    ['三拍方案',0.5,2,'0.5','0.5','0 / 0'], ['三拍方案',0.5,3,'1','0','−0.5 / −0.5'],
    ['状态反馈',1,1,'0','0.25','0.25 / 0.25'], ['状态反馈',1,2,'0.25','0.25','0 / 0'],
    ['状态反馈',1,3,'0.5','0.1875','−0.0625 / −0.0625'],
  ]) {
    await lab.getByRole('button',{name:plan,exact:true}).click();
    await lab.getByRole('button',{name:'输入上限 '+limit,exact:true}).click();
    await setRange(lab.getByRole('slider'),k);
    const out = await lab.locator('dd').allTextContents();
    const marker = await lab.locator('svg circle[fill="none"]').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('交接 · '+plan+'，上限 '+limit+'，第 '+k+' 拍', out.join('|') === [position,speed,command].join('|') &&
      marker[0]===40+42*k && Math.abs(marker[1]-(162-110*Number(position)))<0.001);
  }

  lab = await openExperiment('/book/topics/b/04/', 'tone-probe-title');
  for (const [delay, source, view, c, s, amplitude, n0] of [
    [0,'两个音都开','麦克风读数','1','0','1',1.5],
    [2,'两个音都开','乘余弦刻度','0','1','1',0.5],
    [1,'只开低音','乘正弦刻度','0.707','0.707','1',0],
    [6,'只开低音','麦克风读数','0','−1','1',0],
    [0,'只开高音','麦克风读数','0','0','0',0.5],
  ]) {
    await lab.getByRole('button', { name: source, exact: true }).click();
    if (source !== '只开高音') await setRange(lab.getByRole('slider'), delay);
    await lab.getByRole('button', { name: view, exact: true }).click();
    const fields = await lab.locator('dd').allTextContents();
    const cy = await lab.locator('circle').first().evaluate(el => el.cy.baseVal.value);
    check('八个采样点测低音 · '+[delay,source,view], fields.join('|') === [c,s,amplitude].join('|')
      && Math.abs(cy - (115 - 52 * n0)) < 0.001);
  }
  lab = await openExperiment('/book/topics/b/04/03/', 'fourier-sum-title');
  const shifted = ['(2, 3, 2, 1)', '(1, 2, 3, 2)', '(2, 1, 2, 3)', '(3, 2, 1, 2)'];
  const firstMode = [[0,-1],[-1,0],[0,1],[1,0]];
  for (let delay = 0; delay < 4; delay++) {
    await setRange(lab.getByRole('slider'), delay);
    for (let k = 0; k < 4; k++) {
      await lab.getByRole('button', { name: 'k = ' + k, exact: true }).click();
      const [re,im] = firstMode[delay];
      const [real,imaginary] = [[4,0],[re,im],[0,0],[re,-im]][k];
      const coords = '(' + real + ', ' + imaginary + ')';
      const out = await lab.locator('dd').allTextContents();
      const marker = await lab.locator('svg circle[fill="none"]').evaluate(el => [el.cx.baseVal.value,el.cy.baseVal.value]);
      check('傅里叶投影 · 右移 ' + delay + ' 格测 k=' + k, out.join('|') === [shifted[delay],coords.replace(/-/g,'−'),String(Math.hypot(real,imaginary))].join('|') &&
        Math.abs(marker[0]-(123+54*real))<0.01 && Math.abs(marker[1]-(131-54*imaginary))<0.01);
    }
  }
  lab = await openExperiment('/book/topics/b/04/05/', 'aliasing-title');
  for (const [scenario,rate,firstPair,maxDiff] of [
    ['两个余弦',8,'(0, 0)','0'], ['两个余弦',16,'(0.7071, −0.7071)','1.4142'],
    ['两个正弦',8,'(1, −1)','2'], ['两个正弦',16,'(0.7071, 0.7071)','2'],
    ['正弦与静音',8,'(0, 0)','0'], ['正弦与静音',16,'(0, 1)','1'],
  ]) {
    await lab.getByRole('button',{name:scenario,exact:true}).click();
    await lab.getByRole('button',{name:rate+' Hz',exact:true}).click();
    const out = await lab.locator('dd').allTextContents();
    const points = await lab.locator('svg circle').evaluateAll(els => {
      let largest = 0;
      for (let i = 0; i < els.length; i+=2) largest = Math.max(largest, Math.abs(els[i].cy.baseVal.value-els[i+1].cy.baseVal.value)/70);
      return { count: els.length / 2, largest };
    });
    check('混叠 · '+scenario+'，采样率 '+rate, out.join('|') === firstPair+'|'+maxDiff && points.count === rate+1 && Math.abs(points.largest-Number(maxDiff))<0.0001);
  }
  await lab.getByRole('checkbox').uncheck();
  check('隐藏连续曲线仍保留两组样本', await lab.locator('polyline').count() === 0 && await lab.locator('svg circle').count() === 34);

  lab = await openExperiment('/book/topics/b/04/04/', 'conv-lab-title');
  for (const [boundary,h0,h1,expected] of [
    ['周期边界',0.5,0.5,'(3, 2.5, 2, 2.5)'], ['零填充',0.5,0.5,'(2, 2.5, 2, 2.5, 1)'],
    ['周期边界',1,-1,'(2, −3, 2, −1)'], ['零填充',1,-1,'(4, −3, 2, −1, −2)'],
    ['零填充',0,0,'(0, 0, 0, 0, 0)'],
  ]) {
    await lab.getByRole('button',{name:boundary,exact:true}).click();
    await setRange(lab.getByRole('slider').first(),h0);
    await setRange(lab.getByRole('slider').last(),h1);
    const values = expected.slice(1,-1).replace(/−/g,'-').split(', ').map(Number);
    const bars = await lab.locator('svg rect').evaluateAll(els => els.map(el=>[el.y.baseVal.value,el.height.baseVal.value]));
    check('卷积 · '+boundary+' ('+h0+','+h1+')', (await lab.locator('dd').first().innerText()) === expected &&
      bars.length===values.length && bars.every(([y,h],i)=>Math.abs(y-Math.min(134,134-15*values[i]))<0.001 && Math.abs(h-15*Math.abs(values[i]))<0.001));
  }

  lab = await openExperiment('/book/topics/c/02/', 'panel-area-title');
  for (const [direction, step, price, square, rectangle, estimate, actual, corners] of [
    ['只加长 x', '0.5', '1', '2.25', '1.5', '3.5', '3.75', '0.25'],
    ['只加长 x', '0.01', '1', '0.0401', '0.03', '0.07', '0.0701', '0.0001'],
    ['只加长 x', '0.01', '2', '0.0401', '0.03', '0.1', '0.1001', '0.0001'],
    ['只加长 y', '0.1', '2', '0', '0.2', '0.4', '0.4', '0'],
    ['两者都加长', '0.01', '2', '0.0401', '0.0501', '0.14', '0.1403', '0.0003'],
  ]) {
    await lab.getByRole('button', { name: direction, exact: true }).click();
    await lab.getByLabel('加长量（米）').selectOption(step);
    await lab.getByLabel('长板每平方米单价（元）').selectOption(price);
    const receipt = await lab.locator('dd').allTextContents();
    const image = await lab.getByRole('img').getAttribute('aria-label');
    check('板材用料与报价 · ' + [direction, step, price].join('，'),
      receipt.join('|') === [estimate, actual, corners].map(v => v + ' 元').join('|') &&
      image === '方板增加 ' + square + ' 平方米，长板增加 ' + rectangle + ' 平方米');
  }

  lab = await openExperiment('/book/topics/c/02/01/', 'ad-lab-title');
  for (const [point, direction, step, expected] of [
    ['0', '4', 0.01, [0.03, 0.0301, 0.0001, 0.01, 0.0099, -0.0001]],
    ['0', '2', 0.1, [0.6, 0.61, 0.01, 0.7, 0.72, 0.02]],
    ['1', '3', 0.1, [0, 0.01, 0.01, 0, -0.02, -0.02]],
    ['1', '3', 0.05, [0, 0.0025, 0.0025, 0, -0.005, -0.005]],
    ['0', '1', 0.2, [0.2, 0.2, 0, 0.4, 0.4, 0]],
  ]) {
    await lab.getByLabel('起点').selectOption(point);
    await lab.getByLabel('方向 v').selectOption(direction);
    await setRange(lab.getByRole('slider'), step);
    const cells = (await lab.locator('tbody td').allTextContents()).map(x => Number(x.replace('−', '-')));
    const circles = await lab.locator('svg circle').evaluateAll(nodes => nodes.map(n => n.cx.baseVal.value));
    const lines = await lab.locator('svg line[y1="-10"]').evaluateAll(nodes => nodes.map(n => n.x1.baseVal.value));
    check('两只表的预测与实测 · '+point+' / '+direction+' / '+step,
      cells.join() === expected.join() && circles.every((x,i) => Math.abs(x-155-180*expected[3*i]) < 0.001)
      && lines.every((x,i) => Math.abs(x-155-180*expected[3*i+1]) < 0.001));
  }

  lab = await openExperiment('/book/topics/c/02/05/', 'branch-lab-title');
  for (const [z, weight, squareContribution, score, gradient] of [
    [3, 1, 6, 21, 10], [3, -1, -6, 3, -2], [2, -1, -4, 4, 0], [-2, 0, 0, -8, 4],
  ]) {
    await setRange(lab.getByRole('slider'), z);
    await lab.getByRole('combobox').selectOption(String(weight));
    const totals = (await lab.locator('dd').allTextContents()).map(x => Number(x.replace('−', '-')));
    const contributions = (await lab.locator('tbody td:last-child').allTextContents()).map(x => Number(x.replace('−', '-')));
    check('两支梯度 · z='+z+'，权重 '+weight, totals.join() === [score,gradient].join()
      && contributions.join() === [squareContribution,4].join());
  }

  lab = await openExperiment('/book/topics/c/03/', 'growth-fit-title');
  for (const [factor, predicted, loss] of [[1.6,8.192,0.042832],[1.58,7.888624,0.006610626688],[1.55,7.44775,0.15077753125]]) {
    await setRange(lab.getByRole('slider'), factor);
    const prediction = Number(await lab.locator('tbody tr').last().locator('td').nth(1).innerText());
    const endpoint = await lab.locator('polyline').evaluate(el => el.points.getItem(el.points.numberOfItems - 1).y);
    check('增长倍数 '+factor+' 的拟合', Math.abs(prediction-predicted)<0.00001
      && Math.abs(Number(await lab.locator('dd').innerText())-loss)<0.000001
      && Math.abs(endpoint-(196-17*predicted))<0.001);
  }

  for (const [q, mode, start, end, loss] of [
    [1.55, 'fit', 2.1105758, 7.8595204, 0.00991171],
    [1.57, 'fit', 2.0462435, 7.9187432, 0.00290433],
    [1.58, 'fit', 2.0148574, 7.9472263, 0.00381978],
    [1, 'fit', 4.55, 4.55, 9.925],
    [1.55, 'known', 2, 7.44775, 0.15077753],
  ]) {
    await setRange(lab.getByRole('slider'), q);
    await lab.getByLabel('起始值的依据').selectOption(mode);
    const rows = lab.locator('tbody tr');
    const first = Number(await rows.first().locator('td').nth(1).innerText());
    const last = Number(await rows.last().locator('td').nth(1).innerText());
    const cost = Number(await lab.locator('dd').innerText());
    check('初始读数与投影 · ' + [q, mode], Math.abs(first-start)<0.00001 &&
      Math.abs(last-end)<0.00001 && Math.abs(cost-loss)<0.000001);
  }

  lab = await openExperiment('/book/topics/c/03/01/', 'gn-lab-title');
  for (const [x, h, actual] of [[3,-5/6,25/36], [0.1,19.95,398.0025], [-0.5,-3.75,14.0625],[0,0,-4],[2,0,0],[-2,0,0]]) {
    await setRange(lab.getByRole('slider'),x);
    const parse = v => Number(v.replace('−','-'));
    const cells = await lab.locator('dd').allTextContents();
    const [linear, measured] = cells[2].split(' / ').map(parse);
    const plotted = await lab.locator('svg circle').evaluateAll(els => els.every(el =>
      el.cx.baseVal.value >= 42 && el.cx.baseVal.value <= 392 && el.cy.baseVal.value >= 38 && el.cy.baseVal.value <= 215));
    check('切线与真残差 · 起点 '+x, Math.abs(parse(cells[0])-h)<0.0001 && Math.abs(measured-actual)<0.0001
      && Math.abs(measured-linear-h*h)<0.0002 && plotted && await lab.getByRole('slider').count() === 1);
  }

  lab = await openExperiment('/book/topics/c/03/03/', 'damped-trial-title');
  for (const [x, mu, predicted, actual, ratio, decision] of [
    [0.5,0,7.03125,-91.845703125,-13.0625,'拒绝'],[0.5,3,3.076171875,5.161857605,1.67801339,'接受'],
    [1,2,4,4.5,1.125,'接受'],[0,0,0,0,null,'切线水平'],[0,12,0,0,null,'切线水平'],[2,0,0,0,null,'达到目标'],
  ]) {
    await setRange(lab.getByRole('slider').first(),x);
    await setRange(lab.getByRole('slider').last(),mu);
    const cells = await lab.locator('dd').allTextContents();
    const parse = v => Number(v.replace('−','-'));
    const [p,a] = cells[3].split(' / ').map(parse);
    check('阻尼和接受判断 · x='+x+' μ='+mu, Math.abs(p-predicted)<0.00001 && Math.abs(a-actual)<0.00001
      && (ratio===null ? cells[4]==='无预测下降' : Math.abs(parse(cells[4])-ratio)<0.0001)
      && (await lab.locator('.svd-note').innerText()).includes(decision));
  }

  lab = await openExperiment('/book/topics/c/04/', 'rotation-lab-title');
  for (const [order,step,z,x,expected] of [
    ['先 z 后 x','起点',90,90,[1,0,0]],
    ['先 z 后 x','第一步后',90,90,[0,1,0]],
    ['先 z 后 x','第二步后',90,90,[0,0,1]],
    ['先 x 后 z','第一步后',90,90,[1,0,0]],
    ['先 x 后 z','第二步后',90,90,[0,1,0]],
    ['先 z 后 x','第二步后',-90,90,[0,0,-1]],
    ['先 z 后 x','第二步后',30,60,[Math.sqrt(3)/2,0.25,Math.sqrt(3)/4]],
  ]) {
    await lab.getByRole('button',{name:order,exact:true}).click();
    await lab.getByRole('button',{name:step,exact:true}).click();
    await setRange(lab.getByRole('slider').first(),z);
    await setRange(lab.getByRole('slider').last(),x);
    const coords = (await lab.locator('dd').first().innerText()).slice(1,-1).split(', ').map(v=>Number(v.replace('−','-')));
    const [px,py,pz] = expected;
    const tip = await lab.locator('line[marker-end]').evaluate(el=>[el.x2.baseVal.value,el.y2.baseVal.value]);
    check('书面箭头 · '+order+' / '+step+' / '+[z,x],coords.every((v,i)=>Math.abs(v-expected[i])<0.00501)
      && Math.abs(tip[0]-(212+98*px-48*py))<0.001 && Math.abs(tip[1]-(177+24*px-38*py-99*pz))<0.001);
  }

  for (const [order, stage, frame, probe, coords, axis] of [
    ['先 z 后 x', '第一步后', 'book', 'x', '(0, 1, 0)', '(0, 1, 0)'],
    ['先 z 后 x', '第二步后', 'book', 'x', '(0, 1, 0)', '(0, 1, 0)'],
    ['先 z 后 x', '第二步后', 'book', 'y', '(0, 0, 1)', '(0, 1, 0)'],
    ['先 z 后 x', '第二步后', 'room', 'y', '(−1, 0, 0)', '(1, 0, 0)'],
    ['先 x 后 z', '第二步后', 'book', 'x', '(0, 0, 1)', '(0, −1, 0)'],
    ['先 x 后 z', '起点', 'book', 'y', '(0, 1, 0)', null],
  ]) {
    await setRange(lab.getByRole('slider').first(), 90);
    await setRange(lab.getByRole('slider').last(), 90);
    await lab.getByRole('button', {name:order, exact:true}).click();
    await lab.getByRole('button', {name:stage, exact:true}).click();
    await lab.getByLabel('第二次转动绕哪一套轴').selectOption(frame);
    await lab.getByLabel('跟踪哪支书面箭头').selectOption(probe);
    const fields = await lab.locator('dd').allTextContents();
    const axisLine = lab.locator('svg line[stroke-dasharray="3 4"]');
    let axisDrawn = await axisLine.count() === 0;
    if (axis !== null && await axisLine.count() === 1) {
      const [x, y, z] = axis.slice(1, -1).split(', ').map(v => Number(v.replace('−', '-')));
      const tip = await axisLine.evaluate(el => [el.x2.baseVal.value, el.y2.baseVal.value]);
      axisDrawn = Math.abs(tip[0] - (212 + 1.35 * (98*x - 48*y))) < 0.001 &&
        Math.abs(tip[1] - (177 + 1.35 * (24*x - 38*y - 99*z))) < 0.001;
    } else if (axis !== null) {
      axisDrawn = false;
    }
    check('同一转角的参考轴 · ' + [order, stage, frame, probe],
      fields.join('|') === [coords, axis].filter(Boolean).join('|') && axisDrawn);
  }

  lab = await openExperiment('/book/topics/c/04/05/', 'rotation-arc-title');
  for (const [end,neg,short,t,sweep] of [
    [120,true,true,0.5,120], [120,true,false,0.5,-240], [120,true,false,1,-240], [120,false,true,0.25,120],
    [180,true,true,0.5,-180], [180,false,true,0.5,180], [0,true,true,0.5,0],
    [0,true,false,0.5,null], [0,true,false,1,null], [1,true,true,0.25,1],
  ]) {
    await lab.getByRole('combobox').selectOption(String(end));
    await lab.getByRole('checkbox').first().setChecked(neg);
    await lab.getByRole('checkbox').last().setChecked(short);
    await setRange(lab.getByRole('slider'), t);
    const fields = await lab.locator('dd').allTextContents();
    const active = lab.locator('svg line[stroke-width="3"]');
    const angle = sweep===null ? 0 : sweep*t*Math.PI/180;
    const tip = await active.evaluateAll(els=>els.map(el=>[el.x2.baseVal.value,el.y2.baseVal.value]));
    const positionOK = sweep===null && t!==1 && t!==0 ? tip.length===0 :
      tip.length===1 && Math.abs(tip[0][0]-(168+99*Math.cos(angle)))<0.001 && Math.abs(tip[0][1]-(140-99*Math.sin(angle)))<0.001;
    const numeric = v => Number(v.replace('−','-').replace('°',''));
    check('插帧 · '+[end,neg,short,t], positionOK && (sweep===null ?
      fields[1]==='弧未确定' && fields[2]==='弧未确定' : numeric(fields[1])===sweep && numeric(fields[2])===sweep*t));
  }

  await lab.getByRole('combobox').selectOption('120');
  for (const [pace, t, expected] of [
    ['先慢后快', 0.5, '45°'], ['匀速', 0.5, '60°'], ['先快后慢', 0.5, '75°'],
    ['先慢后快', 0.75, '82.5°'], ['先快后慢', 1, '120°'],
  ]) {
    await lab.getByRole('button', { name: pace, exact: true }).click();
    await setRange(lab.getByRole('slider'), t);
    check('转动节奏 · '+[pace,t], await lab.locator('dd').last().textContent() === expected);
  }

  lab = await openExperiment('/book/topics/c/05/', 'pose-lab-title');
  for (const [deg,tx,ty,dx,dy] of [
    [90,100,40,-10,20], [90,110,40,-10,20], [0,40,25,20,10],
    [-90,130,70,10,-20], [180,130,25,-20,-10], [30,65,50,10*Math.sqrt(3)-5,10+5*Math.sqrt(3)],
  ]) {
    const sliders = lab.getByRole('slider');
    await setRange(sliders.nth(0),deg);
    await setRange(sliders.nth(1),tx);
    await setRange(sliders.nth(2),ty);
    const coords = (await lab.locator('dd').allTextContents()).flatMap(v => v.slice(1,-1).split(', ').map(x=>Number(x.replace('−','-'))));
    const dot = await lab.locator('svg circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('相机孔位 · '+[deg,tx,ty], [dx,dy,tx+dx,ty+dy].every((v,i)=>Math.abs(v-coords[i])<0.00051)
      && Math.abs(dot[0]-(45+2*(tx+dx)))<0.001 && Math.abs(dot[1]-(210-2*(ty+dy)))<0.001);
  }
  for (const [mode, deg, tx, ty, expected] of [
    ['table', 90, 100, 40, ['(−10, 20)', '(90, 60)', '(20, 10)']],
    ['table', 90, 110, 40, ['(−20, 20)', '(90, 60)', '(20, 20)']],
    ['table', 0, 70, 40, ['(20, 20)', '(90, 60)', '(20, 20)']],
    ['table', 45, 90, 60, ['(0, 0)', '(90, 60)', '(0, 0)']],
    ['camera', 0, 70, 40, ['(20, 10)', '(90, 50)', '(20, 10)']],
  ]) {
    await lab.getByLabel('实验条件').selectOption(mode);
    const sliders = lab.getByRole('slider');
    await setRange(sliders.nth(0), deg);
    await setRange(sliders.nth(1), tx);
    await setRange(sliders.nth(2), ty);
    const fields = await lab.locator('dd').allTextContents();
    check('固定孔与固定读数 · ' + [mode, deg, tx, ty], fields.join('|') === expected.join('|'));
  }
  lab = await openExperiment('/book/topics/c/05/02/', 'pose-correction-title');
  for (const [mode,offset,deg,shift,expected] of [
    ['local',2,90,0,[0,0,2,0,1,0]], ['same',2,90,0,[0,0,0,2,-1,2]],
    ['converted',2,90,0,[2,-2,2,0,1,0]], ['converted',0,90,0,[0,0,0,0,-1,0]],
    ['local',2,90,1,[1,0,2,1,1,1]], ['same',2,90,1,[1,0,1,2,0,2]],
    ['converted',2,90,1,[2,-1,2,1,1,1]], ['converted',3,180,0,[6,0,3,0,3,-1]],
    ['converted',1,-90,-1,[1,0,1,-1,2,-1]],
  ]) {
    await lab.getByRole('combobox').selectOption(mode);
    const sliders=lab.getByRole('slider');
    await setRange(sliders.nth(0),offset);
    await setRange(sliders.nth(1),deg);
    await setRange(sliders.nth(2),shift);
    const coords = (await lab.locator('dd').allTextContents()).flatMap(v=>v.slice(1,-1).split(', ').map(x=>Number(x.replace('−','-'))));
    const tip = await lab.locator('svg circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('左右修正 · '+[mode,offset,deg,shift],coords.join()===expected.join()
      && Math.abs(tip[0]-(190+31*expected[4]))<0.001 && Math.abs(tip[1]-(150-31*expected[5]))<0.001);
  }

  lab = await openExperiment('/book/topics/c/06/', 'arm-lab-title');
  for (const [mode, tip, elbow] of [
    ['肘下', '(1, 1)', '(1, 0)'], ['肘上', '(1, 1)', '(0, 1)'], ['伸直', '(2, 0)', '(1, 0)'],
  ]) {
    await lab.getByRole('button', {name:mode}).click();
    const fields = await lab.locator('dd').allTextContents();
    const dot = await lab.locator('circle[fill="var(--green)"]').evaluate(el => [el.cx.baseVal.value,el.cy.baseVal.value]);
    check('纸条摆法 · '+mode, fields.join('|')===[tip,elbow].join('|') && (mode==='伸直' ? dot.join()==='366,180' : dot.join()==='293,107'));
  }
  lab = await openExperiment('/book/topics/c/06/02/', 'arm-lab-title');
  await lab.getByRole('button', {name:'伸直'}).click();
  for (const [joint, column, predicted, actual] of [
    ['0','(0, 2)','(0, 0.2)','(−0.00999, 0.19967)'], ['1','(0, 1)','(0, 0.1)','(−0.005, 0.09983)'],
  ]) {
    await lab.getByRole('combobox').selectOption(joint);
    const fields = await lab.locator('dd').allTextContents();
    check('单位杆瞬时切线与有限弧 · '+joint,fields.slice(2).join('|')===['0',column,predicted,actual].join('|'));
  }
  await setRange(lab.getByRole('slider').nth(1),180);
  await lab.getByRole('combobox').selectOption('0');
  check('完全折叠时转肩指尖静止', (await lab.locator('dd').allTextContents()).slice(2).join('|')==='0|(0, 0)|(0, 0)|(0, 0)');

  lab = await openExperiment('/book/topics/c/06/05/', 'depth-rays-title');
  for (const [b, u, result, depth] of [
    [0, 340, '视线重合，深度未定', null],
    [0, 320, '仅在光心相交，无法解释前方标记', null],
    [20, 340, '视线平行，没有有限交点', null],
    [20, 350, '交点在相机后方，读数不相容', null],
    [20, 320, '两条前向视线相交', 500],
    [20, 300, '两条前向视线相交', 250],
    [20, 330, '两条前向视线相交', 1000],
    [10, 300, '两条前向视线相交', 125],
  ]) {
    await lab.getByLabel('第二次拍照向右移（mm）').selectOption(String(b));
    await lab.getByLabel('第二张横坐标（px）').selectOption(String(u));
    const fields = await lab.locator('dd').allTextContents();
    const point = lab.locator('svg circle[fill="var(--ink)"]');
    const dots = await point.evaluateAll(els => els.map(el => [el.cx.baseVal.value, el.cy.baseVal.value]));
    check('两张照片的视线 · ' + [b, u], fields.join('|') === [
      (340-u) + ' px', result, depth === null ? '无法确定' : '(' + 0.04*depth + ', ' + depth + ') mm'
    ].join('|') && (depth === null ? dots.length === 0 : dots.length === 1 &&
      Math.abs(dots[0][0]-(81+3.35*0.04*depth)) < 0.001 && Math.abs(dots[0][1]-(232-0.18*depth)) < 0.001));
  }
  lab = await openExperiment('/book/topics/c/06/06/', 'pixel-reach-title');
  for (const [u,v,branch,target,angles,status] of [
    [240,260,'1','(0, 100)','30°, 120°','此解满足角度限位'],
    [240,260,'-1','(0, 100)','150°, −120°','此解超过角度限位'],
    [340,260,'1','(100, 100)','0°, 90°','此解满足角度限位'],
    [340,260,'-1','(100, 100)','90°, −90°','此解满足角度限位'],
    [440,360,'1','(200, 0)','0°, 0°','此解满足角度限位'],
    [445,360,'1','(205, 0)','无几何解','超出工作空间'],
    [240,360,'1','(0, 0)','肩角任意，肘角 ±180°','完全折叠，超过肘限位'],
  ]) {
    await setRange(lab.getByRole('slider').nth(0),u);
    await setRange(lab.getByRole('slider').nth(1),v);
    await lab.getByRole('combobox').selectOption(branch);
    const fields = await lab.locator('dd').allTextContents();
    const dot = await lab.locator('circle').last().evaluate(el => [el.cx.baseVal.value,el.cy.baseVal.value]);
    check('像素与逆解 · '+[u,v,branch], fields.join('|')===[target,angles,status==='超出工作空间'?'无候选解':target,status].join('|') &&
      Math.abs(dot[0]-(188+0.68*(u-240)))<0.001 && Math.abs(dot[1]-(164-0.68*(360-v)))<0.001);
  }

  lab = await openExperiment('/book/topics/c/06/06/', 'arm-path-title');
  for (const [mode, percent, x, y, status] of [
    ['两个关节各自匀速', 0, 100, 100, '带内'],
    ['两个关节各自匀速', 50, 46.59258, 112.48444, '越界'],
    ['指尖沿直线匀速', 50, 50, 100, '带内'],
    ['指尖沿直线匀速', 100, 0, 100, '带内'],
  ]) {
    await lab.getByRole('button', { name: mode, exact: true }).click();
    await setRange(lab.getByRole('slider'), percent);
    const point = await lab.locator('svg circle').evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value]);
    check('窄带内的指尖轨迹 · '+[mode, percent],
      Math.abs(point[0]-(40+2*x)) < 0.001 && Math.abs(point[1]-(268-2*y)) < 0.001 &&
      await lab.locator('dd').last().textContent() === status);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/book/core/12/04/#investigation');
  const menuBar = page.locator('#menu-toggle');
  check('窄屏目录保持在整行页眉', await menuBar.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return rect.width === document.documentElement.clientWidth && getComputedStyle(el).position === 'sticky';
  }));
  await menuBar.click();
  check('目录展开后正文暂停交互', await page.locator('#main').evaluate(el => el.inert));
  await page.keyboard.press('Escape');
  check('退出目录后恢复原处阅读', await menuBar.evaluate(el => el === document.activeElement && !document.getElementById('main').inert));
  for (const [route,title] of [
    ['/book/core/01/', 'paper-grid-title'],
    ['/book/core/01/01/', 'origin-title'],
    ['/book/core/01/scale/', 'scale-title'],
    ['/book/core/01/02/', 'va-title'],
    ['/book/core/01/03/', 'span-title'],
    ['/book/core/01/04/', 'dep-title'],
    ['/book/core/01/05/', 'basis-test-title'],
    ['/book/core/01/05/', 'free-record-title'],
    ['/book/core/01/06/', 'two-papers-title'],
    ['/book/core/04/', 'poly-title'],
    ['/book/core/04/06/', 'poly-split-title'],
    ['/book/core/05/', 'pixel-mix-title'],
    ['/book/core/05/', 'day-title'],
    ['/book/core/06/06/', 'machines-title'],
    ['/book/core/09/04/', 'machines-title'],
    ['/book/core/12/05/', 'machines-title'],
    ['/book/core/03/06/', 'investigation-title'],
    ['/book/core/06/06/', 'investigation-title'],
    ['/book/core/09/', 'investigation-title'],
    ['/book/core/12/04/', 'investigation-title'],
    ['/book/core/13/', 'investigation-title'],
    ['/book/core/05/03/', 'inverse-record-title'],
    ['/book/core/05/06/', 'pixel-weight-title'],
    ['/book/core/06/', 'hidden-move-title'],
    ['/book/core/07/06/', 'det-parameter-title'],
    ['/book/core/08/', 'tolerance-title'],
    ['/book/core/08/02/', 'dot-title'],
    ['/book/core/09/', 'speed-readings-title'],
    ['/book/core/10/', 'flip-direction-title'],
    ['/book/core/11/', 'direction-score-title'],
    ['/book/core/09/06/', 'probe-lab-title'],
    ['/book/core/12/', 'unit-image-title'],
    ['/book/core/13/', 'pump-reading-title'],
    ['/book/core/13/06/', 'sparse-lab-title'],
    ['/book/core/14/', 'probe-bands-title'],
    ['/book/core/14/05/', 'sort-boundary-title'],
    ['/book/topics/a/01/', 'stretch-turn-title'],
    ['/book/topics/a/02/', 'plate-row-title'],
    ['/book/topics/a/02/03/', 'plate-iteration-title'],
    ['/book/topics/a/06/03/', 'bike-week-title'],
    ['/book/topics/b/04/', 'tone-probe-title'],
    ['/book/topics/b/05/06/', 'shipment-quote-title'],
    ['/book/topics/b/01/05/', 'separating-line-title'],
    ['/book/core/02/01/', 'ledger-title'],
    ['/book/topics/c/06/', 'arm-lab-title'],
    ['/book/topics/c/06/02/', 'arm-lab-title'],
    ['/book/topics/c/06/05/', 'depth-rays-title'],
    ['/book/topics/c/06/06/', 'pixel-reach-title'],
    ['/book/topics/c/06/06/', 'arm-path-title'],
    ['/book/topics/c/05/', 'pose-lab-title'],
    ['/book/topics/c/05/02/', 'pose-correction-title'],
    ['/book/topics/c/04/', 'rotation-lab-title'],
    ['/book/topics/c/04/05/', 'rotation-arc-title'],
    ['/book/topics/c/02/', 'panel-area-title'],
    ['/book/topics/c/03/', 'growth-fit-title'],
    ['/book/topics/c/03/01/', 'gn-lab-title'],
    ['/book/topics/c/03/03/', 'damped-trial-title'],
  ]) {
    lab = await openExperiment(route, title);
    const fits = await lab.evaluate(el => [...el.querySelectorAll('svg, table, input, select, button')].every(node => {
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.left >= 0 && rect.right <= document.documentElement.clientWidth + 1;
    }));
    check('手机宽度下的实验图与控件 · '+title, fits);
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\ninteractions: ${checks.length - failed.length}/${checks.length} passed`);
  await browser.close();
  if (failed.length) process.exitCode = 1;
} finally {
  await server.stop();
}
