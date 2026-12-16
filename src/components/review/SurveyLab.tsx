import { useState, type PointerEvent } from 'react';

const sites = ['A','B','C'];
const legs = ['A → B','B → C','C → A'];
const matrix = [[-1,1,0],[0,-1,1],[1,0,-1]];
const px = [58,200,342];
const py = (cm: number) => 163 - cm * .8;
const metres = (cm: number) => (cm / 100).toFixed(2).replace('-', '−');
const signed = (n: number) => n > 0 ? '+' + n : String(n).replace('-', '−');
const initial = [0,120,85];

export default function SurveyLab() {
  // Work in centimetres. The adjustable closing error is divisible by 3,
  // so the equal-weight solution stays on the same grid as the handles.
  const [levels, setLevels] = useState(initial);
  const [datum, setDatum] = useState(0);
  const [gap, setGap] = useState(3);
  const [active, setActive] = useState<number | null>(null);
  const [mode, setMode] = useState(0);
  const booked = [120,-35,gap-85];
  const predicted = matrix.map(row=>row.reduce((s,c,i)=>s+c*levels[i],0));
  const residual = booked.map((x,i)=>x-predicted[i]);
  const cost = residual.reduce((s,v)=>s+v*v,0);
  const fit = [0, 120-gap/3, 85-2*gap/3];
  const top = levels.map(py);
  function adjust(i: number, v: number) {
    setLevels(old=>old.map((h,j)=>j===i? Math.max(-40,Math.min(160,Math.round(v))) : h));
  }
  function drag(e: PointerEvent<SVGCircleElement>, i: number) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const transform = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!transform) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(transform.inverse());
    adjust(i,(163-pt.y)/.8);
  }
  function reset() {
    setLevels(initial);
    setDatum(0);
    setGap(3);
    setMode(0);
  }
  return <section className="rv-lab" aria-label="三段高差测量实验" data-review="survey">
    <div className="rv-top"><h3>从 A 出发，回到 A</h3><button type="button" onClick={reset}>重置</button></div>
    <div className="rv-buttons" role="group" aria-label="查看测量过程">
      {['测量高度差','核对记录','还原地点高度'].map((name,i)=>
        <button key={i} type="button" aria-pressed={i===mode} onClick={()=>setMode(i)}>{name}</button>)}
    </div>
    <div className="rv-split rv-survey">
      <svg viewBox="0 0 400 252" role="img" aria-label={'高度剖面，单位米。'+sites.map((n,i)=>n+' '+metres(levels[i]+datum)).join('，')}>
        {[-40,0,40,80,120,160].map(y=><path key={y} d={'M18 '+py(y)+' H382'} stroke={y===0?'var(--line-strong)':'var(--line)'} strokeDasharray={y===0?'':'3 5'}/>)}
        <path d={'M12 218L58 '+top[0]+' 200 '+top[1]+' 342 '+top[2]+' 388 218Z'} fill="var(--green-soft)"/>
        <polyline points={top.map((y,i)=>px[i]+','+y).join(' ')} fill="none" stroke="var(--green)" strokeWidth="2.6"/>
        <path d="M342 213 Q200 271 58 213 l10 -2 M58 213 l6 9" fill="none" stroke="var(--muted)" strokeWidth="1.6"/>
        <text x="200" y="232" textAnchor="middle">返回 A</text>
        {sites.map((n,i)=><g key={n}>
          <path d={'M'+px[i]+' 206V'+top[i]} stroke="var(--green)" strokeDasharray="5 3" strokeWidth="1.8"/>
          <text x={px[i]} y={top[i]-17} textAnchor="middle" fontWeight="600">{n} {metres(levels[i]+datum)}</text>
          <circle cx={px[i]} cy={top[i]} r="7" stroke="var(--paper)" strokeWidth="2" fill={active===i?'var(--blue)':'var(--green)'}/>
          <circle cx={px[i]} cy={top[i]} r="20" fill="transparent" style={{cursor:'ns-resize',touchAction:'none'}}
            onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setActive(i)}}
            onPointerMove={e=>drag(e,i)} onLostPointerCapture={()=>setActive(null)}/>
        </g>)}
      </svg>
      <div>
        {sites.map((n,i)=><label key={n} className="rv-range">{n} 点高度
          <b>{metres(levels[i]+datum)} 米</b>
          <input aria-label={n+' 点高度'} type="range" min={datum-40} max={datum+160} value={datum+levels[i]}
            aria-valuetext={metres(levels[i]+datum)+' 米'} onChange={e=>adjust(i,e.target.valueAsNumber-datum)}
            onFocus={()=>setActive(i)} onBlur={()=>setActive(null)}/>
        </label>)}
        <button type="button" onClick={()=>setDatum(datum===0?10000:0)}>{datum===0?'三点一起升高 100 米':'三点一起降回原处'}</button>
      </div>
    </div>
    <div className="rv-ledger">
      <span>路线</span><span>测量行</span><span>算出 / 米</span><span>实测 / 米</span><span>差 / 厘米</span>
      {legs.map((route,i)=><div className="rv-ledger-row" key={route}>
        <span>{route}</span>
        <span className="rv-coeff">{matrix[i].map((v,j)=><b className={j===active?'rv-mark':''} key={j}>{signed(v)}</b>)}</span>
        <strong>{metres(predicted[i])}</strong><span>{metres(booked[i])}</span>
        <b className={residual[i]?'rv-error':''}>{signed(residual[i])}</b>
      </div>)}
    </div>
    {mode!==0 && <label className="rv-range">仪器末段读数
      <b>{metres(booked[2])} 米</b>
      <input type="range" min="-9" max="9" step="3" aria-label="实测闭合差" value={gap} aria-valuetext={'闭合差 '+gap+' 厘米'} onChange={e=>setGap(e.target.valueAsNumber)}/>
    </label>}
    {mode===2 && <div className="rv-buttons">
      <button type="button" onClick={()=>setLevels(initial)}>只对准前两段</button>
      <button type="button" onClick={()=>setLevels(fit)}>三段等权，平方和最小</button>
    </div>}
    <p className="rv-readout" role="status">
      {mode===0 ? <>算出的三段高差总和为 <b>0</b>。{datum?'三点都升高了 100 米，每段的差仍和升高前一样。':'上下拖动图中的点，观察哪两行跟着变。'}</>
      : <>实测总和 <b>{signed(gap)} 厘米</b>。实测减去计算值，三项差的平方和为 <b>{cost} 平方厘米</b>。{mode===1 ? gap?'只调高度无法让三项都吻合。试试改动仪器读数。':'记录闭合了。试着找一组能复现它的高度。'
        : cost===gap*gap/3?'已到最小值。再把三点一起升降，仍然最优。':'等权时能做到 '+(gap*gap/3)+' 平方厘米。'}</>}
    </p>
  </section>;
}
