#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { load } from 'cheerio';
import { book, cache, escape, pages, prepare, verify } from './offline.mjs';
import { frontMatter, offlineLink } from './edition.mjs';

await prepare(pages);
verify(pages);
const entries = frontMatter(pages);
const xml = '<?xml version="1.0" encoding="utf-8"?>';
const out = 'dist/epub/textbook.epub';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'linear-epub-'));
const write = (f,s) => fs.writeFileSync(path.join(tmp,f),s);
const xhtml = (title,html) => xml+'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="zh-CN" xml:lang="zh-CN"><head><title>'+escape(title)+'</title><link rel="stylesheet" href="book.css" type="text/css"/></head><body>'+html+'</body></html>';
const manifest = [], spine = [];
const asset = (id,file,type,props='') => manifest.push('<item id="'+id+'" href="'+file+'" media-type="'+type+'"'+(props?' properties="'+props+'"':'')+'/>');
try {
  fs.mkdirSync(tmp+'/META-INF');
  fs.mkdirSync(tmp+'/EPUB');
  write('mimetype','application/epub+zip');
  write('META-INF/container.xml',xml+'<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
  asset('style','book.css','text/css');
  write('EPUB/book.css',fs.readFileSync('scripts/print.css','utf8')+
    '\nbody{font-size:1em;line-height:1.7;margin:5%;background:white}img{max-width:100%;height:auto}figure{margin:1em 0}pre{white-space:pre-wrap;word-break:break-word}math[display="block"],.reading-table{display:block;overflow-x:auto;margin:.8em 0}math{font-size:1.04em}.pill{margin-left:1em}.exercise-head{display:block}.cover~ul{columns:1}.align-center{text-align:center}.align-right{text-align:right}');
  const toc=[];
  let part, chapter;
  for(const p of entries) {
    const $=load(p.html,null,false);
    $('script,style,link,.katex-html,annotation').remove();
    $('.katex').each((_,el)=>{
      const math=$(el).find('math');
      if(math.length!==1) throw Error('公式转换失败 '+p.title);
      math.attr('xmlns','http://www.w3.org/1998/Math/MathML');
      // Strip KaTeX's TeX fallback, retaining its presentation MathML.
      math.find('semantics').each((_,s)=>$(s).replaceWith($(s).contents()));
      $(el).replaceWith(math);
    });
    // KaTeX can emit a separate invisible function application after a
    // min/max script, giving msub or msubsup an extra child in EPUB MathML.
    $('msub,msubsup,msup').each((_,el)=>{
      const expected=el.tagName==='msubsup'?3:2;
      const nodes=$(el).children();
      if (nodes.length>expected) nodes.filter('mo').filter((_,m)=>$(m).text()==='\u2061').remove();
      if ($(el).children().length!==expected) throw Error('上下标结构异常 '+p.title);
    });
    $('mo:has(mrow)').each((_,el)=>$(el).text($(el).text()));
    $('td[align],th[align]').each((_,el)=>{
      const a=$(el).attr('align');
      $(el).removeAttr('align').addClass('align-'+a);
    });
    $('.katex-display').each((_,el)=>$(el).replaceWith($(el).find('math').attr('display','block')));
    if ($('math').length!==(p.math||0)) throw Error('公式数不符 '+p.title);
    $('a[href]').each((_,el)=>{
      const a=$(el),link=offlineLink(a.attr('href'),entries);
      if(link.resource) a.replaceWith(escape(a.text()+'（网页版 · '+link.resource+'）'));
      else a.attr('href',link.external || link.id+'.xhtml'+(link.hash?'#'+encodeURIComponent(link.hash):''));
    });
    $('*').each((_,el)=>{
      for (const key of Object.keys(el.attribs)) {
        if (key.startsWith('data-') || ['style','tabindex','target','role','aria-hidden'].includes(key)) $(el).removeAttr(key);
      }
    });
    for(const file of p.images || []) {
      fs.copyFileSync(cache+'/'+file,tmp+'/EPUB/'+file);
      asset('image-'+file.slice(0,-4),file,'image/png');
    }
    const file=p.id+'.xhtml';
    asset(p.id,file,'application/xhtml+xml',p.math?'mathml':'');
    spine.push('<itemref idref="'+p.id+'"/>');
    if (p.standalone || !p.id.startsWith('p')) part=chapter=null;
    if (p.partTitle) {
      part={label:'<a href="'+file+'#part-intro">'+escape(p.partTitle)+'</a>',children:[]};
      toc.push(part);
    }
    if (p.chapter) chapter=null;
    const row={label:'<a href="'+file+(p.partTitle ? '#chapter-start' : '')+'">'+escape(p.title)+'</a>',children:[]};
    (chapter?.children || part?.children || toc).push(row);
    if (p.chapter) chapter=row;
    write('EPUB/'+file,xhtml(p.title,$.xml()));
  }
  const tree = nodes => '<ol>'+nodes.map(n=>'<li>'+n.label+(n.children.length?tree(n.children):'')+'</li>').join('')+'</ol>';
  write('EPUB/nav.xhtml',xhtml('目录','<nav epub:type="toc"><h1>目录</h1>'+tree(toc)+'</nav>'));
  asset('nav','nav.xhtml','application/xhtml+xml','nav');
  write('EPUB/content.opf',xml+'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id">'+
    '<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">linear-algebra-'+book.edition+'</dc:identifier>'+
    '<dc:title>'+escape(book.title)+'</dc:title><dc:creator>《'+escape(book.title)+'》作者</dc:creator><dc:language>zh-CN</dc:language>'+
    '<dc:rights>CC BY-NC-SA 4.0 · 数据、代码与第三方例外见署名与许可</dc:rights>'+
    '<meta property="dcterms:modified">'+new Date().toISOString().slice(0,19)+'Z</meta></metadata><manifest>'+manifest.join('')+
    '</manifest><spine>'+spine.join('')+'</spine></package>');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  execFileSync('python3',['scripts/verify-epub.py',tmp,out],{stdio:'inherit'});
} finally {
  fs.rmSync(tmp,{recursive:true,force:true});
}
