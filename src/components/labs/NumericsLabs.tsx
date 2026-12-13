import { useState } from 'react';

function fmt(x: number, digits = 3) {
  if (!Number.isFinite(x)) return '∞';
  const v = Math.abs(x) < 1e-12 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 440;
const H = 220;

export function RidgeLab() {
  const [s, setS] = useState(0.001);
  const [noise, setNoise] = useState(0.001);
  const [penaltyRatio, setPenaltyRatio] = useState(1);
  const lambda = penaltyRatio * s * s;

  const xTrue = [1, 1];
  const y = [xTrue[0], s * xTrue[1] + noise];
  const xDirect = [y[0], y[1] / s];
  const xRidge = [y[0] / (1 + lambda), (s * y[1]) / (s * s + lambda)];

  const err = (x: number[]) => Math.hypot(x[0] - xTrue[0], x[1] - xTrue[1]);
  const eDirect = err(xDirect);
  const eRidge = err(xRidge);
  const maxErr = Math.max(eDirect, eRidge, 0.05);
  const bar = (v: number) => Math.min(1, v / maxErr) * (W - 120);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="ridge-lab-title">
      <div className="svd-lab-head">
        <h3 id="ridge-lab-title">压低噪声时，真信号留下了多少？</h3>
        <p>真值固定为 (1, 1)，第二路读数是 s 加上噪声。先把噪声从 +0.001 调到 0，再调到 −0.001，比较两种方法离真值有多远。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="直接反演与岭回归的误差柱状对比">
            <line x1={80} y1={20} x2={80} y2={H - 30} stroke="var(--line)" />
            <line x1={80} y1={H - 30} x2={W - 20} y2={H - 30} stroke="var(--line)" />
            <text x={8} y={30} fontSize={11} fill="var(--muted)">误差</text>
            <rect x={100} y={40} width={bar(eDirect)} height={50} rx={4} fill="var(--orange)" opacity={0.8} />
            <text x={106} y={70} fontSize={12} fill="var(--ink)">直接 {fmt(eDirect)}</text>
            <rect x={100} y={120} width={bar(eRidge)} height={50} rx={4} fill="var(--green)" opacity={0.8} />
            <text x={106} y={150} fontSize={12} fill="var(--ink)">岭回归 {fmt(eRidge, 6)}</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>第二奇异值 s <b>{fmt(s)}</b>
              <input type="range" min="0.001" max="0.1" step="0.001" value={s} onChange={(e) => setS(Number(e.target.value))} />
            </label>
            <label>读数噪声 <b>{fmt(noise)}</b>
              <input type="range" min="-0.01" max="0.01" step="0.001" value={noise} onChange={(e) => setNoise(Number(e.target.value))} />
            </label>
            <label>惩罚强度 λ/s² <b>{fmt(penaltyRatio)}</b>
              <input type="range" min="0" max="4" step="0.25" value={penaltyRatio} onChange={(e) => setPenaltyRatio(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>第二路实测读数</dt><dd>{fmt(y[1])}</dd></div>
            <div><dt>岭参数 λ</dt><dd>{fmt(lambda, 8)}</dd></div>
            <div><dt>直接解</dt><dd>({fmt(xDirect[0], 2)}, {fmt(xDirect[1], 2)})</dd></div>
            <div><dt>岭解</dt><dd>({fmt(xRidge[0], 6)}, {fmt(xRidge[1], 2)})</dd></div>
          </dl>
          <p className="svd-note">图中比较整个解的欧氏误差。λ = s² 时第二路增益减半，第一路也有轻微收缩。把惩罚强度调到 0，两种解应当重合。</p>
        </div>
      </div>
    </section>
  );
}

export function ConditionLab() {
  const [s, setS] = useState(0.05);
  const [angle, setAngle] = useState(0);
  const radians = angle * Math.PI / 180;
  const dx = 0.001 * Math.cos(radians);
  const dy = 0.001 * Math.sin(radians) / s;
  const gain = Math.hypot(dx, dy) / 0.001;
  const maxGain = 1 / s;
  // At each angle the vertical axis measures length gain, from zero to 1/s.
  const xAt = (degree: number) => 55 + degree * 3.6;
  const yAt = (degree: number) => {
    const a = degree * Math.PI / 180;
    return 172 - 132 * Math.hypot(s * Math.cos(a), Math.sin(a));
  };
  const curve = Array.from({ length: 91 }, (_, degree) => xAt(degree) + ',' + yAt(degree)).join(' ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="condition-lab-title">
      <div className="svd-lab-head">
        <h3 id="condition-lab-title">同样大小的读数误差，转个方向会怎样？</h3>
        <p>第一路原样报告位移，第二路只报告位移的 s 倍。固定读数误差的长度为 0.001，从只扰动第一路慢慢转到只扰动第二路。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 440 218" role="img" aria-label={'反演绝对误差放大倍数随噪声方向的变化，当前为 ' + fmt(gain) + ' 倍'}>
            <text x="13" y="19" fill="var(--ink)" fontSize="13">位移误差长度 / 读数误差长度</text>
            <path d="M55 40V172H379" fill="none" stroke="var(--line-strong)" />
            <path d="M55 40H379" stroke="var(--line-strong)" strokeDasharray="4 4" />
            <g fill="var(--ink)" fontSize="13">
              <text x="48" y="44" textAnchor="end">{fmt(maxGain, 1)}</text>
              <text x="48" y="175" textAnchor="end">0</text>
              <text x="55" y="198">0° 第一路</text>
              <text x="379" y="198" textAnchor="end">90° 第二路</text>
            </g>
            <polyline points={curve} fill="none" stroke="var(--green)" strokeWidth="2.5" />
            <circle cx={xAt(angle)} cy={yAt(angle)} r="5" fill="var(--orange)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>第二奇异值 s <b>{fmt(s)}</b>
              <input type="range" min="0.01" max="1" step="0.01" value={s} onChange={(e) => setS(Number(e.target.value))} />
            </label>
            <label>噪声方向 <b>{angle}°</b>
              <input type="range" min="0" max="90" step="1" value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>条件数</dt><dd>{fmt(maxGain, 1)}</dd></div>
            <div><dt>位移误差 (横向, 竖向)</dt><dd>({fmt(dx, 5)}, {fmt(dy, 5)})</dd></div>
            <div><dt>本次绝对误差放大倍数</dt><dd>{fmt(gain, 2)}</dd></div>
          </dl>
          <p className="svd-note">曲线顶端的刻度是 1/s。本例的最大奇异值恰为 1，所以最大绝对放大倍数与条件数数值相同。</p>
        </div>
      </div>
    </section>
  );
}
