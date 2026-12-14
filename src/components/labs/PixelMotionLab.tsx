import { useState } from 'react';

type Point=[number,number];
const fmt=(x:number)=>String(+x.toFixed(4)).replace('-', '−');
const show=([x,y]:Point)=>'('+fmt(x)+', '+fmt(y)+')';
const modes=['只转肩','只转肘','两角同增'];
const X=(u:number)=>42+3*(u-240);
const Y=(v:number)=>29+3*(v-200);
const plot=([u,v]:Point)=>X(u)+','+Y(v);
const end=Math.PI/6;

function project(mode:number,h:number):Point {
  const a=mode===1?0:h, b=Math.PI/2+(mode===0?0:h);
  // Move the fixed table marker (0,100) into the new end frame.
  const dx=-100*(Math.cos(a)+Math.cos(a+b));
  const dy=100-100*(Math.sin(a)+Math.sin(a+b));
  const x=dx*Math.cos(a+b)+dy*Math.sin(a+b);
  const y=-dx*Math.sin(a+b)+dy*Math.cos(a+b);
  return [340-y,260-x];
}

export function PixelMotionLab(){
  const [mode,choose]=useState(1);
  const [step,select]=useState(0.01);
  const h=Math.min(step,end);
  const actual=project(mode,h);
  const predicted:Point=[240+100*h*(mode===2?2:1),260-100*h*(mode===0?0:1)];
  const trace=Array.from({length:101},(_,i)=>plot(project(mode,h*i/100))).join(' ');
  return <section className="svd-lab vector-lab" aria-labelledby="pixel-motion-title">
    <div className="svd-lab-head"><h3 id="pixel-motion-title">下一帧的像素与起点处的线性预报</h3>
      <p>桌面标记固定。图中纵坐标向下增加。虚线通往雅可比预报的方块，实线通往按新姿态重新投影的圆点。十字是夹爪对准时的期望像素。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 411 320" role="img" aria-label={'预测像素 '+show(predicted)+'，实际投影 '+show(actual)}>
          {[240,260,280,300,320,340].map(u=><g key={u}>
            <line x1={X(u)} x2={X(u)} y1="29" y2="284" stroke="var(--line-strong)"/>
            <text x={X(u)} y="19" textAnchor="middle" fontSize="15" fill="var(--ink)">{u}</text>
          </g>)}
          {[200,220,240,260,280].map(v=><g key={v}>
            <line x1="42" x2="383" y1={Y(v)} y2={Y(v)} stroke="var(--line-strong)"/>
            <text x="34" y={Y(v)+5} textAnchor="end" fontSize="15" fill="var(--ink)">{v}</text>
          </g>)}
          <text x="388" y="20" fontSize="16" fill="var(--ink)">u</text>
          <text x="24" y="304" fontSize="16" fill="var(--ink)">v</text>
          <line x1={X(240)} y1={Y(260)} x2={X(predicted[0])} y2={Y(predicted[1])} stroke="var(--blue)" strokeDasharray="6 4" strokeWidth="2.5"/>
          <polyline points={trace} stroke="var(--green)" fill="none" strokeWidth="3"/>
          <rect x={X(predicted[0])-7} y={Y(predicted[1])-7} width="14" height="14" fill="none" stroke="var(--blue)" strokeWidth="2"/>
          <circle cx={X(actual[0])} cy={Y(actual[1])} r="5" fill="var(--green)"/>
          <path d="M331 209h22 M342 198v22" stroke="var(--orange)" strokeWidth="2.5"/>
          <text x="54" y="237" fontSize="15" fill="var(--ink)">起点</text>
        </svg>
        <p className="svd-note">{h<=0.01?'步子很小时，两个预报在这幅图上几乎重合。':'图中只比较两种像素计算。整条指尖路径是否合格仍须另查。'}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="改变哪些角">{modes.map((name,i)=>
          <button type="button" key={i} className={mode===i?'active':''} aria-pressed={mode===i} onClick={()=>choose(i)}>{name}</button>)}</div>
        <div className="vector-controls"><label>每个所选关节增加 {fmt(h)} 弧度<input type="range" min="0" max="0.524" step="0.001" value={step} onChange={e=>select(+e.target.value)}/></label></div>
        <div className="vector-presets" role="group" aria-label="角度增量">{[0.01,0.1,0.524].map(t=>
          <button key={t} type="button" className={step===t?'active':''} aria-pressed={step===t} onClick={()=>select(t)}>{t===0.524?'30°':t+' rad'}</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>起点处的线性预报</dt><dd>{show(predicted)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>用新姿态投影</dt><dd>{show(actual)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>两个结果相差的像素数</dt><dd>{fmt(Math.hypot(actual[0]-predicted[0],actual[1]-predicted[1]))}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
