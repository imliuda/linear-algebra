import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

const W = 420;
const H = 340;

export function EliminationLab() {
  const [m, setM] = useState(0);
  const a2 = 4 - 2 * m;
  const b2 = 3 - m;
  const c2 = 7 - 3 * m;

  const scale = 70;
  const ox = 70;
  const oy = H - 60;
  const sx = (x: number) => ox + x * scale;
  const sy = (y: number) => oy - y * scale;

  const line = (a: number, b: number, c: number) => {
    const pts: string[] = [];
    for (let x = -0.2; x <= 3.01; x += 0.02) {
      if (Math.abs(b) < 1e-7) continue;
      const y = (c - a * x) / b;
      if (y >= -0.5 && y <= 3.3) pts.push(`${sx(x)},${sy(y)}`);
    }
    if (Math.abs(b) < 1e-7 && Math.abs(a) > 1e-7) {
      const x = c / a;
      if (x >= -0.2 && x <= 3) return `M ${sx(x)} ${sy(-0.5)} L ${sx(x)} ${sy(3.3)}`;
    }
    return pts.length ? `M ${pts.join(' L ')}` : '';
  };

  const det = 2 * b2 - a2;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="elim-lab-title">
      <div className="svd-lab-head">
        <h3 id="elim-lab-title">消元让第二条直线绕交点转动</h3>
        <p>横轴 x 记果汁单价，纵轴 y 记牛奶单价，单位为元。两笔订单给出 2x+y=3 和 4x+3y=7。第二行减去第一行的 m 倍，两条直线仍交于 (1,1)。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="第一条直线固定，第二条直线绕交点转动">
            <g className="v-grid">
              {[1, 2, 3].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(3)} />
                  <line x1={sx(0)} y1={sy(v)} x2={sx(3.3)} y2={sy(v)} />
                </g>
              ))}
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(3.3)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(3.2)} />
            </g>
            <text x={sx(3.3)+6} y={sy(0)+5} fontSize={13} fill="var(--ink)">x（元）</text>
            <text x={sx(0)+6} y={sy(3.2)-8} fontSize={13} fill="var(--ink)">y（元）</text>
            <path d={line(2, 1, 3)} fill="none" stroke="var(--green)" strokeWidth={2.4} />
            <path d={line(a2, b2, c2)} fill="none" stroke="var(--orange)" strokeWidth={2.4} />
            <circle cx={sx(1)} cy={sy(1)} r={6} fill="var(--ink)" />
            <text x={sx(1) + 8} y={sy(1) - 8} fontSize={11} fill="var(--ink)">交点 (1,1)</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>乘数 m <b>{fmt(m)}</b>
              <input type="range" min="0" max="3" step="0.05" value={m} onChange={(e) => setM(Number(e.target.value))} />
            </label>
            <div className="vector-presets" role="group" aria-label="消元乘数">
              {[0, 1, 2, 3].map((v) => (
                <button key={v} type="button" aria-pressed={m === v} className={m === v ? 'active' : ''} onClick={() => setM(v)}>{v}</button>
              ))}
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>新第二行</dt><dd>{fmt(a2)}x + {fmt(b2)}y = {fmt(c2)}</dd></div>
            <div><dt>行列式</dt><dd>{fmt(det)}</dd></div>
            <div><dt>交点</dt><dd>(1, 1)</dd></div>
          </dl>
          <p className="svd-note">m=2 时第二行化为 y=1。m=3 时化为 −2x=−2，也就是 x=1。无论 m 取多少，直线都经过 (1,1)，行列式保持不变。</p>
        </div>
      </div>
    </section>
  );
}
