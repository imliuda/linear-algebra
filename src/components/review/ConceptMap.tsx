import { basePath } from '@/scripts/site';
import { useState } from 'react';

// Each edge is a claim with its own reading link. A path can be followed in
// either direction, but the claim always retains its original direction.
const nodes = {
  space: ['向量空间', '04/02'], map: ['线性映射', '03/01'], metric: ['几何结构', '08/01'],
  vector: ['向量', '01/01'], combine: ['线性组合', '01/02'], basis: ['基', '01/05'],
  dim: ['维数', '04/05'], coordinates: ['坐标', '05/01'], matrix: ['矩阵', '03/03'],
  image: ['像', '03/02'], kernel: ['核', '06/02'], rank: ['秩', '06/01'],
  eq: ['方程组', '02/04'], det: ['行列式', '07/04'], transpose: ['转置', '03/05'],
  inner: ['内积', '08/01'], perp: ['正交补', '08/06'], proj: ['正交投影', '09/02'],
  fit: ['最小二乘', '09/04'], eigen: ['特征向量', '10/01'], svd: ['奇异值分解', '12/03'],
};
type Key = keyof typeof nodes;
type Link = [Key, Key, string];
const links: Link[] = [
  ['space','map','线性映射把一个向量空间中的组合，送到另一个空间中系数相同的组合。'],
  ['space','metric','在实向量空间中选定内积，就能量长度和角度。同一个空间可以有多种量法。'],
  ['map','metric','两端各定好内积，才可以比较输入和输出的长度，谈一个方向被拉长了几倍。'],
  ['space','vector','向量是空间里的元素，可以是一支箭头，也可以是一整个函数。'],
  ['space','combine','对空间里的向量做有限次线性组合，结果仍在这个空间。'],
  ['space','basis','在有限维空间中，一组基让每个向量都有且只有一种表示。'],
  ['space','dim','有限维空间的维数等于描述任意向量所需的独立坐标数。'],
  ['vector','combine','每支向量乘一个系数，再相加，就得到线性组合。'],
  ['combine','map','知道各支基向量的去向，就能用线性组合推出所有输入的去向。'],
  ['basis','coordinates','基的顺序规定坐标中每个数乘的是哪支向量。'],
  ['basis','dim','同一个有限维空间的每组基都含有同样多的向量。这个数就是维数。'],
  ['coordinates','matrix','第 j 列记下第 j 支输入基向量的像在输出基下的坐标。'],
  ['basis','matrix','两端各选一组基，线性映射就有了矩阵表示。换基时矩阵通常跟着变。'],
  ['map','matrix','矩阵记录线性映射在指定基下的作用。'],
  ['map','image','让输入遍历整个空间，所有可能的输出组成映射的像。'],
  ['map','kernel','所有被送到零的输入组成核。给输入加上其中任何一项，输出不变。'],
  ['map','eigen','在同一空间中，若非零向量 v 满足 Av = λv，它就是一支特征向量。'],
  ['matrix','transpose','矩阵转置把对输出的线性评分拉回输入，wᵀAx = (Aᵀw)ᵀx。'],
  ['matrix','eq','给定输出 b，寻找所有输入 x，得到方程组 Ax = b。'],
  ['matrix','det','方阵的行列式记录有向体积的倍率，取零时方阵不可逆。'],
  ['det','kernel','方阵的行列式为零，当且仅当核中有非零向量。'],
  ['eq','image','Ax = b 有解，当且仅当 b 在 A 的像中。'],
  ['eq','kernel','若 x₀ 是一个解，全部解恰好是 x₀ 加上核中的任意向量。'],
  ['rank','image','秩就是像的维数，等于独立输出方向的个数。'],
  ['rank','kernel','秩与核的维数之和等于输入空间的维数。'],
  ['rank','svd','正奇异值的个数就是秩，重数也要计入。'],
  ['kernel','eigen','对方阵，核里的非零向量恰好是零特征值的特征向量。'],
  ['metric','inner','内积给出长度平方，也用零内积判定正交。'],
  ['metric','proj','量法决定哪个点最近。换掉内积，垂足也可能改变。'],
  ['metric','svd','选正交单位基后，奇异值量出配对方向上的长度倍率。'],
  ['inner','perp','和某子空间里每一支向量内积都为零的向量，组成它的正交补。'],
  ['inner','transpose','标准欧氏内积下，⟨Ax,w⟩ = ⟨x,Aᵀw⟩。改变内积时要相应改变伴随。'],
  ['perp','kernel','标准点积下，A 的核就是行空间的正交补。'],
  ['perp','image','在输出端，像的正交补恰好是 Aᵀ 的核。'],
  ['perp','proj','把向量拆成子空间和它的正交补中的两部分，保留前者就是正交投影。'],
  ['proj','fit','普通最小二乘的最佳预测是把实测向量正交投影到列空间。'],
  ['eq','fit','联立条件矛盾时，可以改求使误差平方和最小的输入。'],
  ['transpose','fit','最优残差 r 垂直于 A 的每一列，于是 Aᵀr = 0。'],
  ['svd','eigen','实矩阵的右奇异向量可取为 AᵀA 的正交单位特征向量。'],
  ['svd','fit','把 b 沿左奇异方向读出，沿正倍率除回去，便得到最短的最小二乘解。'],
];
const keys = Object.keys(nodes) as Key[];
const roots: Key[] = ['space','map','metric'];
const otherEnd = ([a,b]: Link, k: Key) => k === a ? b : a;
export function connection(start: Key, end: Key) {
  const seen = new Set([start]);
  const queue: [Key, Link[]][] = [[start, []]];
  for (const [key, path] of queue) {
    if (key === end) return path;
    for (const edge of links) {
      if (edge[0] !== key && edge[1] !== key) continue;
      const next = otherEnd(edge, key);
      if (!seen.has(next)) {
        seen.add(next);
        queue.push([next, [...path, edge]]);
      }
    }
  }
  throw Error('概念关系图缺少路径');
}
function Emblem({kind}: {kind: Key}) {
  return <svg aria-hidden="true" viewBox="0 0 140 82" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'space' ? <>
      <path d="M12 59 85 78 130 26 57 7Z" stroke="var(--green)" fill="var(--green-soft)"/>
      <path d="M30 64 75 12M48 69 93 17M67 73 112 21M23 46 96 65M35 33 108 52M46 20 119 39" stroke="var(--green)" opacity=".32"/>
      <path d="M41 51 95 65l-6-6m6 6-8 2M41 51l23-26-2 7m2-7-7 2" stroke="var(--blue)" strokeWidth="2.6"/>
      <path d="M41 51 118 39l-7-3m7 3-6 5" stroke="var(--green)" strokeWidth="2.6"/>
    </> : kind === 'map' ? <>
      <path d="M8 23h36v36H8z M26 23v36M8 41h36" stroke="var(--blue)" fill="var(--bg)"/>
      <path d="M52 41h25l-7-5m7 5-7 5" stroke="var(--ink)"/>
      <path d="M84 33 126 12 134 51 92 72Z M88 52.5 130 31.5M105 22.5 113 61.5" stroke="var(--green)" fill="var(--green-soft)"/>
    </> : <>
      <path d="M8 66 130 42M22 63 70 10 78 52Z" fill="var(--green-soft)" stroke="var(--green)"/>
      <path d="M22 63 70 10 61 14m9-4-3 9" stroke="var(--blue)" strokeWidth="2.6"/>
      <path d="M70 10 78 52" stroke="var(--red)" strokeDasharray="4 4"/>
      <path d="M68 54 66 44 76 42" stroke="var(--ink)"/>
      <circle cx="78" cy="52" r="3" fill="var(--green)"/>
    </>}
  </svg>;
}

export default function ConceptMap() {
  const [start, setStart] = useState<Key | null>(null);
  const [end, setEnd] = useState<Key | null>(null);
  function choose(key: Key | null) {
    setStart(key);
    setEnd(null);
  }
  const path = start && end ? connection(start, end) : [];
  const neighbors = start ? links.filter(l => l[0] === start || l[1] === start).map(e => otherEnd(e, start)) : [];
  return <section className="rv-lab rv-map" aria-label="概念关系图">
    <div className="rv-roots">
      {roots.map((k,i) => <button key={k} type="button" onClick={()=>choose(k===start?null:k)} aria-pressed={start===k}>
        <Emblem kind={k}/><b>{nodes[k][0]}</b><span>{['组合对象','保持组合','度量与比较'][i]}</span>
      </button>)}
    </div>
    {!start ? <p className="rv-caption">选一个概念，展开与它直接相关的内容。再选两项，沿着中间的数学关系读下去。</p> :
      <div className="rv-branch">
        <div className="rv-row">
          <label>从<select value={start} onChange={e=>choose(e.target.value as Key)}>
            {keys.map(k=><option key={k} value={k}>{nodes[k][0]}</option>)}
          </select></label>
          <label>到<select value={end ?? ''} onChange={e=>setEnd(e.target.value as Key || null)}>
            <option value="">选择另一项</option>
            {keys.filter(k=>k!==start).map(k=><option key={k} value={k}>{nodes[k][0]}</option>)}
          </select></label>
          <button type="button" onClick={()=>choose(null)}>收起</button>
        </div>
        <div className="rv-buttons" role="group" aria-label="直接关联的概念">
          {neighbors.map(k=><button type="button" key={k} aria-pressed={end===k} onClick={()=>setEnd(k)}>{nodes[k][0]}</button>)}
        </div>
        <div className="rv-path" aria-live="polite">
          {end ? [start, ...path.reduce<Key[]>((a,l)=>[...a,otherEnd(l,a.at(-1)??start)],[])].map((k,i)=>
            <div key={k}>
              <a href={basePath + '/book/core/'+nodes[k][1]+'/'}>{nodes[k][0]} ↗</a>
              {path[i] && <p>{path[i][2]}</p>}
            </div>
          ) : <p>上面这些概念都与<a href={basePath + '/book/core/'+nodes[start][1]+'/'}>{nodes[start][0]}</a>直接相关。也可以在“到”一栏选一个远些的概念。</p>}
        </div>
        {end && <button type="button" onClick={()=>choose(end)}>从{nodes[end][0]}继续</button>}
      </div>}
  </section>;
}
