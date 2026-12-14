import { useState } from 'react';

type V = [number,number,number];
const fmt=(n:number)=>String(+n.toFixed(4)).replace('-', '−');
const coords=(v:V)=>'('+v.map(fmt).join(', ')+')';
const axes:V[]=[[1,-1,1],[0,0,1],[1,0,0]];
const names=['书的斜轴','竖轴','沿箭头的轴'];
const rad=Math.PI/180;

export function AxisCircleLab(){
  const [angle,turn]=useState(120);
  const [axis,choose]=useState(0);
  const d=axes[axis];
  const n=d.map(x=>x/Math.hypot(...d)) as V;
  // Project e1 onto the axis. u and v are the two equal-length radii.
  const center=n.map(x=>x*n[0]) as V;
  const u:V=[1-center[0],-center[1],-center[2]];
  const v:V=[0,n[2],-n[1]];
  const arrow=center.map((x,i)=>x+u[i]*Math.cos(angle*rad)+v[i]*Math.sin(angle*rad)) as V;
  const radius=Math.hypot(...u);
  const separation=Math.acos(Math.max(-1,Math.min(1,arrow[0])))/rad;
  const p=(deg:number)=>[207+150*radius*Math.cos(deg*rad),193-150*radius*Math.sin(deg*rad)];
  const [x,y]=p(angle);
  const arc=Array.from({length:121},(_,i)=>p(angle*i/120).join(',')).join(' ');
  return <section className="svd-lab vector-lab" aria-labelledby="axis-circle-title">
    <div className="svd-lab-head"><h3 id="axis-circle-title">沿着转轴看箭头尖走过的圆</h3>
      <p>从轴的正端往回看。圆心是箭头尖在轴上的投影。虚线从圆心指向起点，实线指向现在的位置。切换转轴时视角也会改变。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 414 396" role="img" aria-label={names[axis]+'，绕轴转过 '+angle+' 度，箭头为 '+coords(arrow)}>
          <path d="M27 193H388 M207 20V370" stroke="var(--line-strong)" fill="none"/>
          <circle cx="207" cy="193" r={150*radius} stroke="var(--muted)" strokeWidth="1.5" fill="none"/>
          <line x1="207" y1="193" x2={p(0)[0]} y2="193" stroke="var(--blue)" strokeWidth="2.5" strokeDasharray="6 4"/>
          <polyline points={arc} fill="none" stroke="var(--orange)" strokeWidth="4"/>
          <line x1="207" y1="193" x2={x} y2={y} stroke="var(--green)" strokeWidth="3"/>
          <circle cx="207" cy="193" r="4" fill="var(--ink)"/>
          <circle cx={p(0)[0]} cy="193" r="9" fill="none" stroke="var(--blue)" strokeWidth="2"/>
          <circle cx={x} cy={y} r="5" fill="var(--green)"/>
          <g fill="var(--ink)" fontSize="16" textAnchor="middle">
            <text x="207" y="388">{radius===0?'起点、终点和圆心重合':'橙色弧线为箭头尖走过的路径'}</text>
            <text x="207" y="18">绕轴正转 {angle}°</text>
          </g>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="旋转轴">{names.map((name,i)=>
          <button key={i} type="button" className={i===axis?'active':''} aria-pressed={i===axis} onClick={()=>choose(i)}>{name}</button>)}</div>
        <div className="vector-controls"><label>绕轴转角 {angle}°<input type="range" min="0" max="180" step="1" value={angle} onChange={e=>turn(+e.target.value)}/></label></div>
        <div className="vector-presets" role="group" aria-label="转角示例">{[0,60,90,120,180].map(a=>
          <button key={a} type="button" className={a===angle?'active':''} aria-pressed={a===angle} onClick={()=>turn(a)}>{a}°</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>圆心的房间坐标</dt><dd>{coords(center)}</dd></div>
          <div><dt>圆半径</dt><dd>{fmt(radius)}</dd></div>
          <div><dt>箭头首尾夹角</dt><dd>{fmt(separation)}°</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>转后箭头的房间坐标</dt><dd>{coords(arrow)}</dd></div>
        </dl>
        <p className="svd-note">{['斜轴上保留了一个分量。绕轴转过 120° 时，原来向右的箭头才会朝上。','箭头完全垂直于轴。这时圆心就在原点，两种角相等。','这支箭头始终在轴上，观测它无法确定书转过多少度。'][axis]}</p>
      </div>
    </div>
  </section>;
}
