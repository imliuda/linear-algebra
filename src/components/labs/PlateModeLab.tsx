import { useState } from 'react';

const fmt = (x: number) => String(Number(x.toFixed(4))).replace('-', '−');
const indices = (m: number) => Array.from({length:m},(_,i)=>i+1);
const mode = (k: number, i: number, m: number) => Math.sin(Math.PI*k*i/(m+1));
const eigenvalue = (k: number, m: number) => 4*Math.sin(Math.PI*k/(2*(m+1)))**2;

export function PlateModeLab() {
  const [size,setSize] = useState(3);
  const [p,setP] = useState(1);
  const [q,setQ] = useState(1);
  const points = indices(size);
  const cell = 270/size;
  const max = Math.max(...points.map(i=>Math.abs(mode(p,i,size)))) *
    Math.max(...points.map(j=>Math.abs(mode(q,j,size))));
  const value = (i: number, j: number) => mode(p,i,size)*mode(q,j,size)/max;
  const multiplier = eigenvalue(p,size)+eigenvalue(q,size);
  // The fixed left edge gives a right-hand side supported in column 1.
  const visible = p%2 === 1;
  function resize(n: number) {
    setP(Math.min(p,n));
    setQ(Math.min(q,n));
    setSize(n);
  }
  return <section className="svd-lab vector-lab" aria-labelledby="plate-mode-title">
    <div className="svd-lab-head">
      <h3 id="plate-mode-title">网格上的特征向量</h3>
      <p>每幅图表示一份温度误差，最大绝对值调为 1 度，外圈误差为零。三行三列时直接读数，格子更多时用 +、−、0 标记正负和零，底色越深，误差绝对值越大。沿用左边界 80 度的题目，初值为零。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 320 332" role="img" aria-label={size+' 行 '+size+' 列，竖向序号 '+p+'，横向序号 '+q+'，残差的最大绝对值 '+fmt(multiplier)}>
          <text x="160" y="21" textAnchor="middle" fontSize="14" fill="var(--ink)">横向序号 q = {q}</text>
          {points.map(i=>points.map(j=>{
            const v = value(i,j);
            const x = 25+(j-1)*cell, y = 31+(i-1)*cell;
            return <g key={i+'-'+j}>
              <rect x={x} y={y} width={cell} height={cell} stroke="var(--muted)" strokeWidth={0.6}
                fill={v>0?'var(--orange)':'var(--blue)'} fillOpacity={Math.abs(v)*0.45} data-value={fmt(v)}/>
              <text x={x+cell/2} y={y+cell/2+(size===15?4:5)} textAnchor="middle" fill="var(--ink)" fontSize={size===3?17:size===7?14:12}>
                {size===3?fmt(v):Math.abs(v)<1e-9?'0':v>0?'+':'−'}
              </text>
            </g>;
          }))}
          <text x="160" y="322" textAnchor="middle" fontSize="14" fill="var(--ink)">竖向序号 p = {p}</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="每边内点数">
          {[3,7,15].map(n=><button type="button" key={n} aria-pressed={n===size}
            className={n===size?'active':''} onClick={()=>resize(n)}>{n} × {n}</button>)}
        </div>
        <div className="vector-controls">
          <label>竖向序号 p <b>{p}</b>
            <input type="range" min="1" max={size} value={p} onChange={e=>setP(e.target.valueAsNumber)}/>
          </label>
          <label>横向序号 q <b>{q}</b>
            <input type="range" min="1" max={size} value={q} onChange={e=>setQ(e.target.valueAsNumber)}/>
          </label>
        </div>
        <div className="vector-presets" role="group" aria-label="误差变化快慢">
          <button type="button" aria-pressed={p===1 && q===1} className={p===1 && q===1?'active':''}
            onClick={()=>{setP(1);setQ(1)}}>最慢变化</button>
          <button type="button" aria-pressed={p===size && q===size} className={p===size && q===size?'active':''}
            onClick={()=>{setP(size);setQ(size)}}>逐格变号</button>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>竖向倍率</dt><dd>{fmt(eigenvalue(p,size))}</dd></div>
          <div><dt>横向倍率</dt><dd>{fmt(eigenvalue(q,size))}</dd></div>
          <div><dt>最大绝对残差</dt><dd>{fmt(multiplier)}</dd></div>
          <div><dt>初始残差在此方向的分量</dt><dd>{visible?'非零':'为零'}</dd></div>
        </dl>
        <p className="svd-note">{visible?'第一列的误差相加不为零，所以这幅图与初始残差的内积非零。':'第一列上下反对称，与左列全为 80 的初始残差做内积会相互抵消。'}</p>
      </div>
    </div>
  </section>;
}
