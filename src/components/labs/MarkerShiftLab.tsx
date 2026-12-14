import { useState } from 'react';

type Pair=[number,number];
const fmt=(v:number)=>String(+v.toFixed(5)).replace('-', '−');
const show=([x,y]:Pair)=>'('+fmt(x)+', '+fmt(y)+')';
const modes=['相机系右乘','基座系左乘','右乘时照抄平移列','左乘时漏掉原点偏移'];
const angle=Math.PI/180, c=Math.cos(angle), s=Math.sin(angle);
const a=s/angle,b=2*Math.sin(angle/2)**2/angle;
const right:Pair=[(2*a-b)/(a*a+b*b),(-2*b-a)/(a*a+b*b)];
const left:Pair=[-right[1]+40*angle,right[0]-100*angle];
const inputs:Pair[]=[right,left,[2,-1],[-right[1],right[0]]];
const X=(v:number)=>188+52*v;
const Y=(v:number)=>268-52*v;
const names=['正侧标记','光心','负侧标记'];

export function MarkerShiftLab(){
  const [mode,change]=useState(0);
  const [d,move]=useState(100);
  const [u,v]=inputs[mode];
  const tx=a*u-b*v,ty=b*u+a*v;
  const dx=mode%2===0?-ty:100*(c-1)-40*s+tx;
  const dy=mode%2===0?tx:100*s+40*(c-1)+ty;
  const shifts:Pair[]=[[dx-d*s,dy+d*(c-1)],[dx,dy],[dx+d*s,dy-d*(c-1)]];
  const error=Math.hypot(dx-1,dy-2);
  return <section className="svd-lab vector-lab" aria-labelledby="marker-shift-title">
    <div className="svd-lab-head"><h3 id="marker-shift-title">用两个标记量出光心的移动</h3>
      <p>把三段位移的起点移到同一个原点，横纵轴单位均为毫米。两处标记的位移用虚线，光心的位移用实线。空心圆标出光心应有的位移 (1, 2)。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 325" role="img" aria-label={modes[mode]+'，光心位移 '+show([dx,dy])+'，误差 '+fmt(error)+' 毫米'}>
          {[-3,-2,-1,0,1,2,3,4].map(n=><g key={n}>
            <line x1={X(n)} y1="28" x2={X(n)} y2="268" stroke={n===0?'var(--ink)':'var(--line-strong)'}/>
            <text x={X(n)} y="291" fontSize="15" textAnchor="middle" fill="var(--ink)">{fmt(n)}</text>
          </g>)}
          {[0,1,2,3,4].map(n=><g key={n}>
            <line x1="32" y1={Y(n)} x2="396" y2={Y(n)} stroke={n===0?'var(--ink)':'var(--line-strong)'}/>
            <text x="22" y={Y(n)+5} textAnchor="end" fontSize="15" fill="var(--ink)">{n}</text>
          </g>)}
          <text x="180" y="20" fontSize="15" fill="var(--ink)">Δy</text>
          <text x="386" y="313" fontSize="15" fill="var(--ink)">Δx</text>
          <line x1={X(shifts[0][0])} y1={Y(shifts[0][1])} x2={X(shifts[2][0])} y2={Y(shifts[2][1])} stroke="var(--muted)" strokeWidth="1.8"/>
          {[0,2,1].map(i=>{
            const [x,y]=shifts[i];
            const color=['var(--orange)','var(--green)','var(--blue)'][i];
            return <g key={i}>
              <line x1={X(0)} y1={Y(0)} x2={X(x)} y2={Y(y)} stroke={color} strokeWidth={i===1?3:2.5} strokeDasharray={i===1?undefined:'5 4'}/>
              <circle cx={X(x)} cy={Y(y)} r="4" fill={color}/>
              {i!==1 && d>=25 && <text x={X(x)} y={Y(y)-12} textAnchor="middle" fontSize="15" fill="var(--ink)">{i===0?'正侧':'负侧'}</text>}
            </g>;
          })}
          <circle cx={X(1)} cy={Y(2)} r="9" fill="none" strokeWidth="2" stroke="var(--ink)"/>
        </svg>
        <p className="svd-note">{mode===2?'实心点与空心圆非常接近。看误差读数，图的精度不足以分辨这点偏差。':d===0?'两个标记都移到光心，三段位移重合。':'灰线的中点是两段标记位移的平均值，正好落在光心位移的终点。'}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="执行的指令">{modes.map((label,i)=>
          <button type="button" key={i} className={mode===i?'active':''} aria-pressed={mode===i} onClick={()=>change(i)}>{label}</button>)}</div>
        <div className="vector-controls"><label>每侧标记到光心 {d} mm<input type="range" min="0" max="150" step="5" value={d} onChange={e=>move(+e.target.value)}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          {shifts.map((p,i)=><div key={i} style={{gridColumn:'1 / -1'}}><dt>{names[i]}位移</dt><dd>{show(p)}</dd></div>)}
          <div style={{gridColumn:'1 / -1'}}><dt>光心到目标的距离（毫米）</dt><dd>{fmt(error)}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
