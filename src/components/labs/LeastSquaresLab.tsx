import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 440;
const H = 320;
const DATA: Array<[number, number]> = [[0, 1], [1, 2], [2, 4], [3, 5]];

export function LeastSquaresLab() {
  const [m, setM] = useState(1);
  const [b, setB] = useState(0);
  const sx = (x: number) => 50 + (x / 3.3) * (W - 85);
  const bottom = Math.min(0, Math.floor(b), Math.floor(3.2 * m + b));
  const top = Math.max(6, Math.ceil(b), Math.ceil(3.2 * m + b));
  const sy = (y: number) => H - 40 - (y - bottom) / (top - bottom) * (H - 75);
  const pred = (x: number) => m * x + b;
  const residuals = DATA.map(([x, y]) => y - pred(x));
  const sse = residuals.reduce((s, r) => s + r * r, 0);
  const sum = residuals.reduce((s, r) => s + r, 0);
  const weightedSum = residuals.reduce((s, r, i) => s + DATA[i][0] * r, 0);
  const optimalM = 1.4;
  const optimalB = 0.9;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="ls-lab-title">
      <div className="svd-lab-head">
        <h3 id="ls-lab-title">让残差平方和最小</h3>
        <p>横轴是经过的秒数，纵轴是车速，单位为米每秒。四次记录是 (0,1)、(1,2)、(2,4)、(3,5)。先选“水平均值”，试着调大斜率，再用“最优直线”核对。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="横轴为时间（秒），纵轴为车速（米每秒）。竖线表示实测车速与直线预测的差距。">
            <g className="v-grid">
              {[1, 2, 3, 4, 5].map((v) => <line key={`y${v}`} x1={sx(0)} y1={sy(v)} x2={sx(3.2)} y2={sy(v)} />)}
              {[1, 2, 3].map((v) => <line key={`x${v}`} x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(6)} />)}
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(3.3)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(6)} />
            </g>
            <g fill="currentColor" fontSize={12}>
              {[0, 1, 2, 3].map(x => <text key={x} x={sx(x) - 3} y={sy(bottom) + 17}>{x}</text>)}
              {[1, 3, 5].map(y => <text key={y} x={sx(0) - 16} y={sy(y) + 4}>{y}</text>)}
            </g>
            <line x1={sx(0)} y1={sy(b)} x2={sx(3.2)} y2={sy(pred(3.2))} stroke="var(--green)" strokeWidth={2.6} />
            {DATA.map(([x, y], i) => (
              <g key={i}>
                <line x1={sx(x)} y1={sy(y)} x2={sx(x)} y2={sy(pred(x))} stroke="var(--orange)" strokeWidth={2} strokeDasharray="4 3" />
                <circle cx={sx(x)} cy={sy(y)} r={5} fill="var(--green)" />
              </g>
            ))}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>斜率 m <b>{fmt(m)}</b>
              <input type="range" min="-1" max="3" step="0.05" value={m} onChange={(e) => setM(Number(e.target.value))} />
            </label>
            <label>截距 b <b>{fmt(b)}</b>
              <input type="range" min="-2" max="4" step="0.05" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            <div className="vector-buttons">
              <button type="button" onClick={() => { setM(optimalM); setB(optimalB); }}>最优直线</button>
              <button type="button" onClick={() => { setM(0); setB(3); }}>水平均值</button>
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>残差平方和</dt><dd>{fmt(sse)}</dd></div>
            <div><dt>当前直线</dt><dd>y = {fmt(m)}x {b < 0 ? '−' : '+'} {fmt(Math.abs(b))}</dd></div>
            <div><dt>残差（观测减预测）</dt><dd>({residuals.map(r => fmt(r)).join(', ')})</dd></div>
            <div><dt>残差和 Σr</dt><dd>{fmt(sum)}</dd></div>
            <div><dt>按横坐标加权 Σxr</dt><dd>{fmt(weightedSum)}</dd></div>
          </dl>
          <p className="svd-note">改变截距让四个预测同量移动，改变斜率让各预测按横坐标移动。两项内积都为零时，这两种调整都不能再减小残差平方和。</p>
        </div>
      </div>
    </section>
  );
}
