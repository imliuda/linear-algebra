import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const bookPath = path.join(root, 'src/data/book.json');
const outlinePath = path.join(root, 'src/data/outline.json');
const book = JSON.parse(fs.readFileSync(bookPath, 'utf8'));
const outline = JSON.parse(fs.readFileSync(outlinePath, 'utf8'));
const targets = [
  ['core/13',13,'13','核心册'],['core/14',14,'14','核心册'],
  ['topics/a/01',15,'A1','专题 A'],['topics/a/02',16,'A2','专题 A'],['topics/a/03',17,'A3','专题 A'],
  ['topics/a/04',18,'A4','专题 A'],['topics/a/05',19,'A5','专题 A'],['topics/a/06',20,'A6','专题 A'],
  ['topics/b/01',21,'B1','专题 B'],['topics/b/02',22,'B2','专题 B'],['topics/b/03',23,'B3','专题 B'],
  ['topics/b/04',24,'B4','专题 B'],['topics/b/05',25,'B5','专题 B'],
  ['topics/c/01',26,'C1','专题 C'],['topics/c/02',27,'C2','专题 C'],['topics/c/03',28,'C3','专题 C'],
  ['topics/c/04',29,'C4','专题 C'],['topics/c/05',30,'C5','专题 C'],['topics/c/06',31,'C6','专题 C'],
];
function front(file) {
  const s = fs.readFileSync(file, 'utf8');
  const m = s.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split('\n')) {
    const mm = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!mm) continue;
    let v = mm[2];
    if (v.startsWith('[')) { try { v = JSON.parse(v); } catch (e) { v = []; } }
    else if (v.startsWith('"')) { try { v = JSON.parse(v); } catch (e) {} }
    else if (/^\d+$/.test(v)) v = Number(v);
    out[mm[1]] = v;
  }
  return out;
}
for (const [dir,n,label,volume] of targets) {
  const base = path.join(root,'src/content/book',dir);
  const idxFile = ['index.mdx','index.md'].map(f=>path.join(base,f)).find(fs.existsSync);
  if (!idxFile) { console.log('missing index',dir); continue; }
  const idx = front(idxFile);
  const sections = [];
  for (let i=1;i<=6;i++) {
    const f = [`${String(i).padStart(2,'0')}.mdx`,`${String(i).padStart(2,'0')}.md`].map(x=>path.join(base,x)).find(fs.existsSync);
    if (!f) { console.log('missing section',dir,i); continue; }
    const m = front(f);
    sections.push({
      id: `chapter-${n}-${String(i).padStart(2,'0')}`,
      number: volume === '核心册' ? `${n}.${i}` : `${label}.${i}`,
      oldNumber: '',
      title: m.title || `第 ${i} 节`,
      slug: String(i).padStart(2,'0'),
      route: `/book/${dir}/${String(i).padStart(2,'0')}/`,
      legacyIds: Array.isArray(m.legacyIds) ? m.legacyIds : [],
      estimatedMinutes: Number(m.estimatedMinutes) || 35,
      difficulty: m.difficulty || (volume==='核心册'?'core':'advanced'),
    });
  }
  const existing = book.chapters.find(c=>c.number===n) || {};
  const chapter = {
    id: `chapter-${n}`, number: n, label, volume,
    title: idx.title || existing.title,
    intro: existing.intro || '',
    route: `/book/${dir}/`, sections,
    quality: n===12?'polished':'rewritten',
  };
  book.chapters = book.chapters.filter(c=>c.number!==n);
  book.chapters.push(chapter);
  const ov = outline.volumes.find(v=>v.label===volume);
  const oc = ov?.chapters.find(x=>(x.number===label||x.number===n));
  if (oc) { oc.quality='rewritten'; oc.status='available'; oc.route=chapter.route; }
  console.log('refreshed',label,sections.length);
}
book.chapters.sort((a,b)=>a.number-b.number);
fs.writeFileSync(bookPath, JSON.stringify(book,null,2)+'\n');
fs.writeFileSync(outlinePath, JSON.stringify(outline,null,2)+'\n');
