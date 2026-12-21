import { useState } from 'react';
import './MathExperiment.css';

const equilibrium = 2/3;
const pct = (x: number) => Number((x*100).toFixed(3))+'%';

function SplitBar({ step, a, y }: { step:number; a:number; y:number }) {
  const split = 270*a;
  return <g transform={'translate(28 '+y+')'}>
    <text fill="var(--ink)" x="135" y="-13" textAnchor="middle">第 {step} 步</text>
    <rect width={split} height="18" fill="var(--blue)" rx="2"/>
    <rect x={split} width={270-split} height="18" fill="var(--green)" rx="2"/>
    <path d="M180 -6 V24" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 2" />
    <text x="0" y="41" fill="var(--blue)">甲 {pct(a)}</text>
    <text x="270" y="41" textAnchor="end" fill="var(--green)">乙 {pct(1-a)}</text>
  </g>;
}

export function TwoStateLab() {
  // One third of a percent per tick makes the stationary distribution selectable.
  const [ticks,setTicks] = useState(150);
  const [steps,setSteps] = useState(0);
  let a = ticks/300;
  for(let i=0; i<steps; i++) a = .9*a+.2*(1-a);
  const left = .1*a, right = .2*(1-a);
  const next = a-left+right;
  const delta = a-equilibrium;
  const deviation = ticks===200 ? '0' : (delta<0?'−':'+')+Math.abs(delta).toFixed(5);
  return <section className="svd-lab math-experiment" aria-labelledby="balance-step-title">
    <div className="svd-lab-head">
      <h3 id="balance-step-title">甲乙之间，每步转移多少？</h3>
      <p>甲把自己份额的 10% 转给乙，乙同时把自己份额的 20% 转给甲。两个箭头旁的数都按总量的百分比计算。虚线标在 2/3 处。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 326 268" role="img" aria-label={'第 '+steps+' 步，甲占 '+pct(a)+'，乙占 '+pct(1-a)+'。本步甲转给乙 '+pct(left)+'，乙转给甲 '+pct(right)+'。下一步甲占 '+pct(next)}>
          <SplitBar step={steps} a={a} y={40}/>
          <g fill="var(--blue)" textAnchor="middle">
            <text x="163" y="109">甲给乙　{pct(left)}</text>
            {left>0&&<g>
              <path d="M52 122 H266" stroke="var(--blue)" strokeWidth={1+left*46}/>
              <path d="M262 115 L275 122 L262 129 Z"/>
            </g>}
          </g>
          <g fill="var(--green)" textAnchor="middle">
            {right>0&&<g>
              <path d="M274 146 H60" stroke="var(--green)" strokeWidth={1+right*46}/>
              <path d="M64 139 L51 146 L64 153 Z"/>
            </g>}
            <text x="163" y="173">乙给甲　{pct(right)}</text>
          </g>
          <SplitBar step={steps+1} a={next} y={209}/>
        </svg>
      </div>
      <div className="experiment-controls">
        <label>甲的初始份额 <b>{ticks===200?'2/3':pct(ticks/300)}</b>
          <input type="range" min="0" max="300" step="1" value={ticks} aria-valuetext={pct(ticks/300)} onChange={e=>setTicks(+e.target.value)}/>
        </label>
        <div className="experiment-options">
          {[0,150,200,300].map((v,i)=><button type="button" key={v} aria-pressed={ticks===v}
            onClick={()=>setTicks(v)}>{['全在乙','各一半','平稳分布','全在甲'][i]}</button>)}
        </div>
        <label>已转移的步数 <b>{steps}</b>
          <input type="range" min="0" max="12" step="1" value={steps} onChange={e=>setSteps(+e.target.value)}/>
        </label>
        <div className="experiment-values" role="status">
          <div>甲的份额 <b>{pct(a)}</b></div>
          <div>与 2/3 的差 <b>{deviation}</b></div>
        </div>
        <div className="experiment-options">
          <button type="button" onClick={()=>setSteps(0)}>回到起点</button>
          <button type="button" disabled={steps===12} onClick={()=>setSteps(k=>Math.min(k+1,12))}>再走一步</button>
        </div>
      </div>
    </div>
    <p className="experiment-observation">{ticks===200 ?
      '两边每步都转出总量的 1/15。转移一直在发生，但两边交换的量相等，份额保持不变。' :
      '甲转出的量比收到的量'+(delta>0?'多':'少')+'，所以下一步甲的份额从 '+pct(a)+(delta>0?' 降':' 升')+'到 '+pct(next)+'。'}</p>
    <p className="svd-note" aria-live="polite">另作比较。两位访问者分别从甲、乙出发，第 {steps} 步在甲的概率相差 {Number((0.7 ** steps).toFixed(5))}。这个差值只随步数改变。</p>
  </section>;
}
