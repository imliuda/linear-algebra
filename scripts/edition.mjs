import { book, escape, notice, site, pages } from './offline.mjs';
import fs from 'node:fs';
import { siteBase } from './site-base.mjs';
import { load } from 'cheerio';

// Navigation shared by the print edition and the EPUB spine.
export function frontMatter(entries) {
  const links = rows => '<ul>'+rows.map(p => {
    const part = p.partTitle ? '<li class="part-entry"><a href="'+p.route+'">'+escape(p.partTitle)+'</a></li>' : '';
    return part+'<li><a href="'+p.route+'">'+escape(p.title)+'</a></li>';
  }).join('')+'</ul>';
  const cover = {id:'cover',route:'/contents/',title:book.title,
    html:'<div class="cover"><p>'+escape(book.englishTitle.toUpperCase())+'　 /　'+escape(book.edition)+'</p><h1>'+escape(book.title)+'</h1><p>'+escape(book.subtitle)+'　·　<a href="/preface/#writing-note">'+escape(book.authorship)+'</a></p></div>'+
    '<h2>阅读说明</h2><p>从前言开始，可按<a href="/book/appendix/04/#route-core">核心短读</a>选节，或读完十四章。离线实验可对照静态图表完成。先在纸上写下判断，遮住下方的提示与解答。隔几天试做<a href="/book/appendix/04/#try-again">五道自测题</a>。学过一遍，可试<a href="/review/#restore-choice">还原照片</a>。</p>'+
    '<p>题库和复算程序见同版网站的附录三与 A6.6。<a href="/exports/NOTICE.txt">署名、许可及第三方说明</a></p>'+
    '<h2>目录</h2>'+links(entries.filter(p=>p.chapter || p.standalone))};
  const paths = load(fs.readFileSync('dist/paths/index.html','utf8'));
  paths('style,script').remove();
  // The offline stylesheet keeps the ordered list's own numbering.
  paths('.path ol > li > a > span:first-child').remove();
  // The reading routes are appended after prepare(), so expand their choices too.
  paths('article details').each((_,el) => {
    const box = paths(el);
    box.children('summary').each((_,s) => paths(s).replaceWith(paths('<strong>').append(paths(s).contents())));
    box.children('a').wrap('<div></div>');
    box.replaceWith(paths('<div>').append(box.contents()));
  });
  const routes = {id:'routes',route:'/paths/',title:'选读路线',html:paths('article').prop('outerHTML')};
  const rights = {id:'rights',route:'/exports/NOTICE.txt',title:'署名与许可',html:'<h1>署名与许可</h1><pre>'+escape(notice)+'</pre>'};
  return [cover,...entries,routes,rights];
}

// Leave resource names legible even if there is no configured public origin.
export function offlineLink(href, entries) {
  if (!href.startsWith('/')) return { external: href };
  // The generated pages include the deployment prefix, the print contents do not.
  if (siteBase && href.startsWith(siteBase + '/')) href = href.slice(siteBase.length);
  const [route, hash] = href.split('#');
  const page = entries.find(p=>p.route===route);
  if (page) return { id:page.id, hash:decodeURIComponent(hash || '') };
  if ((route.startsWith('/book/') || route === '/review/') && entries.length >= pages.length) throw Error('缺页 '+href);
  if (/^https?:\/\//.test(site) && !['127.0.0.1','localhost','[::1]'].includes(new URL(site).hostname)) {
    return { external:new URL(siteBase + href,site).href };
  }
  // The homepage includes a drawing not present on the offline cover. At
  // the site root there is no filename to fall back to without a public URL.
  return { resource:route === '/' ? '首页' : route.split('/').filter(Boolean).pop() };
}
