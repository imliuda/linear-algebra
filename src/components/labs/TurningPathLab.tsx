import { useState } from 'react';

type Pair = [number,number];
const fmt=(x:number)=>String(+x.toFixed(5)).replace('-', '−');
const show=([x,y]:Pair)=>'('+fmt(x)+', '+fmt(y)+')';
const X=(x:number)=>114+252*x;
const Y=(y:number)=>267-252*y;
const points=(path:Pair[])=>path.map(([x,y])=>X(x)+','+Y(y)).join(' ');

function walk(theta:number,steps:number){
  const path:Pair[]=[[0,0]];
  for(let k=0;k<steps;k++){
    const [x,y]=path[k];
    const heading=theta*k/steps;
    path.push([x+Math.cos(heading)/steps,y+Math.sin(heading)/steps]);
  }
  return path;
}

export function TurningPathLab(){
  const [degrees,turn]=useState(90);
  const [steps,divide]=useState(4);
  const theta=degrees*Math.PI/180;
  const path=walk(theta,steps);
  const [px,py]=path[steps];
  const arc:Pair[]=Array.from({length:181},(_,i)=>{
    const s=i/180;
    return theta===0?[s,0]:[Math.sin(s*theta)/theta,2*Math.sin(s*theta/2)**2/theta];
  });
  const [x,y]=arc[180];
  return <section className="svd-lab vector-lab" aria-labelledby="turning-path-title">
    <div className="svd-lab-head"><h3 id="turning-path-title">每一小步都转到当时的方向</h3>
      <p>一秒走 1 厘米，从原点朝右出发。折线每段按段首的朝向走，方块标出终点。绿色曲线连续转向，圆点是实际终点。坐标单位为厘米。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 316" role="img" aria-label={steps+' 段的终点 '+show([px,py])+'，连续转动的终点 '+show([x,y])}>
          {[0,0.25,0.5,0.75,1].map(t=><g key={t}>
            <line x1={X(t)} x2={X(t)} y1="8" y2="267" stroke={t?'var(--line-strong)':'var(--ink)'}/>
            <line x1="30" x2="391" y1={Y(t)} y2={Y(t)} stroke={t?'var(--line-strong)':'var(--ink)'}/>
            <text x={X(t)} y="289" textAnchor="middle" fontSize="15" fill="var(--ink)">{t}</text>
            {(t===0.5||t===1) && <text x="26" y={Y(t)+5} textAnchor="end" fontSize="14" fill="var(--ink)">{t}</text>}
          </g>)}
          <text x="400" y="267" fontSize="16" fill="var(--ink)">x</text>
          <text x="97" y="21" fontSize="16" fill="var(--ink)">y</text>
          <polyline fill="none" stroke="var(--orange)" strokeWidth="2.6" strokeDasharray="6 4" points={points(path)}/>
          {steps<=8 && path.slice(1,-1).map(([a,b],i)=>
            <rect x={X(a)-3} y={Y(b)-3} width="6" height="6" key={i} fill="var(--orange)"/>)}
          <polyline fill="none" stroke="var(--green)" strokeWidth="3" points={points(arc)}/>
          <rect x={X(px)-7} y={Y(py)-7} width="14" height="14" stroke="var(--orange)" fill="none" strokeWidth="2.5"/>
          <circle cx={X(x)} cy={Y(y)} r="4.5" fill="var(--green)"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="分段数">{[1,2,4,8,32,128].map(n=>
          <button key={n} type="button" aria-pressed={n===steps} className={n===steps?'active':''} onClick={()=>divide(n)}>{n} 段</button>)}</div>
        <div className="vector-controls"><label>一秒内的转角 {degrees}°<input type="range" min="0" max="360" step="1" value={degrees} onChange={e=>turn(+e.target.value)}/></label></div>
        <div className="vector-presets" role="group" aria-label="转角示例">{[0,90,180,360].map(a=>
          <button key={a} type="button" aria-pressed={a===degrees} className={a===degrees?'active':''} onClick={()=>turn(a)}>{a}°</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>分成 {steps} 段的终点</dt><dd>{show([px,py])}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>连续转动的终点</dt><dd>{show([x,y])}</dd></div>
          <div><dt>终点间距</dt><dd>{fmt(Math.hypot(px-x,py-y))}</dd></div>
          <div><dt>实际净位移长度</dt><dd>{fmt(Math.hypot(x,y))}</dd></div>
        </dl>
        <p className="svd-note">{degrees===360?'走满一圈，起点就是终点。沿途走过的长度仍是 1 厘米。':degrees===0?'没有转向，怎样分段都得到同一条水平线。':'两种算法都走了 1 厘米。分得越细，折线越贴近连续路径。'}</p>
      </div>
    </div>
  </section>;
}
