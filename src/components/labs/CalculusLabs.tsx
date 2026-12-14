import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(6)).toString().replace('-', '−');
}

const W = 440;
const H = 300;

export function LinearizationLab() {
  const [h, setH] = useState(0.5);
  const x0 = 3;
  const y0 = x0 * x0;
  const actual = (x0 + h) * (x0 + h) - y0;
  const linear = 2 * x0 * h;
  const error = h * h;

  const sx = (v: number) => 40 + ((v - 1.5) / 3) * (W - 80);
  const sy = (v: number) => H - 35 - (v / 21) * (H - 78);
  const curve: string[] = [];
  for (let j = 0; j <= 150; j++) {
    const t = 1.5 + j / 50;
    curve.push(`${sx(t)},${sy(t * t)}`);
  }
  const lineY = (t: number) => y0 + 6 * (t - x0);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="linearization-lab-title">
      <div className="svd-lab-head">
        <h3 id="linearization-lab-title">平方函数的切线与余项</h3>
        <p>在 x=3 附近看 f(x)=x²。切线预测的增量为 6h，真实增量为 6h+h²。虚线上的空心圈标出切线的预测，曲线上的实心点标出实际值。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="曲线与切线的一阶近似">
            <g className="v-grid">
              <line className="v-axis" x1={sx(1.5)} y1={sy(0)} x2={sx(4.5)} y2={sy(0)} />
              <line className="v-axis" x1={sx(3)} y1={sy(4)} x2={sx(3)} y2={sy(20)} />
            </g>
            {[1.5, 3, 4.5].map(x => <text key={x} x={sx(x)} y={sy(0)+18} textAnchor="middle" fontSize="12" fill="var(--ink)">{x}</text>)}
            <text x={W-22} y={sy(0)+18} fontSize="12" fill="var(--ink)">x</text>
            <polyline points={curve.join(' ')} fill="none" stroke="var(--green)" strokeWidth={2.4} />
            <line x1={sx(1.5)} y1={sy(lineY(1.5))} x2={sx(4.5)} y2={sy(lineY(4.5))} stroke="var(--orange)" strokeWidth={2} strokeDasharray="6 4" />
            <line x1={sx(x0)} y1={sy(y0)} x2={sx(x0 + h)} y2={sy(y0)} stroke="var(--muted)" strokeDasharray="3 3" />
            <line x1={sx(x0+h)} x2={sx(x0+h)} y1={sy(lineY(x0+h))} y2={sy((x0+h)**2)} stroke="var(--ink)" strokeWidth="2"/>
            <circle cx={sx(x0+h)} cy={sy(lineY(x0+h))} r="7" fill="none" stroke="var(--orange)" strokeWidth="2"/>
            <circle cx={sx(x0)} cy={sy(y0)} r={5} fill="var(--green)" />
            <circle cx={sx(x0 + h)} cy={sy((x0 + h) ** 2)} r={5} fill="#3b6ea5" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>扰动 h <b>{fmt(h)}</b>
              <input type="range" min="-1.5" max="1.5" step="0.01" value={h} onChange={(e) => setH(Number(e.target.value))} />
            </label>
            <div className="vector-presets">
              {[0.5, 0.25, 0.1, -0.5].map((v) => (
                <button key={v} type="button" aria-pressed={v===h} className={v===h?"active":""} onClick={() => setH(v)}>{v}</button>
              ))}
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>一阶预测 6h</dt><dd>{fmt(linear)}</dd></div>
            <div><dt>真实变化</dt><dd>{fmt(actual)}</dd></div>
            <div><dt>余项 h²</dt><dd>{fmt(error)}</dd></div>
            <div><dt>余项 / |h|</dt><dd>{h === 0 ? "未定义" : fmt(Math.abs(h))}</dd></div>
          </dl>
          <p className="svd-note">步长 |h| 越小，每单位步长留下的误差就越小。h 等于零时要看附近的读数来判断极限。</p>
        </div>
      </div>
    </section>
  );
}
