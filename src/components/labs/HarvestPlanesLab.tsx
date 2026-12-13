import { useState } from 'react';

type Point = [number, number, number];
const harvest: Point = [9.25, 4.25, 2.75];
const along: Point = [0.32, 0.32, -1.6];
const records: { name: string; normal: Point; total: number; color: string; u: Point; v: Point }[] = [
  { name: '一', normal: [3, 2, 1], total: 39, color: 'var(--green)', u: along, v: [0.94, -1.41, 0] },
  { name: '二', normal: [2, 3, 1], total: 34, color: 'var(--blue)', u: along, v: [1.41, -0.94, 0] },
  { name: '三', normal: [1, 2, 3], total: 26, color: 'var(--orange)', u: [1.4, -0.7, 0], v: [0, 1.2, -0.8] },
  { name: '复核', normal: [1, 1, 1], total: 16.75, color: 'var(--red)', u: [1.3, -1.3, 0], v: [0, 1, -1] },
];
const fixed = (x: number) => Number(x.toFixed(3)).toString();
const sum = (base: Point, u: Point, s: number, v: Point, t: number): Point => [
  base[0] + s*u[0] + t*v[0], base[1] + s*u[1] + t*v[1], base[2] + s*u[2] + t*v[2],
];

export function HarvestPlanesLab() {
  const [count, setCount] = useState(1);
  const [turn, setTurn] = useState(35);
  const [position, setPosition] = useState(60);
  const [across, setAcross] = useState(45);
  const a = turn * Math.PI / 180;
  const sample = sum(harvest, along, count < 3 ? position/100 : 0, records[0].v, count === 1 ? across/100 : 0);

  function screen([x,y,z]: Point) {
    const dx = x-harvest[0], dy = y-harvest[1], dz = z-harvest[2];
    return [210 + 66*(dx*Math.cos(a)-dy*Math.sin(a)),
      140 + 66*(0.43*(dx*Math.sin(a)+dy*Math.cos(a))-0.9*dz)];
  }

  const [cx,cy] = screen(sample);
  const axisBase: Point = [8.35,3.35,1.85];
  return <section className="svd-lab vector-lab" aria-labelledby="harvest-lab">
    <div className="svd-lab-head"><h3 id="harvest-lab">一张记录容许哪些答案？</h3>
      <p>黑点代表对三种禾每捆产量的一份猜测。图中取出解附近的一小片空间，每张薄片是相应平面的一部分。</p></div>
    <div className="vector-presets" role="group" aria-label="显示的收成记录">
      {['只看第一份','加上第二份','加上第三份','再看复核记录'].map((label,i) =>
        <button type="button" key={label} aria-pressed={count===i+1} className={count===i+1?'active':''} onClick={()=>setCount(i+1)}>{label}</button>)}
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 420 295" role="img" aria-label={`已显示 ${count} 份记录，候选产量 ${sample.map(fixed).join('、')} 斗`}>
        {records.slice(0,count).map((r,i) => {
          const center: Point = i===3 ? [harvest[0],harvest[1],harvest[2]+0.5] : harvest;
          const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>screen(sum(center,r.u,s,r.v,t)).join(','));
          return <polygon key={r.name} points={corners.join(' ')} fill={r.color} fillOpacity=".19" stroke={r.color} strokeWidth="1.6"/>;
        })}
        {count>=2 && <polyline points={[-1,1].map(s=>screen(sum(harvest,along,s,along,0)).join(',')).join(' ')} stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="5 3"/>}
        {['上禾','中禾','下禾'].map((label,i)=>{
          const end: Point = [...axisBase]; end[i]+=1.2;
          const [x,y]=screen(end); const [ox,oy]=screen(axisBase);
          return <g key={label}><line x1={ox} y1={oy} x2={x} y2={y} stroke="var(--muted)"/><text x={x} y={y-4} textAnchor="middle" fontSize="12" fill="var(--ink)">{label}</text></g>;
        })}
        <circle cx={cx} cy={cy} r="5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="2"/>
      </svg>
    </div><div className="svd-panel"><div className="vector-controls">
      {count<3 && <label>{count===1?'沿平面移动':'沿交线移动'}<input type="range" min="-100" max="100" value={position} onChange={e=>setPosition(Number(e.target.value))}/></label>}
      {count===1 && <label>换一个平面内的方向<input type="range" min="-100" max="100" value={across} onChange={e=>setAcross(Number(e.target.value))}/></label>}
      <label>转动视角 <b>{turn}°</b><input type="range" min="-180" max="180" value={turn} onChange={e=>setTurn(Number(e.target.value))}/></label>
    </div>
    <p>每捆上、中、下禾分别出 <b>{sample.map(fixed).join('、')}</b> 斗。</p>
    <dl className="svd-readout">{records.slice(0,count).map(r=><div key={r.name}><dt>记录{r.name} · 应为 {r.total} 斗</dt>
      <dd>{fixed(r.normal.reduce((total,coef,i)=>total+coef*sample[i],0))} 斗</dd></div>)}</dl>
    </div></div>
    <p className="svd-note" aria-live="polite">{[
      '移动黑点。三种产量都可以改变，第一份总数仍是 39 斗。',
      '虚线是前两个平面的交线。现在只剩一种自由走法，两份总数都保持原值。',
      '第三个平面只在黑点处穿过交线。转动视角可以从另一侧查看交点。',
      '假设另外各取一捆，共测得 16.75 斗。前三份唯一允许的黑点只给出 16.25 斗，四份记录没有公共解。',
    ][count-1]}</p>
  </section>;
}
