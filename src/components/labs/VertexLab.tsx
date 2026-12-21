import { useState } from 'react';

type Point = [number, number];
const sx = (x: number) => 47 + 62 * x;
const sy = (y: number) => 283 - 62 * y;
const num = (v: number) => Number(v.toFixed(3));
const pair = ([x, y]: Point) => '(' + num(x) + ', ' + num(y) + ')';

function cutSquare(limit: number): Point[] {
  if (limit === 0) return [[0,0]];
  if (limit <= 4) return [[0,0],[limit,0],[0,limit]];
  if (limit === 8) return [[0,0],[4,0],[4,4],[0,4]];
  return [[0,0],[4,0],[4,limit-4],[limit-4,4],[0,4]];
}

export function VertexLab() {
  const [limit, setLimit] = useState(6);
  const [percent, setPercent] = useState(50);
  const [duplicate, setDuplicate] = useState(false);
  const vertices = cutSquare(limit);
  const left = Math.max(0,limit-4);
  const right = Math.min(limit,4);
  const x = num(left + (right-left)*percent/100);
  const y = num(limit-x);
  const equations = ['x + y = '+limit];
  if (duplicate) equations.push('2x + 2y = '+2*limit);
  // Any tight axis bound adds a second independent normal to (1,1).
  const rank = x === 0 || x === 4 || y === 0 || y === 4 ? 2 : 1;
  if (x===0 || x===4) equations.push('x = '+x);
  if (y===0 || y===4) equations.push('y = '+y);
  const p = pair([x,y]);
  return <section className="svd-lab vector-lab" aria-labelledby="vertex-title">
    <div className="svd-lab-head">
      <h3 id="vertex-title">沿边界找顶点</h3>
      <p>甲、乙两种散茶各有 4 千克。虚线 x + y = b 表示刚好用满包装线的容量。空心圆只在虚线的可行部分移动。</p>
    </div>
    <div className="vector-presets" role="group" aria-label="总量上限">
      {[0,4,6,8].map(v=><button key={v} type="button" className={v===limit?'active':''}
        aria-pressed={v===limit} onClick={()=>setLimit(v)}>b = {v}</button>)}
      <button type="button" aria-pressed={duplicate} className={duplicate?'active':''}
        onClick={()=>setDuplicate(!duplicate)}>再加 2x + 2y ≤ 2b</button>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 340 326" role="img" aria-label={`总量上限 ${limit}，可行顶点为 ${vertices.map(pair).join('、')}，当前位置 ${p}`}>
          <defs><clipPath id="vertex-window"><rect x="24" y="12" width="298" height="294"/></clipPath></defs>
          {[0,1,2,3,4].map(n=><g key={n}>
            <path d={`M${sx(n)} 35V283 M47 ${sy(n)}H295`} stroke="var(--line-strong)"/>
            <text x={sx(n)} y="314" textAnchor="middle" fontSize="15" fill="currentColor">{n}</text>
            <text x="19" y={sy(n)+5} textAnchor="middle" fontSize="15" fill="currentColor">{n}</text>
          </g>)}
          <rect x="47" y="35" width="248" height="248" fill="none" stroke="var(--muted)" strokeWidth="1.4"/>
          {vertices.length>1 && <polygon points={vertices.map(([u,v])=>sx(u)+','+sy(v)).join(' ')}
            fill="var(--green)" fillOpacity=".13" stroke="var(--green)" strokeWidth="2.6"/>}
          <line x1={sx(-1)} x2={sx(5)} y1={sy(limit+1)} y2={sy(limit-5)}
            stroke="currentColor" strokeDasharray="5 5" strokeWidth="2.1" clipPath="url(#vertex-window)"/>
          {vertices.map(([u,v],i)=><circle key={i} cx={sx(u)} cy={sy(v)} r="5" fill="var(--green)" />)}
          <circle cx={sx(x)} cy={sy(y)} r="10" fill="none" stroke="var(--orange)" strokeWidth="3"/>
          <text x="322" y="289" fill="currentColor" fontSize="16">x</text>
          <text x="43" y="17" fill="currentColor" fontSize="16">y</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>总量上限 b <b>{limit}</b>
            <input type="range" min="0" max="8" step="0.5" value={limit} onChange={e=>setLimit(Number(e.target.value))}/></label>
          <label>从左端走向右端 <b>{right===left?'两端重合':percent+'%'}</b>
            <input type="range" min="0" max="100" step="5" value={percent} disabled={right===left} onChange={e=>setPercent(Number(e.target.value))}/></label>
        </div>
        <div aria-live="polite">
          <dl className="svd-readout">
            <div><dt>当前位置</dt><dd>{p}</dd></div>
            <div><dt>区域顶点数</dt><dd>{vertices.length}</dd></div>
            <div><dt>取等的约束数</dt><dd>{equations.length}</dd></div>
            <div><dt>法向量的秩</dt><dd>{rank}</dd></div>
          </dl>
          <p className="svd-note">{equations.join('，')}。{rank===2?'两条独立的等式已经确定这个顶点。':'沿 (1, −1) 正反都能走一小步，当前位置在边的中间。'}</p>
        </div>
      </div>
    </div>
  </section>;
}
