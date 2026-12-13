import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

const X = [4, 1, 3, 2];
const W = 440;
const H = 280;

export function ConvolutionLab() {
  const [h0, setH0] = useState(0.5);
  const [h1, setH1] = useState(0.5);
  const [cyclic, setCyclic] = useState(true);

  const linear = Array.from({length: X.length + 1}, (_, n) => h0 * (X[n] ?? 0) + h1 * (X[n - 1] ?? 0));
  const y = cyclic ? [linear[0] + linear[X.length], ...linear.slice(1, X.length)] : linear;
  const left = (i: number) => 63 + 76 * i;
  const top = (v: number) => 134 - 15 * v;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="conv-lab-title">
      <div className="svd-lab-head">
        <h3 id="conv-lab-title">边界决定第一个输出</h3>
        <p>信号 x=(4,1,3,2)，滤波器 h=(h₀,h₁)。切换周期边界与零填充，观察零填充后多出来的第五项，在周期边界下加到了哪里。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="卷积输出柱状图">
            {[-6,-3,0,3,6].map(tick => <g key={tick}>
              <line x1="42" x2="422" y1={top(tick)} y2={top(tick)} stroke={tick === 0 ? 'var(--ink)' : 'var(--line)'}/>
              <text x="32" y={top(tick)+4} textAnchor="end" fontSize="12" fill="var(--ink)">{tick}</text>
            </g>)}
            {y.map((v, i) => <g key={i}>
              <rect x={left(i)} y={Math.min(top(v),top(0))} width="38" height={15*Math.abs(v)} rx="3" fill={v<0 ? 'var(--orange)' : 'var(--green)'}/>
              <text x={left(i)+19} y="265" textAnchor="middle" fontSize="12" fill="var(--ink)">y{i}</text>
              <text x={left(i)+19} y={top(v)+(v<0 ? 14 : -7)} textAnchor="middle" fontSize="12" fill="var(--ink)">{fmt(v)}</text>
            </g>)}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>h₀ <b>{fmt(h0)}</b>
              <input type="range" min="-1" max="1" step="0.05" value={h0} onChange={(e) => setH0(Number(e.target.value))} />
            </label>
            <label>h₁ <b>{fmt(h1)}</b>
              <input type="range" min="-1" max="1" step="0.05" value={h1} onChange={(e) => setH1(Number(e.target.value))} />
            </label>
            <div className="vector-buttons">
              <button type="button" className={cyclic ? 'is-active' : ''} aria-pressed={cyclic} onClick={() => setCyclic(true)}>周期边界</button>
              <button type="button" className={!cyclic ? 'is-active' : ''} aria-pressed={!cyclic} onClick={() => setCyclic(false)}>零填充</button>
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输出 y</dt><dd>({y.map((v) => fmt(v)).join(', ')})</dd></div>
            <div><dt>y₀ 的前一项</dt><dd>{cyclic ? `x₃=${X[3]}` : '0'}</dd></div>
          </dl>
          <p className="svd-note">周期卷积把末尾样本绕回开头；零填充把边界外看作 0，并保留完整的五项线性卷积。同一个滤波器，边界约定不同，输出就不同。</p>
        </div>
      </div>
    </section>
  );
}
