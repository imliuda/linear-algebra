import { useState } from 'react';
import './MathExperiment.css';

const fmt = (n:number) => (+n.toFixed(5)).toString().replace('-', '−');
const orders = ['先移后转','先转后移','叠在一起'];

export function MotionOrderLab() {
  const [h, distance] = useState(1);
  const [order, show] = useState(2);
  const x = h*Math.cos(h), y = h*Math.sin(h);
  const X = (x:number) => 45 + 242*x;
  const Y = (y:number) => 244 - 242*y;
  const ticks = [0,.25,.5,.75,1];
  const path = Array.from({length:49},(_,i)=>{
    const t = h*i/48;
    return 'L'+X(h*Math.cos(t))+' '+Y(h*Math.sin(t));
  }).join('');
  const note = [
    '先向右移，标记已经离开原点。再绕原点转，它就沿圆弧走到蓝色圆点。',
    '先绕原点转，点还在原处。再向右挪，它就落在橙色方块处。',
    '两次都从 O 起步。蓝点比橙色方块高了多少？再把两步都缩小一半。'
  ];
  return <section className="svd-lab math-experiment use-plot-colors" aria-labelledby="motion-order-title">
    <div className="svd-lab-head">
      <h3 id="motion-order-title">把同样的两个动作换个次序</h3>
      <p>点从 O 出发。向右移动 {h} 厘米，绕 O 逆时针转 {h} 弧度，约 {+(h*180/Math.PI).toFixed(1)}°。图中每格 0.25 厘米。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 350 304" role="img"
          aria-label={(order!==1?'先移后转的终点为 ('+fmt(x)+', '+fmt(y)+')。':'')+
            (order!==0?'先转后移的终点为 ('+h+', 0)。':'')}>
          {ticks.map(t=><g key={t} fill="var(--muted)" textAnchor="middle">
            <path d={'M'+X(t)+' 18V244 M45 '+Y(t)+'H315'} stroke="var(--line)"/>
            <text x={X(t)} y="269">{t===0?'O':t}</text>
            {(t===.5 || t===.75 || t===.25)&&<text x="22" y={Y(t)+5}>{t}</text>}
          </g>)}
          <path d="M45 16V244H323" stroke="var(--muted)" strokeWidth="1.5" fill="none"/>
          {order!==0 && <path d={'M45 244H'+X(h)} stroke="var(--orange)" strokeWidth="4.5"/>}
          {order!==1 && <g>
            <path d={'M45 244H'+X(h)+path} fill="none" stroke="var(--blue)" strokeWidth="2.6" strokeDasharray={order===2?'5 4':undefined}/>
            <path d={'M45 244L'+X(x)+' '+Y(y)} fill="none" stroke="var(--muted)" strokeDasharray="3 3"/>
            <path d={'M'+X(x)+' '+Y(y)+'H317V244H'+X(h)} fill="none" stroke="var(--green)" strokeWidth="1.4" strokeDasharray="3 3"/>
            <path d={'M310 '+Y(y)+'h14M317 '+Y(y)+'V244M310 244h14'} fill="none" stroke="var(--green)" strokeWidth="2.3"/>
          </g>}
          <circle cx="45" cy="244" r="4" fill="var(--ink)"/>
          {order!==0 && <rect x={X(h)-5} y="239" width="10" height="10" fill="var(--orange)"/>}
          {order!==1 && <circle cx={X(x)} cy={Y(y)} r="5.5" fill="var(--blue)" stroke="var(--paper)" strokeWidth="1.4"/>}
          <circle cx="54" cy="287" r="5" fill="var(--blue)"/><rect x="188" y="282" width="10" height="10" fill="var(--orange)"/>
          <g fill="var(--ink)"><text x="67" y="293">先移后转</text><text x="206" y="293">先转后移</text></g>
        </svg>
      </div>
      <div className="experiment-controls">
        <div className="experiment-options" role="group" aria-label="要看的路线">
          {orders.map((choice,i)=><button key={choice} type="button" aria-pressed={i===order} onClick={()=>show(i)}>{choice}</button>)}
        </div>
        <label>移动和转动的步长 <b>h = {h}</b>
          <input type="range" min="0.1" max="1" step="0.05" value={h} onChange={e=>distance(e.currentTarget.valueAsNumber)}/>
        </label>
        <div className="experiment-options" role="group" aria-label="设置步长">
          {[1,.5,.25,.1].map(v=><button key={v} type="button" aria-pressed={h===v} onClick={()=>distance(v)}>{v}</button>)}
        </div>
        <div className="experiment-values" role="status">
          <div>先移后转的高度<b>{fmt(y)} cm</b></div>
          <div>先转后移的高度<b>0 cm</b></div>
          <div>高度差除以 h²<b>{fmt(y/(h*h))}</b></div>
        </div>
      </div>
    </div>
    <p className="experiment-observation">{note[order]}</p>
  </section>;
}
