import { useState } from 'react';

const X=(x:number)=>52+49*x;
const Y=(y:number)=>338-49*y;
const fmt=(x:number)=>String(+x.toFixed(4)).replace('-', '−');
const triple=(a:number,b:number,c:number)=>'('+[a,b,c].map(fmt).join(', ')+')';

export function ReadingLab(){
  const [a,setA]=useState(3);
  const [c,setC]=useState(0);
  const [last,setLast]=useState(4);
  const best=(2+last)/2;
  const loss=(a-2)**2+(a-last)**2;
  return <section className="svd-lab vector-lab" aria-labelledby="reading-lab-title">
    <div className="svd-lab-head">
      <h3 id="reading-lab-title">模拟面板乙的旋钮和显示窗</h3>
      <p>左右两窗都接旋钮 a，中间一窗接 b，旋钮 c 没接线。输入和显示都按格计。中间读数与 b 都固定为 3。图中只看第一、第三项。斜线是所有可能的预测，方块是实测，实心点是当前预测，空心圆是最近点。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 404 395" role="img" aria-label={'实测 '+triple(2,3,last)+'，预测 '+triple(a,3,a)+'，最佳预测 '+triple(best,3,best)}>
          {[0,1,2,3,4,5,6].map(n=><g key={n}>
            <line x1={X(n)} x2={X(n)} y1="44" y2="338" stroke={n?'var(--line-strong)':'var(--ink)'}/>
            <line x1="52" x2="346" y1={Y(n)} y2={Y(n)} stroke={n?'var(--line-strong)':'var(--ink)'}/>
            <text x={X(n)} y="363" fontSize="16" textAnchor="middle" fill="var(--ink)">{n}</text>
            <text x="32" y={Y(n)+6} fontSize="16" textAnchor="end" fill="var(--ink)">{n}</text>
          </g>)}
          <text x="16" y="23" fontSize="16" fill="var(--ink)">第三项</text>
          <text x="390" y="384" fontSize="16" textAnchor="end" fill="var(--ink)">第一项</text>
          <line x1="52" y1="338" x2="346" y2="44" stroke="var(--green)" strokeWidth="3"/>
          <line x1={X(best)} y1={Y(best)} x2={X(2)} y2={Y(last)} stroke="var(--muted)" strokeWidth="2" strokeDasharray="5 5"/>
          <line x1={X(a)} y1={Y(a)} x2={X(2)} y2={Y(last)} stroke="var(--blue)" strokeWidth="2.5"/>
          <rect x={X(2)-7} y={Y(last)-7} width="14" height="14" fill="var(--paper)" stroke="var(--orange)" strokeWidth="2.7"/>
          <circle cx={X(best)} cy={Y(best)} r="12" stroke="var(--ink)" strokeWidth="2" fill="none"/>
          <circle cx={X(a)} cy={Y(a)} r="5" fill="var(--green)"/>
        </svg>
        <p className="svd-note">{a!==best?'从方块到实心点的线段比虚线长。试着让预测靠近空心圆。':last===2?'读数相容，三个标记重合。':c===0?'从方块引出的线段与斜线垂直。此时也选到了长度最小的最佳参数。':'预测已经最近。只改变 c，仍能让参数的长度更小。'}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>旋钮 a = {a}<input type="range" min="0" max="6" step="0.5" value={a} onChange={e=>setA(+e.target.value)}/></label>
          <label>旋钮 c = {fmt(c)}<input type="range" min="-4" max="4" step="0.5" value={c} onChange={e=>setC(+e.target.value)}/></label>
          <label>第三项实测 = {last}<input type="range" min="0" max="6" value={last} onChange={e=>setLast(+e.target.value)}/></label>
        </div>
        <div className="vector-presets" role="group" aria-label="选择参数">
          <button type="button" onClick={()=>setA(best)}>取最近点</button>
          <button type="button" onClick={()=>{setA(best);setC(0)}}>取最小范数解</button>
          <button type="button" onClick={()=>{setA(3);setC(0);setLast(4)}}>复原</button>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>输入格数 (a, b, c)</dt><dd>{triple(a,3,c)}</dd></div>
          <div><dt>预计显示 (a, b, a)</dt><dd>{triple(a,3,a)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>残差（实测减预测）</dt><dd>{triple(2-a,0,last-a)}</dd></div>
          <div><dt>残差平方和</dt><dd>{fmt(loss)}</dd></div>
          <div><dt>参数长度</dt><dd>{fmt(Math.hypot(a,3,c))}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">
          {last === 2 ? '左右两窗实测相同，旋钮 a 拨到 2 就能全部对上。' :
            '左右两窗都接 a，任何预测的首末两项都相同。这份实测不可能完全对上。'}
          {a === best ? ' 已经到了最近点。' : ' 试着把 a 拨到首末两项的平均值。'}
          {c !== 0 && ' c 没接线，调回零既不改变预测，又能缩短参数向量。'}
        </p>
      </div>
    </div>
  </section>;
}
