import { useId, useState } from 'react';

type XY=[number,number];
const fmt=(v:number)=>String(+v.toFixed(3)).replace('-', '−');
const show=([a,b]:XY)=>'('+fmt(a)+', '+fmt(b)+')';
const names=['基座原点 O','光心 C','机身标记 P'];
const X=(x:number)=>72+89*x;
const Y=(y:number)=>173-89*y;

export function OriginSpeedLab(){
  const [offset,set]=useState(2);
  const [probe,pick]=useState(1);
  const [rate,spin]=useState(1);
  const head=useId();
  const points:XY[]=[[0,0],[offset,0],[offset,1]];
  const [x,y]=points[probe];
  const angular:XY=[-rate*y,rate*x];
  const linear:XY=[0,-rate*offset];
  const speed:XY=[angular[0],angular[1]+linear[1]];
  return <section className="svd-lab vector-lab" aria-labelledby="origin-speed-title">
    <div className="svd-lab-head"><h3 id="origin-speed-title">绕光心转动时三个位置的瞬时速度</h3>
      <p>相机只绕固定的光心 C 转。标记 P 在 C 正上方 1 厘米。箭头表示刚体速度场，选中的位置用圆环标出。读数单位为厘米每秒。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 418 350" role="img" aria-label={names[probe]+' 的速度 '+show(speed)+'，光心横坐标 '+offset+' 厘米'}>
          <defs><marker id={head} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--green)"/></marker></defs>
          <path d="M19 173H392 M72 28V309" fill="none" stroke="var(--line-strong)" strokeWidth="1.5"/>
          <text x="398" y="179" fontSize="16" fill="var(--ink)">x</text>
          <text x="66" y="20" fontSize="16" fill="var(--ink)">y</text>
          <line x1={X(offset)} y1={Y(0)} x2={X(offset)} y2={Y(1)} stroke="var(--blue)" strokeWidth="2.5"/>
          {points.map(([u,w],i)=>{
            const dx=-rate*w,dy=rate*(u-offset);
            return <g key={i}>
              {(dx||dy)?<line x1={X(u)} y1={Y(w)} x2={X(u)+34*dx} y2={Y(w)-34*dy} stroke="var(--green)" strokeWidth="3" markerEnd={'url(#'+head+')'}/>:null}
              <circle cx={X(u)} cy={Y(w)} r="4" fill="var(--ink)"/>
              <text x={X(u)+(i===0?-23:i===1?16:0)} y={Y(w)+(i===2?-19:6)} textAnchor="middle" fontSize="17" fill="var(--ink)">{'OCP'[i]}</text>
            </g>;
          })}
          <circle cx={X(x)} cy={Y(y)} r="11" stroke="var(--orange)" fill="none" strokeWidth="2"/>
          <text x="209" y="333" fontSize="15" textAnchor="middle" fill="var(--ink)">没有速度箭头的点此刻静止</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="求速度的位置">{names.map((name,i)=>
          <button type="button" key={i} aria-pressed={probe===i} className={probe===i?'active':''} onClick={()=>pick(i)}>{name}</button>)}</div>
        <div className="vector-controls"><label>光心横坐标 {offset} cm<input type="range" min="0" max="3" step="0.5" value={offset} onChange={e=>set(+e.target.value)}/></label></div>
        <div className="vector-presets" role="group" aria-label="每秒的角速度">{[1,-1].map(a=>
          <button key={a} type="button" aria-pressed={a===rate} className={a===rate?'active':''} onClick={()=>spin(a)}>{a===1?'正转':'反转'} 1 rad/s</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>转动项 ω × p</dt><dd>{show(angular)}</dd></div>
          <div><dt>线分量 v<sub>L</sub></dt><dd>{show(linear)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>两项相加，{names[probe]} 处的速度</dt><dd>{show(speed)}</dd></div>
        </dl>
        <p className="svd-note">{['这里取的是假想刚体在 O 处的速度，基座本身始终固定。','在光心处，两项正好抵消。','标记距光心始终为 1 厘米，速度大小与光心到 O 的距离无关。'][probe]}</p>
      </div>
    </div>
  </section>;
}
