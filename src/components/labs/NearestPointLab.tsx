import { useState } from 'react';

export function NearestPointLab() {
  const [z, setZ] = useState(2);
  const rx = 3 - z;
  const ry = 4 - 2 * z;
  const dot = rx + 2 * ry;
  const sx = (x: number) => 55 + 44 * x;
  const sy = (y: number) => 305 - 44 * y;
  const fmt = (n: number) => Number(n.toFixed(3)).toString();
  return (
    <section className="svd-lab vector-lab" aria-labelledby="nearest-title">
      <div className="svd-lab-head"><h3 id="nearest-title">沿直线走，哪一步最接近目标？</h3></div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 335 335" role="img" aria-label="候选点沿直线 y=2x 移动，虚线连向目标 (3,4)">
            <g className="v-grid">
              {[0,1,2,3,4,5,6].map(k => <line key={k} x1={sx(0)} x2={sx(5)} y1={sy(k)} y2={sy(k)} />)}
              {[0,1,2,3,4,5].map(k => <line key={k} x1={sx(k)} x2={sx(k)} y1={sy(0)} y2={sy(6)} />)}
              <line className="v-axis" x1={sx(0)} x2={sx(5)} y1={sy(0)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(6)} />
            </g>
            <g fill="currentColor" fontSize="12">
              <text x={sx(0)-14} y={sy(0)+4}>0</text><text x={sx(1)-3} y={sy(0)+16}>1</text>
              <text x={sx(0)-14} y={sy(1)+4}>1</text><text x={sx(5)+7} y={sy(0)+4}>x</text>
              <text x={sx(0)-4} y={sy(6)-10}>y</text>
            </g>
            <line x1={sx(0)} y1={sy(0)} x2={sx(3.15)} y2={sy(6.3)} stroke="var(--green)" strokeWidth="2" />
            <line x1={sx(z)} y1={sy(2*z)} x2={sx(3)} y2={sy(4)} stroke="var(--orange)" strokeWidth="3" strokeDasharray="5 3" />
            <circle cx={sx(z)} cy={sy(2*z)} r="5" fill="var(--green)" />
            <circle cx={sx(3)} cy={sy(4)} r="5" fill="var(--orange)" />
            <text x={sx(3)+8} y={sy(4)+5} fontSize="13" fill="currentColor">目标 (3,4)</text>
          </svg>
        </div>
        <div className="svd-panel">
          <label>沿方向 (1,2) 走几倍？ z = <b>{fmt(z)}</b>
            <input type="range" min="0" max="3" step="0.1" value={z} onChange={e => setZ(Number(e.target.value))} />
          </label>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>候选点</dt><dd>({fmt(z)}, {fmt(2*z)})</dd></div>
            <div><dt>残差 r</dt><dd>({fmt(rx)}, {fmt(ry)})</dd></div>
            <div><dt>距离平方</dt><dd>{fmt(rx*rx + ry*ry)}</dd></div>
            <div><dt>方向与残差的内积</dt><dd>{fmt(dot)}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
