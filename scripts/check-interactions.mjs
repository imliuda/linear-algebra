#!/usr/bin/env node
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import { siteBase } from './site-base.mjs';

const port = 4401;
const server = await preview({ server: { host: '127.0.0.1', port } });
const base = 'http://127.0.0.1:' + server.server.address().port + siteBase;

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
  const bookmark = page.locator('#resume');
  check('首次访问可从前言开始，不显示空书签', await bookmark.isHidden() &&
    await page.locator('.primary').getAttribute('href') === siteBase + '/preface/');
  const atlas = page.locator('.atlas');
  const panel = atlas.getByRole('tabpanel');
  const plate = page.locator('.cover figure');
  check('首页只展示一幅静态图', await plate.count()===1 &&
    await plate.getByRole('img',{name:/单位圆/}).isVisible() &&
    await page.locator('.cover button').count()===0);
  check('首页主图不附图注或链接', await plate.locator('figcaption, a').count()===0);
  const firstVolume = atlas.getByRole('tab',{name:'核心册'});
  await firstVolume.focus();
  for (const [i,n] of [14,6,5,6,6].entries()) {
    const tab=atlas.getByRole('tab',{selected:true});
    check('按册选读 · '+(await tab.innerText()).replace(/\s+/g,' '), await panel.count()===1 &&
      await panel.getAttribute('id')==='vol-'+i &&
      await panel.locator('li a').count()===n && await tab.evaluate(el=>el===document.activeElement));
    await tab.press('ArrowRight');
  }
  check('回到核心册，第二、三章沿用原路径',await panel.locator('li a').nth(1).getAttribute('href') === siteBase + '/book/core/03/' &&
    await panel.locator('li a').nth(2).getAttribute('href') === siteBase + '/book/core/02/');
  const partLinks = panel.locator('h3 a');
  check('五篇篇名对应各篇目录', (await partLinks.evaluateAll(links => links.map(a => a.hash))).join(' ') ===
    '#volume-core #volume-structure #volume-distance #volume-axes #volume-decision');
  for (const width of [390,1280]) {
    await page.setViewportSize({width,height:900});
    check('专题页签标明内容 · '+width, await atlas.getByRole('tab').evaluateAll(tabs =>
      ['计算','优化','机器人'].every((subject,i) => tabs[i+1].innerText.includes(subject)) &&
      tabs.every(tab => tab.getBoundingClientRect().right <= window.innerWidth)));
    check('核心册五篇标题在各自列表上方且左对齐 · '+width, await panel.locator('.part').evaluateAll(parts =>
      parts.length===5 && parts.every(part=>{
        const title=part.querySelector('h3')?.getBoundingClientRect();
        const list=part.querySelector('ul')?.getBoundingClientRect();
        return title?.height>0 && list?.height>0 && title.bottom<=list.top && Math.abs(title.left-list.left)<=1;
      })));
  }
  await atlas.getByRole('tab',{name:/C.*机器人/}).click();
  check('点选专题可读到机械臂章节', await panel.locator('li a').last().getAttribute('href') === siteBase + '/book/topics/c/06/');
  check('全书导览后直接进入「从哪里读起」', await atlas.evaluate(el => el.nextElementSibling?.getAttribute('aria-labelledby') === 'start'));
  check('初学直达方格纸，重读直达选读自测',await page.locator('.colophon a').first().getAttribute('href') === siteBase + '/book/core/01/03/' &&
    await page.locator('.colophon a').last().getAttribute('href') === siteBase + '/book/appendix/04/#self-check');
  await firstVolume.click();
  await partLinks.nth(1).click();
  const structure = page.locator('#volume-structure');
  check('点篇名展开该篇全部小节', new URL(page.url()).hash==='#volume-structure' &&
    await structure.locator('details[open]').count()===4 && await structure.locator('li a:visible').count()===24);
  await page.getByRole('link',{name:'数学读本首页'}).click();
  await page.getByRole('link',{name:'章节目录',exact:true}).click();
  const titles = page.locator('.toc-unit h3 a');
  const filterTitles = page.locator('#toc-search');
  check('目录按正式章名和小节编排', new URL(page.url()).pathname === siteBase + '/contents/' &&
    await titles.count()===32 && await page.locator('.toc-unit li a').count()===191 &&
    await page.locator('.study-links a').count()===62 &&
    (await titles.nth(1).innerText()).includes('矩阵与线性映射'));
  await page.getByRole('button',{name:'全部展开'}).click();
  check('展开后可进入全部小节',await page.locator('.toc-unit li a:visible').count()===191);
  await page.getByRole('button',{name:'全部收起'}).click();
  await filterTitles.fill('正交性与最佳逼近');
  check('按篇名筛选只显示该篇的全部章节',await page.locator('.contents-part:visible').count()===1 &&
    await page.locator('#volume-distance .toc-unit:visible').count()===2 &&
    await page.locator('#volume-distance details[open]').count()===2);
  await filterTitles.fill('2.1');
  const exactSection = page.locator('.toc-unit li a:visible');
  check('2.1 精确命中小节，避开 12.1 和 A2.1',await exactSection.count()===1 &&
    await exactSection.getAttribute('href') === siteBase + '/book/core/03/01/');
  await filterTitles.fill('矩阵与线性映射');
  check('章名命中后显示全章',await exactSection.count()===6);
  await filterTitles.fill('');
  check('取消筛选恢复原有展开状态',await exactSection.count()===0);
  await filterTitles.fill('1.2');
  await exactSection.click();
  await page.getByRole('link',{name:'全书目录',exact:true}).click();
  check('目录可回到上次打开的小节',await page.locator('#resume').getAttribute('href') === siteBase + '/book/core/01/scale/');
  await page.getByRole('link',{name:'数学读本首页'}).click();
  await page.waitForURL(base + '/');
  await bookmark.waitFor({ state:'visible' });
  check('首页与目录共用阅读位置', await bookmark.isVisible() &&
    await bookmark.getAttribute('href') === siteBase + '/book/core/01/scale/' && (await bookmark.innerText()).includes('1.2'));
  await bookmark.click();
  check('继续阅读打开上次的小节',new URL(page.url()).pathname === siteBase + '/book/core/01/scale/');
  await page.goBack();
  await page.getByRole('link',{name:'从前言开始阅读'}).click();
  const openingMenu = page.locator('#side-children-preface');
  check('前言分四幕展开九个问题', new URL(page.url()).pathname === siteBase + '/preface/' &&
    await openingMenu.locator('.side-act').count()===4 && await page.locator('.act-heading').count()===4 &&
    await openingMenu.locator('a:visible').count()===9 && await page.locator('.exploration .explore-links').count()===9);
  await page.locator('#photo astro-island:not([ssr])').waitFor({state:'attached'});
  await page.getByRole('button',{name:'左右互换',exact:true}).click();
  check('交换亮度后点同步移动',(await page.locator('#photo figcaption').innerText()).includes('(2, 3)'));
  await page.locator('#distance > summary').click();
  const ruler=page.locator('#distance [aria-labelledby="nearest-title"]');
  await ruler.scrollIntoViewIfNeeded();
  await ruler.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
  await ruler.getByRole('button',{name:'取中点'}).click();
  check('前言尺边实验先比较距离，不要求内积', (await ruler.locator('dd').allTextContents()).join('|')==='(2.5, 5)|(0.5, −1)|1.25');
  await setRange(ruler.getByRole('slider'),2.2);
  check('前言和第九章的笔尖位置一致', (await ruler.locator('dd').allTextContents()).join('|')==='(2.2, 4.4)|(0.8, −0.4)|0.8');
  await page.getByText('把两条消息分别画成直线',{exact:true}).click();
  const photoSystem = page.locator('#equations [aria-labelledby="sys-title"]');
  await photoSystem.scrollIntoViewIfNeeded();
  await photoSystem.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
  await setRange(photoSystem.getByRole('slider').last(),11);
  check('实数交点超出照片亮度范围',await photoSystem.locator('dd').last().innerText()==='(6, −1)' &&
    (await photoSystem.getByRole('status').innerText()).includes('交点落在粗线段以外。右格亮度为负'));
  await setRange(photoSystem.getByRole('slider').first(),2);
  check('平行时方程组本身无解',(await photoSystem.getByRole('status').innerText()).includes('连实数解都没有'));
  await page.locator('#block-towers > summary').click();
  const towerLab = page.locator('#block-towers [aria-labelledby="tower-lab"]');
  await towerLab.scrollIntoViewIfNeeded();
  await towerLab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
  const towerPredictions = async () => (await towerLab.locator('dd').allTextContents()).join('|');
  check('积木塔的第一次猜测符合第一座的测量', (await towerLab.innerText()).includes('5、5、3') &&
    await towerPredictions()==='算得 28 厘米');
  await towerLab.getByRole('button',{name:'加上第二座'}).click();
  check('新塔排除初猜，空圈保留旧位置',await towerLab.locator('circle[fill="none"]').count()===1 &&
    (await towerLab.getByRole('status').innerText()).includes('第二座高 28 厘米，比实测的 26 厘米高 2 厘米') &&
    (await towerLab.innerText()).includes('5.8、3.8、3'));
  await towerLab.getByRole('button',{name:'加上第三座'}).click();
  check('第三座排除上一次猜测',(await towerLab.getByRole('status').innerText()).includes('第三座高 22.4 厘米，比实测的 20 厘米高 2.4 厘米'));
  await towerLab.getByRole('button',{name:'复原'}).click();
  await setRange(towerLab.getByRole('slider').nth(1),3);
  check('沿第一个平面移动仍高 28 厘米', !(await towerLab.innerText()).includes('5、5、3') &&
    await towerPredictions()==='算得 28 厘米');
  await towerLab.getByRole('button',{name:'加上第二座'}).click();
  check('移动后保留读者的猜测',(await towerLab.getByRole('status').innerText()).includes('24.5 厘米，比实测的 26 厘米低 1.5 厘米'));
  await setRange(towerLab.getByRole('slider').first(),4);
  check('沿交线移动时前两座的高度都不变',await towerPredictions()==='算得 28 厘米|算得 26 厘米');
  await towerLab.getByRole('button',{name:'加上第三座'}).click();
  check('三个平面的交点给出三种积木的高度',await towerLab.getByRole('slider').count()===1 &&
    (await towerLab.innerText()).includes('6、4、2') && await towerPredictions()==='算得 28 厘米|算得 26 厘米|算得 20 厘米');
  await towerLab.getByRole('button',{name:'核对第四座'}).click();
  check('第四座塔比预计高半厘米', (await towerLab.locator('dt').last().innerText()).includes('12.5 厘米') &&
    (await towerLab.locator('dd').last().innerText())==='算得 12 厘米' &&
    (await towerLab.locator('svg circle').count())===2 && (await towerLab.locator('svg').textContent()).includes('丙高 2.5 厘米'));
  await openingMenu.getByText('矩阵与变换').click();
  await page.locator('#grid > summary').click();
  // client:visible waits for the diagram itself to enter the viewport.
  await page.locator('#grid .cover-grid').scrollIntoViewIfNeeded();
  await page.locator('#grid astro-island:not([ssr]) .cover-grid').waitFor();
  await page.locator('#grid').getByRole('button', {name:'压成直线'}).click();
  check('前言选读方格纸', (await page.locator('#grid .cover-grid p').innerText()).includes('同一条直线'));
  await openingMenu.getByText('消失的差别').click();
  await page.locator('#loss figcaption').first().scrollIntoViewIfNeeded();
  await page.locator('#loss astro-island:not([ssr])').first().waitFor({state:'attached'});
  await page.getByRole('button',{name:'各给一半',exact:true}).click();
  check('照片和坐标同步重合',(await page.locator('#loss figcaption').first().innerText()).includes('两个点重合'));
  const blend=page.locator('#loss .blend');
  const chooseBlend=name=>blend.getByRole('button',{name,exact:true}).click();
  const readBlend=async ()=>(await blend.locator('.blend-readout strong').allTextContents()).join('|');
  await chooseBlend('两张会相同');
  check('猜错后用完全交换核对反例',await readBlend()==='4 → 4|4 → -4|-1' &&
    (await blend.getByRole('status').innerText()).includes('再交换一次'));
  await chooseBlend('两张能分开');
  check('猜对后继续找重合点',(await blend.getByRole('status').innerText()).includes('哪一档'));
  for(const [p,diff,gain] of [[25,2,0.5],[75,-2,-0.5],[49,0.08,0.02],[51,-0.08,-0.02]]) {
    if(p===51) await setRange(blend.getByRole('slider'),p);
    else await chooseBlend(p+'%');
    check('交换 '+p+'% 时总量、差和倍率同步',await readBlend()==='4 → 4|4 → '+diff+'|'+gain);
  }
  check('调整比例后清除全部交换的反馈',await blend.getByRole('status').count()===0);

  check('舍入导致的重合',(await blend.locator('.blend-meter').innerText()).includes('显示相同，精确读数仍不同'));
  await chooseBlend('换成 (3, 2)');
  await setRange(blend.getByRole('slider'),45);
  check('一位小数按十进制四舍五入',(await blend.locator('.blend-meter').innerText()).includes('甲为 (2.6, 2.5)'));
  await chooseBlend('各给一半');
  check('换图后恰好丢失明暗差',await readBlend()==='5 → 5|1 → 0|0' &&
    (await blend.locator('.blend-meter').innerText()).includes('多显示几位也分不开'));

  await openingMenu.getByText('重复一百次').click();
  await page.locator('.repeat-lab').scrollIntoViewIfNeeded();
  await page.locator('#eigen astro-island:not([ssr]) .repeat-lab').waitFor();
  await page.getByRole('button',{name:'100 次',exact:true}).click();
  check('一百次后仍保留精确的差',(await page.locator('.change-bars').innerText()).includes('100 次方'));
  await openingMenu.getByText('分解与压缩').click();
  await page.locator('#compression .scene-lab').scrollIntoViewIfNeeded();
  await page.locator('#compression astro-island:not([ssr]) .scene-lab').waitFor();
  await page.getByRole('button',{name:'12 层',exact:true}).click();
  const sceneImages = await page.locator('#compression img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
    await img.decode();
    return img.naturalWidth===128;
  })));
  check('四幅图都能加载',sceneImages.length===4 && sceneImages.every(Boolean));
  check('重建图使用所选层数', (await page.locator('#compression img').last().getAttribute('src')).endsWith('/12.png'));
  await page.getByRole('navigation',{name:'翻页'}).getByRole('link',{name:/下一页/}).click();
  check('前言翻页进入第一章', new URL(page.url()).pathname === siteBase + '/book/core/01/');
  await page.goto(base + '/');
  await page.evaluate(() => { location.hash = 'volume-structure'; });
  await page.waitForURL(base + '/contents/#volume-structure');
  await page.waitForFunction(() => document.querySelectorAll('#volume-structure details[open]').length === 4);
  check('旧篇章书签引向对应目录', (await page.locator('#volume-structure h3 a').first().getAttribute('href')) === siteBase + '/book/core/04/');
  await page.getByRole('link',{name:'选读路线'}).click();
  check('按问题选读有独立入口', new URL(page.url()).pathname === siteBase + '/paths/' &&
    await page.locator('.path ol').count() === 4 &&
    await page.getByRole('link',{name:/预测.*残差/}).getAttribute('href') === siteBase + '/book/core/12/05/#screen-return');

  await page.goto(base + '/book/core/01/');
  await page.locator('summary').filter({ hasText: /^本章目录$/ }).click();
  const chapterContents = page.getByRole('navigation', { name: '本章目录', exact: true });
  await chapterContents.getByRole('link', { name: '小结与自测' }).click();
  await page.getByRole('navigation', { name: '翻页' }).getByRole('link', { name: /下一页/ }).click();
  check('先用正方形认识线性映射', new URL(page.url()).pathname === siteBase + '/book/core/03/');
  await page.getByRole('navigation', { name: '翻页' }).getByRole('link', { name: /上一页/ }).click();
  check('从第四个角回到刚读完的小结', new URL(page.url()).pathname === siteBase + '/book/core/01/summary/');

  for (const [from, to] of [['03/03/', '03/04/'], ['03/summary/', '02/'], ['02/summary/', '04/']]) {
    await page.goto(base + '/book/core/' + from);
    const pager = page.getByRole('navigation', { name: '翻页' });
    await pager.getByRole('link', { name: /下一页/ }).click();
    check('跨单元顺读 ' + from, new URL(page.url()).pathname === siteBase + '/book/core/' + to);
    await pager.getByRole('link', { name: /上一页/ }).click();
    check('跨单元回读 ' + to, new URL(page.url()).pathname === siteBase + '/book/core/' + from);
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

  for(const [name,cost] of [['与 B 同列','4'],['取中点','1.25'],['与 B 同高','1']]) {
    await lab.getByRole('button',{name}).click();
    check('尺边的三个候选位置 · '+name, await lab.locator('dd').nth(2).innerText()===cost);
  }
  lab=await openExperiment('/book/core/09/02/','nearest-title');
  await lab.getByRole('button',{name:'B = (5, 3)'}).click();
  check('移动标记保留垂足，残差随之改变', (await lab.locator('dd').allTextContents()).join('|')==='(2.2, 4.4)|(2.8, −1.4)|9.8|0');
  await lab.getByRole('slider').press('ArrowLeft');
  await lab.getByRole('button',{name:'回到垂足 H'}).click();
  await lab.getByRole('button',{name:'B = (3, 4)'}).click();
  check('同一条垂线上的另一个标记', (await lab.locator('dd').allTextContents()).join('|')==='(2.2, 4.4)|(0.8, −0.4)|0.8|0');
  await lab.getByRole('button',{name:'B = (3, 8)'}).click();
  check('第五章的标记先保留旧笔尖，连线不再垂直', await lab.locator('dd').first().innerText()==='(2.2, 4.4)' &&
    await lab.locator('dd').last().innerText()==='8');
  await lab.getByRole('button',{name:'回到垂足 H'}).click();
  check('第五章线外点的新垂足', (await lab.locator('dd').allTextContents()).join('|')==='(3.8, 7.6)|(−0.8, 0.4)|0.8|0');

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

  lab = await openExperiment('/review/', 'restore-lab');
  check('先自己选一张交稿',await lab.getByRole('slider').count() === 0);
  for (const [guess, real, err, winner] of [
    ['(8, 4)',0,2,'(6, 6)'], ['(7, 5)',1,0,'(7, 5)'], ['(6, 6)',4,4,'(8, 4)'], ['(8, 4)',4,2,'(8, 4)'],
  ]) {
    await lab.getByRole('button',{name:guess,exact:true}).click();
    await setRange(lab.getByRole('slider'),real);
    const verdict = await lab.getByRole('status').innerText();
    check('还原半差 · '+[guess,real],verdict.includes('每格差 '+err) && verdict.includes('最接近的是 '+winner));
  }
  await setRange(lab.getByRole('slider'),1.5);
  check('两份还原方案可以并列', (await lab.getByRole('status').innerText()).includes('(8, 4) 和 (7, 5) 并列'));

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
  check('从第九章保留目标和垂足，最小误差仍然是 1', (await lab.innerText()).includes('目标 (3, 1)') &&
    fixed.includes('落点 (3, 0)') && fixed.includes('残差 (0, 1)') && fixed.includes('误差平方和 1 · 最小'));
  await setRange(lab.getByRole('slider'), 0);
  check('均分时落点不变且输入最短', fixed === await screens.last().innerText() &&
    (await screens.first().innerText()).includes('原来的点 (1.5, 1.5)') &&
    (await lab.innerText()).includes('输入长度平方 4.5') && (await lab.innerText()).includes('长度平方最小'));

  lab = await openExperiment('/book/core/09/06/#fifth-tower','fifth-tower-title');
  check('甲乙丙各一块分不清两种猜测',(await lab.getByRole('status').innerText()).includes('分不清'));
  await setRange(lab.getByRole('slider').first(),2);
  check('多放一块甲便有差别',(await lab.getByRole('status').innerText()).includes('矮 1 毫米'));
  for(const name of ['一','二','三','四']) {
    await lab.getByRole('button',{name:'照第'+name+'座搭'}).click();
    check('单独检出第二座的误差 · '+name,(await lab.getByRole('status').innerText()).includes(name==='二'?'高 3 毫米':'分不清'));
  }
  for (const slider of await lab.getByRole('slider').all()) await setRange(slider,0);
  check('空塔不提供信息',(await lab.getByRole('status').innerText()).includes('还没放积木'));

  lab = await openExperiment('/book/core/12/05/#screen-return', 'screen-lab');
  const score = lab.locator('.checks b');
  check('三格记录照抄前两格仍有误差', await score.first().innerText()==='1' && await score.last().innerText()==='(1, 1)');
  await lab.getByRole('button',{name:'沿垂线修正'}).click();
  check('三格记录的垂足', await score.first().innerText()==='1/3' && await score.last().innerText()==='(0, 0)');
  check('三格的核对差、残差和回传值分开显示', (await lab.getByRole('status').innerText()).includes('6 − 3 − 2 = 1') &&
    (await lab.getByRole('status').innerText()).includes('−1/3、−1/3、1/3'));
  await lab.getByRole('button',{name:/丙 ·/}).click();
  check('沿法向改记录，最优分项不变',await score.first().innerText()==='16/3' && await score.last().innerText()==='(0, 0)');
  check('丙的实测与共同的预测分别标明',(await lab.locator('figcaption').innerText()).includes('实测值 2、1、7') &&
    (await lab.locator('figcaption').innerText()).includes('10/3、7/3、17/3') && (await lab.getByRole('status').innerText()).includes('甲和丙共用'));
  await lab.getByRole('button',{name:/乙 ·/}).click();
  await lab.getByRole('button',{name:'照抄前两格'}).click();
  check('第三章的记录乙可以完全复现',await score.first().innerText()==='0');
  check('同一节两条选读路线分别可用',await page.locator('.trail-step').count()===2);

  lab = await openExperiment('/preface/', 'two-trials');
  await lab.getByRole('button', { name: '还缺一个条件' }).click();
  const output = lab.locator('figcaption').last();
  check('前言区分重画的点与两格亮度', (await lab.innerText()).includes('点 P 在 (3, 2)') && !(await lab.innerText()).includes('笔尖'));
  check('按两列预测', (await output.innerText()).includes('(8, 7)'));
  await lab.getByRole('button', { name: /高度另加/ }).click();
  check('非线性项改变点 P 重画后的高度', (await output.innerText()).includes('(8, 13)'));
  await setRange(lab.getByRole('slider').first(), 0);
  check('只看轴上的点分不出两种画法', (await output.innerText()).includes('(2, 4)'));

  lab = await openExperiment('/book/core/03/06/', 'investigation-title');
  await setRange(lab.getByRole('slider'), -2);
  check('反向共线也会压平', (await lab.innerText()).includes('落点只取决于差 x − y'));
  lab = await openExperiment('/book/core/06/06/', 'investigation-title');
  await setRange(lab.getByRole('slider').last(), 1);
  check('两个不同的点重画后落在一起', (await lab.innerText()).includes('找到了'));
  await lab.getByRole('button', { name: '落空' }).click();
  await lab.getByRole('button', { name: '(3, 1)' }).click();
  check('不可达目标', (await lab.innerText()).includes('两个坐标必相等'));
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
  await setRange(lab.getByRole('slider').first(), 2);
  for (const [b, period] of [[4,'第四段'],[-4,'第二段']]) {
    await setRange(lab.getByRole('slider').last(), b);
    const note=await lab.getByRole('status').innerText();
    check('负的租车预测指明时段和非负条件 · '+period,note.includes(period) && note.includes('−2 次') && note.includes('a ≥ |b|'));
  }
  await setRange(lab.getByRole('slider').first(), 4);
  await setRange(lab.getByRole('slider').last(), 4);
  check('两根轴精确还原四段记录', (await lab.innerText()).includes('四段都对上了'));
  await lab.getByRole('button', { name: '第三段多一次' }).click();
  await setRange(lab.getByRole('slider').first(), 4.25);
  check('改变一格后达到最小平方误差', (await lab.innerText()).includes('0.75。已经最近了'));
  await page.getByRole('navigation', { name: '按问题选读' }).getByRole('link', { name: /第三段多租一次/ }).click();
  check('租车记录定位到投影迁移题', new URL(page.url()).hash === '#exercise-9.13' && await page.locator('[id="exercise-9.13"]').count() === 1);

  lab = await openExperiment('/book/core/03/', 'corner-trial-title');
  for (const [input, left, right] of [
    ['(1, 0)', '(2, 1)', '(2, 1)'], ['(0, 1)', '(1, 2)', '(1, 2)'],
    ['(1, 1)', '(3, 3)', '(3, 4)'], ['(1, −1)', '(1, −1)', '(1, −2)'],
    ['(3, 1)', '(7, 5)', '(7, 8)'],
  ]) {
    await lab.getByRole('button', { name: input, exact: true }).click();
    if (input==='(1, 1)') {
      check('第四个角显示两种补法', await lab.locator('polyline').count()===5 &&
        (await lab.getByRole('status').innerText()).includes('乙图向右一格、向上三格'));
    }
    check('比较甲乙两幅图 · ' + input, (await lab.locator('dd').allTextContents()).join('|') === [left,right].join('|'));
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

  lab = await openExperiment('/book/topics/b/03/', 'tank-readings-title');
  for(const [after,k,expected,count] of [
    [false,1,'8|8|8|是',1],[false,2,'4|8|8|是',2],[false,3,'2|6|8|否',2],
    [true,3,'2|3|4|否',0],[true,2,'4|4|4|否',0],[false,8,'0.0625|0.5|8|否',2]
  ]){
    await lab.getByRole('button',{name:after?'先收水，再排一半':'先排一半，再收水',exact:true}).click();
    await setRange(lab.getByRole('slider'),k);
    check('两箱的轮末水量与报警 '+[after,k], (await lab.locator('dd').allTextContents()).join('|')===expected &&
      (await lab.locator('.svd-note').innerText()).includes('共报警 '+count+' 次'));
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

  lab = await openExperiment('/book/topics/b/03/03/', 'euler-step-title');
  for(const [h,k] of [[0.25,3],[0.5,1],[0.75,1],[0.75,2],[1,3],[1.25,4],[1.25,0]]){
    await lab.getByRole('button',{name:h+' 秒',exact:true}).click();
    await setRange(lab.getByRole('slider'),k);
    const readings=(await lab.locator('dd').allTextContents()).map(x=>Number(x.replace('−','-')));
    const values=[h*k,Math.exp(-2*h*k),(1-2*h)**k,1/(1+2*h)**k];
    check('三种时间更新 '+[h,k],readings.length===4 && values.every((v,i)=>Math.abs(v-readings[i])<0.000006));
  }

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
    check(model + ' · 从 ' + start + '% 到第 ' + k + ' 步', readout.slice(0,2).join('|') === current + '|' + stationary &&
      readout[2]===({'天气转移':'0.5','每步互换':'−1','各留原地':'1','A 只进不出':'0.75'})[model] &&
      Math.abs(graph.selected - (178 - 144*p)) < 0.002 && graph.stationary === (stationary !== '任意占比'),readout.join(' / '));
  }
  lab = await openExperiment('/book/topics/b/03/06/', 'page-rank-title');
  for(const [n,alpha,k,lead,bound,ranked,six,small] of [
    [4,0.85,1,'0.409375','1.80625',false,false,false],
    [4,0.85,6,'0.345219','0.08922',false,false,false],
    [4,0.85,7,'0.346407','0.02844',true,false,false],
    [4,0.85,26,'0.345341','1.956e-7',true,false,false],
    [4,0.85,27,'0.345341','8.403e-8',true,true,false],
    [4,0.85,28,'0.345341','2.679e-8',true,true,true],
    [4,0.50,16,'0.319149','5.027e-9',true,true,true],
    [4,0.99,37,'0.352488','7.143e-7',true,false,true],
    [3,0.85,5,'0.387273','0.20953',false,false,false],
    [3,0.85,11,'0.397542','0.01976',false,false,false],
    [3,0.85,12,'0.397542','0.00840',true,false,false]
  ]){
    await lab.getByRole('button',{name:n===4?'四页图':'三页图'}).click();
    await lab.getByRole('button',{name:'α = '+alpha.toFixed(2)}).click();
    await setRange(lab.getByRole('slider'),k);
    const rows=await lab.locator('svg g text[text-anchor="end"]').allTextContents();
    const out=await lab.locator('dd').allTextContents();
    const note=await lab.locator('.svd-note').innerText();
    check('网页名次与误差界 '+[n,alpha,k], rows.length===n && rows[2]===lead && (n===3||rows[0]===rows[3]) &&
      out[1]===bound && out[3]===(small?'是':'否') && note.includes('已确认')===ranked && note.includes('六位小数已能确定')===six,
      [rows.join('/'),out.join('/'),note].join(' '));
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
  check('换基 · 正收益方向可能走不动', (await lab.locator('.pivot-step').innerText()).includes('只能换基') &&
    (await lab.locator('dd').allTextContents())[2]==='s₁、y、s₃');
  await selectPivot('s₃ 离开');
  check('换基 · 零步长换基并达到上界', await planMatches('(0, 4)', 12) &&
    (await lab.locator('.svd-note').innerText()).includes('步长 0，收益增加 0') && await lab.getByRole('button', { name: /进入$/ }).count() === 0);
  await selectPivot('重新排班');
  await selectPivot('y 进入');
  await selectPivot('s₃ 离开');
  check('换基 · 并列时另一项也可离开', await planMatches('(0, 4)', 12) && await lab.getByRole('button', { name: /进入$/ }).count() === 0);

  lab = await openExperiment('/book/topics/b/02/04/', 'resource-quote-title');
  for(const [x,r,quote,upper,unused,over] of [
    [4,1,'(1, 2, 1)',18,4,0], [4,2.5,'(0, 0.5, 2.5)',17,1,2],
    [4,2.75,'(0, 0.25, 2.75)',17.5,0.5,3],
    [4,2,'(0, 1, 2)',16,2,0], [2,2,'(0, 1, 2)',16,0,0], [2,4,'(0, 0, 4)',24,0,8]
  ]){
    await lab.getByRole('button',{name:'甲 '+x+' 份，乙 '+(6-x)+' 份',exact:true}).click();
    await setRange(lab.getByRole('slider'),r);
    const readings=await lab.locator('dd').allTextContents();
    const expected=[upper,18-x,unused,over,unused+over].map(n=>n+' 元');
    check('资源报价与对偶间隙 '+[x,r],readings.join('|')===[quote,...expected].join('|') &&
      Number(await lab.locator('svg circle').getAttribute('cy'))===190-10*(upper-12));
  }
  lab = await openExperiment('/book/topics/b/02/05/', 'minimax-title');
  for(const [side,prob,amounts] of [
    ['甲选行',0,'1.00|2.00|1.00|2.00'],['甲选行',100,'4.00|0.00|0.00|2.00'],
    ['甲选行',20,'1.60|1.60|1.60|2.00'],['乙选列',0,'0.00|2.00|1.60|2.00'],
    ['乙选列',40,'1.60|1.60|1.60|1.60'],['甲选行',20,'1.60|1.60|1.60|1.60']
  ]){
    await lab.getByRole('button',{name:side,exact:true}).click();
    await setRange(lab.getByRole('slider'),prob);
    const actual=(await lab.locator('dd').allTextContents()).map(t=>t.replace(' 元','')).join('|');
    const dot=lab.locator('svg circle').last();
    const height=Number(amounts.split('|')[side==='甲选行'?2:3]);
    check('混合策略的上下界 '+[side,prob],actual===amounts &&
      Math.abs(Number(await dot.getAttribute('cy'))-(222-48*height))<0.01 &&
      Number(await dot.getAttribute('cx'))===42+3*prob);
  }
  await lab.getByRole('button',{name:'各选一半'}).click();
  check('混合策略同时复位',(await lab.locator('dd').allTextContents()).join('|')==='2.50 元|1.00 元|1.00 元|2.00 元');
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
  await setRange(lab.getByRole('slider'),6);
  check('一小时的增收和整数间隙',(await lab.locator('.svd-note').innerText()).includes('分批利润增加 2 元，整件利润增加 4 元'));

  lab = await openExperiment('/book/topics/b/01/03/', 'floor-temperature-title');
  for(const [percent,reading,estimate] of [[0,34,24],[50,34,25],[100,34,26],[100,30,24],[25,30,24]]){
    await lab.getByRole('button',{name:'D 读 '+reading+'°C'}).click();
    await setRange(lab.getByRole('slider'),percent);
    const out=await lab.locator('dd').allTextContents();
    check('地板中心温度 '+[percent,reading],out[1]==='(1, 1)' && out[2]===estimate+' °C');
  }
  lab = await openExperiment('/book/topics/b/01/04/', 'vertex-title');
  for(const [limit,pos,dup,fields] of [
    [6,50,false,'(3, 3)|5|1|1'],[6,50,true,'(3, 3)|5|2|1'],[6,100,true,'(4, 2)|5|3|2'],
    [4,0,false,'(0, 4)|3|3|2'],[4.5,50,false,'(2.25, 2.25)|5|1|1'],
    [8,50,false,'(4, 4)|4|3|2'],[0,50,false,'(0, 0)|1|3|2']
  ]){
    const toggle=lab.getByRole('button',{name:/再加/});
    if(await toggle.getAttribute('aria-pressed')!==String(dup))await toggle.click();
    await setRange(lab.getByRole('slider').first(),limit);
    const position=lab.getByRole('slider').last();
    if(limit>0 && limit<8)await setRange(position,pos);
    check('顶点、法向秩与重复约束 '+[limit,pos,dup],(await lab.locator('dd').allTextContents()).join('|')===fields &&
      await position.isDisabled()===(limit===0||limit===8) &&
      await lab.locator('circle').count()===Number(fields.split('|')[1])+1);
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
    ['路口中点','(3, 2)','(4, 1)','(4, 1)','(0, 0)'],
    ['2P − Q','(0, −1)','(1, −2)','(1, −2)','(0, 0)'],
    ['P + 2Q','(10, 7)','(11, 6)','(13, 4)','(2, −2)'],
  ]) {
    await lab.getByRole('button',{name:rule,exact:true}).click();
    const sameLocation = await lab.locator('svg').evaluate(el => {
      const [old, actual] = Array.from(el.querySelectorAll(':scope > circle'));
      return ['cx','cy'].every(key => old.getAttribute(key) === actual.getAttribute(key));
    });
    const back = rule==='P + 2Q' ? '(12, 5)' : target;
    check('集合地点 · ' + rule, (await lab.locator('dd').allTextContents()).join('|') === [target,expected,computed,displacement].join('|') &&
      (await lab.getByRole('status').innerText()).includes(computed+' − (1, −1) = '+back) &&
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
  {
    const move = lab.getByRole('button',{name:'整体平移 (1, 1)'});
    const reveal = lab.getByRole('button',{name:'显示漏项结果'});
    await move.click();
    await reveal.click();
    await setRange(lab.getByRole('slider'), 1);
    check('线段端点 · 漏掉零权重点', (await lab.locator('dd').allTextContents()).slice(3).join('|') === '(3, 1)|(3, 1)' &&
      (await lab.getByRole('status').innerText()).includes('重合'));
    await lab.getByRole('button',{name:'三角形',exact:true}).click();
    for (const [b,c,full,partial,message] of [
      [0.25,0.5,'(1.5, 2)','(1.25, 1.75)','增加 0.25'],
      [0.5,0.5,'(2, 2)','(2, 2)','重合'],
      [1.5,1.5,'(4, 4)','(6, 6)','减少 2'],
      [-0.5,-0.5,'(0, 0)','(−2, −2)','增加 2'],
      [-0.5,0.5,'(0, 2)','(−1, 1)','原位置'],
    ]) {
      await setRange(lab.getByRole('slider').first(), b);
      await setRange(lab.getByRole('slider').last(), c);
      const drawn = await lab.locator('svg').evaluate(svg => {
        const cross = svg.querySelector('[data-omitted]').getBoundingClientRect();
        const dot = svg.querySelector(':scope > circle').getBoundingClientRect();
        const view = svg.getBoundingClientRect();
        return {
          visible: cross.left > view.left && cross.right < view.right && cross.top > view.top && cross.bottom < view.bottom,
          coincident: Math.abs(cross.left+cross.right-dot.left-dot.right)<1 && Math.abs(cross.top+cross.bottom-dot.top-dot.bottom)<1,
        };
      });
      check('平移后漏项 · '+partial, (await lab.locator('dd').allTextContents()).slice(3).join('|') === [full,partial].join('|') &&
        drawn.visible && drawn.coincident === (full === partial) && (await lab.getByRole('status').innerText()).includes(message));
    }
    await move.click();
    check('取消平移后清除漏项标记', await lab.locator('[data-omitted]').count() === 0 && await reveal.count() === 0);
    await move.click();
    check('再次平移从预判开始', await reveal.getAttribute('aria-pressed') === 'false' && await lab.locator('dd').count() === 3);
  }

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
  for(const [a,d,result] of [[3,3,'18|线段 (4,2) — (2,4)'],[4,1,'18|顶点 (4,2)']]){
    await setRange(lab.getByRole('slider').first(),a);
    await setRange(lab.getByRole('slider').last(),d);
    check('从旧排程的余量系数读最优面 '+[a,d],(await lab.locator('dd').allTextContents()).slice(0,2).join('|')===result);
  }

  lab = await openExperiment('/book/topics/a/01/04/', 'qr-lab-title');
  for (const [degrees, q2, r22] of [[-180, '无法归一化','0'], [-90,'(0, −1)','1.4'], [0,'无法归一化','0'], [90,'(0, 1)','1.4'], [180,'无法归一化','0']]) {
    await setRange(lab.getByRole('slider'), degrees);
    const out = await lab.locator('dd').allTextContents();
    check('QR 第二列的剩余分量 · ' + degrees, out[0] === q2 && out[2] === r22 &&
      (await lab.locator('svg').getByText('q₂', {exact: true}).count()) === (r22 === '0' ? 0 : 1));
  }

  lab = await openExperiment('/book/topics/a/01/04/', 'probe-qr-title');
  for (const [stage, offset, coordinates, residual] of [
    ['原始四行',2,'(2, 1, 2, 5)','(1, −1, −1, 1)'],
    ['第一轮',2,'(2.121, −0.707, 4.95, 2.121)','(0, −1.414, 0, 1.414)'],
    ['第二轮',2,'(5, 1, 2, 2)','(0, 0, 0, 2)'],
    ['第二轮',-1,'(5, 1, 2, −1)','(0, 0, 0, −1)'],
    ['第二轮',0,'(5, 1, 2, 0)','(0, 0, 0, 0)'],
    ['原始四行',0,'(1, 2, 3, 4)','(0, 0, 0, 0)'],
  ]) {
    await setRange(lab.getByRole('slider'),offset);
    await lab.getByRole('button',{name:stage,exact:true}).click();
    const out = await lab.locator('dd').allTextContents();
    const row = (await lab.locator('svg text').allTextContents()).slice(20,24);
    check('四行正交消元 · '+stage+' '+offset, out.join('|') === [coordinates,residual,Math.abs(offset)].join('|') &&
      (stage !== '第二轮' || row.join('|') === '0|0|0|'+String(offset).replace('-', '−')));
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
  check('换格纸时点 P 不动', (await lab.getByRole('status').innerText()).includes('横步取 1 份，斜步取 2 份'));
  await lab.getByRole('button', {name:'照抄原步数'}).click();
  check('斜格照抄原步数会走到 Q', (await lab.getByRole('status').innerText()).includes('(5, 2)'));
  await setRange(lab.getByRole('slider').last(),0);
  check('没有斜步时两种走法重合', (await lab.getByRole('status').innerText()).includes('终点仍是 P'));
  await lab.getByRole('button', {name:'走到 P'}).click();
  await setRange(lab.getByRole('slider').last(),2);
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
  await lab.getByRole('button',{name:'反向一步'}).click();
  check('反向后第二步指向 −b，另画从 b 到 a 的差向量', (await lab.getByRole('status').innerText()).includes('先走 a，再走 −b') &&
    (await lab.getByRole('status').innerText()).includes('从 b 的尖端') && await lab.locator('dd').last().innerText()==='(3, −1)' &&
    await lab.locator('svg line[stroke-dasharray][marker-end="url(#va-r)"]').count()===1);
  await switchOrder.click();
  check('反向后交换顺序仍保留负号',(await lab.getByRole('status').innerText()).includes('先走 −b，再走 a'));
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
  check('张成实验的原始指令超出目标三格',await lab.locator('dd').last().textContent()==='(11, 3)');
  {
    const practice = page.locator('.article-body [data-practice="exit"]');
    const hints = practice.locator('details').first();
    const solution = practice.locator('details').last();
    check('独立练习先显示题面，提示和答案分别收起', await practice.locator('strong').first().isVisible() &&
      await practice.locator('details').count() === 2 && await practice.locator('details[open]').count() === 0);
    await hints.locator('summary').press('Enter');
    check('用键盘查看提示时保留独立解题机会', await hints.evaluate(d => d.open) && !await solution.evaluate(d => d.open));
    await solution.locator('summary').press('Space');
    check('展开核对后可读出公式', await solution.locator('.katex').first().isVisible());
    await setRange(lab.getByRole('slider').first(), 0);
    await setRange(lab.getByRole('slider').last(), 8);
    check('只走八格时，提示检查高度', (await lab.getByRole('status').innerText()).includes('横坐标对了'));
    await setRange(lab.getByRole('slider').first(), 3);
    check('多走三格时指出偏差，保留自行修正的机会', (await lab.getByRole('status').innerText()).includes('横向多了三格'));
  }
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
  check('两条路线有不同的拐点', (await lab.locator('.basis-route text').allTextContents()).join('|') === '(1, 0)|(3, 0)');
  await toggle(/竖步/);
  await toggle(/斜步/);
  await toggle(/反向横步/);
  check('反向步不能新增独立方向', (await basisReport()).startsWith('水平轴|无穷多份'));
  await toggle(/反向横步/);
  await toggle(/斜步/);
  check('补入斜步既够用又没有冗余', (await basisReport()).startsWith('整个平面|唯一') &&
    await lab.locator('.basis-route text').textContent() === '(1, 0)');
  await toggle(/竖步/);
  check('加入第三支后仍能张成，但记录重复', (await basisReport()).startsWith('整个平面|无穷多份') &&
    (await lab.locator('.basis-route text').allTextContents()).join('|') === '(1, 0)|(3, 0)');

  lab = await openExperiment('/book/core/01/05/', 'free-record-title');
  const heightField = lab.getByRole('slider', {name:/第三栏/});
  check('三次称量显示实填值与应填位置', await heightField.isEnabled() &&
    (await lab.getByRole('status').innerText()).includes('(3, 2, 6)') &&
    await lab.locator('svg line[stroke-dasharray]').count() === 1);
  await toggle(/自动合计/);
  check('两袋米自动合计为 5', await heightField.isDisabled() && (await heightField.inputValue()) === '5');
  await toggle('改为手填');
  const firstField = lab.getByRole('slider',{name:/第一栏/});
  await setRange(firstField, 2);
  check('只改第一栏时按当前合计解释差额', await heightField.inputValue()==='5' &&
    (await lab.getByRole('status').innerText()).includes('应合计 4，实填 5，多 1'));
  await setRange(firstField, 3);
  await setRange(lab.getByRole('slider',{name:/第二栏/}), 2);
  await setRange(heightField, 6);
  check('第一章也能手填两袋米和合计',(await lab.getByRole('status').innerText()).includes('应合计 5，实填 6，多 1'));
  await setRange(firstField, 1);
  await setRange(lab.getByRole('slider',{name:/第二栏/}), 1);
  await setRange(heightField,3);
  check('第三栏可以独立变化', (await lab.getByRole('status').innerText()).includes('(1, 1, 3)'));
  await toggle(/自动合计/);
  check('恢复约束后重新落回平面', (await lab.getByRole('status').innerText()).includes('(1, 1, 2)'));
  await toggle(/回到三次称量/);
  check('回到原始称量读数', (await lab.getByRole('status').innerText()).includes('(3, 2, 6)'));

  lab = await openExperiment('/book/core/01/06/', 'two-papers-title');
  check('初始图并排比较换基与重画', (await lab.locator('figure strong').allTextContents()).join('|') === '步数 (1, 2)|终点 (5, 2)');
  for (const [shift, record, output] of [[1,1,5],[0,3,3],[-1,5,1],[.25,2.5,3.5]]) {
    await setRange(lab.getByRole('slider'), shift);
    check('固定箭头与固定记录 · '+shift, (await lab.locator('figure strong').allTextContents()).join('|') ===
      '步数 ('+record+', 2)|终点 ('+output+', 2)');
  }

  lab = await openExperiment('/book/topics/a/06/03/', 'bike-week-title');
  for (const [day, rank, hour, mean, reconstructed] of [
    [1, 1, 8, '352.09', '323.11'], [6, 1, 8, '100.81', '301.54'],
    [6, 2, 8, '100.81', '101.37'], [1, 3, 17, '439.04', '437.11'],
    [1, 2, 8, '352.09', '373.04'], [5, 2, 8, '412.09', '366.61'],
  ]) {
    await lab.getByRole('combobox').selectOption(String(day));
    await setRange(lab.getByRole('slider').nth(0), rank);
    await setRange(lab.getByRole('slider').nth(1), hour);
    const fields = await lab.locator('dd').allTextContents();
    const point = await lab.locator('circle').last().evaluate(el => el.cy.baseVal.value);
    check('训练期租借曲线 · '+[day, rank, hour], fields[0] === mean && fields[1] === reconstructed
      && Math.abs(point - (182 - Number(reconstructed)*0.25)) < 0.0014);
    if (rank===2 && hour===8 && [1,6].includes(day))
      check('周一与周六早八点差距 · '+day,(await lab.innerText()).includes('高估 20.39 次'));
  }
  await lab.getByRole('combobox').selectOption('6');
  await setRange(lab.getByRole('slider').first(),3);
  const saturday=await lab.locator('dd').allTextContents();
  check('周六八点多存一项，全表改善而单格误差变大',saturday[1]==='108.17' &&
    saturday[4]==='0.56 → 7.36' && saturday[5]==='9.31 → 4.48' &&
    (await lab.innerText()).includes('168 格中却有 64 格的绝对误差变大'));
  lab = await openExperiment('/book/topics/a/06/04/', 'forecast-gap-title');
  for (const [date,format,hidden,shown] of [
    ['2 日周一','2 项','+20.95','+20.95|−215.91|−194.96|64'],
    ['6 日周五','2 项','−45.48','−45.48|−172.91|−218.39|64'],
    ['4 日周三','完整表','0.00','0.00|+271.82|+271.82|168'],
    ['7 日周六','1 项','+200.73','+200.73|−51.19|+149.54|32'],
  ]) {
    await lab.getByRole('button',{name:date,exact:true}).click();
    await lab.getByRole('button',{name:format,exact:true}).click();
    const before = await lab.locator('dd').allTextContents();
    check('揭晓前只有历史误差 '+date, before[0]===hidden && before[1]==='待核对' && before[2]==='待核对' &&
      await lab.locator('svg').getAttribute('aria-label').then(label=>label.includes('尚未揭晓')));
    await lab.getByRole('button',{name:'查看实际记录'}).click();
    check('早班重构与预测 '+date,(await lab.locator('dd').allTextContents()).join('|')===shown);
  }
  const tuesdayPage = await page.request.get(base + '/book/topics/a/06/05/');
  const tuesdayHtml = await tuesdayPage.text();
  check('十三个周二的图点在初次加载时已有日期和次数',
    (tuesdayHtml.match(/<title>2012-\d\d-\d\d，\d+ 次<\/title>/g) || []).length===13);
  lab = await openExperiment('/book/topics/a/06/05/', 'tuesday-title');
  for(const [choice,expected] of [
    ['日历预测','263.28|206.34|487.09|−66.30'],['事后均值','254.79|177.89|553.38|0.00'],
    ['中位数','254.83|177.54|558.00|+4.62'],['极差中点','276.30|232.88|446.50|−106.88'],
    [311,'387.82|361.31|632.00|−292.38']
  ]){
    if(typeof choice==='string')await lab.getByRole('button',{name:choice,exact:true}).click();
    else await setRange(lab.getByRole('slider'),choice);
    check('十三个周二的统一预报 '+choice,await lab.locator('svg circle').count()===13 &&
      (await lab.locator('dd').allTextContents()).join('|')===expected);
  }
  lab = await openExperiment('/book/topics/a/04/02/', 'pca-lab-title');
  for (const [theta,score] of [[0,'2'],[180,'−2']]) {
    await lab.getByRole('button',{name:theta+'°',exact:true}).click();
    const note=await lab.locator('.svd-note').innerText();
    check('主轴反向只改得分符号 '+theta, note.includes('得分是 '+score+'，垂足坐标是 (2, 0)'));
  }
  lab = await openExperiment('/book/topics/a/04/04/', 'whitening-title');
  for (const [label,distances,angle] of [
    ['中心化','2.83|2.83|2.45|0.82','rotate(-45)'],
    ['换到主轴','2.83|2.83|2.45|0.82',null],
    ['白化','1.15|3.46|1|1',null]
  ]) {
    await lab.getByRole('button',{name:label,exact:true}).click();
    const data=await lab.locator('dd').allTextContents();
    const ellipse=await lab.locator('ellipse').evaluate(el=>[el.rx.baseVal.value/el.ry.baseVal.value,el.getAttribute('transform')]);
    check('巡检距离与椭圆 '+label,data.join('|')===distances && ellipse[1]===angle &&
      Math.abs(ellipse[0]-(label==='白化'?1:3))<1e-5);
  }
  lab = await openExperiment('/book/topics/a/04/06/', 'inspection-title');
  await lab.getByRole('button',{name:'(2, 1)',exact:true}).click();
  check('两项低于中心时第二得分仍可为正',(await lab.locator('dd').allTextContents()).join('|')==='−2.12|0.71|0.75|0.5' &&
    (await lab.innerText()).includes('温度比压力多 1 格') && (await lab.innerText()).includes('偏差为 (−1, −2)'));
  for (const [pair,values,verdict] of [
    ['(5, 4)','2.12|0.71|0.75|0.5','两项均未超限'],['(3, 6)','2.12|−2.12|0.75|4.5','仅 SPE 超限'],
    ['(5, 5)','2.83|0|1.33|0','仅 T² 超限'],['(5, 1)','0|2.83|0|8','仅 SPE 超限'],['(3, 3)','0|0|0|0','两项均未超限']
  ]) {
    await lab.getByRole('button',{name:pair,exact:true}).click();
    check('得分和残差分开判断 '+pair, (await lab.locator('dd').allTextContents()).join('|')===values
      && await lab.locator('.svd-note strong').innerText()===verdict);
    check('记录器在原数据还在时判断 SPE · '+pair,(await lab.innerText()).includes('另发一位 '+(verdict.includes('SPE') ? 1 : 0)));
  }
  for (const [a,b,verdict] of [[4,2,'两项均未超限'],[6,3.5,'两项均超限']]) {
    await setRange(lab.getByRole('slider',{name:/温度/}),a);
    await setRange(lab.getByRole('slider',{name:/压力/}),b);
    check('残差边界及联合超限 '+[a,b], await lab.locator('.svd-note strong').innerText()===verdict);
    check('超过上限才发送 1 · '+[a,b], (await lab.innerText()).includes('另发一位 '+(a===4?0:1)));
  }
  lab = await openExperiment('/book/topics/a/05/01/', 'cancellation-title');
  for (const [n,values] of [[6,'1.00000|1.00000|0|5.00000e−7'],[7,'1.000001|1.000000|0|5.000000e−7'],
    [8,'1.0000010|1.0000005|5.0000000e−7|4.9999988e−7']]) {
    await setRange(lab.getByRole('slider'),n);
    check('根号差的逐步舍入 '+n,(await lab.locator('dd').allTextContents()).join('|')===values);
  }
  lab = await openExperiment('/book/topics/a/05/03/', 'condition-lab-title');
  for(const [s,theta,vals] of [[0.001,30,'1000|(0.00087, 0.5)|500'],[0.01,90,'100|(0, 0.1)|100'],[1,0,'1|(0.001, 0)|1']]){
    await lab.getByRole('button',{name:'s = '+s, exact:true}).click();
    await setRange(lab.getByRole('slider',{name:/噪声方向/}),theta);
    check('误差方向与反演增益 '+[s,theta],(await lab.locator('dd').allTextContents()).join('|')===vals);
  }
  lab = await openExperiment('/book/topics/a/05/04/', 'ridge-lab-title');
  check('分清探头倍率与反演倍率',(await lab.innerText()).includes('直接反演乘 1000，岭估计乘 500'));
  for(const [noise,ratio,values] of [[0.001,1,'0.002|0.000001|(1, 2)|(0.999999, 1)'],
    [-0.001,1,'0|0.000001|(1, 0)|(0.999999, 0)'],[0,1,'0.001|0.000001|(1, 1)|(0.999999, 0.5)'],[0,0,'0.001|0|(1, 1)|(1, 1)']]){
    await setRange(lab.getByRole('slider',{name:/读数噪声/}),noise);
    await setRange(lab.getByRole('slider',{name:/惩罚强度/}),ratio);
    check('岭估计的偏差与噪声 '+[noise,ratio],(await lab.locator('dd').allTextContents()).join('|')===values);
  }
  for(const noise of [-0.01, 0.01, 0.001]) {
    await setRange(lab.getByRole('slider',{name:/读数噪声/}),noise);
    check('探头超出题设的误差范围 · '+noise,(await lab.innerText()).includes('已超出开头的误差范围')===(Math.abs(noise)>0.001));
  }
  lab = await openExperiment('/book/topics/a/05/06/', 'probe-budget-title');
  for (const [name,values,note] of [
    ['2°','0.02468|0.40516|1.23595|1.02891','超限反例'],
    ['21°','0.25772|0.0388|0.12026|0.10124','不足以判定'],
    ['22°','0.26984|0.03706|0.11495|0.09687','可保证达标'],
    ['26°','0.31813|0.03143|0.09783|0.08278','可保证达标'],
    ['三探头','1|0.01|0.03255|0.02383','可保证达标']
  ]) {
    await lab.getByRole('button',{name,exact:true}).click();
    check('探头反演预算 '+name,(await lab.locator('dd').allTextContents()).join('|')===values &&
      (await lab.locator('.svd-note strong').innerText()).includes(note) && await lab.getByRole('slider').isDisabled()===(name==='三探头'));
  }
  lab = await openExperiment('/book/topics/a/03/02/', 'lowrank-lab-title');
  for (const [k, energy, frob, spectral] of [[0,'0%', '5.48','5'],[1,'83.2%', '2.24','2'],[2,'96.5%', '1.02','1'],[3,'99.9%', '0.2','0.2'],[4,'100%', '0','0']]) {
    const button=lab.getByRole('button',{name:String(k),exact:true});
    await button.click();
    const out=await lab.locator('dd').allTextContents();
    check('截断阶数、存储与两种误差 '+k, out.join('|')===[energy,frob,spectral,(32*k)+' 个数'].join('|') &&
      await button.getAttribute('aria-pressed')==='true' && await lab.locator('svg rect[opacity="0.85"]').count()===k);
  }
  lab = await openExperiment('/book/topics/a/03/03/', 'marker-layers-title');
  for(const [a,both,energy] of [[10,false,'99.01%'],[1,false,'99.99%'],[40,false,'86.21%'],[40,true,'100%'],[10,true,'100%']]) {
    await setRange(lab.getByRole('slider'), a);
    await lab.getByRole('button',{name:both?'保留两项':'只留第一项',exact:true}).click();
    const out=await lab.locator('dd').allTextContents();
    const gray=await lab.locator('rect[data-gray]').evaluateAll(cells=>cells.map(v=>Number(v.dataset.gray)));
    const patch=d=>[100+d,100-d,100-d,100+d];
    const levels=[...patch(a),...patch(both?a:0),...patch(-a),...patch(both?-a:0)];
    check('图像能量与甲乙读数 '+[a,both],gray.join()===levels.join() && out.join('|')===[energy,both?0:2*a,
      both?'('+(2*a)+', −'+(2*a)+')':'(0, 0)',both?'可区分':'无法区分'].join('|'));
  }
  lab = await openExperiment('/book/topics/a/03/04/', 'rating-completion-title');
  for(const [stage,x,y,loss,err] of [
    ['两条评分',2,'2','0','待核对'],['两条评分',4,'1','0','待核对'],
    ['补看左下格',4,'1','1','待核对'],['补看左下格',2,'2','0','待核对'],
    ['核对留出评分',2,'2','0','1'],['核对留出评分',3,'1.333','0.444','0'],
  ]){
    await lab.getByRole('button',{name:stage,exact:true}).click();
    await setRange(lab.getByRole('slider'),x);
    const out=await lab.locator('dd').allTextContents();
    const cells=await lab.locator('[data-rating]').allTextContents();
    check('交叉评分与留出检验 '+stage+' '+x,out.join('|')===[y,loss,err,loss==='0'?'是':'否'].join('|') &&
      cells.join('|')===[4,x,y,1].map(v=>'预测 '+v).join('|'));
  }

  lab = await openExperiment('/book/topics/a/02/01/', 'sparse-lab-title');
  await lab.getByRole('button', {name: '方板', exact: true}).click();
  for(const [idx,fields] of [[0,'33|648 B|436 B|1.49'],[6,'4996000|8 TB|64 MB|125093.81']]){
    await setRange(lab.getByRole('slider'),idx);
    check('方板非零项和索引 '+idx,(await lab.locator('dd').allTextContents()).join('|')===fields);
  }
  await lab.getByRole('button', {name:'一维杆',exact:true}).click();
  check('切回一维杆的百万内点',await lab.locator('dd').first().innerText()==='2999998');

  lab = await openExperiment('/book/topics/a/02/02/', 'plate-fill-title');
  for(const [order,step,last,extra,total] of [
    ['按列顺序',0,'尚未开始',0,0],['按列顺序',1,'1 号',1,1],['按列顺序',9,'9 号',0,8],
    ['先消中心',1,'5 号',6,6],['先消中心',9,'8 号',0,6],
    ['先消四角',4,'9 号',1,4],['先消四角',9,'5 号',0,5],
  ]){
    await lab.getByRole('button',{name:order,exact:true}).click();
    await setRange(lab.getByRole('slider'),step);
    const values = await lab.locator('dd').allTextContents();
    check('九点板填充 '+order+' '+step,values.join('|')===[last,extra,total,21+total].join('|') &&
      await lab.locator('[data-fill]').count()===total &&
      await lab.locator('svg').first().locator('circle[r="14"]').count()===9-step);
  }

  lab = await openExperiment('/book/topics/a/02/05/', 'plate-mode-title');
  for (const [m,p,q] of [[3,1,1],[3,2,1],[3,1,2],[3,3,3],[7,3,4],[15,1,1],[15,15,15],[3,3,3]]){
    await lab.getByRole('button',{name:m+' × '+m,exact:true}).click();
    if(p===1 && q===1)await lab.getByRole('button',{name:'最慢变化'}).click();
    else if(p===m && q===m)await lab.getByRole('button',{name:'逐格变号'}).click();
    else{
      await setRange(lab.getByRole('slider').first(),p);
      await setRange(lab.getByRole('slider').last(),q);
    }
    const fields=await lab.locator('dd').allTextContents();
    const values=await lab.locator('rect[data-value]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.value.replace('−','-'))));
    const at=(i,j)=>i<0||i>=m||j<0||j>=m ? 0 : values[i*m+j];
    const checkRow=values.every((v,k)=>{
      const i=Math.floor(k/m), j=k%m;
      return Math.abs(4*v-at(i-1,j)-at(i+1,j)-at(i,j-1)-at(i,j+1)-Number(fields[2])*v)<0.001;
    });
    const lambda=k=>2-2*Math.cos(k*Math.PI/(m+1));
    check('误差图与五点运算 '+[m,p,q].join(','),values.length===m*m && Math.max(...values.map(Math.abs))===1 &&
      checkRow && Math.abs(Number(fields[0])-lambda(p))<0.000051 && Math.abs(Number(fields[1])-lambda(q))<0.000051 &&
      fields[3]===(p%2===0?'为零':'非零'));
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

  lab = await openExperiment('/book/core/14/04/', 'probe-residual-title');
  for (const [angle, mode, noise, position, error] of [
    [0, '位移一增一减', '(0.1, −0.141, 0.1)', '(4, 2)', '0'],
    [90, '位移一增一减', '(0.141, 0, −0.141)', '(4.141, 1.859)', '0.2'],
    [90, '位移同时增加', '(0.1, 0.141, 0.1)', '(4.1, 2.1)', '0.141'],
    [45, '位移同时增加', '(0.141, 0, 0.141)', '(4.071, 2.071)', '0.1'],
  ]) {
    await setRange(lab.getByRole('slider'), angle);
    await lab.getByRole('button', {name: mode, exact: true}).click();
    const fields = await lab.locator('dd').allTextContents();
    const [cx, cy] = await lab.locator('[data-measurement]').evaluate(el=>[el.cx.baseVal.value, el.cy.baseVal.value]);
    const rad = angle*Math.PI/180;
    check('读数误差分解 · '+[angle, mode].join(', '), fields[0] === noise &&
      Math.abs(Number(fields[1])-0.2*Math.cos(rad)) <= .00051 &&
      Math.abs(Number(fields[2])-0.2*Math.sin(rad)) <= .00051 &&
      fields[3] === position && fields[4] === error &&
      Math.abs(cx-64-208*Math.sin(rad)) < .001 && Math.abs(cy-256+208*Math.cos(rad)) < .001);
  }

  lab = await openExperiment('/book/core/14/05/', 'sort-boundary-title');
  for (const [group, expected] of [['三只全用', 1], ['水平＋竖直', 2], ['水平＋斜向', 2], ['斜向＋竖直', 3]]) {
    await lab.getByRole('button', {name:group, exact:true}).click();
    let repeat = 0;
    for (const part of ['甲 4.00 mm', '乙 4.72 mm', '丙 4.82 mm', '丁 5.00 mm']) {
      await lab.getByRole('button', {name:part, exact:true}).click();
      if (await lab.locator('dd').last().innerText() === '先复测') repeat++;
    }
    check('同四件工件的复测数 · '+group, repeat === expected);
  }
  for (const [shift, faults, group, position, halfWidth, distance, residual, decision] of [
    [-80, false, '三只全用', '(3.2, 2)', '0.173', '0.2', '0', '进中箱'],
    [-80, false, '水平＋竖直', '(3.2, 2)', '0.2', '0.2', '0（两路恰好求解）', '先复测'],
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
  for (const name of ['三只全用', '丙 4.82 mm']) await lab.getByRole('button', {name, exact:true}).click();
  for (const [multiple, width, decision] of [[3,'0.26','先复测'], [1,'0.087','进中箱'], [2,'0.173','进中箱']]) {
    await lab.getByRole('button', {name:multiple+' 倍',exact:true}).click();
    const values = await lab.locator('dd').allTextContents();
    check('只改复测阈值 · '+multiple, values[1] === '(4.82, 2)' && values[2] === '0.18' &&
      values[3] === width && values[5] === decision && (await lab.getByRole('img').getAttribute('aria-label')).includes(multiple+' 倍标准差'));
  }
  lab = await openExperiment('/book/core/14/06/', 'sort-boundary-title');
  check('交接单沿用规定的阈值', await lab.getByRole('button',{name:'3 倍',exact:true}).count() === 0);
  const handoverReadings = await lab.locator('dd').first().innerText();
  for (const [group, expected] of [
    ['三只全用', '(4.95, 2.15)|0.05|0.173|0.1|先复测'],
    ['水平＋竖直', '(5, 2.2)|0|0.2|0（两路恰好求解）|先复测'],
    ['水平＋斜向', '(5, 2)|0|0.2|0（两路恰好求解）|先复测'],
    ['斜向＋竖直', '(4.8, 2.2)|0.2|0.346|0（两路恰好求解）|先复测'],
  ]) {
    await lab.getByRole('button', {name:group, exact:true}).click();
    const [readings, ...decision] = await lab.locator('dd').allTextContents();
    check('交接时保持读数，按边界复测 · '+group, readings===handoverReadings && decision.join('|')===expected);
  }

  lab = await openExperiment('/book/core/03/05/', 'weights-title');
  const scoreCredits = async () => (await lab.locator('tbody tr td:last-child').allTextContents()).join('|');
  check('两种题目的分值', await scoreCredits()==='2|7');
  await setRange(lab.getByRole('slider').nth(1),0);
  check('不计奖章时仍有积分', await scoreCredits()==='2|4');
  await setRange(lab.getByRole('slider').first(),0);
  check('两项权重都为零', await scoreCredits()==='0|0');

  lab = await openExperiment('/book/topics/a/03/03/', 'landscape-budget-title');
  await setRange(lab.getByRole('slider'),6);
  await lab.getByRole('button',{name:'看得清',exact:true}).click();
  for (const [budget, expected] of [[5000,'5016|5|超出 16'],[6000,'5016|7|984']]) {
    await lab.getByRole('button',{name:budget+' 字节'}).click();
    check('换预算时保留白帆的辨认结果 · '+budget,
      (await lab.locator('dd').allTextContents()).join('|')===expected &&
      (await lab.getByRole('status').innerText()).includes('最少用 6 层')===(budget===6000));
  }
  await lab.getByRole('button',{name:'清空记录'}).click();
  for (let k=1;k<=7;k++) {
    await setRange(lab.getByRole('slider'),k);
    await lab.getByRole('button',{name:'还看不清'}).click();
    check('白帆第 '+k+' 层，全部试完才下结论',
      (await lab.locator('img').first().getAttribute('src')).endsWith('/'+k+'.png') &&
      (await lab.getByRole('status').innerText()).includes('没有一档合格') === (k===7));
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

  lab = await openExperiment('/book/core/13/02/', 'induced-norm-title');
  for (const [name,bounds] of [['半分钟方案',[4,(3+Math.sqrt(17))/2,4]],['换一张矩阵',[6,Math.sqrt(15+Math.sqrt(221)),7]]]) {
    await lab.getByRole('button',{name,exact:true}).click();
    for (const [i,p] of ['1','2','∞'].entries()) {
      await lab.getByRole('button',{name:p+' 范数',exact:true}).click();
      await lab.getByRole('button',{name:'取到最大值'}).click();
      const dd=await lab.locator('dd').allTextContents();
      const tip=await lab.locator('svg circle').last().evaluate(el=>[(el.cx.baseVal.value-300)/76,(117-el.cy.baseVal.value)/76]);
      const size=i===0?Math.abs(tip[0])+Math.abs(tip[1]):i===1?Math.hypot(...tip):Math.max(...tip.map(Math.abs));
      check('诱导范数取等 · '+name+p,Math.abs(size-1)<0.001 && Math.abs(Number(dd[3])-bounds[i])<0.0006 && dd[2]===dd[3]);
    }
  }
  await lab.getByRole('button',{name:'半分钟方案'}).click();
  await setRange(lab.getByRole('slider'),45);
  check('同向水量偏差', (await lab.locator('dd').allTextContents()).join('|')==='(1, 1)|(1, 0)|1|4');
  await lab.getByRole('button',{name:'反向等量'}).click();
  check('反向水量偏差', (await lab.locator('dd').allTextContents()).join('|')==='(1, −1)|(−3, 4)|4|4');

  lab = await openExperiment('/book/core/13/summary/#test-contrast','photo-trial-title');
  for (const [name,notice] of [
    ['亮度 (3, 2)','恰好在端点相接'],['精确读取','只读左格'],['纯灰 (2, 2)','完全相同'],
    ['误差至多 0.01','完全相同'],['试片 (4, 0)','只读左格'],
  ]) {
    await lab.getByRole('button',{name,exact:true}).click();
    check('试片对比 · '+name,(await lab.getByRole('status').innerText()).includes(notice));
  }
  check('试片两区间的端点',(await lab.locator('svg').textContent()).includes('[2.03, 2.05]') &&
    (await lab.locator('svg').textContent()).includes('[1.95, 1.97]'));
  await setRange(lab.getByRole('slider').first(),1);
  for(const [y,result] of [[1.9,'一段重叠'],[2,'恰好在端点相接'],[2.1,'只读左格']]) {
    await setRange(lab.getByRole('slider').last(),y);
    check('右格较亮时的界限 · '+y,(await lab.getByRole('status').innerText()).includes(result));
  }
  lab = await openExperiment('/book/core/13/04/', 'ridge-estimate-title');
  for (const [truth,steps,index] of [[1,0,2],[1,-10,2],[1,10,2],[2,0,2],[0,-10,0],[2,10,4]]) {
    await lab.getByRole('button',{name:'真值 '+truth,exact:true}).click();
    await setRange(lab.getByRole('slider').first(),steps);
    await setRange(lab.getByRole('slider').last(),index);
    const dd=(await lab.locator('dd').allTextContents()).map(x=>Number(x.replace('−','-')));
    const reading=(10*truth+steps)/10000;
    const ridge=0.001*reading/(1e-6*(1+[0.1,0.25,1,4,9][index]));
    const tip=await lab.locator('svg circle').last().evaluate(el=>el.cx.baseVal.value);
    check('同一读数的三种估计 · '+[truth,steps,index],dd[0]===reading && Math.abs(dd[1]-reading*1000)<1e-6 &&
      dd[2]===0 && Math.abs(dd[3]-ridge)<0.0006 && Math.abs(tip-166-73*ridge)<0.001);
  }

  lab = await openExperiment('/book/core/13/05/', 'elim-lab-title');
  for (const m of [0,1,2,3]) {
    await lab.getByRole('button',{name:String(m),exact:true}).click();
    const dd=await lab.locator('dd').allTextContents();
    const eq=[4-2*m,3-m,7-3*m].map(x=>String(x).replace('-','−'));
    check('消元时的交点与行列式 · '+m,dd[0]===eq[0]+'x + '+eq[1]+'y = '+eq[2] && dd[1]==='2' && dd[2]==='(1, 1)' &&
      await lab.getByRole('button',{name:String(m),exact:true}).getAttribute('aria-pressed')==='true');
  }

  lab = await openExperiment('/book/core/03/02/', 'quot-title');
  await setRange(lab.getByRole('slider').last(), -3);
  check('只改高度，投影不动', (await lab.locator('dd').first().innerText()) === '(2, 0)' &&
    await lab.locator('svg circle').first().getAttribute('cy') === '194');
  await lab.getByRole('button', { name: '让输出落在原点' }).click();
  check('核在纵轴上', (await lab.locator('dd').allTextContents()).join('|') === '(0, 0)|竖线 x=0');
  await lab.getByRole('button', { name: '换到另一条竖线' }).click();
  check('竖线和投影一起换位置', await lab.locator('svg circle').last().getAttribute('cx') === '66');

  lab = await openExperiment('/book/core/12/', 'unit-image-title');
  for (const [mode, degrees, point, length, dx, dy] of [
    ['原变换', 0, '(2, 1)', '2.236', 2, 1],
    ['原变换', 90, '(2, −1)', '2.236', 2, -1],
    ['原变换', 45, '(2.828, 0)', '2.828', Math.sqrt(8), 0],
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
    check('核对箭头终点与纸边的距离 · '+[mode,degrees],
      (await lab.getByRole('status').innerText()).includes(+length > 2.5 ? '超出纸边' : '离纸边'));
  }

  lab = await openExperiment('/book/core/12/03/', 'screen-axes-title');
  for (const [deg,offset] of [[0,0],[90,0],[45,0.6],[-90,-1],[180,1]]) {
    await setRange(lab.getByRole('slider').first(),deg);
    await setRange(lab.getByRole('slider').last(),offset);
    const s=Math.cos(deg*Math.PI/180), t=Math.sin(deg*Math.PI/180);
    const x=(s+t)/Math.SQRT2, y=(s-t)/Math.SQRT2, d=offset/Math.sqrt(3);
    const fields=await lab.locator('dd').allTextContents();
    const fmt=v=>String(Number(v.toFixed(3))).replace('-', '−');
    const tuple=(...values)=>'('+values.map(fmt).join(', ')+')';
    const dots=await lab.locator('svg circle').evaluateAll(els=>els.slice(1).map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
    check('屏幕的两根像轴与左核 · '+[deg,offset],
      fields.join('|')===[tuple(x,y),fmt(Math.sqrt(1+2*s*s)),tuple(x-d,y-d,x+y+d),tuple(Math.sqrt(3)*s,t,offset),tuple(2*x+y,x+2*y)].join('|') &&
      dots[0][0]===dots[1][0] && Math.abs(dots[0][1]-dots[1][1]-66*offset*Math.cos(34*Math.PI/180))<0.001);
  }
  const savedTarget=await lab.locator('dd').allTextContents();
  await lab.getByRole('button',{name:'换个视角'}).click();
  check('改变观察位置保持目标读数', (await lab.locator('dd').allTextContents()).join()===savedTarget.join());
  await lab.getByRole('button',{name:'目标回到平面'}).click();
  await lab.getByRole('button',{name:'沿 v₂'}).click();
  check('沿屏幕第二轴的单位读数', await lab.locator('dd').nth(3).innerText()==='(0, 1, 0)');

  lab = await openExperiment('/book/core/12/06/', 'sample-axis-title');
  for (const [name,cov] of [['同向配对',3],['反向配对',-3],['交换后两次',1.5]]) {
    await lab.getByRole('button',{name,exact:true}).click();
    for (const axis of ['水平','竖直',45,'第一主成分方向']) {
      if (typeof axis==='number') await setRange(lab.getByRole('slider'),axis);
      else await lab.getByRole('button',{name:axis,exact:true}).click();
      const values=(await lab.locator('dd').allTextContents()).slice(0,4).map(t=>parseFloat(t.replace('−','-')));
      const variance=axis==='水平'?1:axis==='竖直'?9:axis===45?5+cov:5+Math.hypot(4,cov);
      const points=await lab.locator('svg circle').evaluateAll(els=>els.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
      const actual=points.slice(0,3).reduce((e,[x,y],i)=>e+((x-points[i+3][0])/37)**2+((y-points[i+3][1])/37)**2,0);
      check('样本投影方差与重构误差 · '+[name,axis],
        [cov,variance,20-2*variance,10*variance].every((v,i)=>Math.abs(v-values[i])<0.0006) &&
        Math.abs(actual-(20-2*variance))<0.001);
    }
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
      && coords[0].join()===[78+12.5*c,225-25*c].join() && coords[1].join()===[78+12.5*u,225-12.5*v].join());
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

  lab = await openExperiment('/book/core/04/', 'curve-correction-title');
  const correctionReadings = () => lab.locator('svg').evaluateAll(graphs =>
    graphs.map(g => g.querySelector('text[text-anchor="end"]').textContent).join('|'));
  check('左栏升高，右半段降低', await correctionReadings() === 'q(½) = 3.125|h(½) = −0.125');
  await lab.getByRole('button', {name:'中栏加 1'}).click();
  await lab.getByRole('button', {name:'右栏加 1'}).click();
  check('三栏各升高一格，差为常数', await correctionReadings() === 'q(½) = 4.25|h(½) = 1' &&
    await lab.locator('svg').last().locator('circle').evaluateAll(points => new Set(points.map(p => p.getAttribute('cy'))).size === 1));
  await lab.getByRole('button', {name:'重置', exact:true}).click();
  await lab.getByRole('button', {name:'左栏加 1'}).click();
  check('取消左栏更正，还原原图', await correctionReadings() === 'q(½) = 3.25|h(½) = 0');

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

  lab = await openExperiment('/book/core/04/04/', 'interpolation-title');
  const sampleReadings = () => lab.locator('dd').allTextContents().then(values => values.join('|'));
  check('插值 · 章首的两套坐标', await sampleReadings() === '(−2, 2, 4)|(2, 3, −1)');
  await setRange(lab.getByRole('slider').nth(1), 3);
  check('只抬高中点 · 常数项增加二次项减少', await sampleReadings() === '(−2, 3, 4)|(3, 3, −2)');
  for (const [node, readings] of [
    ['−1','(1, 0, 0)|(0, −0.5, 0.5)'],
    ['0','(0, 1, 0)|(1, 0, −1)'],
    ['1','(0, 0, 1)|(0, 0.5, 0.5)'],
  ]) {
    await lab.getByRole('button', { name: '只在 ' + node + ' 处取 1' }).click();
    check('插值基函数 · ' + node, await sampleReadings() === readings);
  }
  await lab.getByRole('button', { name: '恢复初始曲线' }).click();
  check('插值 · 还原原曲线', await sampleReadings() === '(−2, 2, 4)|(2, 3, −1)');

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
    if(basis==='交换斜基顺序') check('交换斜基时保留箭头原名',
      (await lab.locator('svg text').allTextContents()).slice(0,2).join('|')==='5b₂|3b₁' &&
      (await lab.locator('dt').allTextContents()).slice(0,2).join('|')==='b₂|b₁');
  }

  lab = await openExperiment('/book/core/05/02/', 'frame-rotation-title');
  for (const [button, expected] of [
    ['', '(2, 1)|(2, 1)'], ['转箭头', '(−1, 2)|(−1, 2)'],
    ['转坐标轴', '(−1, 2)|(2, 1)'], ['转箭头', '(2, 1)|(1, −2)'], ['复原', '(2, 1)|(2, 1)'],
  ]) {
    if (button) await lab.getByRole('button', { name:button, exact:true }).click();
    check('主动与被动 · ' + expected, (await lab.locator('dd').allTextContents()).join('|') === expected);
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
    if (rounds===0 || left===right) {
      check('辨认无法检验守恒的样本 · '+[left,right,rounds],
        (await lab.locator('.svd-note[aria-live="polite"]').innerText()).includes(rounds===0?'还没混合':'两格一样亮'));
    }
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
    check('三栏成绩与补记项 · ' + probe + ' · ' + s, rows.join('|') === [change, '(4, 8, 1)', extra].join('|'));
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

  lab = await openExperiment('/book/core/07/02/', 'volume-lab-title');
  for (const [height, shift, oriented, ordinary] of [[2, 1, '10', '10'], [0, 2, '0', '0'], [-1, 2, '−5', '5'], [-1, -1, '−5', '5']]) {
    await setRange(lab.getByRole('slider').first(), height);
    await setRange(lab.getByRole('slider').last(), shift);
    const [v, size] = await lab.getByRole('status').locator('b').allTextContents();
    check('有向高度与水平推移 · ' + height + ',' + shift,
      v.endsWith('= ' + oriented) && size.endsWith('= ' + ordinary));
  }

  lab = await openExperiment('/book/core/07/02/', 'permutation-lab-title');
  for (const [pick, result] of [['123', '+6'], ['132', '−8'], ['213', '−1'], ['231', '+6'], ['312', '+8'], ['321', '−36'], ['试选 311', '0']]) {
    await lab.getByRole('button', { name: pick, exact: true }).click();
    check('行号排列与带符号乘积 · ' + pick, (await lab.getByRole('status').locator('b').innerText()).endsWith(' ' + result));
  }
  await lab.getByRole('button', {name:'第3列选第2行，数值2'}).click();
  check('直接选取矩阵元素恢复 312', (await lab.getByRole('status').innerText()).includes('2 对逆序'));

  lab = await openExperiment('/book/core/07/03/', 'cofactor-title');
  for (const [i, j, minor, cofactor, value] of [
    [1, 1, -8, -8, -16], [1, 2, -4, 4, 4], [1, 3, 0, 0, 0],
    [2, 1, -5, 5, 0], [2, 2, -1, -1, 0], [2, 3, 3, -3, -12],
    [3, 1, 4, 4, 4], [3, 2, 8, -8, -16], [3, 3, 0, 0, 0],
  ]) {
    await lab.getByRole('button', { name: '第 ' + i + ' 行第 ' + j + ' 列' }).click();
    const readouts = await lab.locator('dd').allTextContents();
    const values = readouts.map(s => Number(s.split(' = ').pop().replace('−', '-')));
    check('余子式与符号 · ' + i + ',' + j, values.join() === [minor, cofactor, value].join()
      && await lab.locator('.kept').count() === 4 && await lab.locator('.removed').count() === 4);
    for (const axis of ['行', '列']) {
      await lab.getByRole('button', { name: '沿所在' + axis }).click();
      const line = await lab.locator('.cofactor-result').innerText();
      check('按' + axis + '展开 · ' + i + ',' + j,
        line.includes('第 ' + (axis === '行' ? i : j) + ' ' + axis) && line.endsWith('= −12'));
    }
  }

  lab = await openExperiment('/book/core/07/04/', 'area-ratio-title');
  for (const [t, area] of [[-1,'−5'], [0,'0'], [1,'5']]) {
    await setRange(lab.getByRole('slider'), t);
    for (const [side, value] of [['v','10'], ['u',area]]) {
      await lab.getByRole('button', { name:'保留 ' + side }).click();
      check('换列后的面积 · ' + t + ',' + side, await lab.getByRole('status').locator('b').nth(1).innerText() === value);
    }
  }

  lab = await openExperiment('/book/core/07/04/', 'minor-lab-title');
  const minors=[[0,0,0],[1,1,-1],[2,2,-2]];
  const viewAreas = el => [...el.querySelectorAll('.minor-views polygon')].map(polygon=>{
    const [o,u,,v]=polygon.points;
    return (u.x-o.x)*(o.y-v.y)-(o.y-u.y)*(v.x-o.x);
  });
  for (const [i,row] of minors.entries()) {
    await lab.getByRole('group',{name:'保留的行'}).getByRole('button').nth(i).click();
    for (const [j,det] of row.entries()) {
      await lab.getByRole('group',{name:'保留的列'}).getByRole('button').nth(j).click();
      const reading=await lab.getByRole('status').innerText();
      const areas=await lab.evaluate(viewAreas);
      if (i===0 && j===0) {
        const merged=await lab.locator('.minor-views svg').evaluateAll(plots=>plots.map(plot=>{
          const dot=plot.querySelectorAll('circle')[1], ring=plot.querySelector('circle[fill="none"]');
          return ring && dot.cx.baseVal.value===ring.cx.baseVal.value && dot.cy.baseVal.value===ring.cy.baseVal.value;
        }));
        check('单位方格内的两点只有在第一二栏投影重合',merged.join()==='true,false,false');
      }
      const scale=120/[6,8,10][j];
      check('计分矩阵的二阶子式 · '+i+','+j,
        reading.includes('= '+String(det).replace('-','−')) && reading.includes('无法') === (det===0) &&
        areas.length===3 && areas.every((area,k)=>Math.abs(area/scale**2-minors[k][j])<1e-5) &&
        await lab.locator('svg rect').count()===4);
    }
  }

  await lab.getByRole('button',{name:'恢复初始选择'}).click();
  check('由实验回到正文的第一、三行与前两列',
    (await lab.getByRole('status').innerText()).includes('1 × 1 − 2 × 0 = 1') &&
    await lab.getByRole('button',{name:/栏 1、3/}).getAttribute('aria-pressed')==='true');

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
    check('重画方格与曲线同步 · ' + t,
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
      // A change to an SVG geometry property may still be painting on the next frame.
      const width = await lab.locator('svg g[fill-opacity] > '+shape).evaluate(async el => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return el.getBBox().width;
      });
      check('验收边界与两台定位台 · '+name+' '+limit,
        await button.getAttribute('aria-pressed') === 'true' && width === 42 * limit &&
        readings.every((v, i) => v === values[i]+' mm · '+(values[i] <= limit ? '合格' : '超限')));
    }
  }
  {
    const clickEarly = name => lab.getByRole('button', { name, exact: true }).click();
    const earlyReadings = (selector = 'dd') => lab.locator(selector).allTextContents().then(values => values.join('|'));
    lab = await openExperiment('/book/core/01/04/', 'dep-title');
    await clickEarly('k = 0.95');
    for (const [value, expected] of [
      ['1.05', '−17|19|(2, 1.05)'], ['both', '−17.95|20|(2.05, 1.05)'],
    ]) {
      await lab.getByRole('combobox').selectOption(value);
      check('轻微改动目标时两段步数的变化 · ' + value, await earlyReadings() === '唯一一组|' + expected);
    }

    lab = await openExperiment('/book/core/03/03/', 'column-move-title');
    await setRange(lab.getByRole('slider').first(), 2);
    await setRange(lab.getByRole('slider').last(), -1);
    check('先消去高度', await earlyReadings() === '(2, −1)|(3, 0)');
    await clickEarly('一起除以 3');
    check('整体缩短得到横步', await earlyReadings() === '(2/3, −1/3)|(1, 0)');
    await clickEarly('向上一格');
    await setRange(lab.getByRole('slider').first(), -1);
    await setRange(lab.getByRole('slider').last(), 2);
    check('交换两份系数得到竖步', await earlyReadings() === '(−1/3, 2/3)|(0, 1)' &&
      (await lab.getByRole('status').innerText()).includes('恰好一格'));

    lab = await openExperiment('/book/core/03/04/', 'compose-title');
    await clickEarly('改用剪切');
    for (const [step, first, second] of [['试横步', '(2, 0)', '(2, 0)'], ['试竖步', '(1, 1)', '(2, 1)']]) {
      await clickEarly(step);
      await clickEarly('先拉伸再剪切');
      const firstOutput = await lab.locator('dd').last().innerText();
      await clickEarly('先剪切再拉伸');
      check('只核对一列可能漏掉工序差异 · ' + step, firstOutput === first && await lab.locator('dd').last().innerText() === second);
    }

    lab = await openExperiment('/book/core/05/01/', 'photo-offset-title');
    for (const [name, expected] of [
      ['第一栏加 1', '(7, 2)|(9, 5)|(10, 6)'], ['第二栏加 1', '(6, 3)|(9, 3)|(10, 4)'],
      ['送入 (0, 0)', '(0, 0)|(0, 0)|(1, 1)'],
    ]) {
      await clickEarly(name);
      check('从试画辨认底色 · ' + name, await earlyReadings() === expected);
    }

    lab = await openExperiment('/book/core/05/06/', 'pixel-weight-title');
    await lab.locator('summary').click();
    const firstRound = await lab.getByRole('status').innerText();
    await setRange(lab.getByRole('slider').first(), 4);
    const sameLevel = await lab.getByRole('status').innerText();
    check('取样和转移只比较第一轮，初值改变时同步计算', firstRound.includes('(6, 8)') && firstRound.includes('(7, 5.5)') &&
      firstRound.includes('12.5') && sameLevel.includes('(3, 5)') && sameLevel.includes('总和碰巧一样'));

    lab = await openExperiment('/book/core/06/03/', 'score-solutions-title');
    for (const [medals, t, answer, note] of [
      [1, .5, '(1.5, 0.5, 0.5)', '整数'], [1, 1, '(1, 0, 1)', '可以填进'],
      [0, 1, '(3, −1, 1)', '挑战题数'], [0, 0, '(4, 0, 0)', '可以填进'], [3, 0, '(−2, 3, 0)', '基础题数'],
    ]) {
      await clickEarly(medals + ' 枚奖章');
      await setRange(lab.getByRole('slider'), t);
      check('成绩相同，检查实际题数 · ' + [medals,t], await earlyReadings() === answer + '|(4, 8, ' + medals + ')' &&
        (await lab.getByRole('status').innerText()).includes(note));
    }
    lab = await openExperiment('/book/core/06/04/', 'header-check-title');
    const scoreCheck = async () => (await lab.getByRole('status').innerText()).split('。')[0];
    check('合计便条错用在积分表上', await scoreCheck() === '−4 − 8 + 1 = −11');
    await clickEarly('用 (−2, 1, 0)');
    check('积分表核对折分', await scoreCheck() === '−2 × 4 + 8 = 0');
    await clickEarly('小问统计表');
    await clickEarly('用 (−1, −1, 1)');
    check('同一答卷改用小问统计表', await scoreCheck() === '−2 − 1 + 3 = 0');

    lab = await openExperiment('/book/core/07/02/', 'cut-height-title');
    for (const [button, values] of [
      ['原位', '(0, 0, 0)|(2, −1)|2/3'], ['升高 1 格', '(0, 0, 1)|(1, −2)|1/3'],
      ['升高 2 格', '(0, 0, 2)|(0, −3)|0'], ['降低 1 格', '(0, 0, −1)|(3, 0)|1'],
    ]) {
      await clickEarly(button);
      check('移动切面时从面内重新量位移 · ' + button, await earlyReadings('.experiment-values b') === values);
    }

    lab = await openExperiment('/book/core/07/04/', 'triangle-order-title');
    for (const [name, values, same] of [
      ['原次序', '(2/5, 1/5)|选中|(1, 1)', true], ['只换两项数', '(1/5, 2/5)|选中|(4/5, 7/5)', false],
      ['UV 中点', '(0.5, 0.5)|选中|(1.5, 2)', true], ['顶点 U', '(0, 1)|选中|(1, 3)', false],
      ['连边一起换', '(0, 1)|选中|(2, 1)', true], ['(3, −1)', '(−1, 2)|未选中|(3, −1)', true],
    ]) {
      await clickEarly(name);
      const drawnSame = await lab.locator('svg circle').evaluateAll(([point, ring]) =>
        point.cx.baseVal.value === ring.cx.baseVal.value && point.cy.baseVal.value === ring.cy.baseVal.value);
      check('原边重画才查得出坐标错配 · ' + name, await earlyReadings('.experiment-values b') === values && drawnSame === same);
    }
  }

  lab = await openExperiment('/book/topics/a/01/', 'stretch-turn-title');
  await lab.getByRole('button', { name: '对照先伸两次再转两次' }).click();
  for (const [angle, actual, grouped] of [[90,'(0, −2)','(0, −4)'],[0,'(−2, 0)','(−1, 0)']]) {
    await setRange(lab.getByRole('slider').first(), angle);
    check('交换伸缩与转向的次序 · '+angle+'°', await lab.locator('dd').first().innerText()===actual &&
      (await lab.locator('.svd-note').last().innerText()).includes(grouped) && await lab.locator('svg rect').count()===1);
  }
  lab = await openExperiment('/book/topics/a/02/03/', 'plate-iteration-title');
  await lab.getByRole('button', { name: '左列整体平衡' }).click();
  await lab.getByRole('button', { name: '比较两种误差上界' }).click();
  for (const [k, first, second] of [[1,60,33.75],[0,160,90]]) {
    await setRange(lab.getByRole('slider'),k);
    const bounds = await lab.locator('.svd-note').last().innerText();
    check('九点板同一份残差的两种上界 · 第 '+k+' 步',bounds.includes('≈ '+first+' °C') && bounds.includes('≈ '+second+' °C'));
  }
  lab = await openExperiment('/book/topics/a/05/06/', 'probe-budget-title');
  await lab.getByRole('button', { name:'21°', exact:true }).click();
  for (const [name, delta, verdict] of [['基准无偏移','0.09830','没超限'],['基准上偏 0.002 mm','0.10030','已超限']]) {
    await lab.getByRole('button', { name, exact:true }).click();
    const trial = await lab.locator('.svd-note').last().innerText();
    check('21° 名义角反推 · '+name,trial.includes('= '+delta+' mm') && trial.includes(verdict) &&
      await lab.locator('dd').last().innerText()==='0.10124');
  }
  lab = await openExperiment('/book/topics/a/06/04/', 'compact-calendar-title');
  for (const [day, year, first] of [['周一',2012,5],['周二',2011,7],['周六',2012,15]]) {
    await lab.getByRole('button', { name: day, exact:true }).click();
    await lab.getByRole('button', { name: year+' 年', exact:true }).click();
    const row = await lab.locator('[data-calendar-column]').evaluateAll(cells=>cells.map(el=>el.querySelector('b')?.textContent ?? '0'));
    const expected = Array(16).fill('0');
    expected[0]='1'; expected[1]=String(year-2011); expected[first-1]='0.32731'; expected[first]='−0.46128';
    check('紧凑日历回归的 16 列 · '+year+' 年'+day+'八点',row.join('|')===expected.join('|'));
  }
  lab = await openExperiment('/book/topics/c/01/02/', 'gradient-direction-title');
  await lab.getByRole('button', { name:'对照等值线上的点' }).click();
  for(const t of [0.4,0.2]) {
    await setRange(lab.getByRole('slider'),t);
    const s=t/Math.sqrt(73), x=1+3*s, y=2-8*s, corrected=y+63*s*s/(3*x);
    const marker=await lab.locator('svg g rect').evaluate(el=>[el.x.baseVal.value+7,el.y.baseVal.value+7]);
    check('沿切线后调回等值线 · '+t,Math.abs(marker[0]-202-264*(x-1))<0.001 &&
      Math.abs(marker[1]-193+264*(corrected-2))<0.001 && (await lab.innerText()).includes((corrected-y).toFixed(6)));
  }
  await lab.getByRole('button', { name:'沿梯度', exact:true }).click();
  check('切换方向后隐藏切线对照',await lab.locator('svg g rect').count()===0);
  lab = await openExperiment('/book/topics/c/02/02/', 'curvature-step-title');
  await lab.getByRole('button', { name:'分轴走牛顿步' }).click();
  for (const k of [0,1,4]) {
    await setRange(lab.getByRole('slider'),k);
    const values = await lab.locator('dd').allTextContents();
    check('两轴分别除以曲率 · 第 '+k+' 步',values.join('|')===(k===0?'0|0|1|1|11':'0|0|0|0|0'));
  }
  await lab.getByRole('button',{name:'0.05',exact:true}).click();
  await setRange(lab.getByRole('slider'),1);
  check('回到共同步长只消去一项',(await lab.locator('dd').allTextContents()).join('|')==='0.9|0|0.9|0|0.81');

  {
    const bcButton = name => lab.getByRole('button', { name, exact: true });
    const bcValues = async () => (await lab.locator('dd').allTextContents()).join('|');

    lab = await openExperiment('/book/topics/b/02/04/', 'packaging-limit-title');
    for (const [h,x,y,gap] of [[3,0,3,1],[4,0,4,0],[6.5,2.5,4,0],[8,4,4,0],[9,4,4,2]]) {
      await setRange(lab.getByRole('slider'), h);
      check('包装容量与旧报价 · '+h, await bcValues() === '('+x+', '+y+')|'+(4+2*h)+' 元|'+(2*x+3*y)+' 元|'+gap+' 元');
    }

    lab = await openExperiment('/book/topics/b/02/05/', 'minimax-title');
    await bcButton('右上角 3 元').click();
    check('收益交点不一定最优', await bcValues() === '2.50 元|2.50 元|2.50 元|3.50 元');
    await setRange(lab.getByRole('slider'), 100);
    await bcButton('乙选列').click();
    await setRange(lab.getByRole('slider'), 0);
    check('端点处保证金额相等', await bcValues() === '3.00 元|2.00 元|3.00 元|3.00 元');
    await bcButton('右上角 0 元').click();
    check('换回原收益表', await bcValues() === '2.50 元|1.00 元|1.00 元|2.00 元');

    lab = await openExperiment('/book/topics/b/03/03/', 'water-alarm-title');
    for (const [m,first,peak] of [[1,'11.09','11.09'],[2,'7.25','7.25'],[4,'6.27','6.48'],[8,'5.88','6.16']]) {
      await bcButton('每分 '+m+' 步').click();
      check('下箱第一分钟、峰值和警报 · '+m+' 步',
        await bcValues() === '5.55 升|'+first+' 升|'+peak+' 升|'+(m<=2?'报警':'未报警') &&
        await lab.locator('svg circle').count() === 3*m+1);
    }

    lab = await openExperiment('/book/topics/b/05/04/', 'cart-arrival-title');
    for (const [limit,t,trips,rest] of [[1,24,6,0],[1,28,7,0],[0.5,28,4,4],[0.5,30,5,0]]) {
      await bcButton('输入上限 '+limit).click();
      await bcButton('回仓期限 '+t+' 拍').click();
      check('最长配送时间与完整趟数 · '+[limit,t],
        (await lab.locator('.svd-note').textContent()).includes(t+' 拍最多跑 '+trips+' 趟，剩 '+rest+' 拍'));
    }

    lab = await openExperiment('/book/topics/c/03/04/', 'trust-disk-title');
    await bcButton('第二项权重 1').click();
    check('等权时圆内最优步与按比例缩短重合',
      (await bcValues()).endsWith('|1.5|(0.8, 0.4)|(0.8, 0.4)|0.9|0.9'));
    await bcButton('第二项权重 16').click();
    check('改回权重 16 后最优方向改变', (await bcValues()).endsWith('|4|(0.8, 0.4)|(0.4, 0.8)|3.6|1.6'));

    lab = await openExperiment('/book/topics/c/03/06/', 'blind-forecast-title');
    check('新动画预报须先选模型', await bcButton('提交预报并揭晓').isDisabled() && !(await lab.innerText()).includes('8.5 厘米'));
    await bcButton('每分钟增加相同长度').click();
    check('新动画直线预报', await bcValues() === '6.90000 厘米|未揭晓');
    await bcButton('每分钟乘同一个倍数').click();
    await bcButton('更新 1 次').click();
    check('新动画第一轮指数预报', await bcValues() === '8.62812 厘米|未揭晓');
    await bcButton('更新 3 次').click();
    await bcButton('提交预报并揭晓').click();
    check('揭晓后不能回选模型和轮次', await bcValues() === '8.43723 厘米|8.5 厘米' &&
      (await lab.innerText()).includes('本次达标') && await lab.locator('button:enabled').count() === 0);

    lab = await openExperiment('/book/topics/c/04/04/', 'midpoint-sign-title');
    for (const [mode,record,deg] of [['第二帧整体换号','(1, 0, 0, 0)',0],['沿用连续记录','(0, 0, 0, 1)',180]]) {
      await bcButton(mode).click();
      check('同一终帧的两种记法 · '+mode, (await bcValues()).endsWith('|'+record) &&
        (await lab.locator('svg').getAttribute('aria-label')).includes('中间箭头指向 '+deg+' 度'));
    }

    lab = await openExperiment('/book/topics/c/06/05/', 'frame-interval-title');
    for (const [dt,errors] of [[0.5,'20 → 10 → 5 → 2.5'],[1,'20 → 0 → 0 → 0'],[1.5,'20 → −10 → 5 → −2.5'],[2,'20 → −20 → 20 → −20'],[3,'20 → −40 → 80 → −160']]) {
      await bcButton('间隔 '+dt+' 秒').click();
      check('帧间匀速的横向误差 · '+dt+' 秒', (await bcValues()).endsWith('|'+errors));
    }
  }


  {
    const press = name => lab.getByRole('button',{name,exact:true}).click();
    const entries = async () => (await lab.locator('dd').allTextContents()).join('|');
    lab = await openExperiment('/book/core/08/01/', 'arch-adjust-title');
    for (const w of [1,2,3]) {
      await press('各计 '+w+' 份');
      check('只改两端权重 · '+w, await entries() === '4|'+2*w);
      if (w===2) check('加权得分相同仍须考虑最大缝隙', (await lab.innerText()).includes('最大的一条缝'));
    }
    await press('按甲图调整');
    check('调整从甲图等权计分开始', await entries() === '0，2，0|4');
    await setRange(lab.getByRole('slider').first(),-2);
    check('整体下调三分之二厘米达到最小值', await entries() === '−2/3，4/3，−2/3|8/3');
    await setRange(lab.getByRole('slider').last(),1);
    check('继续倾斜会增大偏差平方和', await entries() === '−1，4/3，−1/3|26/9');
    lab = await openExperiment('/book/core/09/02/', 'projection-test-title');
    await press('(2, 0)');
    check('横轴上两次检验都通过', await entries()==='落点 (2, 0)，残差 (0, 0)|落点 (2, 0)，残差 (0, 0)');
    await press('(0, 1)');
    check('第二个独立方向排除斜投影', await entries()==='落点 (0, 0)，残差 (0, 1)|落点 (1, 0)，残差 (−1, 1)');
    lab = await openExperiment('/book/core/09/05/', 'ls-lab-title');
    await press('甲 · 末次加权');
    check('末次计四份的水平线', (await entries()).includes('y = 3.857') && await lab.locator('dd').last().innerText()==='0');
    await setRange(lab.getByRole('slider'),1);
    check('恢复水平均值', (await entries()).startsWith('10|y = 3|'));
    await press('丙 · 斜率计分');
    check('只罚斜率 2m²', (await entries()).startsWith('1|y = x + 1.5|') && (await entries()).endsWith('|3|0|2'));
    await setRange(lab.getByRole('slider'),0);
    check('取消惩罚还原乙的直线', (await entries()).startsWith('0.2|y = 1.4x + 0.9|'));
    lab = await openExperiment('/book/core/12/06/', 'axis-choice-title');
    check('横轴保留常见点，丢失上下之别',await entries()==='3|18/22 ≈ 0.82|0，0');
    await press('保留纵轴');
    check('纵轴缩小最坏误差',await entries()==='2|80/22 ≈ 3.64|3，−3');
    await setRange(lab.getByRole('slider'),2);
    check('只改样本次数，最坏误差不变',await entries()==='2|16/6 ≈ 2.67|3，−3');
    await lab.getByRole('checkbox',{name:'另加 10 个原点'}).check();
    check('增加均值样本不改纵轴误差平方和',await entries()==='2|16/16 ≈ 1.00|3，−3');
    await press('保留横轴');
    check('增加均值样本不改横轴误差平方和',await entries()==='3|18/16 ≈ 1.13|0，0');
    await setRange(lab.getByRole('slider'),10);
    check('另增离中心的样本才改选',await entries()==='3|18/32 ≈ 0.56|0，0' &&
      (await lab.getByRole('status').innerText()).includes('留横轴更小'));
  }

  lab = await openExperiment('/book/core/08/01/', 'slot-distance-title');
  const positionReadings = async () => (await lab.locator('dd').allTextContents()).join('|');
  check('斜槽 · 起点', await positionReadings() === '(3, −4)|25|5');
  for (const [action, readings] of [
    ['走一步', '(4, −3)|25|5'],
    ['走半步', '(3.5, −3.5)|24.5|4.95'],
    ['走两步', '(5, −2)|29|5.385'],
  ]) {
    await lab.getByRole('button', {name:action, exact:true}).click();
    check('斜槽 · '+action, await positionReadings() === readings);
    if (action==='走半步') {
      await lab.getByRole('button', {name:'从这里再走 h 步'}).click();
      check('在垂足两边再走相同距离', (await lab.locator('.svd-note').last().innerText()).includes('24.5 + 2h²。一次项消失'));
    }
  }
  await setRange(lab.getByRole('slider'), -1);
  check('越过起点后一次项重现', await positionReadings() === '(2, −5)|29|5.385' &&
    (await lab.locator('.svd-note').last().innerText()).includes('29 − 6h + 2h²'));
  lab = await openExperiment('/book/core/08/02/', 'dot-title');
  check('内积图从 60° 开始', await lab.getByRole('slider').inputValue() === '60');
  for (const [deg, cosine, sign] of [[0, 1, '正'], [60, 0.5, '正'], [90, 0, '零'], [120, -0.5, '负'], [180, -1, '负']]) {
    if (deg === 60 || deg === 120) await lab.getByRole('button',{name:deg+'°',exact:true}).click();
    else await setRange(lab.getByRole('slider'), deg);
    const [a,b] = await Promise.all(['a','b'].map(id => lab.locator('line[marker-end="url(#dot-'+id+')"]').evaluate(el => [
      el.x2.baseVal.value - el.x1.baseVal.value, el.y2.baseVal.value - el.y1.baseVal.value,
    ])));
    const side = cosine === 0 ? '就在原点' : cosine > 0 ? '右侧' : '左侧';
    const [reading, label] = await lab.locator('dd').allTextContents();
    check('单位箭头与内积 · '+deg, b[0]>0 && b[1]===0 && Math.abs(Math.hypot(...a) - Math.hypot(...b)) < 0.001 &&
      Math.abs(a[0] / b[0] - cosine) < 0.001 && Number(reading.replace('−', '-')) === cosine && label === sign &&
      (await lab.locator('.svd-note').innerText()).includes(side));
  }

  lab = await openExperiment('/book/core/08/03/', 'unit-chord-title');
  for (const [p, outcome] of [['½','在区域外'], ['1','在边界上'], ['2','在区域内'], ['4','在区域内'], ['∞','在区域内']]) {
    await lab.getByRole('button',{name:'指数 ' + p, exact:true}).click();
    check('两单位向量的中点 · ' + p, (await lab.getByRole('status').innerText()).includes(outcome));
  }
  await setRange(lab.getByRole('slider'), 100);
  check('线段端点的读数为一', (await lab.getByRole('status').innerText()).includes('在边界上'));

  lab = await openExperiment('/book/core/08/04/', 'gram-grid-title');
  for (let j = -4; j <= 8; ++j) {
    const k = j / 4, s = 3 - 2 * k;
    await setRange(lab.getByRole('slider'), k);
    const readings = (await lab.locator('dd').allTextContents()).map(t => t.replaceAll('−', '-'));
    const pts = await lab.locator('circle').evaluateAll(nodes => nodes.map(el => [el.cx.baseVal.value, el.cy.baseVal.value]));
    check('斜基坐标与长度 · ' + k,
      readings[0] === '(' + k + ', 1)' && readings[1] === '(' + s + ', 2)' &&
      Number(readings[2]) === s*s + 4*(k*k+1) && Number(readings[3]) === 4*s*k &&
      readings[4].endsWith('= 13') && pts[0].join() === [100 + 50*(s+k),138].join() &&
      pts[1].join() === [100 + 50*s,188].join() && pts[3].join() === '250,88');
  }
  for (const [name,k] of [['正方格',0],['斜步 (1, 1)',1],['横步后退',2]]) {
    await lab.getByRole('button', {name, exact:true}).click();
    check('换格纸 · ' + name, Number(await lab.getByRole('slider').inputValue()) === k);
  }
  lab = await openExperiment('/book/core/08/04/#gram-order','gram-order-title');
  for (const [name,coord,end,square] of [
    ['只换坐标','(5, 3)','(8, 5)',89], ['连表头一起换','(5, 3)','(8, 3)',73], ['斜步在前','(3, 5)','(8, 3)',73],
  ]) {
    await lab.getByRole('button',{name,exact:true}).click();
    const values=await lab.locator('dd').allTextContents();
    check('格拉姆矩阵与表头 · '+name, values[2]===coord && values[3]===end &&
      values[4].endsWith('= '+square) && values[5].replace(/\s/g,'')===(name==='连表头一起换'?'1112':'2111') &&
      await lab.locator('svg text').last().textContent()===end);
  }
  lab = await openExperiment('/book/core/08/05/', 'projection-lab-title');
  for (const [deg, dot, coeff, projected, residual] of [
    [0,4.8,0.533,1.6,0], [60,2.4,0.267,0.8,1.39], [90,0,0,0,1.6],
    [120,-2.4,-0.267,-0.8,1.39], [180,-4.8,-0.533,-1.6,0],
  ]) {
    await lab.getByRole('button',{name:deg+'°',exact:true}).click();
    const values = (await lab.locator('dd').allTextContents()).map(t => t.replaceAll('−','-'));
    check('正交化的投影与残差 · ' + deg,
      values.join('|') === [dot, coeff, '('+projected+', 0)', residual].join('|') &&
      (await lab.locator('.svd-note').innerText()).includes('残差为零') === (residual === 0));
  }

  lab = await openExperiment('/book/core/08/05/', 'face-shear-title');
  for (const t of [0,0.6,1,1.8,2]) {
    await setRange(lab.getByRole('slider'),t);
    const areas=await lab.evaluate(viewAreas);
    const side=await lab.locator('.experiment-plot polygon').last().evaluate(el=>{
      const [o,u,,v]=el.points;
      return [(v.x-o.x)/(u.x-o.x),(u.x-o.x)/(o.y-v.y)];
    });
    check('沿底边推移保持三个投影的面积 · '+t,
      areas.length===3 && areas.every((area,k)=>Math.abs(area/400-k)<1e-5) &&
      Math.abs(side[0]-(2-t))<1e-5 && Math.abs(side[1]-Math.sqrt(5))<1e-5);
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

  lab = await openExperiment('/book/core/09/03/', 'qr-basis-title');
  for (let i = 0; i <= 12; i++) {
    const lambda = i / 8;
    await setRange(lab.getByRole('slider'), lambda);
    const fields = (await lab.locator('dd').allTextContents()).map(s => s.replaceAll('−', '-'));
    const remaining = 1 - lambda;
    const [start, end] = await lab.locator('svg line').last().evaluate(el => [el.x1.baseVal.value, el.x2.baseVal.value]);
    check('平面内正交化 · ' + lambda, fields[0] === '('+remaining+', '+remaining+', 1)' &&
      Number(fields[1]) === 2*remaining && Math.abs(start - 66 - (end - 66)*lambda)<0.001 &&
      (await lab.locator('.svd-note').innerText()).includes('两段正交') === (lambda === 1));
  }
  lab = await openExperiment('/book/core/09/03/', 'qr-map-title');
  for (const [name,x,rx,ax,length2] of [
    ['第一列','(1, 0)','(√2, 0)','(1, 1, 0)',2],
    ['第二列','(0, 1)','(√2, 1)','(1, 1, 1)',3],
    ['对角顶点','(1, 1)','(2√2, 1)','(2, 2, 1)',9],
    ['中心','(0.5, 0.5)','(√2, 0.5)','(1, 1, 0.5)',2.25],
  ]) {
    await lab.getByRole('button',{name, exact:true}).click();
    for (const angle of ['斜看平面','正对平面']) {
      await lab.getByRole('button',{name:angle,exact:true}).click();
      const info = await lab.locator('.qr-stage span').allTextContents();
      const xy = await lab.locator('svg circle').evaluateAll(nodes=>nodes.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
      const shapes = await lab.locator('polygon').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('points')));
      check('QR 形状与坐标 · ' + name + ' · ' + angle,
        (await lab.locator('.qr-tuple').allTextContents()).join('|') === [x,rx,ax].join('|') &&
        info[1].includes('长度平方 '+length2+'　面积 √2') && info[2]===info[1] &&
        (shapes[1]===shapes[2]) === (angle==='正对平面') &&
        (xy[1].join()===xy[2].join()) === (angle==='正对平面'));
    }
  }

  await page.goto(base + '/book/core/09/05/', { waitUntil: 'load' });
  lab = page.locator('[aria-labelledby="ls-lab-title"]'); await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
  await lab.getByRole('button',{name:'水平均值'}).click();
  for(const [slope,cost] of [[0,'10'],[0.5,'6.5'],[1.4,'17.84']]){
    await setRange(lab.getByRole('slider').first(),slope);
    check('截距固定为 3 时只调斜率 · '+slope, await lab.locator('dd').first().innerText()===cost &&
      (slope!==1.4 || (await lab.getByRole('status').innerText()).includes('截距调回 0.9')));
  }
  await lab.getByRole('button', { name: '最优直线' }).click(); await page.waitForTimeout(100);
  text = await lab.locator('.svd-readout').innerText();
  check('最小二乘最优', await lab.locator('dd').first().innerText() === '0.2' && (await lab.locator('dd').allTextContents()).slice(-2).every(v => v === '0'), text.replace(/\n/g, ' / '));
  await setRange(lab.getByRole('slider').first(), -1);
  check('拟合的车速为负时点出具体时刻', (await lab.getByRole('status').innerText()).includes('在 1 秒时，直线给出 −0.1 米每秒'));
  await setRange(lab.getByRole('slider').last(), 4);
  check('截距达到上限后还能调整斜率', (await lab.getByRole('status').innerText()).includes('把斜率调大一点'));

  lab = await openExperiment('/book/core/10/', 'flip-direction-title');
  for (const s of [-2, 0, 0.75, 1, 1.25, 4]) {
    await setRange(lab.getByRole('slider'), s);
    const output = 2 * s - 3;
    const [inputPoint, outputPoint, targetPoint] = await lab.locator('svg circle').evaluateAll(nodes =>
      nodes.map(el => [el.cx.baseVal.value, el.cy.baseVal.value]));
    const readings = await lab.locator('dd').allTextContents();
    check('重画后恰好反向的箭头 · ' + s,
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

  check('压到横轴时图名说明线段', (await lab.locator('svg').getAttribute('aria-label')).includes('线段'));
  async function checkSigns(panel, name) {
    const sliders = panel.getByRole('slider');
    const first = await sliders.count() - 3;
    for (const [a,d,b,sign] of [[2,.1,.45,-1],[2.1,.1,.45,1],[1,1,1,0]]) {
      for (const [i, x] of [a,d,b].entries()) await setRange(sliders.nth(first+i), x);
      const value = Number((await panel.locator('dd').nth(1).innerText()).replaceAll('−', '-'));
      check(name + ' 小特征值符号 ' + sign, Math.sign(value) === sign);
    }
  }
  await checkSigns(lab, '特征方向');

  lab = await openExperiment('/book/core/10/05/', 'balance-step-title');
  await lab.getByRole('button', {name:'再走一步'}).click();
  check('等份出发一步后甲占 55%', await lab.getByRole('status').locator('b').first().innerText()==='55%');
  await lab.getByRole('button',{name:'平稳分布'}).click();
  await setRange(lab.getByRole('slider').last(),12);
  check('两边转出相同份额，分布保持不变', await lab.getByRole('status').locator('b').last().innerText()==='0' &&
    (await lab.locator('svg text').allTextContents()).filter(t=>t.endsWith('　6.667%')).length===2);

  lab = await openExperiment('/book/core/10/04/', 'eigen-merge-title');
  for (const s of [1, 0.6, 0.01, 0]) {
    await setRange(lab.getByRole('slider'), s);
    const lines = await lab.locator('svg line').evaluateAll(nodes => nodes.map(n=>n.y2.baseVal.value));
    const read = await lab.locator('dd').allTextContents();
    const fields = read[0].match(/-?\d+(?:\.\d+)?/g)?.map(Number);
    check('矩阵元素 · '+s, fields?.join() === [2,1,Number((s*s).toFixed(4)),2].join());
    check('矩阵方括号 · '+s, /^\[[^\]]+\] 和 \[[^\]]+\]$/.test(read[0]));
    check('特征直线随参数合并 · ' + s,
      read[1] === (s ? (2+s) + '，' + (2-s) : '2（二重根）') && read[2] === (s ? '两条直线' : '仅横轴') &&
      read[3] === '(1, 0)' && read[4] === '(0, '+Number((s*s).toFixed(4))+')' &&
      lines.length === (s ? 2 : 1) && Math.abs(lines[0]+129*s)<1e-4 && (!s || Math.abs(lines[1]-129*s)<1e-4));
  }
  await lab.getByRole('button', {name:'换成 2I'}).click();
  const scalarRows = await lab.locator('dd').allTextContents();
  check('标量矩阵元素', scalarRows[0].match(/\d+/g)?.join() === '2,0,0,2');
  check('二重根保留整个平面', scalarRows.slice(1).join('|') === '2（二重根）|整个平面|(0, 0)|(0, 0)');
  await lab.getByRole('button', {name:'几乎重合'}).click();
  check('从标量矩阵回到独立特征方向', (await lab.locator('dd').nth(2).innerText()) === '两条直线');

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

  lab = await openExperiment('/book/core/11/01/', 'principal-axes-title');
  for (const [name,b] of [['甲单',1],['乙单',2],['丙单',2.25]]) {
    await lab.getByRole('button',{name,exact:true}).click();
    for (const action of [0, -45, 31.7, '最高分','最低分']) {
      if (typeof action==='number') await setRange(lab.getByRole('slider'),action);
      else await lab.getByRole('button',{name:action,exact:true}).click();
      const theta = typeof action==='number' ? action*Math.PI/180 : Math.atan2(2*b,3)/2 - (action==='最低分'?Math.PI/2:0);
      const c=Math.cos(theta), s=Math.sin(theta);
      const q=4*c*c+2*b*c*s+s*s, h=4*s*s-2*b*c*s+c*c, off=b*Math.cos(2*theta)-1.5*Math.sin(2*theta);
      const readings=(await lab.locator('dd').allTextContents()).map(x=>Number(x.replace('−','-')));
      const points=await lab.locator('svg circle').evaluateAll(els=>els.slice(1).map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
      check('正交特征轴 · '+name+' '+action,[q,h,2*off,off].every((x,i)=>Math.abs(readings[i]-x)<0.00006) &&
        Math.abs(points[0][0]-71*c)<0.001 && Math.abs(points[1][0]+71*s)<0.001 &&
        Math.abs(points[2][1]-(173-26*q))<0.001 && (typeof action==='number'||readings[2]===0));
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

  check('负得分不可达', (await lab.innerText()).includes('−1 不可达'));
  const quadSliders = lab.getByRole('slider');
  for (const params of [[1,1,1.05],[1,0,.15]]) {
    for (const [i,x] of params.entries()) await setRange(quadSliders.nth(i), x);
    check('负等值线在框外 ' + params, (await lab.innerText()).includes('−1 可达，等值线在画框外'));
    await lab.getByText('缩放到可见范围').click();
    check('负等值线回到画框 ' + params, await contours.last().evaluate(path => {
      const r = path.ownerSVGElement.viewBox.baseVal;
      for (let i = 0; i < 500; i++) {
        const p = path.getPointAtLength(i * path.getTotalLength() / 500);
        if (p.x > 0 && p.y > 0 && p.x < r.width && p.y < r.height) return true;
      }
      return false;
    }));
    await lab.getByText('恢复原比例').click();
  }
  await checkSigns(lab, '二次型');

  await page.goto(base + '/book/labs/svd/');
  lab = page.locator('[aria-labelledby="svd-lab-title"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({ state: 'attached' });
  await lab.getByRole('button',{name:'遮住新图'}).click();
  check('两幅图有相同的三次长度读数，看不到输出方向',
    (await lab.locator('tbody td').allTextContents()).join('|') === '√5|√5|√5|√5|2√2|2√2' &&
    await lab.locator('.svd-pairs').count() === 0);
  await lab.getByRole('button',{name:'揭开乙图'}).click();
  check('揭开乙图后短轴上的箭头向下', (await lab.locator('.svd-pairs').innerText()).includes('沿（0，−1）'));
  for (const [preset, major, minor] of [
    ['书中矩阵','沿（1，0）','沿（0，1）'],
    ['新图上下翻面','沿（1，0）','沿（0，−1）'],
    ['新图逆时针转 90°','沿（0，1）','沿（−1，0）'],
    ['只留水平输出','沿（1，0）','落到原点'],
  ]) {
    await lab.getByRole('button',{name:preset,exact:true}).click();
    const [long,short] = await lab.locator('.svd-pairs > div').allTextContents();
    check('单位圆上两个输入与输出配对 · '+preset,
      long.includes('v₁（0.707，0.707）') && long.includes(major) &&
      short.includes('v₂（0.707，−0.707）') && short.includes(minor) &&
      (await lab.locator('dd').allTextContents()).join(',') ===
        (minor==='落到原点' ? '2.828,0,1,∞' : '2.828,1.414,2,2'));
  }
  await lab.getByRole('button', { name: '竖直翻转' }).click();
  check('反射的两个奇异值均为一', (await lab.locator('dd').allTextContents()).join(',') === '1,1,2,1');
  await lab.getByRole('button', { name: '秩 1' }).click();
  check('线段的短半轴为零', (await lab.locator('dd').allTextContents()).join(',') === '2,0,1,∞');
  await lab.getByRole('button', { name: '零矩阵' }).click();
  check('零矩阵退化成一个点', (await lab.locator('dd').allTextContents()).join(',') === '0,0,0,∞' && (await lab.locator('.svd-note').innerText()).includes('原点'));

  const imageName = () => lab.locator('svg').getAttribute('aria-label');
  check('零矩阵图名', (await imageName()).includes('原点'));
  for (const [i,x] of ['-2','-2','-1','-1.5'].entries()) {
    await lab.getByRole('button',{name:'书中矩阵'}).click();
    const cell = lab.locator('input').nth(i);
    await cell.press('Control+a');
    await cell.pressSequentially(x);
    await cell.press('Tab');
    check('保留矩阵负号 ' + i, await cell.inputValue() === x);
    if (!i) {
      const read = () => lab.locator('dd').allTextContents().then(v => v.join());
      check('逐键输入退化', await read() === '3.162,0,1,∞' && (await imageName()).includes('线段'));
      await lab.getByRole('button',{name:'书中矩阵'}).click();
      check('恢复椭圆图名', (await imageName()).includes('椭圆'));
      await cell.fill('-2');
      check('直接填入退化', await read() === '3.162,0,1,∞');
    }
  }

  lab = await openExperiment('/book/topics/c/01/02/', 'gradient-direction-title');
  for(const [dir,vx,vy,t] of [
    ['沿切线',3,-8,0.4], ['沿切线',3,-8,0.2], ['沿 x 轴',1,0,0.5],
    ['沿对角线',1,1,0.1], ['沿梯度',8,3,0.55], ['沿负梯度',-8,-3,0.05],
  ]) {
    await lab.getByRole('button',{name:dir,exact:true}).click();
    await setRange(lab.getByRole('slider'),t);
    const length=Math.hypot(vx,vy), dx=t*vx/length, dy=t*vy/length;
    const slope=(8*vx+3*vy)/length, remainder=dx*dx+3*dx*dy;
    const fields=(await lab.locator('dd').allTextContents()).map(s=>Number(s.replace('−','-')));
    const dot=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('等值线与切线 '+[dir,t], [slope,t*slope,t*slope+remainder,remainder].every((v,i)=>Math.abs(fields[i]-v)<0.000001) &&
      Math.abs(dot[0]-202-264*dx)<0.001 && Math.abs(dot[1]-193+264*dy)<0.001);
  }
  lab = await openExperiment('/book/topics/c/01/05/', 'recipe-cost-title');
  for(const [label,price,link] of [['乙厂领甲 A₁₂',300,2/9],['甲厂领乙 A₂₁',1800,2/3]]) {
    await lab.getByRole('button',{name:label,exact:true}).click();
    for(const h of [0.01,0.005,0,-0.01,-0.05,0.05]) {
      await setRange(lab.getByRole('slider'),h);
      const [x,y,pred,actual]=(await lab.locator('dd').allTextContents()).map(s=>Number(s.replace('−','-')));
      const gaps=(await lab.locator('tbody tr td:last-child').allTextContents()).map(s=>Number(s.replace('−','-')));
      const a=price===300?0.3+h:0.3, b=price===300?0.1:0.1+h;
      check('配方重算与近似 '+[label,h],Math.abs(0.8*x-a*y-65)<0.000001 &&
        Math.abs(0.6*y-b*x-20)<0.000001 && Math.abs(pred-price*h)<0.000001 &&
        Math.abs(actual-price*h/(1-link*h))<0.000001 && [h,h/2,h/4].every((t,i)=>
          Math.abs(gaps[i]-price*link*t*t/(1-link*t))<0.000001));
    }
  }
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

  lab = await openExperiment('/book/topics/b/05/02/', 'supply-layers-title');
  for (const [label,depth,expected] of [
    ['六箱',0,'6，6|3，3|6，6|12，12'],
    ['六箱',1,'9，9|1.5，1.5|3，3|12，12'],
    ['五箱',2,'8.75，8.75|0.625，0.625|1.25，1.25|10，10'],
    ['末箱换货',1,'8.1，10.3|1.61，1.63|3.2333，3.2556|11.3333，13.5556'],
  ]) {
    await lab.getByRole('button',{name:label,exact:true}).click();
    await setRange(lab.getByRole('slider'),depth);
    const amounts=(await lab.locator('dd').allTextContents()).join('|');
    const widthB=await lab.locator('svg > g').nth(1).locator('rect').first().evaluate(el=>el.width.baseVal.value);
    check('补产层次与乙厂总产量 '+[label,depth],amounts===expected &&
      Math.abs(widthB/24-Number(expected.split('，').pop()))<0.0001);
  }
  lab = await openExperiment('/book/topics/b/05/03/', 'project-schedule-title');
  for (const [label,delay,expected] of [
    ['两班并行',0,'3|5|5|6 天'],['两班并行',2,'5|5|5|6 天'],['两班并行',3,'6|5|6|7 天'],
    ['一班先做 B',null,'3|6|6|7 天'],['一班先做 C',null,'6|5|6|7 天'],
  ]) {
    await lab.getByRole('button',{name:label,exact:true}).click();
    if(delay!==null)await setRange(lab.getByRole('slider'),delay);
    const times=(await lab.locator('dd').allTextContents()).join('|');
    const startD=await lab.locator('svg rect').nth(3).evaluate(el=>el.x.baseVal.value);
    check('人员与工期 '+[label,delay],times===expected && startD===30+44*Number(expected.split('|')[2]));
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
      && await lab.locator('caption').innerText() === (order === '甲乙各一单位' ? '六箱共交甲 6 单位、乙 6 单位' : '六箱共交甲 5 单位、乙 7 单位')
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
      (await lab.locator('dd').allTextContents()).join('|') === expected &&
      (await lab.innerText()).includes(arrival===20 ? '小车不必等货' : '小车要等货 1 拍'));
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
  lab = await openExperiment('/book/topics/b/04/02/', 'conjugate-title');
  for(const [input,method,sum,value] of [
    ['x = u','直接相乘','0','0'], ['x = u','模板取共轭','2','1'],
    ['x = (1, −i)','模板取共轭','0','0'], ['x = (1, −i)','直接相乘','2','1'],
    ['x = iu','模板取共轭','2i','i'], ['x = iu','直接相乘','0','0']
  ]){
    for(const name of [input,method]) await lab.getByRole('button',{name,exact:true}).click();
    const markers = await lab.locator('svg g path[fill="var(--orange)"]').count();
    check('复投影 '+input+' '+method,(await lab.locator('dd').allTextContents()).join('|')===sum+'|'+value &&
      markers===(sum==='0'?0:1));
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
  await lab.getByRole('button',{name:'周期边界',exact:true}).click();
  for(const [source,weights,reading,gain] of [
    ['(4, 1, 3, 2)','等权平均','(3, 2.5, 2, 2.5)','0'],
    ['(5, 0, 4, 1)','等权平均','(3, 2.5, 2, 2.5)','0'],
    ['(5, 0, 4, 1)','略偏当前项','(3.04, 2.45, 2.04, 2.47)','0.02'],
    ['(4, 1, 3, 2)','略偏当前项','(3.02, 2.47, 2.02, 2.49)','0.02'],
    ['(4, 1, 3, 2)','相邻差分','(2, −3, 2, −1)','2']
  ]){
    for(const name of [source,weights]) await lab.getByRole('button',{name,exact:true}).click();
    const fields=await lab.locator('dd').allTextContents();
    check('循环卷积与交替倍率 '+[source,weights],fields[0]===reading && fields[2]===gain);
  }
  lab = await openExperiment('/book/topics/b/04/06/', 'window-spectrum-title');
  for (const [wave,a,b] of [['余弦起步','0.6336','0.6397'],['正弦起步','0.6397','0.6336']]) {
    for(const name of ['实录 1 秒','矩形窗',wave]) await lab.getByRole('button',{name,exact:true}).click();
    for(const [hz,value] of [[50,a],[51,b]]) {
      await setRange(lab.getByRole('slider'),hz);
      check('半格频率的起点 · '+wave+hz,await lab.locator('dd').nth(3).innerText()===value);
    }
  }
  let oneSecondCurve;
  for(const [record,windowName,hz,expected,dots] of [
    ['实录 1 秒','矩形窗',50,'1|50|1000|0.6397',10],
    ['实录 1 秒','矩形窗',51,'1|51|1000|0.6336',10],
    ['1 秒补到 4000 点','矩形窗',50.5,'0.25|202|1000|1.0000',37],
    ['1 秒补到 4000 点','矩形窗',49.5,'0.25|198|1000|0.0000',37],
    ['1 秒补到 4000 点','矩形窗',48,'0.25|192|1000|0.1304',37],
    ['1 秒补到 4000 点','汉恩窗',48,'0.25|192|499.5|0.0243',37],
    ['1 秒补到 4000 点','汉恩窗',49.5,'0.25|198|499.5|0.5008',37],
    ['实录 2 秒','矩形窗',50.5,'0.5|101|2000|1.0000',19],
    ['实录 2 秒','矩形窗',50,'0.5|100|2000|0.0000',19],
    ['实录 2 秒','汉恩窗',50,'0.5|100|999.5|0.5004',19]
  ]){
    for(const name of [record,windowName])await lab.getByRole('button',{name,exact:true}).click();
    await setRange(lab.getByRole('slider'),hz);
    const curve=await lab.locator('svg polyline').getAttribute('points');
    if(!oneSecondCurve)oneSecondCurve=curve;
    const mark=await lab.locator('svg circle[fill="none"]').evaluate(c=>[c.cx.baseVal.value,c.cy.baseVal.value]);
    const fields=(await lab.locator('dd').allTextContents()).join('|');
    check('观察窗与真实样本数 '+[record,windowName,hz],fields===expected &&
      await lab.locator('svg circle').count()===dots+1 &&
      (curve===oneSecondCurve)===(windowName==='矩形窗' && record!=='实录 2 秒') &&
      mark[0]===49+(hz-46)*36 && Math.abs(mark[1]-(212-166*Number(expected.split('|')[3])))<0.01,fields);
  }

  lab = await openExperiment('/book/topics/c/02/02/', 'curvature-step-title');
  for(const [step,k] of [['0.05',1],['0.08',2],['0.10',3],['0.12',4]]) {
    await lab.getByRole('button',{name:step,exact:true}).click();
    await setRange(lab.getByRole('slider'),k);
    const p=1-2*Number(step), q=1-20*Number(step), x=p**k, y=q**k;
    const values=(await lab.locator('dd').allTextContents()).map(v=>Number(v.replace('−','-')));
    const marks=await lab.locator('svg g rect').evaluateAll(elements=>elements.map(el=>el.y.baseVal.value+6));
    check('曲率与步长 '+[step,k], [p,q,x,y,x*x+10*y*y].every((v,i)=>Math.abs(values[i]-v)<0.000001) &&
      Math.abs(marks[k]-172+34*y)<0.001);
  }
  lab = await openExperiment('/book/topics/c/02/03/', 'shared-measure-title');
  for(const [mode,a,b] of [['只改方板',1,0],['只改长板',0,1],['同向联动',1,1],['反向联动',1,-1]]) {
    await lab.getByRole('button',{name:mode,exact:true}).click();
    for(const t of [0.1,-0.02]){
      await setRange(lab.getByRole('slider'),t);
      const fields=(await lab.locator('dd').allTextContents()).map(v=>Number(v.replace('−','-')));
      const expected=(4*a+6*b)*t;
      check('共享尺寸 '+[mode,t], [2+t*a,2+t*b,expected,expected+a*a*t*t].every((v,i)=>Math.abs(v-fields[i])<0.000001) &&
        await lab.locator('svg rect').count()===(a*b===0?5:4));
    }
  }
  lab = await openExperiment('/book/topics/c/02/06/', 'network-step-title');
  for(const step of ['0.00','0.01','0.02','0.10','0.20']){
    await lab.getByRole('button',{name:step,exact:true}).click();
    const fields=(await lab.locator('dd').allTextContents()).map(v=>Number(v.replace('−','-')));
    const eta=Number(step), p=12-488*eta+3840*eta*eta;
    const dot=await lab.locator('svg circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('两层同时更新 '+step,[p,p-4,32,(p-4)**2/2].every((v,i)=>Math.abs(v-fields[i])<0.000001) &&
      Math.abs(dot[0]-45-1640*eta)<0.001 && Math.abs(dot[1]-231+2.8*p)<0.001);
  }
  for (const [eta, difference] of [[0.02,'1.536'], [0.01,'0.384'], [0.005,'0.096']]) {
    await setRange(lab.getByRole('slider'),eta);
    check('步长减半，线性预报和实际输出之差变为四分之一 · '+eta,(await lab.innerText()).includes(difference));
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
    ['0', '5', 0.1, [0, 0.01, 0.01, 0.5, 0.46, -0.04]],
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
    const scale = Number(await lab.locator('svg').getAttribute('data-scale'));
    check('两批板材面积的预测与实算 · '+point+' / '+direction+' / '+step,
      cells.join() === expected.join() && circles.length===2 && lines.length===2 &&
      scale===(point==='1' && direction==='3' ? 2000 : 110) &&
      circles.every((x,i) => Math.abs(x-275-scale*expected[3*i]) < 0.001)
      && lines.every((x,i) => Math.abs(x-275-scale*expected[3*i+1]) < 0.001));
    if(point==='1' && direction==='3' && step===0.1) {
      const sizeNote=lab.locator('.svd-note').first();
      const forward=await sizeNote.innerText();
      await lab.getByRole('button',{name:'反向走同样远'}).click();
      const backward=await sizeNote.innerText();
      check('沿一阶变化为零的方向正反各走一步，两张图纸用料相同',
        forward.includes('(1.1, 1.8)') && backward.includes('(0.9, 2.2)') &&
        [forward,backward].every(t=>t.includes('(3.01, 1.98)')) && await lab.getByRole('slider').inputValue()==='-0.1');
    }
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

  lab = await openExperiment('/book/topics/c/03/02/', 'tangent-projection-title');
  for (const x of [1,1.8,-1,0,-2,2]) {
    await setRange(lab.getByRole('slider'),x);
    const [h,t,gap,start,forecast,actual] = (await lab.locator('dd').allTextContents()).map(s=>Number(s.replace('−','-')));
    const [[u,p],[v,y]] = await lab.locator('svg circle').evaluateAll(els=>els.map(el=>[(el.cx.baseVal.value-206)/67,(366-el.cy.baseVal.value)/67]));
    const loss = (a,b)=>((a-1)**2+(b-3)**2)/2;
    check('切线正交、纵向差和损失 '+x, Math.abs((u-1)+2*x*(p-3))<1e-6 && Math.abs(v-u)<1e-6 &&
      Math.abs(p-x*x-2*x*(u-x))<1e-6 && Math.abs(y-v*v)<1e-6 &&
      Math.abs(h-(u-x))<1e-5 && Math.abs(t-v)<1e-5 && Math.abs(gap-y+p)<1e-5 &&
      Math.abs(start-loss(x,x*x))<1e-5 && Math.abs(forecast-loss(u,p))<1e-5 && Math.abs(actual-loss(v,y))<1e-5);
  }

  lab = await openExperiment('/book/topics/c/03/04/', 'trust-disk-title');
  for (const percent of [10,20,40,80,100,120]) {
    await setRange(lab.getByRole('slider'),percent);
    const [radius,mu,,,ray,best] = (await lab.locator('dd').allTextContents()).map(Number);
    const [a,b] = await lab.locator('svg > circle').evaluate(el=>[(el.cx.baseVal.value-38)/131,(365-el.cy.baseVal.value)/131]);
    const s=Math.min(1,percent/100);
    check('信赖域半径与最优性 '+percent+'%', Math.abs(radius-Math.sqrt(5)*percent/100)<1e-5 &&
      Math.abs(Math.hypot(a,b)-Math.sqrt(5)*s)<1e-6 && mu>=0 && (s<1 || mu===0) &&
      Math.abs((1+mu)*a-2)<2e-5 && Math.abs((16+mu)*b-16)<2e-5 &&
      Math.abs(ray-10*(1-s)**2)<1e-5 && Math.abs(best-((a-2)**2+16*(b-1)**2)/2)<1e-5 && best<=ray);
  }

  lab = await openExperiment('/book/topics/c/03/06/', 'residual-audit-title');
  check('第一段动画打开就能比较末帧与实测值',
    await lab.getByRole('slider').inputValue()==='3' && await lab.locator('svg rect').count()===4 &&
    (await lab.locator('dd').allTextContents())[3]==='0.2409' && (await lab.locator('svg').textContent()).includes('检验'));
  for (const [mode,k,a,b,last,loss] of [
    ['四帧都用',0,2,0.4,6.640234,1.02745655],['四帧都用',1,2.031716,0.459075,8.053493,0.01246515],
    ['四帧都用',3,2.040591,0.452214,7.923893,0.00285806],['只用前三帧',3,2.002877,0.467439,8.140899,0.00001128],
    ['只用前三帧',2,2.002865,0.467461,8.141406,0.00001130],['只用前三帧',1,1.99949,0.472996,8.263768,0.00125989],
  ]) {
    await lab.getByRole('button',{name:mode}).click();
    await setRange(lab.getByRole('slider'),k);
    const vals=(await lab.locator('dd').allTextContents()).map(s=>Number(s.replace('−','-')));
    const bars=await lab.locator('svg rect').evaluateAll(els=>els.map(el=>el.height.baseVal.value));
    check('留出检验 '+mode+' 第 '+k+' 轮', [a,b,last,last-7.9,loss].every((v,i)=>Math.abs(vals[i]-v)<(i===4?1e-8:1e-5)) &&
      bars.length===4 && Math.abs(bars[3]-104*Math.abs(last-7.9)/[1.4,0.4,0.3,0.3][k])<0.001);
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
    const frame = await lab.locator('svg rect[stroke-dasharray]').last().evaluate(r => r.width.baseVal.value / 8);
    check('末帧虚线框与预测边长一致 · ' + [q, mode], Math.abs(frame-end)<0.00001);
    check('初始边长与投影 · ' + [q, mode], Math.abs(first-start)<0.00001 &&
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
    if(x===-2) check('方程的负根不能充当边长', (await lab.innerText()).includes('正边长 2 米') && !(await lab.innerText()).includes('达到目标'));
  }

  lab = await openExperiment('/book/topics/c/03/03/', 'damped-trial-title');
  const acceptStep=lab.getByRole('button',{name:'接受这一步',exact:true});
  check('拒绝的试算不能当作新起点',await acceptStep.isDisabled());
  await setRange(lab.getByRole('slider').last(),3);
  for (const x of [1.4375,1.9309552704576975]) {
    await acceptStep.click();
    const start=Number(await lab.getByRole('slider').first().inputValue());
    check('按未舍入的起点重画切线 '+x,Math.abs(start-x)<1e-12 &&
      Math.abs(Number(await lab.locator('dd').nth(5).innerText())-2*x)<1e-6 && await lab.getByRole('slider').last().inputValue()==='3');
  }
  await lab.getByRole('button',{name:'复位',exact:true}).click();
  for (const [x, mu, predicted, actual, ratio, decision] of [
    [0.5,0,7.03125,-91.845703125,-13.0625,'拒绝'],[0.5,3,3.076171875,5.161857605,1.67801339,'接受'],
    [1,2,4,4.5,1.125,'接受'],[0,0,0,0,null,'切线水平'],[0,12,0,0,null,'切线水平'],[2,0,0,0,null,'达到目标'],
    [-2,0,0,0,null,'正边长 2 米'],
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

  lab = await openExperiment('/book/topics/c/04/03/', 'axis-circle-title');
  for (const [name,deg,radius,beta,expected] of [
    ['书的斜轴',0,Math.sqrt(2/3),0,[1,0,0]],['书的斜轴',60,Math.sqrt(2/3),Math.acos(2/3)*180/Math.PI,[2/3,1/3,2/3]],
    ['书的斜轴',120,Math.sqrt(2/3),90,[0,0,1]],['竖轴',90,1,90,[0,1,0]],['沿箭头的轴',180,0,0,[1,0,0]],
  ]) {
    await lab.getByRole('button',{name,exact:true}).click();
    await setRange(lab.getByRole('slider'),deg);
    const fields=await lab.locator('dd').allTextContents();
    const coords=fields[3].slice(1,-1).split(', ').map(v=>Number(v.replace('−','-')));
    const [x,y]=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('绕轴转角与首尾夹角 '+name+' '+deg, Math.abs(Number(fields[1])-radius)<1e-4 &&
      Math.abs(parseFloat(fields[2])-beta)<1e-4 && coords.every((v,i)=>Math.abs(v-expected[i])<1e-4) &&
      Math.abs(x-207-150*radius*Math.cos(deg*Math.PI/180))<0.001 && Math.abs(193-y-150*radius*Math.sin(deg*Math.PI/180))<0.001);
  }

  lab = await openExperiment('/book/topics/c/04/04/', 'half-angle-title');
  for (const deg of [0,90,180,360,450,720]) {
    await setRange(lab.getByRole('slider'),deg);
    const [q,v]=(await lab.locator('dd').allTextContents()).map(t=>t.slice(1,-1).split(', ').map(x=>Number(x.replace('−','-'))));
    const alpha=deg*Math.PI/360;
    const tips=await lab.locator('svg line').evaluateAll(els=>els.map(el=>[el.x2.baseVal.value,el.y2.baseVal.value]));
    check('半角双覆盖 '+deg, Math.abs(q[0]-Math.cos(alpha))<1e-4 && Math.abs(q[3]-Math.sin(alpha))<1e-4 &&
      Math.abs(v[0]-Math.cos(2*alpha))<1e-4 && Math.abs(v[1]-Math.sin(2*alpha))<1e-4 &&
      tips.length===2 && tips.every(([x,y],i)=>Math.abs(x-109-212*i-83*Math.cos((1+i)*alpha))<0.001 &&
        Math.abs(y-137+83*Math.sin((1+i)*alpha))<0.001));
  }

  lab = await openExperiment('/book/topics/c/04/06/', 'mount-axis-title');
  for (const [mode,deg,expected] of [
    ['只测 x 轴',-90,'未测'],['再测一次 x 轴',0,0],['再测一次 x 轴',-90,0],
    ['改测 y 轴',-90,2],['改测 y 轴',30,1],['改测 y 轴',90,0],['改测 y 轴',180,Math.SQRT2],
  ]) {
    await lab.getByRole('button',{name:mode,exact:true}).click();
    await setRange(lab.getByRole('slider'),deg);
    const fields=await lab.locator('dd').allTextContents();
    const [x,y]=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('手眼标定 '+mode+' '+deg, fields[1]==='0' && (expected==='未测'?fields[2]===expected:Math.abs(Number(fields[2])-expected)<1e-4) &&
      Math.abs(x-204-141*Math.cos(deg*Math.PI/180))<0.001 && Math.abs(y-194+141*Math.sin(deg*Math.PI/180))<0.001 &&
      await lab.locator('svg line').count()===(mode==='改测 y 轴'?2:1));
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
    ['先 z 后 x', '第二步后', 'room', 'z', '(0, −1, 0)', '(1, 0, 0)'],
    ['先 x 后 z', '第二步后', 'room', 'z', '(1, 0, 0)', '(0, 0, 1)'],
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

  lab = await openExperiment('/book/topics/c/05/04/', 'turning-path-title');
  check('弯道先看半程',(await lab.locator('.turning-road-gauges b').allTextContents()).join('|')==='50 米|48.72 米|45°');
  for (const [angle,n,x,y,u,v] of [
    [90,1,1,0,2/Math.PI,2/Math.PI],[90,2,0.853553,0.353553,2/Math.PI,2/Math.PI],
    [90,4,0.753417,0.503417,2/Math.PI,2/Math.PI],[90,128,0.640518,0.632706,2/Math.PI,2/Math.PI],
    [0,4,1,0,1,0],[180,2,0.5,0.5,0,2/Math.PI],[360,1,1,0,0,0],[360,8,0,0,0,0],
  ]) {
    await lab.getByRole('button',{name:n+' 段',exact:true}).click();
    await setRange(lab.getByRole('slider'),angle);
    const values=(await lab.locator('dd').allTextContents()).flatMap(t=>t.replace(/[()]/g,'').split(', ').map(z=>Number(z.replace('−','-'))));
    const [steps,arc]=await lab.locator('svg polyline').evaluateAll(els=>els.map(el=>{
      const p=el.points.getItem(el.points.numberOfItems-1);
      return [el.points.numberOfItems,p.x,p.y];
    }));
    check('累计指令与净位移 '+[angle,n], [x,y,u,v,Math.hypot(x-u,y-v),Math.hypot(u,v)].every((z,i)=>Math.abs(values[i]-z)<1e-5)
      && steps[0]===n+1 && Math.abs(steps[1]-114-252*x)<0.001 && Math.abs(steps[2]-267+252*y)<0.001
      && Math.abs(arc[1]-114-252*u)<0.001 && Math.abs(arc[2]-267+252*v)<0.001);
  }

  await setRange(lab.getByRole('slider'),90);
  for (const [name,distance] of [['50 米','48.72 米'],['终点','90.03 米']]) {
    await lab.getByRole('button',{name,exact:true}).click();
    check('弯道上距起点的直线距离 · '+name,await lab.locator('.turning-road-gauges b').nth(1).innerText()===distance);
  }
  await setRange(lab.getByRole('slider'),360);
  check('整圈回到起点',await lab.locator('.turning-road-gauges b').nth(1).innerText()==='0.00 米');

  lab = await openExperiment('/book/topics/c/05/05/', 'origin-speed-title');
  for (const [name,offset,rate,x,y] of [
    ['基座原点 O',2,1,0,0],['光心 C',2,1,2,0],['机身标记 P',2,1,2,1],
    ['基座原点 O',3,-1,0,0],['光心 C',0,-1,0,0],['机身标记 P',0.5,-1,0.5,1],
  ]) {
    await lab.getByRole('button',{name,exact:true}).click();
    await lab.getByRole('button',{name:(rate===1?'正转':'反转')+' 1 rad/s',exact:true}).click();
    await setRange(lab.getByRole('slider'),offset);
    const values=(await lab.locator('dd').allTextContents()).flatMap(t=>t.slice(1,-1).split(', ').map(z=>Number(z.replace('−','-'))));
    const ring=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('空间速度与光心速度 '+[name,offset,rate], values.join() === [-rate*y,rate*x,0,-rate*offset,-rate*y,rate*(x-offset)].join()
      && ring[0]===72+89*x && ring[1]===173-89*y);
  }

  await setRange(lab.getByRole('slider'),2);
  for (const name of ['正转 1 rad/s','转过 30°','标记点 A']) await lab.getByRole('button',{name,exact:true}).click();
  check('标记点跟着透明片转动',await lab.locator('dd').last().innerText()==='(1, −1.732)' && (await lab.innerText()).includes('相机轴 (−2, 0)'));
  const markerPosition=()=>lab.locator('svg circle').last().evaluate(c=>[c.cx.baseVal.value,c.cy.baseVal.value].join(','));
  const atThirty=await markerPosition();
  await lab.getByRole('button',{name:'反转 1 rad/s',exact:true}).click();
  check('相机原地反转，标记位置不动而速度反号',await markerPosition()===atThirty &&
    await lab.locator('dd').last().innerText()==='(−1, 1.732)' && (await lab.innerText()).includes('相机轴 (2, 0)'));
  await lab.getByRole('button',{name:'转过 −30°',exact:true}).click();
  check('切换姿态后标记点才移动',await markerPosition()!==atThirty && await lab.locator('dd').last().innerText()==='(1, 1.732)');
  for(const name of ['转过 30°','正转 1 rad/s']) await lab.getByRole('button',{name,exact:true}).click();
  await setRange(lab.getByRole('slider'),1);
  check('改变光心位置后重新标记起步时盖住十字的点',await lab.locator('dd').last().innerText()==='(0.5, −0.866)' &&
    (await lab.innerText()).includes('相机轴 (−1, 0)') && (await lab.innerText()).includes('重新标出 A'));
  await setRange(lab.getByRole('slider'),2);
  await lab.getByRole('button',{name:'基座原点 O',exact:true}).click();
  check('十字处经过了另一个点',await lab.locator('dd').last().innerText()==='(0, −2)');

  lab = await openExperiment('/book/topics/c/05/06/', 'ruler-motion-title');
  {
    const middle = lab.locator('[data-middle]');
    check('直尺初始留出中点供预测',await middle.count()===0);
    await lab.getByRole('button',{name:'标出中点'}).click();
    for (const [mode,upper,lower,mid] of [
      ['只平移','向右 1 cm','向右 1 cm','向右 1 cm'],
      ['只转动','向左 3 cm','向右 3 cm','左右没动'],
      ['平移和转动','向左 2 cm','向右 4 cm','向右 1 cm'],
    ]) {
      await lab.getByRole('button',{name:mode,exact:true}).click();
      const values=await lab.getByRole('status').locator('b').allTextContents();
      check('直尺两端与中点 · '+mode,values.join('|')===[upper,lower,mid].join('|'));
    }
    for (const [shift,deg] of [[-2,-45],[0,0],[0.5,20],[2,45]]) {
      await setRange(lab.getByRole('slider').first(),shift);
      await setRange(lab.getByRole('slider').last(),deg);
      const endpoints=await lab.locator('svg > g').evaluateAll(groups=>groups.slice(1,3).map(g=>{
        const p=g.querySelector('circle, rect');
        return p.tagName==='circle'?p.cx.baseVal.value:p.x.baseVal.value+p.width.baseVal.value/2;
      }));
      const dx=6*Math.sin(deg*Math.PI/180);
      check('直尺端点的水平投影 · '+[shift,deg],endpoints.length===2 && endpoints.every((x,i)=>
        Math.abs((x-184)/23-(shift+(i===0?-dx:dx)))<1e-5));
    }
  }

  lab = await openExperiment('/book/topics/c/05/06/', 'marker-shift-title');
  for (const [mode,d,dx,dy,error] of [
    ['相机系右乘',100,1,2,0],['基座系左乘',100,1,2,0],['基座系左乘',0,1,2,0],
    ['相机系右乘',50,1,2,0],['右乘时照抄平移列',100,0.982496,2.008625,0.019513],
    ['左乘时漏掉原点偏移',150,0.286673,3.739148,1.879753],
  ]) {
    await lab.getByRole('button',{name:mode,exact:true}).click();
    await setRange(lab.getByRole('slider'),d);
    const values=(await lab.locator('dd').allTextContents()).flatMap(t=>t.replace(/[()]/g,'').split(', ').map(z=>Number(z.replace('−','-'))));
    const a=d*Math.sin(Math.PI/180), b=d*(Math.cos(Math.PI/180)-1);
    const marks=await lab.locator('svg g circle').evaluateAll(els=>els.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]));
    if (mode === '相机系右乘') check('标记间距改变水平移动的方向 · '+d,
      (await lab.innerText()).includes(d === 50 ? '两端都向右' : '两端分向左右'));
    check('相机修正与对称标记 '+[mode,d], [dx-a,dy+b,dx,dy,dx+a,dy-b,error].every((v,i)=>Math.abs(v-values[i])<1e-5) &&
      marks.length===3 && marks.every(([x,y],i)=>Math.abs(x-188-52*[dx-a,dx+a,dx][i])<0.001 &&
        Math.abs(y-268+52*[dy+b,dy-b,dy][i])<0.001));
  }

  await setRange(lab.getByRole('slider'),100);
  for (const name of ['从各自位置出发','右乘时照抄平移列']) await lab.getByRole('button',{name,exact:true}).click();
  check('校准误差超过 0.01 mm',(await lab.innerText()).includes('位置超差'));
  await lab.getByRole('button',{name:'0.05 mm',exact:true}).click();
  check('相同的校准误差在 0.05 mm 以内',(await lab.innerText()).includes('位置合格'));
  await setRange(lab.getByRole('slider'),0);
  check('重合的标记无法检验朝向',(await lab.innerText()).includes('朝向缺少证据'));

  lab = await openExperiment('/book/topics/c/05/', 'camera-bench-title');
  {
    const button = name=>lab.getByRole('button',{name,exact:true});
    const reading = ()=>lab.locator('[data-screen]').textContent();
    check('相机摆正时，孔在取景画面左上方', await reading()==='(−10, 20) mm');
    for (const name of ['向左','向左','向前','向前','向前','向前']) await button(name).click();
    check('摆正相机后移动六步对准',await reading()==='(0, 0) mm' && (await lab.getByRole('status').innerText()).includes('对准了'));
    await button('回到起点').click();
    await button('逆时针转 90°').click();
    check('相机转动，画面右方变成台面前方', await reading()==='(20, 10) mm');
    for (let i=0;i<2;i++) await button('向右').click();
    check('右移十毫米，纵向读数增加十', await reading()==='(20, 20) mm');
    await button('回到起点').click();
    for (let i=0;i<4;i++) await button('向前').click();
    check('向前二十毫米，第一项归零', await reading()==='(0, 10) mm');
    for (let i=0;i<2;i++) await button('向左').click();
    check('转动相机后按台面方向对准', await reading()==='(0, 0) mm');
  }
  lab = await openExperiment('/book/topics/c/05/', 'camera-sheet-title');
  for(const [point,angle,expected] of [
    ['(20, 10)',0,'(20, 10)'],['(20, 10)',90,'(−10, 20)'],['(30, 5)',90,'(−5, 30)'],
    ['(30, 5)',-90,'(5, −30)'],['(20, 10)',45,'(7.07, 21.21)'],
    ['(20, 20)',90,'(−20, 20)'],
  ]){
    await lab.getByRole('button',{name:point,exact:true}).click();
    await setRange(lab.getByRole('slider'),angle);
    check('透明纸方向换算 · '+[point,angle],await lab.locator('[data-offset]').textContent()===expected+' mm');
  }
  lab = await openExperiment('/book/topics/c/05/01/', 'camera-rulers-title');
  for (const n of [0,10,-10,5]) {
    await setRange(lab.getByRole('slider'),n);
    check('相机的两把尺 · '+n,(await lab.getByRole('status').locator('b').allTextContents()).join('|')==='20 毫米|'+(10+n)+' 毫米');
  }
  lab = await openExperiment('/book/topics/c/05/03/', 'motion-order-title');
  for (const h of [1,.5,.25,.1]){
    await setRange(lab.getByRole('slider'),h);
    const values=await lab.getByRole('status').locator('b').allTextContents();
    check('交换次序的高度差与二次项 · '+h,[h*Math.sin(h),0,Math.sin(h)/h].every((v,i)=>Math.abs(v-parseFloat(values[i]))<1e-5));
  }
  lab = await openExperiment('/book/topics/c/05/', 'pose-lab-title');
  check('相机实验以固定钢板开始',await lab.getByLabel('实验条件').inputValue()==='table');
  await lab.getByLabel('实验条件').selectOption('camera');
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

  lab = await openExperiment('/book/topics/c/06/03/', 'arm-iteration-title');
  for (const [policy,k,a,b,f,error] of [
    ['每步走满',1,-3.570470,8.326261,1,2.447176],['每步走满',6,-4.712389,10.995574,1,4.38e-9],
    ['误差不降就减半',1,-0.817618,2.231565,0.25,0.758818],['误差不降就减半',6,0,Math.PI/2,1,7.47e-12],
  ]) {
    await lab.getByRole('button',{name:policy,exact:true}).click();
    await setRange(lab.getByRole('slider'),k);
    const [angles,,fraction,cost]=await lab.locator('dd').allTextContents();
    const [u,v]=angles.slice(1,-1).split(', ').map(z=>Number(z.replace('−','-')));
    const tip=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('逆运动学回溯 '+[policy,k],Math.abs(a-u)<1e-5 && Math.abs(b-v)<1e-5 && Number(fraction)===f &&
      Math.abs(Number(cost)-error)<(k===1?1e-5:1e-10) && Math.abs(204+80*(Math.cos(a)+Math.cos(a+b))-tip[0])<0.001 &&
      Math.abs(184-80*(Math.sin(a)+Math.sin(a+b))-tip[1])<0.001);
  }

  lab = await openExperiment('/book/topics/c/06/04/', 'arm-velocity-title');
  for (const [deg,damping,direction,x,y] of [
    [0,1,'向上',0,1],[0,0.2,'向左',-1,0],[5,0.01,'向左',-1,0],[5,0.2,'向左',-1,0],
    [90,0.1,'向右',1,0],[135,0.05,'向上',0,1],[180,1,'向上',0,1],
  ]) {
    await lab.getByRole('button',{name:direction,exact:true}).click();
    await setRange(lab.getByRole('slider').first(),deg);
    await setRange(lab.getByRole('slider').last(),damping);
    const [large,small,area,length,a,b,u,v]=(await lab.locator('dd').allTextContents())
      .flatMap(t=>t.replace(/[()]/g,'').split(', ').map(z=>Number(z.replace('−','-'))));
    const r=deg*Math.PI/180,s=Math.sin(r),c=Math.cos(r);
    const tip=await lab.locator('svg circle').last().evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('速度椭圆和阻尼正规方程 '+[deg,damping,direction], Math.abs(area-s)<1e-5 && Math.abs(large*small-area)<3e-5 &&
      Math.abs(large*large+small*small-3-2*c)<4e-5 && Math.abs(length-Math.hypot(a,b))<2e-5 &&
      Math.abs(u+s*(a+b))<2e-5 && Math.abs(v-a-c*(a+b))<3e-5 &&
      Math.abs(-s*(u-x)+(1+c)*(v-y)+damping*damping*a)<3e-5 && Math.abs(-s*(u-x)+c*(v-y)+damping*damping*b)<3e-5 &&
      Math.abs(tip[0]-205-77*u)<0.001 && Math.abs(tip[1]-202+77*v)<0.001);
  }

  lab = await openExperiment('/book/topics/c/06/06/', 'pixel-motion-title');
  for(const [mode,h,u,v,pu,pv] of [
    ['只转肘',0.01,241.004983,259.005017,241,259],['只转肩',0.01,240.999983,260.005,241,260],
    ['两角同增',0.1,260.366517,252.01,260,250],['两角同增',0.524,340,260,344.719755,207.640122],
    ['只转肩',0.524,290,273.39746,292.359878,260],['只转肘',0,240,260,240,260],
  ]) {
    await lab.getByRole('button',{name:mode,exact:true}).click();
    await setRange(lab.getByRole('slider'),h);
    const values=(await lab.locator('dd').allTextContents()).flatMap(t=>t.replace(/[()]/g,'').split(', ').map(Number));
    const tip=await lab.locator('svg circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
    check('像素预报与重投影 '+[mode,h], [pu,pv,u,v,Math.hypot(pu-u,pv-v)].every((n,i)=>Math.abs(values[i]-n)<1e-4) &&
      Math.abs(tip[0]-42-3*(u-240))<0.001 && Math.abs(tip[1]-29-3*(v-200))<0.001);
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
  const tilt = lab.getByRole('button',{name:'试转肘部 5°'});
  await tilt.click();
  for (const [mode, motion] of [['肘下', '(−0.08716, −0.00381)'], ['肘上', '(−0.00381, 0.08716)']]) {
    await lab.getByRole('button', {name:mode,exact:true}).click();
    check('肘部试转保留原始指尖 · '+mode, await lab.locator('dd').first().innerText()==='(1, 1)' &&
      (await lab.locator('figcaption').innerText()).includes(motion));
  }
  await tilt.click();
  await lab.getByRole('button',{name:'两角平均'}).click();
  await lab.getByRole('checkbox').check();
  check('两圆与平均角度', await lab.locator('svg circle[r="73"]').count()===2 &&
    await lab.locator('dd').first().innerText()==='(1.41, 1.41)');
  lab = await openExperiment('/book/topics/c/06/02/', 'arm-lab-title');
  await lab.getByRole('button', {name:'伸直'}).click();
  for (const [joint, column, predicted, actual] of [
    ['0','(0, 2)','(0, 0.2)','(−0.00999, 0.19967)'], ['1','(0, 1)','(0, 0.1)','(−0.005, 0.09983)'],
  ]) {
    await lab.getByRole('combobox').selectOption(joint);
    const fields = await lab.locator('dd').allTextContents();
    check('单位杆瞬时切线与有限弧 · '+joint,fields.slice(2).join('|')===['0',column,predicted,actual].join('|'));
  }
  await lab.getByRole('button',{name:'0.05 rad',exact:true}).click();
  check('肘角减半时的二阶位移', await lab.locator('dd').last().innerText()==='(−0.00125, 0.04998)');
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

  lab = await openExperiment('/book/appendix/02/', 'reading-lab-title');
  const knobs = lab.getByRole('slider');
  const readings = () => lab.locator('dd').allTextContents();
  const original = await readings();
  await setRange(knobs.nth(1), 4);
  check('附录 · 沿核移动只改变参数和长度', (await readings()).join('|') ===
    '(3, 3, 4)|(3, 3, 3)|(−1, 0, 1)|2|5.831');
  await setRange(knobs.first(), 2);
  check('附录 · 只满足第一条读数', (await readings())[3] === '4');
  await setRange(knobs.last(), 2);
  check('附录 · 相容时实测与预测重合', (await readings())[3] === '0' &&
    await lab.locator('circle').last().getAttribute('cx') === '150');
  await setRange(knobs.last(), 5);
  await lab.getByRole('button', {name:'取最近点'}).click();
  check('附录 · 投影保留自由参数', (await readings()).slice(0,4).join('|') ===
    '(3.5, 3, 4)|(3.5, 3, 3.5)|(−1.5, 0, 1.5)|4.5' &&
    await lab.locator('circle').evaluateAll(cs => cs.every(c => c.getAttribute('cx') === '223.5' && c.getAttribute('cy') === '166.5')));
  await lab.getByRole('button', {name:'取最小范数解'}).click();
  check('附录 · 选最小范数后预测不变', (await readings()).join('|') ===
    '(3.5, 3, 0)|(3.5, 3, 3.5)|(−1.5, 0, 1.5)|4.5|4.6098');
  await lab.getByRole('button', {name:'复原'}).click();
  check('附录 · 恢复原始读数和参数', (await readings()).join('|') === original.join('|'));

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
    ['/book/core/04/', 'curve-correction-title'],
    ['/book/core/04/', 'poly-title'],
    ['/book/core/04/04/', 'interpolation-title'],
    ['/book/core/04/06/', 'poly-split-title'],
    ['/book/core/05/', 'pixel-mix-title'],
    ['/book/core/05/', 'day-title'],
    ['/book/core/05/02/', 'frame-rotation-title'],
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
    ['/book/core/07/02/', 'volume-lab-title'],
    ['/book/core/07/02/', 'permutation-lab-title'],
    ['/book/core/07/03/', 'cofactor-title'],
    ['/book/core/07/04/', 'area-ratio-title'],
    ['/book/core/07/04/', 'minor-lab-title'],
    ['/book/core/07/06/', 'det-parameter-title'],
    ['/book/core/08/', 'tolerance-title'],
    ['/book/core/03/03/', 'column-move-title'],
    ['/book/core/03/04/', 'compose-title'],
    ['/book/core/05/01/', 'photo-offset-title'],
    ['/book/core/06/03/', 'score-solutions-title'],
    ['/book/core/06/04/', 'header-check-title'],
    ['/book/core/07/02/', 'cut-height-title'],
    ['/book/core/07/04/', 'triangle-order-title'],
    ['/book/topics/a/06/04/', 'compact-calendar-title'],
    ['/book/topics/b/02/04/', 'packaging-limit-title'],
    ['/book/topics/b/03/03/', 'water-alarm-title'],
    ['/book/topics/c/03/06/', 'blind-forecast-title'],
    ['/book/topics/c/04/04/', 'midpoint-sign-title'],
    ['/book/topics/c/06/05/', 'frame-interval-title'],
    ['/book/core/08/01/', 'arch-adjust-title'],
    ['/book/core/09/02/', 'projection-test-title'],
    ['/book/core/09/05/', 'ls-lab-title'],
    ['/book/core/12/06/', 'axis-choice-title'],
    ['/book/core/08/01/', 'slot-distance-title'],
    ['/book/core/08/02/', 'dot-title'],
    ['/book/core/08/03/', 'unit-chord-title'],
    ['/book/core/08/04/', 'gram-grid-title'],
    ['/book/core/08/04/', 'gram-order-title'],
    ['/book/core/09/06/', 'fifth-tower-title'],
    ['/book/core/13/summary/', 'photo-trial-title'],
    ['/book/core/08/05/', 'projection-lab-title'],
    ['/book/core/08/05/', 'face-shear-title'],
    ['/book/core/09/', 'speed-readings-title'],
    ['/book/core/09/03/', 'qr-basis-title'],
    ['/book/core/09/03/', 'qr-map-title'],
    ['/book/core/10/', 'flip-direction-title'],
    ['/book/core/10/04/', 'eigen-merge-title'],
    ['/book/core/10/05/', 'balance-step-title'],
    ['/book/core/11/', 'direction-score-title'],
    ['/book/core/11/01/', 'principal-axes-title'],
    ['/book/core/09/01/', 'nearest-title'],
    ['/book/core/09/02/', 'nearest-title'],
    ['/book/core/09/06/', 'probe-lab-title'],
    ['/book/core/12/', 'unit-image-title'],
    ['/book/core/12/03/', 'screen-axes-title'],
    ['/book/core/12/06/', 'sample-axis-title'],
    ['/book/core/13/', 'pump-reading-title'],
    ['/book/core/13/02/', 'induced-norm-title'],
    ['/book/core/13/04/', 'ridge-estimate-title'],
    ['/book/core/13/05/', 'elim-lab-title'],
    ['/book/core/13/06/', 'sparse-lab-title'],
    ['/book/core/14/', 'probe-bands-title'],
    ['/book/core/14/04/', 'probe-residual-title'],
    ['/book/core/14/05/', 'sort-boundary-title'],
    ['/book/core/14/06/', 'sort-boundary-title'],
    ['/book/core/03/05/', 'weights-title'],
    ['/book/topics/a/03/03/', 'landscape-budget-title'],
    ['/book/topics/a/01/', 'stretch-turn-title'],
    ['/book/topics/a/01/04/', 'probe-qr-title'],
    ['/book/topics/a/02/', 'plate-row-title'],
    ['/book/topics/a/02/01/', 'sparse-lab-title'],
    ['/book/topics/a/02/02/', 'plate-fill-title'],
    ['/book/topics/a/02/05/', 'plate-mode-title'],
    ['/book/topics/a/03/02/', 'lowrank-lab-title'],
    ['/book/topics/a/03/03/', 'marker-layers-title'],
    ['/book/topics/a/03/04/', 'rating-completion-title'],
    ['/book/topics/a/04/02/', 'pca-lab-title'],
    ['/book/topics/a/04/04/', 'whitening-title'],
    ['/book/topics/a/04/06/', 'inspection-title'],
    ['/book/topics/a/05/01/', 'cancellation-title'],
    ['/book/topics/a/05/03/', 'condition-lab-title'],
    ['/book/topics/a/05/04/', 'ridge-lab-title'],
    ['/book/topics/a/05/06/', 'probe-budget-title'],
    ['/book/topics/a/02/03/', 'plate-iteration-title'],
    ['/book/topics/a/06/03/', 'bike-week-title'],
    ['/book/topics/a/06/04/', 'forecast-gap-title'],
    ['/book/topics/a/06/05/', 'tuesday-title'],
    ['/book/topics/c/01/', 'weight-change-title'],
    ['/book/topics/c/01/01/', 'linearization-lab-title'],
    ['/book/topics/c/01/02/', 'gradient-direction-title'],
    ['/book/topics/c/01/05/', 'recipe-cost-title'],
    ['/book/topics/c/01/06/', 'direction-check-title'],
    ['/book/topics/b/04/', 'tone-probe-title'],
    ['/book/topics/b/04/02/', 'conjugate-title'],
    ['/book/topics/b/04/03/', 'fourier-sum-title'],
    ['/book/topics/b/04/04/', 'conv-lab-title'],
    ['/book/topics/b/04/05/', 'aliasing-title'],
    ['/book/topics/b/04/06/', 'window-spectrum-title'],
    ['/book/topics/b/05/01/', 'freight-cut-title'],
    ['/book/topics/b/05/02/', 'supply-layers-title'],
    ['/book/topics/b/05/03/', 'project-schedule-title'],
    ['/book/topics/b/05/04/', 'cart-arrival-title'],
    ['/book/topics/b/05/06/', 'shipment-quote-title'],
    ['/book/topics/b/01/', 'meeting-map-title'],
    ['/book/topics/b/01/02/', 'affine-lab-title'],
    ['/book/topics/b/01/03/', 'floor-temperature-title'],
    ['/book/topics/b/01/04/', 'vertex-title'],
    ['/book/topics/b/01/05/', 'separating-line-title'],
    ['/book/topics/b/01/06/', 'simplex-lab-title'],
    ['/book/topics/b/02/02/', 'pivot-walk-title'],
    ['/book/topics/b/02/04/', 'resource-quote-title'],
    ['/book/topics/b/02/05/', 'minimax-title'],
    ['/book/topics/b/02/06/', 'capacity-value-title'],
    ['/book/topics/b/03/', 'tank-readings-title'],
    ['/book/topics/b/03/01/', 'dynamics-lab-title'],
    ['/book/topics/b/03/03/', 'euler-step-title'],
    ['/book/topics/b/03/04/', 'two-state-title'],
    ['/book/topics/b/03/06/', 'page-rank-title'],
    ['/book/core/02/01/', 'ledger-title'],
    ['/book/topics/c/06/', 'arm-lab-title'],
    ['/book/topics/c/06/02/', 'arm-lab-title'],
    ['/book/topics/c/06/03/', 'arm-iteration-title'],
    ['/book/topics/c/06/04/', 'arm-velocity-title'],
    ['/book/topics/c/06/05/', 'depth-rays-title'],
    ['/book/topics/c/06/06/', 'pixel-reach-title'],
    ['/book/topics/c/06/06/', 'arm-path-title'],
    ['/book/topics/c/06/06/', 'pixel-motion-title'],
    ['/book/topics/c/05/', 'camera-bench-title'],
    ['/book/topics/c/05/', 'camera-sheet-title'],
    ['/book/topics/c/05/01/', 'camera-rulers-title'],
    ['/book/topics/c/05/03/', 'motion-order-title'],
    ['/book/topics/c/05/', 'pose-lab-title'],
    ['/book/topics/c/05/02/', 'pose-correction-title'],
    ['/book/topics/c/05/04/', 'turning-path-title'],
    ['/book/topics/c/05/05/', 'origin-speed-title'],
    ['/book/topics/c/05/06/', 'ruler-motion-title'],
    ['/book/topics/c/05/06/', 'marker-shift-title'],
    ['/book/topics/c/04/', 'rotation-lab-title'],
    ['/book/topics/c/04/03/', 'axis-circle-title'],
    ['/book/topics/c/04/04/', 'half-angle-title'],
    ['/book/topics/c/04/05/', 'rotation-arc-title'],
    ['/book/topics/c/04/06/', 'mount-axis-title'],
    ['/book/topics/c/02/', 'panel-area-title'],
    ['/book/topics/c/02/01/', 'ad-lab-title'],
    ['/book/topics/c/02/02/', 'curvature-step-title'],
    ['/book/topics/c/02/03/', 'shared-measure-title'],
    ['/book/topics/c/02/05/', 'branch-lab-title'],
    ['/book/topics/c/02/06/', 'network-step-title'],
    ['/book/topics/c/03/', 'growth-fit-title'],
    ['/book/topics/c/03/01/', 'gn-lab-title'],
    ['/book/topics/c/03/02/', 'tangent-projection-title'],
    ['/book/topics/c/03/03/', 'damped-trial-title'],
    ['/book/topics/c/03/04/', 'trust-disk-title'],
    ['/book/topics/c/03/06/', 'residual-audit-title'],
    ['/book/appendix/02/', 'reading-lab-title'],
  ]) {
    lab = await openExperiment(route, title);
    const fits = await lab.evaluate(el => [...el.querySelectorAll('svg, table, input, select, button')].every(node => {
      // A nested SVG reports the bounds of its geometry before clipping.
      // Check the clipping viewport and the outer canvas separately.
      if (node instanceof SVGSVGElement && node.ownerSVGElement) {
        const view = node.ownerSVGElement.viewBox.baseVal;
        return getComputedStyle(node).overflow === 'hidden' &&
          node.x.baseVal.value >= view.x && node.y.baseVal.value >= view.y &&
          node.width.baseVal.value > 0 && node.height.baseVal.value > 0 &&
          node.x.baseVal.value + node.width.baseVal.value <= view.x + view.width &&
          node.y.baseVal.value + node.height.baseVal.value <= view.y + view.height;
      }
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.left >= 0 && rect.right <= document.documentElement.clientWidth + 1;
    }));
    check('手机宽度下的实验图与控件 · '+title, fits);
    if (title === 'trust-disk-title') {
      for (const percent of [10, 40, 100, 120]) {
        await setRange(lab.getByRole('slider'), percent);
        const inside = await lab.locator('svg[role="img"]').evaluate(svg => {
          const canvas = svg.getBoundingClientRect();
          const markers = [...svg.querySelectorAll(':scope > rect, :scope > circle')];
          return markers.length === 2 && markers.every(marker => {
            const r = marker.getBoundingClientRect();
            return r.width > 0 && r.left >= canvas.left && r.right <= canvas.right &&
              r.top >= canvas.top && r.bottom <= canvas.bottom;
          });
        });
        check('手机上信赖域的两种步子都在图内 · ' + percent + '%', inside);
      }
    }
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\ninteractions: ${checks.length - failed.length}/${checks.length} passed`);
  await browser.close();
  if (failed.length) process.exitCode = 1;
} finally {
  await server.stop();
}
