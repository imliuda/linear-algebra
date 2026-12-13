import { useState } from 'react';

const W = 440;
const H = 360;
const PTS: Array<[number, number]> = [
  [-2, -1],
  [-1, -2],
  [1, 2],
  [2, 1],
];

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

export function PcaLab() {
  const [deg, setDeg] = useState(45);
  const rad = (deg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const scale = 52;
  const cx = W / 2;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const projections = PTS.map(([x, y]) => x * ux + y * uy);
  const variance = projections.reduce((s, t) => s + t * t, 0) / (PTS.length - 1);
  const squaredLength = PTS.reduce((sum, [x, y]) => sum + x * x + y * y, 0);
  const totalVariance = squaredLength / (PTS.length - 1);
  const residualSum = PTS.reduce((sum, [x, y], i) => {
    const score = projections[i];
    return sum + (x - score * ux) ** 2 + (y - score * uy) ** 2;
  }, 0);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="pca-lab-title">
      <div className="svd-lab-head">
        <h3 id="pca-lab-title">把点云投影到一条直线上</h3>
        <p>先选 0°，再转到 45°。投影在直线上铺得更开时，四个点要移动多远才能落到直线上？</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="四个样本在一条方向线上的投影">
            <g className="v-grid">
              {[-3, -2, -1, 1, 2, 3].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(-3)} x2={sx(v)} y2={sy(3)} />
                  <line x1={sx(-3)} y1={sy(v)} x2={sx(3)} y2={sy(v)} />
                </g>
              ))}
              <line className="v-axis" x1={sx(-3)} y1={sy(0)} x2={sx(3)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-3)} x2={sx(0)} y2={sy(3)} />
            </g>
            <line x1={sx(-3 * ux)} y1={sy(-3 * uy)} x2={sx(3 * ux)} y2={sy(3 * uy)} stroke="var(--green)" strokeWidth={2.4} />
            {PTS.map(([x, y], i) => {
              const t = projections[i];
              const px = t * ux;
              const py = t * uy;
              return (
                <g key={i}>
                  <line x1={sx(x)} y1={sy(y)} x2={sx(px)} y2={sy(py)} stroke="var(--orange)" strokeDasharray="4 4" strokeWidth={1.4} />
                  <circle cx={sx(px)} cy={sy(py)} r={4} fill="var(--orange)" />
                  <circle cx={sx(x)} cy={sy(y)} r={6} fill="var(--green)" />
                </g>
              );
            })}
            <text x={sx(3 * ux) + 6} y={sy(3 * uy) - 6} fill="var(--green)" fontSize={12}>u</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>方向角 <b>{fmt(deg)}°</b>
              <input type="range" min="0" max="180" step="1" value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
            </label>
            <div className="vector-buttons">
              {[0, 45, 90, 135].map((a) => (
                <button key={a} type="button" onClick={() => setDeg(a)} aria-pressed={deg === a} className={deg === a ? 'is-active' : ''}>{a}°</button>
              ))}
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>投影方差</dt><dd>{fmt(variance)}</dd></div>
            <div><dt>占总方差的比例</dt><dd>{fmt(100 * variance / totalVariance)}%</dd></div>
            <div><dt>四条虚线的长度平方和</dt><dd>{fmt(residualSum)}</dd></div>
          </dl>
          <p className="svd-note">
            绿色点是原始样本减去均值后的位置，橙色点是投影。每条虚线从样本连到它的投影，长度就是只保存投影后这个样本的重构误差。
          </p>
        </div>
      </div>
    </section>
  );
}
