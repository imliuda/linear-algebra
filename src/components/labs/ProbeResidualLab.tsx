import { useState } from 'react';

const fmt = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');

export function ProbeResidualLab() {
  const [angle, setAngle] = useState(0);
  const [sum, setSum] = useState(false);
  const rad = angle * Math.PI / 180;
  const d = 0.2 * Math.cos(rad);
  const along = 0.2 * Math.sin(rad);
  // The normal is (1, −√2, 1)/2. Unit vectors in the plane are
  // (1, 0, −1)/√2 and (1, √2, 1)/2 for difference and sum, respectively.
  const x = d / 2 + along * (sum ? 0.5 : Math.SQRT1_2);
  const y = d / 2 + along * (sum ? 0.5 : -Math.SQRT1_2);
  const diagonal = ((sum ? along : 0) - d) * Math.SQRT1_2;
  const dx = 0.75*x + diagonal*Math.SQRT1_2/2 - 0.25*y;
  const dy = 0.75*y + diagonal*Math.SQRT1_2/2 - 0.25*x;
  const error = Math.hypot(dx,dy);
  const px = 64 + 1040 * along;
  const py = 256 - 1040 * d;
  return <section className="svd-lab vector-lab" aria-labelledby="probe-residual-title">
    <div className="svd-lab-head">
      <h3 id="probe-residual-title">读数误差的方向与残差</h3>
      <p>把标准件固定在 (4, 2) mm。图中只画读数空间的一个截面，原点是理想读数。黑点沿半径 0.2 mm 的圆弧移动，水平轴是这个截面与理想读数平面的交线。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 336 308" role="img" aria-label={'沿法线 '+fmt(d)+' 毫米，沿平面 '+fmt(along)+' 毫米，位移估计误差长度 '+fmt(error)+' 毫米'}>
          <g className="v-grid">
            {[1,2,3,4].map(i=><path key={i} fill="none" d={'M64 '+(256-52*i)+' H272 M'+(64+52*i)+' 48 V256'}/>)}
          </g>
          <path d="M64 34 V256 H302" fill="none" stroke="var(--muted)" strokeWidth={1.5} />
          <path d="M64 48 A208 208 0 0 1 272 256" fill="none" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5}/>
          <path d={'M64 256 L'+px+' '+py} stroke="var(--ink)" strokeWidth={1.6}/>
          <path d={'M64 256 H'+px} stroke="var(--green)" strokeWidth={5}/>
          <path d={'M'+px+' 256 V'+py} stroke="var(--orange)" strokeWidth={4} strokeDasharray="7 3"/>
          <circle cx="64" cy="256" r="4" fill="var(--ink)"/>
          <circle cx={px} cy={py} r="6" fill="var(--ink)" data-measurement="true"/>
          <g fill="var(--ink)" fontSize={14}>
            <text x="39" y="22">沿法线（mm）</text>
            <text x="173" y="299">沿平面（mm）</text>
            <text x="49" y="273">0</text>
            {[1,2].map(i=><g key={i}>
              <text textAnchor="end" x="53" y={261-104*i}>{i/10}</text>
              <text textAnchor="middle" x={64+104*i} y="275">{i/10}</text>
            </g>)}
          </g>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>读数误差与法线的夹角 <b>{angle}°</b>
            <input type="range" min="0" max="90" step="1" value={angle} aria-valuetext={angle+' 度'} onChange={e=>setAngle(e.target.valueAsNumber)}/>
          </label>
        </div>
        <div className="vector-presets" role="group" aria-label="平面内的读数变化来源">
          {['位移一增一减','位移同时增加'].map((label,i)=><button key={label} type="button"
            className={sum===(i===1)?'active':''} aria-pressed={sum===(i===1)} onClick={()=>setSum(i===1)}>{label}</button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>三路读数误差（mm）</dt><dd>({fmt(x)}, {fmt(diagonal)}, {fmt(y)})</dd></div>
          <div><dt>残差长度 · 竖虚线（mm）</dt><dd>{fmt(d)}</dd></div>
          <div><dt>平面内分量长度 · 横实线（mm）</dt><dd>{fmt(along)}</dd></div>
          <div><dt>位置估计（mm）</dt><dd>({fmt(4+dx)}, {fmt(2+dy)})</dd></div>
          <div><dt>位置估计误差长度（mm）</dt><dd>{fmt(error)}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
