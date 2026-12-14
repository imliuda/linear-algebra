import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 420;
const H = 340;
const A: [number, number] = [3, 0];

export function ProjectionLab() {
  const [deg, setDeg] = useState(50);
  const th = (deg * Math.PI) / 180;
  const B: [number, number] = [1.6 * Math.cos(th), 1.6 * Math.sin(th)];
  const dot = A[0] * B[0] + A[1] * B[1];
  const aa = A[0] * A[0] + A[1] * A[1];
  const k = dot / aa;
  const proj: [number, number] = [k * A[0], k * A[1]];
  const res: [number, number] = [B[0] - proj[0], B[1] - proj[1]];

  const scale = 65;
  const cx = 145;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="projection-lab-title">
      <div className="svd-lab-head">
        <h3 id="projection-lab-title">减去投影，剩下的是垂直分量</h3>
        <p>固定 a = (3, 0)，转动长为 1.6 的 b。粗线段是沿 a 的投影，虚线是扣除投影后剩下的部分。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`b 的方向角为 ${deg} 度，水平投影为 (${fmt(proj[0])}, 0)，竖直分量为 ${fmt(res[1])}`}>
            <g className="v-grid">
              <line className="v-axis" x1={sx(-1.95)} y1={sy(0)} x2={sx(3.65)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-2.1)} x2={sx(0)} y2={sy(2.1)} />
            </g>
            <text x={sx(0)-12} y={sy(0)+16} fontSize={12} fill="currentColor">0</text>
            <line x1={sx(0)} y1={sy(0)} x2={sx(A[0])} y2={sy(A[1])} stroke="var(--green)" strokeWidth={3} />
            <line x1={sx(0)} y1={sy(0)} x2={sx(B[0])} y2={sy(B[1])} stroke="var(--orange)" strokeWidth={3} />
            <line x1={sx(0)} y1={sy(0)} x2={sx(proj[0])} y2={sy(proj[1])} stroke="var(--orange)" strokeWidth={7} opacity={0.4} />
            <line x1={sx(proj[0])} y1={sy(proj[1])} x2={sx(B[0])} y2={sy(B[1])} stroke="#3b6ea5" strokeWidth={2} strokeDasharray="4 3" />
            <text x={sx(A[0]) + 5} y={sy(A[1]) - 5} fontSize={12} fill="var(--green)">a</text>
            <text x={sx(B[0]) + 5} y={sy(B[1]) - 5} fontSize={12} fill="var(--orange)">b</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>b 的方向 <b>{deg}°</b>
              <input type="range" min="-80" max="260" step="1" value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {[0, 60, 90, 120, 180].map(v => <button type="button" key={v} aria-pressed={v===deg}
              className={v===deg ? 'active' : ''} onClick={() => setDeg(v)}>{v}°</button>)}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>a·b</dt><dd>{fmt(dot)}</dd></div>
            <div><dt>以 a 为一步的系数</dt><dd>{fmt(k, 3)}</dd></div>
            <div><dt>投影</dt><dd>({fmt(proj[0])}, {fmt(proj[1])})</dd></div>
            <div><dt>残差范数</dt><dd>{fmt(Math.hypot(res[0], res[1]))}</dd></div>
          </dl>
          <p className="svd-note">{Math.abs(res[1]) < 1e-9 ? '残差为零。两支向量在同一直线上，无法得到第二个基向量。' : Math.abs(dot) < 1e-9 ? '两支向量已经正交。将 b 除以 1.6 就得到第二个单位向量。' : '将投影从 b 中扣掉，剩下竖直分量。归一化后得到 (0, ' + (res[1] > 0 ? '1' : '−1') + ')。'}</p>
        </div>
      </div>
    </section>
  );
}
