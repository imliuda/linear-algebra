import { useState } from 'react';
import './MathExperiment.css';

const exponents = [0.5,1,2,4,Infinity];
const symbol = (p:number) => p===0.5 ? '½' : p===Infinity ? '∞' : String(p);
const decimal = (x:number) => String(+x.toFixed(3));
function gauge(x:number,y:number,p:number) {
  const a=Math.abs(x), b=Math.abs(y);
  return p===Infinity ? Math.max(a,b) : (a**p+b**p)**(1/p);
}

// Parametrize by the angle of the ray; this keeps even the square's sides straight.
function trace(p:number) {
  return Array.from({length:240},(_,i)=>{
    const t=i*Math.PI/120, x=Math.cos(t), y=Math.sin(t);
    const scale=108/gauge(x,y,p);
    return (166+x*scale).toFixed(2)+','+(148-y*scale).toFixed(2);
  }).join(' ');
}
const boundaries=exponents.map(trace);

export function UnitBallLab(){
  const [index,setIndex]=useState(2);
  const [percent,setPercent]=useState(50);
  const p=exponents[index];
  const x=percent/100, y=(100-percent)/100;
  const length=gauge(x,y,p);
  const outside=length>1+1e-9;
  const inside=length<1-1e-9;
  const color=outside?'var(--orange)':'var(--blue)';
  const state=outside?'在区域外':inside?'在区域内':'在边界上';
  const msg = percent===0||percent===100 ? '两个端点的读数都是 1。把点往线段中间移，比较不同的指数。' :
    outside ? '两端都在边界上，线段中间的点却在区域外。这种量法不满足三角不等式。' :
    p===1 ? '这段线恰好是菱形的一条边。两个非负坐标之和始终等于 1。' :
    '线段上的点都在闭单位球里。试着把指数降到 1 以下，观察中点。';
  return <section className="svd-lab math-experiment" aria-labelledby="unit-chord-title">
    <div className="svd-lab-head">
      <h3 id="unit-chord-title">连接两个单位向量的端点</h3>
      <p>阴影表示读数不超过 1 的区域。切换指数 p，把点 M 从一个端点移向另一个端点。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 332 296" role="img" aria-label={'指数 '+symbol(p)+'，线段上的点 M 在 ('+x+', '+y+')，读数 '+decimal(length)+'，'+state}>
          <path d="M25 148 H307 M166 16 V280" stroke="var(--line-strong)" strokeWidth="1.6"/>
          <polygon points={boundaries[index]} fill="var(--green)" fillOpacity=".12" stroke="var(--green)" strokeWidth="2.3"/>
          <path d="M166 40 L274 148" stroke="var(--ink)" strokeDasharray="5 4" strokeWidth="1.8"/>
          <circle cx="166" cy="40" r="4" fill="var(--ink)"/>
          <circle cx="274" cy="148" r="4" fill="var(--ink)"/>
          <g fill="var(--ink)">
            <text x="167" y="24" textAnchor="middle">(0, 1)</text>
            <text x="282" y="170">(1, 0)</text>
            <text x="146" y="168">O</text>
          </g>
          <path d={'M166 148 L'+(166+108*x)+' '+(148-108*y)} stroke={color} strokeWidth="2"/>
          <circle cx={166+108*x} cy={148-108*y} r="6.5" fill={color} stroke="var(--paper)" strokeWidth="2"/>
          <text x={180+108*x} y={141-108*y} fill={color} stroke="var(--bg)" strokeWidth="4" paintOrder="stroke" fontWeight="bold">M</text>
        </svg>
      </div>
      <div className="experiment-controls">
        <div>指数 p</div>
        <div className="experiment-options">
          {exponents.map((p,i)=><button type="button" key={i} aria-label={'指数 '+symbol(p)}
            onClick={()=>setIndex(i)} aria-pressed={index===i}>{symbol(p)}</button>)}
        </div>
        <label>点 M 的横坐标 <b>{x}</b>
          <input type="range" value={percent} min="0" max="100" step="1" aria-valuetext={String(x)} onChange={e=>setPercent(+e.target.value)}/>
        </label>
        <div className="experiment-values" role="status">
          <div>点 M <b>({x}, {y})</b></div>
          <div>读数 <b style={{color}}>{decimal(length)}　{state}</b></div>
        </div>
        <button type="button" className="experiment-reset" onClick={()=>setPercent(50)}>取中点</button>
      </div>
    </div>
    <p className="experiment-observation">{msg}</p>
  </section>;
}
