import { useId, useState } from 'react';

const fmt = (n: number) => String(+n.toFixed(6)).replace('-', '−');
const directions = [
  ['沿 x 轴', 1, 0], ['沿对角线', 1, 1], ['沿梯度', 8, 3],
  ['沿切线', 3, -8], ['沿负梯度', -8, -3],
] as const;
const scale = 264;
const px = (x: number) => 202 + scale * (x - 1);
const py = (y: number) => 193 - scale * (y - 2);
function contour(level: number) {
  const points = [];
  for (let i=0; i<=320; i++) {
    const x = 0.4 + 1.2*i/320;
    const y = (level - x*x)/(3*x);
    if (y>=1.4 && y<=2.6) points.push(px(x)+','+py(y));
  }
  return points.join(' ');
}
const curves = [4,5,6,7,8,9,10].map(level=>({level,points:contour(level)}));

export function GradientDirectionLab() {
  const [choice, select] = useState(3);
  const [step, change] = useState(0.4);
  const [compare, setCompare] = useState(false);
  const arrow = useId();
  const [name, a, b] = directions[choice];
  const length = Math.hypot(a,b);
  const u = a/length, v = b/length;
  const slope = (8*a+3*b)/length;
  const x = 1+step*u, y = 2+step*v;
  const actual = x*x+3*x*y-7;
  const showContour = choice===3 && compare;
  const onContour = (7-x*x)/(3*x);
  const tangentX = 0.6*3/8;
  return <section className="svd-lab vector-lab" aria-labelledby="gradient-direction-title">
    <div className="svd-lab-head"><h3 id="gradient-direction-title">从同一点向五个方向走</h3>
      <p>函数为 x² + 3xy。起点在加粗的等值线 f = 7 上，虚线是过起点的切线。淡色圆周上的点到起点一样远。实心点是沿选定方向走出的终点。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 404 394" role="img" aria-label={name+'走 '+fmt(step)+'，终点为 ('+fmt(x)+', '+fmt(y)+')，函数值改变 '+fmt(actual)+(showContour ? '，等值线上的点还要向上移 '+fmt(onContour-y) : '')}>
          <defs><marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--ink)"/></marker></defs>
          <rect x={px(0.4)} y={py(2.6)} width={scale*1.2} height={scale*1.2} fill="var(--paper)" stroke="var(--line-strong)"/>
          {[0.5,1,1.5].map(t=><g key={t} fontSize="15" fill="var(--ink)">
            <text x={px(t)} y="375" textAnchor="middle">{t}</text>
            <text x="35" y={py(t+1)+5} textAnchor="end">{t+1}</text>
            <path d={'M'+px(t)+' 35v316 M44 '+py(t+1)+'h316'} stroke="var(--line)"/>
          </g>)}
          <text x="380" y="375" fill="var(--ink)" fontSize="16">x</text>
          <text x="31" y="22" fill="var(--ink)" fontSize="16">y</text>
          {curves.map(({level,points})=><polyline key={level} points={points} fill="none" stroke={level===7?'var(--green)':'var(--line-strong)'} strokeWidth={level===7?3:1.5}/>)}
          {[5,7,9].map(f=><text key={f} x={px((-7.8+Math.sqrt(7.8**2+4*f))/2)} y="24" textAnchor="middle" fontSize="15" fill={f===7?'var(--green)':'var(--muted)'}>f={f}</text>)}
          <circle cx={px(1)} cy={py(2)} r={step*scale} fill="none" stroke="var(--muted)" strokeDasharray="2 4" strokeWidth="1.5"/>
          <line x1={px(1-tangentX)} x2={px(1+tangentX)} y1={py(2.6)} y2={py(1.4)} stroke="var(--ink)" strokeDasharray="7 5" strokeWidth="1.75"/>
          <line x1={px(1)} y1={py(2)} x2={px(x)} y2={py(y)} stroke="var(--ink)" strokeWidth="3" markerEnd={step>=0.1?'url(#'+arrow+')':undefined}/>
          <circle cx={px(1)} cy={py(2)} r="4" fill="var(--ink)"/>
          <circle cx={px(x)} cy={py(y)} r="5" fill="var(--orange)" stroke="var(--ink)" strokeWidth="1.5"/>
          {showContour && <g stroke="var(--ink)" fill="none" strokeWidth="2">
            <line x1={px(x)} y1={py(y)} x2={px(x)} y2={py(onContour)} strokeDasharray="2 2" />
            <rect x={px(x)-7} y={py(onContour)-7} width="14" height="14" />
          </g>}
        </svg>
      </div>
      <div className="svd-panel">
        <div role="group" aria-label="行走方向" className="vector-presets">
          {directions.map(([label],i)=><button key={label} type="button" aria-pressed={choice===i} className={choice===i?'active':''} onClick={()=>select(i)}>{label}</button>)}
        </div>
        <div className="vector-controls">
          <label>步长 t = {fmt(step)}<input type="range" min="0.05" max="0.55" step="0.05" value={step} onChange={e=>change(Number(e.target.value))}/></label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>起点方向导数</dt><dd>{fmt(slope)}</dd></div>
          <div><dt>一阶预测</dt><dd>{fmt(step*slope)}</dd></div>
          <div><dt>实际增量</dt><dd>{fmt(actual)}</dd></div>
          <div><dt>余项</dt><dd>{fmt(actual-step*slope)}</dd></div>
        </dl>
        {choice===3 && <>
          <div className="vector-presets">
            <button type="button" aria-pressed={compare} className={compare?'active':''} onClick={()=>setCompare(!compare)}>对照等值线上的点</button>
          </div>
          {compare && <p className="svd-note" aria-live="polite">横坐标同为 {fmt(x)}。从实心点向上移 {fmt(onContour-y)}，到空心方框时，纵坐标由 {fmt(y)} 变为 {fmt(onContour)}，函数值由 {fmt(7+actual)} 回到 7。上表仍记录沿直线走的结果。</p>}
        </>}
        <p className="svd-note">{choice===3?'沿切线的一阶预测恒为零。把步长减半，留意实际增量的绝对值。':'起点与方向不变时，调整步长不会改变方向导数。'}读数保留至多六位小数。</p>
      </div>
    </div>
  </section>;
}
