import { useState } from 'react';

const x = (percent: number) => 42 + percent * 3;
const y = (cents: number) => 222 - cents * 0.48;
const money = (cents: number) => (cents / 100).toFixed(2);

export function MinimaxLab() {
  const [p, setP] = useState(50);
  const [q, setQ] = useState(50);
  const [row, setRow] = useState(true);
  const [changed, setChanged] = useState(false);
  const left = 100 + 3*p, right = changed ? 200 + p : 200 - 2*p;
  const up = changed ? 300 + q : 4*q, down = 200 - q;
  const lower = Math.min(left, right);
  const upper = Math.max(up, down);
  const percent = row ? p : q;
  const bound = row ? lower : upper;
  const other = row ? upper : lower;
  const color = row ? 'var(--green)' : 'var(--orange)';
  const values = row ? [left, right] : [up, down];
  const topRight = changed ? 300 : 0;
  const lines = row ? [[100,400],[200,topRight]] : [[topRight,400],[200,100]];
  const envelope = Array.from({ length: 101 }, (_, i) => {
    const amounts = lines.map(([start, end]) => start + (end - start) * i / 100);
    return x(i) + ',' + y(row ? Math.min(...amounts) : Math.max(...amounts));
  });
  const labels = row ? ['乙只选左','乙只选右'] : ['甲只选上','甲只选下'];
  const active = row ? '甲的保底收益' : '乙的支付上限';
  const reference = row ? '乙的支付上限' : '甲的保底收益';

  return <section className="svd-lab vector-lab" aria-labelledby="minimax-title">
    <div className="svd-lab-head">
      <h3 id="minimax-title">混合策略的收益下界与上界</h3>
      <p>细线表示对方固定选一项时甲的期望收益。粗线描出{active}，水平虚线标出{reference}。换到另一方时保留两人的选择。</p>
    </div>
    <div className="vector-presets" role="group" aria-label="甲选上行、乙选右列时的金额">
      {[false, true].map(mode => <button key={String(mode)} type="button" aria-pressed={changed === mode}
        className={changed === mode ? 'active' : ''} onClick={() => {
          setChanged(mode); setRow(true); setP(50); setQ(50);
        }}>右上角 {mode ? 3 : 0} 元</button>)}
    </div>
    <div className="vector-presets" role="group" aria-label="选择要调整的策略">
      {[true,false].map(isRow => <button key={String(isRow)} type="button" aria-pressed={row===isRow}
        className={row===isRow?'active':''} onClick={()=>setRow(isRow)}>{isRow?'甲选行':'乙选列'}</button>)}
      <button type="button" onClick={()=>{setP(50);setQ(50);setRow(true);}}>各选一半</button>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 376 266" role="img" aria-label={active+' '+money(bound)+' 元，'+reference+' '+money(other)+' 元'}>
          <text x="12" y="19" fill="var(--ink)" fontSize="16">甲的期望收益（元）</text>
          {[0,1,2,3,4].map(n=><g key={n}>
            <text x="30" y={y(100*n)+5} textAnchor="end" fontSize="16" fill="var(--ink)">{n}</text>
            <line x1={x(0)} x2={x(100)} y1={y(100*n)} y2={y(100*n)} stroke="var(--line-strong)"/>
          </g>)}
          {[0,20,40,60,80,100].map(n=><text key={n} x={x(n)} y="247" fontSize="16" fill="var(--ink)" textAnchor="middle">{n}%</text>)}
          {lines.map(([start,end],i)=><line key={i} x1={x(0)} x2={x(100)} y1={y(start)} y2={y(end)} stroke="var(--muted)" strokeWidth="1.6"/>)}
          <polyline points={envelope.join(' ')} stroke={color} strokeWidth="4" fill="none"/>
          <line x1={x(0)} x2={x(100)} y1={y(other)} y2={y(other)} stroke="var(--ink)" strokeDasharray="6 4" strokeWidth="1.8"/>
          <line x1={x(percent)} x2={x(percent)} y1={y(0)} y2={y(400)} stroke="var(--muted)"/>
          <circle cx={x(percent)} cy={y(row ? Math.max(...values) : Math.min(...values))} r="4" fill="var(--muted)"/>
          <circle cx={x(percent)} cy={y(bound)} r="6" fill={color} stroke="var(--paper)" strokeWidth="1.5"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>{row?'甲选上行的概率 p':'乙选左列的概率 q'} <b>{percent}%</b>
            <input type="range" min="0" max="100" step="1" value={percent} aria-valuetext={percent+'%'}
              onChange={e=>(row?setP:setQ)(Number(e.target.value))}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          {labels.map((name,i)=><div key={name}><dt>{name}</dt><dd>{money(values[i])} 元</dd></div>)}
          <div><dt>甲保底（p = {p}%）</dt><dd>{money(lower)} 元</dd></div>
          <div><dt>乙上限（q = {q}%）</dt><dd>{money(upper)} 元</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">{upper===lower?'上下界相遇，双方都能保证期望金额为 '+money(lower)+' 元。':
          '上下界还差 '+money(upper-lower)+' 元。'+(changed && row && p === 50 ? '两列都给 2.50 元。把 p 调大，较低的那条线会下降吗？' : row?'甲要把较低的一条线抬高。':'乙要把较高的一条线压低。')}</p>
      </div>
    </div>
  </section>;
}
