import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 420;
const H = 340;
const A: [number, number] = [2, 0];

export function QRLab() {
  const [deg, setDeg] = useState(60);
  const th = (deg * Math.PI) / 180;
  const B: [number, number] = [1.4 * Math.cos(th), 1.4 * Math.sin(th)];
  const na = Math.hypot(A[0], A[1]);
  const q1: [number, number] = [A[0] / na, A[1] / na];
  const dot = B[0] * q1[0] + B[1] * q1[1];
  const proj: [number, number] = [dot * q1[0], dot * q1[1]];
  const q2: [number, number] = [B[0] - proj[0], B[1] - proj[1]];
  const r22 = Math.hypot(q2[0], q2[1]);
  const q2h: [number, number] | null = deg % 180 === 0 ? null : [q2[0] / r22, q2[1] / r22];

  const scale = 93;
  const cx = 175;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="qr-lab-title">
      <div className="svd-lab-head">
        <h3 id="qr-lab-title">QR：先正交化，再记录系数</h3>
        <p>a 是第一列，b 是第二列。q₁ 沿 a，虚线段是从 b 中减去水平分量后剩下的部分。用它的长度 R₂₂ 去除这段位移，才得到单位向量 q₂。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="格拉姆–施密特正交化">
            <g className="v-grid">
              <line className="v-axis" x1={sx(-1.7)} y1={sy(0)} x2={sx(2.5)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-1.7)} x2={sx(0)} y2={sy(1.6)} />
            </g>
            <line x1={sx(0)} y1={sy(0)} x2={sx(A[0])} y2={sy(A[1])} stroke="var(--green)" strokeWidth={3} />
            <line x1={sx(0)} y1={sy(0)} x2={sx(B[0])} y2={sy(B[1])} stroke="var(--orange)" strokeWidth={3} />
            <line x1={sx(proj[0])} y1={sy(proj[1])} x2={sx(B[0])} y2={sy(B[1])} stroke="var(--blue)" strokeWidth={2} strokeDasharray="4 3" />
            {q2h && <line x1={sx(0)} y1={sy(0)} x2={sx(q2h[0])} y2={sy(q2h[1])} stroke="var(--blue)" strokeWidth={2.6} />}
            <text x={sx(A[0]) + 5} y={sy(A[1]) - 6} fontSize={12} fill="var(--green)">a</text>
            <text x={sx(B[0]) + 5} y={sy(B[1]) - 6} fontSize={12} fill="var(--orange)">b</text>
            {q2h && <text x={sx(q2h[0]) + 5} y={sy(q2h[1]) - 5} fontSize={12} fill="var(--blue)">q₂</text>}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>b 的方向 <b>{deg}°</b>
              <input type="range" min="-180" max="180" step="1" value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>由剩余分量求 q₂</dt><dd>{q2h ? `(${fmt(q2h[0])}, ${fmt(q2h[1])})` : '无法归一化'}</dd></div>
            <div><dt>R₁₁, R₁₂</dt><dd>{fmt(na)}, {fmt(dot)}</dd></div>
            <div><dt>R₂₂</dt><dd>{fmt(r22)}</dd></div>
          </dl>
          <p className="svd-note">{q2h ? '把 R₁₂ 乘 q₁，再加 R₂₂ 乘 q₂，就能拼回第二列 b。' : '两列共线，R₂₂ 为零。仍可另选垂直的单位向量补成 Q，第二列数据本身无法决定它。'}</p>
        </div>
      </div>
    </section>
  );
}
