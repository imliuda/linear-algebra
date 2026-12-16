#!/usr/bin/env node
import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import { browserOptions } from './offline.mjs';

const colors = {
  indigo: ['#f7f8fa', '#354f76'],
  jade: ['#f3f5f0', '#176d60'],
  pine: ['#faf9f5', '#205d51'],
  garnet: ['#faf7f1', '#883c40'],
};
const server = await preview({server:{host:'127.0.0.1', port:4466}});
const base = 'http://127.0.0.1:'+server.server.address().port;
let browser;
try {
  browser = await chromium.launch(browserOptions);
  const tab = await browser.newPage({reducedMotion:'reduce',hasTouch:true});
  tab.setDefaultTimeout(6000);
  const panel = tab.locator('#palette-panel');
  const radios = panel.locator('input[type=radio]');
  const menu = tab.locator('#menu-toggle');

  async function checkPalette(id, dark=false) {
    const state = await tab.evaluate(()=>{
      const root = document.documentElement;
      const css = getComputedStyle(root);
      return {
        id:root.dataset.palette, dark:root.dataset.theme==='dark',
        colors:['--bg','--green'].map(key=>css.getPropertyValue(key).trim().toLowerCase()),
      };
    });
    assert.equal(state.id,id,tab.url());
    assert.equal(state.dark,dark,tab.url());
    if (!dark) assert.deepEqual(state.colors,colors[id],id);
    assert.deepEqual(await radios.evaluateAll(nodes=>nodes.filter(n=>n.checked).map(n=>n.value)),[id]);
  }

  async function choose(id, {dark=false, outside=false}={}) {
    const inBook = /^\/(book|preface)\//.test(new URL(tab.url()).pathname);
    const toggle = tab.locator(inBook ? '.side-actions #palette-toggle' : '#palette-toggle');
    await toggle.click();
    await panel.waitFor();
    assert.deepEqual(await radios.evaluateAll(nodes=>nodes.map(n=>n.value).sort()),Object.keys(colors).sort());
    const row = panel.locator('label').filter({has:tab.locator('input[value="'+id+'"]')});
    await row.click();
    await checkPalette(id,dark);
    assert.equal(await tab.evaluate(()=>localStorage.getItem('la-palette')),id);
    assert(await panel.isVisible());
    if (outside) await tab.locator('main h1').click();
    else await tab.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
  }

  await tab.goto(base+'/');
  await checkPalette('indigo');
  await choose('jade');
  await tab.click('#cover-theme');
  await checkPalette('jade',true);
  await tab.reload();
  await checkPalette('jade',true);
  await tab.goto(base+'/contents/');
  await checkPalette('jade',true);
  await choose('pine',{dark:true, outside:true});
  assert.equal(await tab.evaluate(()=>localStorage.getItem('la-theme')),'dark');
  console.log('首页默认配色、刷新、跨页与目录外部点击通过');

  await tab.goto(base+'/preface/');
  await checkPalette('pine',true);
  const greenPoint = tab.locator('#photo astro-island').first();
  const plotColor = () => greenPoint.evaluate(el=>getComputedStyle(el).getPropertyValue('--green').trim());
  assert.equal(await plotColor(),'#7fd1bd');
  await tab.click('#theme-toggle');
  await checkPalette('pine');
  await choose('garnet');
  assert.equal(await plotColor(),'#176d60');
  await tab.goto(base+'/book/core/08/');
  await checkPalette('garnet');
  await choose('indigo');
  assert.equal(await tab.evaluate(()=>localStorage.getItem('la-theme')),'light');
  await tab.locator('#palette-toggle').click();
  await tab.keyboard.press('ArrowDown');
  await checkPalette('jade');
  await tab.keyboard.press('ArrowUp');
  await checkPalette('indigo');
  await tab.keyboard.press('Escape');
  assert.equal(await tab.evaluate(()=>document.activeElement.id),'palette-toggle');
  console.log('前言和章首页侧栏切换、深浅色独立保存通过');

  await tab.setViewportSize({width:390,height:844});
  await tab.goto(base+'/preface/#transform');
  await menu.click();
  await tab.locator('#palette-toggle').click();
  // Tapping the label must work even when the sidebar gets focus before the click.
  await panel.getByText('米白 · 绛红',{exact:true}).tap();
  await checkPalette('garnet');
  assert.equal(await tab.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(250, 247, 241)');
  const pine = panel.locator('label').filter({hasText:'松绿'});
  const size = await pine.boundingBox();
  await pine.tap({position:{x:size.width-6,y:size.height/2}});
  await checkPalette('pine');
  await panel.locator('input[value="jade"]').tap();
  await checkPalette('jade');
  assert.equal(await tab.evaluate(()=>localStorage.getItem('la-palette')),'jade');
  assert(await panel.isVisible());
  await tab.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'),'true');
  await tab.keyboard.press('Escape');
  await tab.waitForFunction(()=>document.activeElement.id==='menu-toggle');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
  await tab.goto(base+'/');
  await checkPalette('jade');
  console.log('手机前言主题文字、行尾、色块、Escape 逐层关闭与返回首页通过');
} finally {
  await browser?.close();
  await server.stop();
}
