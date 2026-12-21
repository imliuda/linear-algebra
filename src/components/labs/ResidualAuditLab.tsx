import { useState } from 'react';

const readings=[2,3.2,5.1,7.9];
const dot=(v:number[],w:number[])=>v.reduce((sum,x,i)=>sum+x*w[i],0);
const fmt=(v:number,n=5)=>String(+v.toFixed(n)).replace('-', '−');

// For these two datasets, all three undamped trial steps pass the gain test.
function fit(count: 3 | 4) {
  let a=2,b=0.4;
  const rows=[];
  for(let k=0;k<=3;k++){
    const model=readings.map((_,t)=>a*Math.exp(b*t));
    const errors=model.map((p,t)=>p-readings[t]);
    const residual=errors.slice(0,count);
    const loss=dot(residual,residual)/2;
    rows.push({a,b,errors,loss,last:model[3]});
    if(k===3)break;
    const u=residual.map((_,t)=>Math.exp(b*t));
    const v=u.map((x,t)=>a*t*x);
    const parallel=dot(u,v)/dot(u,u);
    const perp=v.map((x,t)=>x-parallel*u[t]);
    const db=-dot(perp,residual)/dot(perp,perp);
    const da=-dot(u,residual)/dot(u,u)-parallel*db;
    a+=da;
    b+=db;
  }
  return rows;
}
const all=fit(4),partial=fit(3);

export function ResidualAuditLab() {
  const [hide,choose]=useState(false);
  const [iteration,change]=useState(3);
  const {a,b,errors,loss,last}=(hide?partial:all)[iteration];
  const limit=[1.4,0.4,0.3,0.3][iteration];
  const y=(v:number)=>144-104*v/limit;
  return <section className="svd-lab vector-lab" aria-labelledby="residual-audit-title">
    <div className="svd-lab-head"><h3 id="residual-audit-title">四行拟合与留出末行的对照</h3>
      <p>第 0 到 3 分钟，方块边长依次为 2、3.2、5.1、7.9 厘米。起始边长 a 和每分钟的倍数 q 一起估计。柱子表示预测边长减实测边长。同一轮的两种安排共用纵轴刻度，切换轮次时刻度会改变。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 312" role="img" aria-label={(hide?'前三行拟合':'四行拟合')+'，四帧边长的残差（厘米）为 '+errors.map(e=>fmt(e)).join('、')}>
          {[-limit,0,limit].map(t=><g key={t}>
            <line x1="54" x2="408" y1={y(t)} y2={y(t)} stroke={t===0?'var(--ink)':'var(--line-strong)'}/>
            <text x="47" y={y(t)+5} textAnchor="end" fill="var(--ink)" fontSize="15">{fmt(t)}</text>
          </g>)}
          <text x="16" y="19" fill="var(--ink)" fontSize="15">残差（厘米）</text>
          {errors.map((v,t)=><g key={t}>
            <rect x={74+88*t} y={Math.min(y(v),144)} width="42" height={Math.abs(y(v)-144)}
              fill={hide&&t===3?'var(--orange)':'var(--green)'}/>
            <text x={95+88*t} y={y(v)+(v<0?18:-8)} fontSize="14" textAnchor="middle" fill="var(--ink)">{fmt(v,4)}</text>
            <text x={95+88*t} y="285" fontSize="15" textAnchor="middle" fill="var(--ink)">{t} 分钟</text>
            <text x={95+88*t} y="305" textAnchor="middle" fontSize="13" fill="var(--ink)">{hide && t===3 ? '检验' : '拟合'}</text>
          </g>)}
        </svg>
        <p className="svd-note">{hide?'第 3 分钟的 7.9 厘米只在计算完参数后才拿来比较。':'四个时刻都参与确定参数。'}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="参与拟合的读数">{['四行都用','只用前三行'].map((label,i)=>
          <button type="button" key={label} aria-pressed={hide===Boolean(i)} className={hide===Boolean(i)?'active':''} onClick={()=>choose(Boolean(i))}>{label}</button>)}</div>
        <div className="vector-controls"><label>完成的更新次数 {iteration}
          <input type="range" min="0" max="3" step="1" value={iteration} onChange={e=>change(Number(e.target.value))}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>起始边长 a（厘米）</dt><dd>{fmt(a,6)}</dd></div>
          <div><dt>对数增长率 b</dt><dd>{fmt(b,6)}</dd></div>
          <div><dt>{hide?'末帧预报':'末帧拟合值'}（厘米）</dt><dd>{last.toFixed(5)}</dd></div>
          <div><dt>末帧残差（厘米）</dt><dd>{fmt(errors[3])}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>{hide?'前三行':'全部四行'}的半平方损失</dt><dd>{fmt(loss,8)}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">两次都从 a = 2、b = 0.4 出发。当前每分钟的倍数 q = e<sup>b</sup> ≈ {Math.exp(b).toFixed(5)}。</p>
      </div>
    </div>
  </section>;
}
