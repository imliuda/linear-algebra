#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import { browserOptions, book } from './offline.mjs';

const server = await preview({server:{host:'127.0.0.1', port:4464}});
const base = 'http://127.0.0.1:'+server.server.address().port;
const browser = await chromium.launch(browserOptions);
try {
  const chapters = book.chapters;
  const sections = chapters.flatMap(c=>c.sections);
  const names = '1 4 5 2 2 5 3 6 7 13 8 8 9 9 10 10 11 11 12 12 12 13 A1 B1 B2 B3 B4 C1 C2 C3 C6'.split(' ');
  const tab = await browser.newPage();
  tab.setDefaultTimeout(6000);
  await tab.goto(base+'/');
  const parts=await tab.locator('.part-link').evaluateAll(links=>links.map(a=>({
    name:a.textContent, title:a.lastElementChild.textContent, path:a.pathname+a.hash, hash:a.hash,
  })));
  assert.equal(parts.length,5);
  const topics = await tab.locator('.special h3 a').evaluateAll(list=>list.map(a=>[a.hash,a.textContent]));
  assert.equal(topics.length,3);
  await tab.goto(base+'/contents/');
  assert.equal(await tab.locator('.part-guide-link').count(),0);
  for (const [hash,name] of topics) assert.ok((await tab.locator(hash+' h2').textContent()).endsWith(name));
  for (const [number, note] of [['10.3','核心短读'],['10.4','短读可跳过'],['11.2','短读可跳过'],['11.4','短读至 11.4.3'],['12.4','短读终点'],['14.5','核心完整']]) {
    assert.equal(await tab.locator('li[data-number="'+number+'"] small').textContent(),note,number);
  }
  const starts=[0,3,7,9,12];
  for (const [i,part] of parts.entries()) {
    const units=chapters.slice(starts[i],starts[i+1] ?? 14);
    const group=tab.locator(part.hash);
    assert.equal(await group.locator('h2').textContent(),part.name);
    assert.deepEqual(await group.locator('h3 a').evaluateAll(links=>links.map(a=>a.pathname)),units.map(c=>c.route));
  }
  for (const [i,part] of parts.entries()) {
    const first=chapters[starts[i]];
    await tab.goto(base+first.route);
    assert.equal(await tab.locator('#part-intro').count(),0);
    const header=tab.locator('article > :visible').first();
    assert.equal(await header.locator('h1').innerText(),first.title);
    assert.equal((await header.getAttribute('data-part-title')).replace('　',''),part.name);
    const kicker=header.locator('.article-kicker a');
    assert.equal((await kicker.innerText()).replace(' · ',''),part.name);
    assert.equal(await kicker.getAttribute('href'),part.path);
    assert.equal(await tab.locator('a.side-group-label').nth(i).getAttribute('href'),part.path);
    await tab.goto(base+'/search/?q='+encodeURIComponent(part.title));
    assert.equal(await tab.locator('#results a').first().evaluate(a=>a.pathname+a.hash),part.path);
  }
  console.log('五篇均从章标题开始，首页、侧栏与篇名搜索都指向对应目录');
  // The review is an unnumbered reading, between core 14 and topic A1.
  const reviewPath='/review/';
  const neighbors=['/book/core/14/summary/','/book/topics/a/01/'];
  for (const [i,route] of neighbors.entries()) {
    await tab.goto(base+route);
    assert.equal(await tab.locator('.pager a').nth(1-i).getAttribute('href'),reviewPath);
  }
  await tab.goto(base+reviewPath);
  assert.deepEqual(await tab.locator('.pager a').evaluateAll(links=>links.map(a=>a.pathname)),neighbors);
  const readings=await tab.locator('.review-heading').evaluateAll(items=>items.map(h=>h.id));
  assert.equal(readings.length,6);
  assert.deepEqual(await tab.locator('#side-children-review a').evaluateAll(links=>links.map(a=>a.hash.slice(1))),readings);
  const lab=tab.locator('[data-review="matrix"]');
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('xpath=ancestor::astro-island[1][not(@ssr)]').waitFor({state:'attached'});
  const choose=name=>lab.getByRole('button',{name,exact:true}).click();
  const result=lab.getByRole('status');
  await choose('接近压平');
  assert.match(await result.innerText(),/唯一解/);
  await choose('压平');
  assert.match(await result.innerText(),/无解/);
  await choose('方程组');
  await choose('(3, 3)');
  assert.match(await result.innerText(),/无穷多解/);
  await choose('剪切');
  await choose('特征值分解');
  assert.match(await lab.locator('.rv-work').innerText(),/只有一个独立/);
  console.log('全书回望顺序、六节定位与矩阵临界点通过');

  await tab.goto(base+'/book/appendix/04/#connections');
  await tab.locator('article h2#connections').waitFor();
  // The photo example links to chapter 14 independently of the ordered chapter index.
  assert.equal(await tab.locator('article p a[href$="/core/14/summary/#insight"]').count(),1);
  const prompts=await tab.locator('article li a[href$="/summary/#insight"]').evaluateAll(
    links=>links.map(a=>a.pathname+a.hash));
  assert.deepEqual(prompts,chapters.slice(0,-1).map(c=>c.route+'summary/#insight'));
  for (const path of prompts) {
    await tab.goto(base+path);
    const prompt=tab.locator('article h2#insight');
    assert.match(await prompt.innerText(),/^再想一步/);
    const waterTanks = /\/topics\/b\/0[35]\/summary\//.test(path);
    const solution = tab.locator(waterTanks ? 'article #insight + p + p + details' : 'article #insight + p + details');
    assert.equal(await solution.count(),1,path+' 应在题干后紧跟一份解答');
    assert.equal(await solution.getAttribute('open'),null);
    await solution.locator('summary').click();
    await solution.locator('p').first().waitFor();
  }
  console.log(prompts.length,'章的追问入口与展开解答通过');

  const map = JSON.parse(fs.readFileSync('dist/legacy.html','utf8').split('const map = ')[1].split(';\n')[0]);
  for (const route of Object.values(map)) {
    assert(fs.existsSync('dist'+route.split('#')[0]+'index.html'),route);
  }
  for(const [index,label] of names.entries()) {
    const route=chapters.find(c=>c.label.replace(/^0/,'')===label).route;
    for (const code of new Set([String(index+1),String(index+1).padStart(2,'0')])) {
      await tab.goto(base+'/legacy.html#ch'+code,{waitUntil:'commit'});
      await tab.waitForURL(u=>u.pathname.startsWith(route));
    }
  }
  await tab.goto(base+'/legacy.html#l52-s1',{waitUntil:'commit'});
  await tab.waitForURL(base+'/book/topics/c/06/01/');
  await tab.goto(base+'/legacy.html#missing');
  assert.match(await tab.locator('#status').innerText(),/missing/);
  console.log('旧版章首、补零与查找后备入口通过');
  await tab.goto(base+'/search/');
  await tab.waitForFunction(()=>document.querySelector('#search-hint').textContent.includes('输入关键词后回车'));
  // Trigger the actual search form and wait for a fresh rendering each time.
  const miss=await tab.evaluate(async items=>{
    const bad=[];
    for (const s of items) {
      for (const term of [s.number,s.title]) {
        const results=document.querySelector('#results');
        const changed=new Promise(resolve=>{
          const watch=new MutationObserver(()=>{watch.disconnect();resolve();});
          watch.observe(results,{childList:true});
        });
        document.querySelector('#q').value=term;
        document.querySelector('#search-form').requestSubmit();
        await changed;
        if(results.querySelector('a')?.pathname!==s.route) bad.push(term);
      }
    }
    return bad;
  },sections);
  assert.deepEqual(miss,[]);
  console.log(sections.length,'节的节号和标题均排首位');
  for (const width of [1280,360]) {
    await tab.setViewportSize({width,height:780});
    for(const enter of [true,false]) {
      await tab.goto(base+'/book/core/12/02/');
      if(width===360) await tab.click('#menu-toggle');
      await tab.fill('#side-search-input','最小二乘');
      if (enter) await tab.press('#side-search-input','Enter');
      else await tab.click('.side-search button');
      await tab.waitForURL(u=>u.searchParams.get('q')==='最小二乘');
      await tab.waitForSelector('#results a');
    }
    await tab.goto(base+'/paths/');
    assert.equal(await tab.locator('.course details details').count(),0);
    for (const target of ['/book/core/08/01/','#check-slot','#check-arch','#axis-choice-title','#projection-test-title','#ls-lab-title','#rod-stop','#frame-interval-title','/book/core/06/05/','/book/core/14/06/','#test-contrast','#fifth-tower']) {
      const link=tab.locator('.course details a[href$="'+target+'"]');
      await link.locator('..').locator('summary').click();
      await link.click();
      if (target.startsWith('#')) {
        await tab.waitForURL(u=>u.hash===target);
        await tab.locator(target).waitFor({state:'attached'});
      } else await tab.waitForURL(u=>u.pathname===target);
      await tab.goto(base+'/paths/');
    }
    let inlineStops=0;
    const routeQuestions=new Set();
    for(let i=0;i<4;i++) {
      await tab.goto(base+'/paths/');
      const path=tab.locator('.path').nth(i);
      const label=await path.locator('h2').innerText();
      const urls=await path.locator('li a').evaluateAll(links=>links.map(a=>a.href));
      assert.equal(urls.length,[8,10,7,7][i]);
      await path.locator('li a').first().click();
      for(const [index,url] of urls.entries()) {
        await tab.waitForURL(url);
        const next=urls[index+1] ?? base+'/paths/#trails';
        const step=tab.locator('.trail-step').filter({hasText:label});
        const stop=tab.locator('.trail-continue').filter({hasText:label});
        const prompt=step.locator('.trail-check:visible').or(stop.locator('.prompt:visible'));
        assert.equal(await prompt.count(),1,url);
        const question=await prompt.innerText();
        assert.match(question.replace(/\s+/g,''),/^离开前想一想.{5,}？/,url);
        // Direct entry into these stops must supply the data needed to answer.
        if (new URL(url).hash==='#which-side') {
          assert.match(question,/3、2 千克，合称 6 千克/,url);
        }
        if (i===2 && new URL(url).pathname.endsWith('/core/12/05/')) {
          assert.match(question,/\(x\+y,0\).*\(3,1\).*输入.*落点.*输入/,url);
        }
        if (new URL(url).pathname.endsWith('/core/12/06/')) {
          assert.match(question,/平均表.*\(±2,0\).*\(0,±3\).*平均平方误差.*最大偏差/,url);
          assert.equal(await stop.count(),1,url);
        }
        routeQuestions.add(question);
        const footer=step.locator('a').last();
        assert.equal(await footer.evaluate(a=>a.href),next);
        if (await stop.count()) {
          inlineStops++;
          assert.equal(await stop.locator('.prompt').innerText(),question,url);
          assert.equal(await stop.locator('a').evaluate(a=>a.href),next);
          assert.ok(await stop.evaluate((nav,hash)=>{
            const anchor=hash && document.getElementById(hash.slice(1));
            const footer=document.querySelector('.trail-step');
            return (!hash || (anchor && (anchor.compareDocumentPosition(nav)&4))) &&
              (nav.compareDocumentPosition(footer)&4) && nav.scrollWidth<=nav.clientWidth+1;
          },new URL(url).hash),url);
          await stop.locator('a').click();
        } else await footer.click();
      }
      await tab.waitForURL(base+'/paths/#trails');
    }
    assert.equal(inlineStops,17);
    assert.equal(routeQuestions.size,32);
    console.log(width,'两种搜索提交与四条路线通过，正文停点',inlineStops,'独立自检题',routeQuestions.size);
  }
  for (const reducedMotion of ['reduce','no-preference']) {
    await tab.emulateMedia({reducedMotion});
    await tab.goto(base+'/book/core/12/02/');
    for (const focus of ['#sidebar','#side-search-input']) {
      await tab.click('#menu-toggle');
      await tab.focus(focus);
      if(focus.includes('input')) {
        assert.equal(await tab.evaluate(()=>document.activeElement.id),'side-search-input');
        assert(await tab.evaluate(()=>getComputedStyle(document.querySelector('.side-search')).outlineStyle!=='none'));
      }
      await tab.keyboard.press('Escape');
      await tab.waitForFunction(()=>document.activeElement.id==='menu-toggle');
    }
  }
  for (const width of [320,360]) {
    await tab.setViewportSize({width,height:760});
    const narrowPages=['topics/a/02/exercises','topics/a/04/exercises','core/12/exercises','topics/c/03/summary','core/14/05'];
    for (const path of [reviewPath,...narrowPages.map(path=>'/book/'+path+'/')]) {
      await tab.goto(base+path);
      const issues=await tab.evaluate(async ()=>{
        for(const d of document.querySelectorAll('.article-body details')) d.open=true;
        await document.fonts.ready;
        await new Promise(resolve=>setTimeout(resolve,130));
        const bad=[];
        for(const el of document.querySelectorAll('.reading-table,.article-body .katex:not(.katex-display .katex),.katex-display')) {
          if(el.closest('astro-island') || !el.clientWidth) continue;
          const rect=el.getBoundingClientRect();
          if (!el.closest('.reading-table table') && (rect.right>innerWidth+1 || rect.left<0)) bad.push(el.innerText.slice(0,30));
          if(el.scrollWidth>el.clientWidth+1) {
            el.scrollLeft=el.scrollWidth;
            if(el.tabIndex<0 || el.scrollLeft+el.clientWidth<el.scrollWidth-1) bad.push(el.innerText.slice(0,30));
          }
        }
        return bad;
      });
      assert.equal(issues.length,0,path+' '+issues.join(','));
    }
  }
  console.log('键盘焦点及 320、360 像素宽度题目和表格通过');
} finally {
  await browser.close();
  await server.stop();
}
