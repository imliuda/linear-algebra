import { useState } from 'react';

export function FlipDirectionLab() {
  const [s, setS] = useState(0);
  const imageX = 2 * s - 3;
  const sx = (x: number) => 184 + 23 * x;
  const sy = (y: number) => 124 - 23 * y;
  const matches = imageX === -s;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="flip-direction-title">
      <div className="svd-lab-head">
        <h3 id="flip-direction-title">把箭头的尾端固定在原点</h3>
        <p>移动下方的输入点。上方的空心圈标出原箭头反向后的终点，实心点标出机器实际画到哪里。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 352 245" role="img" aria-label={`输入 (${s}, −3)，输出 (${imageX}, 3)，反向后的终点为 (${-s}, 3)`}>
            <g className="v-grid">
              {Array.from({length: 15}, (_, i) => i - 7).map(x =>
                <line key={x} x1={sx(x)} x2={sx(x)} y1={sy(-4)} y2={sy(4)} />)}
              {[-4,-3,-2,-1,0,1,2,3,4].map(y =>
                <line key={y} x1={sx(-7)} x2={sx(7)} y1={sy(y)} y2={sy(y)} />)}
              <line className="v-axis" x1={sx(-7)} x2={sx(7)} y1={sy(0)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} x2={sx(0)} y1={sy(4)} y2={sy(-4)} />
            </g>
            <line x1={sx(0)} y1={sy(0)} x2={sx(-s)} y2={sy(3)} stroke="var(--muted)" strokeDasharray="4 3" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(s)} y2={sy(-3)} stroke="var(--green)" strokeWidth={2} />
            <line x1={sx(0)} y1={sy(0)} x2={sx(imageX)} y2={sy(3)} stroke="var(--orange)" strokeWidth={2} />
            <circle cx={sx(s)} cy={sy(-3)} r={4} fill="var(--green)" />
            <circle cx={sx(imageX)} cy={sy(3)} r={4} fill="var(--orange)" />
            <circle cx={sx(-s)} cy={sy(3)} r={7} stroke="currentColor" strokeWidth={1.5} fill="none" />
            <g fontSize={12} fill="currentColor">
              <text x={sx(0) - 12} y={sy(0) + 15}>0</text>
              <text x={sx(s)} y={sy(-3) + 19} textAnchor="middle">输入</text>
              <text x={sx(6)} y={sy(3) - 7}>y = 3</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>输入的横坐标 s <b>{s}</b>
              <input type="range" min="-2" max="4" step="0.25" value={s} onChange={e => setS(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入</dt><dd>({s}, −3)</dd></div>
            <div><dt>输出</dt><dd>({imageX}, 3)</dd></div>
            <div><dt>反向后的终点</dt><dd>({-s}, 3)</dd></div>
            <div><dt>两点相距</dt><dd>{Math.abs(imageX + s)} 格</dd></div>
          </dl>
          <p className="svd-note">{matches ? '两点重合。这支箭头经过一次反向，再经过一次就回到原位。' : '实心点与空心圈之间还有一段水平距离。'}</p>
        </div>
      </div>
    </section>
  );
}
