import { useState } from 'react';

const cards = [[20,20], [30,20], [40,0]];
const labels = ['纯灰 (2, 2)', '亮度 (3, 2)', '试片 (4, 0)'];
const fmt = (n: number) => (n / 1000).toFixed(n % 10 === 0 ? 2 : 3).replace('-', '−');

// Tenths for the inputs and thousandths for the outputs keep touching endpoints exact.
export function PhotoTrialLab() {
  const [[x,y], setPair] = useState(cards[1]);
  const [noisy, setNoisy] = useState(true);
  const error = noisy ? 10 : 0;
  const left = [51*x + 49*y, 49*x + 51*y];
  const mean = 50*(x+y);
  const gap = Math.abs(left[0]-left[1]);
  const pos = (value: number) => 240 + 3.1*(value-mean);
  const ranges = left.map(n => noisy ? '[' + fmt(n-error) + ', ' + fmt(n+error) + ']' : fmt(n));
  const verdict = gap > 2*error ? '只读左格就能分清两种比例。' :
    (gap === 0 ? '两种比例给出的亮度完全相同。' :
      gap === 2*error ? '两个范围恰好在端点相接。' : '两个范围有一段重叠。') +
    '两种比例都可能读到 (' + fmt(mean) + ', ' + fmt(mean) + ')。';

  return <section className="svd-lab vector-lab" aria-labelledby="photo-trial-title">
    <div className="svd-lab-head">
      <h3 id="photo-trial-title">能分清 49% 和 51% 吗？</h3>
      <p>横轴放大了平均亮度附近的一小段。圆点标出左格混合后的亮度，横线标出它可能的读数。换看右格，上下两条读数范围恰好对调。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 480 280" role="img" aria-label={'左格读数，49% 时为 ' + ranges[0] + '，51% 时为 ' + ranges[1]}>
          {[-40,-20,0,20,40].map(d => <g key={d}>
            <path d={'M'+pos(mean+d)+' 52V118M'+pos(mean+d)+' 163V222'} stroke="var(--line-strong)" strokeDasharray={d ? '3 5' : undefined}/>
            <text x={pos(mean+d)} y="248" textAnchor="middle" fontSize="19" fill="var(--muted)">{fmt(mean+d)}</text>
          </g>)}
          {left.map((n,i) => <g key={i} transform={'translate(0 '+(78+110*i)+')'} fill={i ? 'var(--orange)' : 'var(--green)'}>
            <text x="240" y="-42" fontSize="21" textAnchor="middle">{i ? '51%' : '49%'}　{ranges[i]}</text>
            <path d={'M'+pos(n-error)+' 0H'+pos(n+error)} stroke={i ? 'var(--orange)' : 'var(--green)'} strokeWidth="5"/>
            {noisy && [-error,error].map(d => <rect key={d} x={pos(n+d)-1.5} y="-10" width="3" height="20"/>)}
            <circle cx={pos(n)} cy="0" r="7"/>
          </g>)}
        </svg>
      </div>
      <div className="svd-panel vector-controls">
        <div className="vector-presets">
          {cards.map(([a,b],i) => <button type="button" key={a} onClick={()=>setPair(cards[i])} aria-pressed={x===a && y===b} className={x===a && y===b ? 'active' : ''}>{labels[i]}</button>)}
        </div>
        <label>原片左格 {x/10}<input type="range" min="0" max="5" step="0.1" value={x/10} onChange={e=>setPair([Math.round(e.target.valueAsNumber*10),y])}/></label>
        <label>原片右格 {y/10}<input type="range" min="0" max="5" step="0.1" value={y/10} onChange={e=>setPair([x,Math.round(e.target.valueAsNumber*10)])}/></label>
        <div className="vector-presets">
          {[false,true].map(enabled => <button type="button" key={String(enabled)} onClick={()=>setNoisy(enabled)} aria-pressed={noisy===enabled} className={noisy===enabled ? 'active' : ''}>{enabled ? '误差至多 0.01' : '精确读取'}</button>)}
        </div>
        <p className="svd-note" role="status">两种预测相差 {fmt(gap)}。{verdict}</p>
      </div>
    </div>
  </section>;
}
