import { useState } from 'react';

const X=(x:number)=>205+77*x;
const Y=(y:number)=>202-77*y;
const fmt=(x:number)=>String(+x.toFixed(5)).replace('-', '−');
const show=(x:number,y:number)=>'('+fmt(x)+', '+fmt(y)+')';
const targets=[[-1,0],[1,0],[0,1]];
const names=['向左','向右','向上'];

export function ArmVelocityLab(){
  const [elbow,bend]=useState(0);
  const [index,choose]=useState(0);
  const [lambda,damp]=useState(0.2);
  const [x,y]=targets[index];
  const r=elbow*Math.PI/180, c=Math.cos(r), s=elbow===180?0:Math.sin(r);
  // Shoulder angle 0. The columns are (-s,1+c) and (-s,c).
  const ellipse=Array.from({length:181},(_,i)=>{
    const a=Math.cos(i*Math.PI/90),b=Math.sin(i*Math.PI/90);
    return X(-s*(a+b))+','+Y(a+c*(a+b));
  }).join(' ');
  const trace=3+2*c;
  const large=Math.sqrt((trace+Math.sqrt(trace*trace-4*s*s))/2);
  const small=s/large;
  const z=lambda*lambda;
  const g=-s*x+(1+c)*y,h=-s*x+c*y;
  const det=s*s+z*(trace+z);
  const a=((1+z)*g-(1+c)*h)/det;
  const b=((2+2*c+z)*h-(1+c)*g)/det;
  const u=-s*(a+b),v=a+c*(a+b);
  return <section className="svd-lab vector-lab" aria-labelledby="arm-velocity-title">
    <div className="svd-lab-head"><h3 id="arm-velocity-title">从关节速度圆到指尖速度椭圆</h3>
      <p>肩角固定为零。蓝线是长度为一的关节速度映出的边界，虚线是指尖速度单位圆。空心圆是期望速度，实心点是阻尼解给出的速度。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 410 404" role="img" aria-label={'肘角 '+elbow+' 度，期望速度 '+show(x,y)+'，阻尼解的指尖速度 '+show(u,v)}>
          {[-2,-1,0,1,2].map(n=><g key={n}>
            <line x1={X(n)} x2={X(n)} y1="21" y2="383" stroke={n?'var(--line-strong)':'var(--muted)'}/>
            <line x1="24" x2="386" y1={Y(n)} y2={Y(n)} stroke={n?'var(--line-strong)':'var(--muted)'}/>
            <text x={X(n)} y="398" textAnchor="middle" fontSize="15" fill="var(--ink)">{fmt(n)}</text>
            <text x="21" y={Y(n)+5} textAnchor="end" fontSize="15" fill="var(--ink)">{fmt(n)}</text>
          </g>)}
          <text x="217" y="21" fontSize="15" fill="var(--ink)">纵向速度</text>
          <text x="397" y="193" textAnchor="end" fontSize="15" fill="var(--ink)">横向速度</text>
          <circle cx={X(0)} cy={Y(0)} r="77" fill="none" stroke="var(--ink)" strokeDasharray="5 6" strokeWidth="1.5"/>
          <polyline points={ellipse} fill="var(--blue)" fillOpacity="0.085" stroke="var(--blue)" strokeWidth="2.6"/>
          <line x1={X(0)} y1={Y(0)} x2={X(u)} y2={Y(v)} stroke="var(--green)" strokeWidth="3"/>
          <circle cx={X(x)} cy={Y(y)} r="10" fill="none" stroke="var(--orange)" strokeWidth="3"/>
          <circle cx={X(u)} cy={Y(v)} r="5" fill="var(--green)"/>
        </svg>
        <p className="svd-note">{Math.hypot(a,b)>1.00001?'算出的关节速度长度超过一。蓝线用来比较方向，阻尼没有强制限速。':s===0?'椭圆压成了线段，指尖的水平速度只能为零。':'比较两条半轴的长度，看看哪一个方向更难运动。'}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="期望速度方向">{names.map((name,i)=>
          <button type="button" key={i} aria-pressed={index===i} className={index===i?'active':''} onClick={()=>choose(i)}>{name}</button>)}</div>
        <div className="vector-controls">
          <label>肘角 {elbow}°<input type="range" min="0" max="180" step="1" value={elbow} onChange={e=>bend(+e.target.value)}/></label>
          <label>阻尼 λ = {lambda}<input type="range" min="0.01" max="1" step="0.01" value={lambda} onChange={e=>damp(+e.target.value)}/></label>
        </div>
        <div className="vector-presets" role="group" aria-label="肘角示例">{[0,5,90,180].map(v=>
          <button type="button" key={v} aria-pressed={elbow===v} className={elbow===v?'active':''} onClick={()=>bend(v)}>{v}°</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>长半轴</dt><dd>{fmt(large)}</dd></div>
          <div><dt>短半轴</dt><dd>{fmt(small)}</dd></div>
          <div><dt>可操作度</dt><dd>{fmt(s)}</dd></div>
          <div><dt>关节速度长度</dt><dd>{fmt(Math.hypot(a,b))}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>肩、肘角速度（弧度每秒）</dt><dd>{show(a,b)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>指尖速度（格每秒）</dt><dd>{show(u,v)}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
