#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { PDFDocument, PDFName, StandardFonts, rgb } from 'pdf-lib';
import { load } from 'cheerio';
import { book, browserOptions, cache, pages, prepare, verify } from './offline.mjs';
import { frontMatter, offlineLink } from './edition.mjs';

const option = (key, fallback) => process.argv.includes(key) ? process.argv[process.argv.indexOf(key)+1] : fallback;
const limit = Number(option('--limit',0));
const out = option('--out', limit ? 'dist/pdf/sample.pdf' : 'dist/pdf/textbook.pdf');
const selected = limit ? pages.slice(0,limit) : pages;
await prepare(selected);
if (!limit) verify(selected);
const entries = frontMatter(selected);
const css = fs.readFileSync(new URL('print.css',import.meta.url),'utf8');
const pdf = await PDFDocument.create();
pdf.setTitle(book.title);
pdf.setAuthor('《'+book.title+'》作者');
pdf.setSubject('v'+book.edition+' · CC BY-NC-SA 4.0');
const numerals = await pdf.embedFont(StandardFonts.Helvetica);
const base = pathToFileURL(path.resolve(cache)+'/').href;
const katex = pathToFileURL(path.resolve('node_modules/katex/dist/katex.min.css')).href;
const browser = await chromium.launch(browserOptions);
const marks = new Map(), links = [];
const url = 'https://edition.invalid/';
const anchor = (id,hash) => encodeURIComponent(id+'#'+hash);
const name = PDFName.of;
try {
  const tab = await browser.newPage({viewport:{width:680,height:970}});
  await tab.emulateMedia({media:'print'});
  for (const [index,p] of entries.entries()) {
    const $=load(p.html,null,false);
    $('a[href]').each((_,el)=>{
      const link=offlineLink($(el).attr('href'),entries);
      if(link.resource) $(el).replaceWith($(el).text()+'（网页版 · '+link.resource+'）');
      else $(el).attr('href',link.external || url+'go/'+anchor(link.id,link.hash));
    });
    // Chrome knows the final page of each heading after pagination. Temporary
    // markers recover those positions even when a section spans many sheets.
    $('[id]').each((_,el)=>{
      const id=$(el).attr('id');
      const mark=$('<a class="dest">·</a>').attr('href',url+'at/'+anchor(p.id,id));
      if ($(el).is('span')) $(el).before(mark);
      else $(el).prepend(mark);
    });
    const pagePath=cache+'/print.html';
    fs.writeFileSync(pagePath,'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><base href="'+base+'"><link rel="stylesheet" href="'+katex+'"><style>'+css+'</style><body>'+$.html()+'</body></html>');
    const response=await tab.goto(pathToFileURL(path.resolve(pagePath)).href);
    if (!response?.ok()) throw Error('载入失败 '+p.route);
    await tab.evaluate(async () => {
      await document.fonts.ready;
      for (const img of document.images) await img.decode();
      for (const el of document.querySelectorAll('.katex-display,table,pre')) {
        const width=el.clientWidth;
        if (width && el.scrollWidth>width+1) el.style.zoom=String(.98*width/el.scrollWidth);
      }
      for (const el of document.querySelectorAll('.katex:not(.katex-display .katex)')) {
        const width=el.parentElement.clientWidth;
        if (width && el.scrollWidth>width) el.style.zoom=String(.96*width/el.scrollWidth);
      }
      for (const e of document.querySelectorAll('.solution')) {
        if (!e.getBoundingClientRect().height || !e.innerText.trim()) throw Error('缺少解析');
      }
    });
    const bytes=await tab.pdf({format:'A4',printBackground:true,margin:{top:'17mm',bottom:'18mm',left:'18mm',right:'18mm'}});
    const section=await PDFDocument.load(bytes);
    const sheets=await pdf.copyPages(section,section.getPageIndices());
    marks.set(anchor(p.id,''),[sheets[0],sheets[0].getHeight()]);
    for (const sheet of sheets) {
      pdf.addPage(sheet);
      const idx=String(pdf.getPageCount());
      sheet.drawText(idx,{font:numerals,size:9,x:sheet.getWidth()/2-numerals.widthOfTextAtSize(idx,9)/2,y:23,color:rgb(.26,.37,.36)});
      const annotations=sheet.node.Annots();
      for(let i=(annotations?.size()||0)-1;i>=0;i--) {
        const obj=annotations.lookup(i);
        const uri=obj.lookup(name('A'))?.lookup(name('URI'))?.decodeText();
        if(!uri?.startsWith(url)) continue;
        const [op,key]=uri.slice(url.length).split('/');
        if(op==='at') {
          marks.set(key,[sheet,Math.min(sheet.getHeight(),obj.lookup(name('Rect')).lookup(3).asNumber()+24)]);
          annotations.remove(i);
        } else links.push({obj,key});
      }
    }
    if ($('#blind-forecast-title').length) {
      const task = marks.get(anchor(p.id,'blind-forecast-title'));
      const answer = marks.get(anchor(p.id,'forecast-result'));
      if (!task || !answer || sheets.indexOf(answer[0]) <= sheets.indexOf(task[0])) {
        throw Error('PDF 预报题必须先作答，实测结果须在后页 ' + p.route);
      }
    }
    for (const exercise of $('section.exercise').toArray()) {
      const id = $(exercise).attr('id');
      if (!marks.has(anchor(p.id, id))) throw Error('PDF 缺少习题定位 ' + p.route + '#' + id);
    }
    if(index%25===0) console.log('已排版',index+1,entries.length,p.title,pdf.getPageCount());
  }
} finally { await browser.close(); }
const missing = new Set();
for(const {obj,key} of links) {
  const dest=marks.get(key);
  if(!dest) {missing.add(decodeURIComponent(key)); continue;}
  obj.delete(name('A'));
  obj.set(name('Dest'),pdf.context.obj([dest[0].ref,'XYZ',0,dest[1],null]));
}
if(missing.size) throw Error('找不到书内目标 '+[...missing].join(', '));
if(!limit && links.length<600) throw Error('书内链接数量异常');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,await pdf.save());
console.log(out,pdf.getPageCount(),'页',links.length,'处内部跳转');
