import { useId, useState } from 'react';

const fmt = (v: number) => String(+v.toFixed(5)).replace('-', '−');
const X = (t: number) => 206+67*t;
const Y = (v: number) => 366-67*v;
const curve = Array.from({ length: 221 }, (_,i)=>{
  const t=(i-110)/50;
  return X(t)+','+Y(t*t);
}).join(' ');

export function TangentProjectionLab() {
  const [x,choose] = useState(1);
  const clip=useId();
  const slope=2*x;
  const h=(1-x+slope*(3-x*x))/(1+slope*slope);
  const t=x+h, p=x*x+slope*h, actual=t*t;
  const loss = (a: number,b: number) => ((a-1)**2+(b-3)**2)/2;
  const tangent=(a: number)=>x*x+slope*(a-x);
  return <section className="svd-lab vector-lab" aria-labelledby="tangent-projection-title">
    <div className="svd-lab-head">
      <h3 id="tangent-projection-title">切线上的垂足与曲线上的新预测</h3>
      <p>两项预测为 (x, x²)。十字是观测 (1, 3)，方块是起点。空心圆是观测到虚线的垂足，实心圆用新参数重新计算。两轴刻度相同。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 412 430" role="img" aria-label={'起点参数 '+fmt(x)+'，切线垂足 ('+fmt(t)+', '+fmt(p)+')，实际新预测 ('+fmt(t)+', '+fmt(actual)+')'}>
          <defs><clipPath id={clip}><rect x="35" y="30" width="342" height="370"/></clipPath></defs>
          {[0,1,2,3,4,5].map(n=><g key={n}>
            <line x1="35" x2="377" y1={Y(n)} y2={Y(n)} stroke={n?'var(--line-strong)':'var(--ink)'}/>
            <text x="26" y={Y(n)+5} fontSize="15" textAnchor="end" fill="var(--ink)">{n}</text></g>)}
          {[-2,-1,0,1,2].map(n=><g key={n}>
            <line x1={X(n)} x2={X(n)} y1="30" y2="400" stroke={n?'var(--line)':'var(--ink)'}/>
            <text x={X(n)} y="418" fontSize="15" textAnchor="middle" fill="var(--ink)">{fmt(n)}</text></g>)}
          <text x="12" y="18" fontSize="15" fill="var(--ink)">第二项</text>
          <text x="402" y="418" textAnchor="end" fontSize="15" fill="var(--ink)">第一项</text>
          <g clipPath={'url(#'+clip+')'}>
            <polyline points={curve} stroke="var(--green)" strokeWidth="2.5" fill="none"/>
            <line x1={X(-3)} x2={X(3)} y1={Y(tangent(-3))} y2={Y(tangent(3))} strokeDasharray="6 5" stroke="var(--blue)" strokeWidth="2.2"/>
            <line x1={X(1)} x2={X(t)} y1={Y(3)} y2={Y(p)} stroke="var(--ink)" strokeWidth="1.8"/>
            <line x1={X(t)} x2={X(t)} y1={Y(p)} y2={Y(actual)} stroke="var(--orange)" strokeWidth="2.6"/>
          </g>
          <rect x={X(x)-4} y={Y(x*x)-4} width="8" height="8" fill="var(--ink)"/>
          <circle cx={X(t)} cy={Y(p)} r="7" fill="none" stroke="var(--blue)" strokeWidth="2.5"/>
          <circle cx={X(t)} cy={Y(actual)} r="4" fill="var(--orange)" stroke="var(--ink)"/>
          <path d={'M'+(X(1)-7)+' '+Y(3)+'h14 M'+X(1)+' '+(Y(3)-7)+'v14'} strokeWidth="3" stroke="var(--ink)"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="起点示例">{[1,1.8,-1,0].map(v=>
          <button type="button" key={v} className={x===v?'active':''} aria-pressed={x===v} onClick={()=>choose(v)}>x = {fmt(v)}</button>)}</div>
        <div className="vector-controls"><label>起点 x = {fmt(x)}<input type="range" min="-2" max="2" step="0.01" value={x} onChange={e=>choose(Number(e.target.value))}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>改动 h</dt><dd>{fmt(h)}</dd></div><div><dt>新参数</dt><dd>{fmt(t)}</dd></div>
          <div><dt>第二项的差 h²</dt><dd>{fmt(h*h)}</dd></div><div><dt>当前损失</dt><dd>{fmt(loss(x,x*x))}</dd></div>
          <div><dt>切线预报的损失</dt><dd>{fmt(loss(t,p))}</dd></div><div><dt>实际新损失</dt><dd>{fmt(loss(t,actual))}</dd></div>
        </dl>
        <p className="svd-note">黑色线段垂直于当前切线。走完后应在实心圆处重新画切线。{Math.abs(h)<0.01?'步子很小，两枚圆点几乎重合。':''}</p>
      </div>
    </div>
  </section>;
}
