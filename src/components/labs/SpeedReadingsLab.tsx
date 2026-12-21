import { useState } from 'react';

const ticks = [54, 58, 62, 66, 70];
const sx = (value: number) => 45 + 16 * (value - 54);
const sy = (value: number) => 290 - 16 * (value - 54);

export function SpeedReadingsLab() {
  const [common, setCommon] = useState(0);
  const [split, setSplit] = useState(0);
  const first = 60 + common - split;
  const second = 64 + common + split;
  const mean = (first + second) / 2;
  const residual = [first - mean, second - mean];

  return (
    <section className="svd-lab vector-lab" aria-labelledby="speed-readings-title">
      <div className="svd-lab-head">
        <h3 id="speed-readings-title">哪一种变化会改变车速估计？</h3>
        <p>横轴是汽车原装速度表的读数，纵轴是另装测速器的读数，单位都是千米每小时。空心圈是实测，实心点是对角线上离它最近的点。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 345 334" role="img" aria-label={`实测 (${first}, ${second})，最近的理想读数 (${mean}, ${mean})`}>
            <g className="v-grid">
              {ticks.map(value => <g key={value}>
                <line x1={sx(value)} x2={sx(value)} y1={sy(54)} y2={sy(70)} />
                <line x1={sx(54)} x2={sx(70)} y1={sy(value)} y2={sy(value)} />
              </g>)}
              <line className="v-axis" x1={sx(54)} x2={sx(70)} y1={sy(54)} y2={sy(54)} />
              <line className="v-axis" x1={sx(54)} x2={sx(54)} y1={sy(54)} y2={sy(70)} />
            </g>
            <g fontSize={12} fill="currentColor">
              {ticks.map(value => <g key={value}>
                <text x={sx(value)} y={sy(54) + 16} textAnchor="middle">{value}</text>
                <text x={sx(54) - 7} y={sy(value) + 4} textAnchor="end">{value}</text>
              </g>)}
              <text x={sx(54)} y={18}>另装测速器</text>
              <text x={sx(70)} y={325} textAnchor="end">原装速度表</text>
            </g>
            <line x1={sx(54)} x2={sx(70)} y1={sy(54)} y2={sy(70)} stroke="var(--green)" strokeWidth={2} />
            <line x1={sx(mean)} y1={sy(mean)} x2={sx(first)} y2={sy(second)} stroke="var(--orange)" strokeDasharray="4 3" strokeWidth={2} />
            <circle cx={sx(mean)} cy={sy(mean)} r={4.5} fill="var(--green)" />
            <circle cx={sx(first)} cy={sy(second)} r={7} fill="none" stroke="var(--orange)" strokeWidth={2.5} />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>两只表同时增加 <b>{common}</b>
              <input type="range" min="-2" max="2" step="1" value={common} onChange={e => setCommon(Number(e.target.value))} />
            </label>
            <label>甲表减去、乙表加上 <b>{split}</b>
              <input type="range" min="-3" max="3" step="1" value={split} onChange={e => setSplit(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>实测读数</dt><dd>({first}, {second})</dd></div>
            <div><dt>估计车速</dt><dd>{mean}</dd></div>
            <div><dt>模型预测</dt><dd>({mean}, {mean})</dd></div>
            <div><dt>实测减预测</dt><dd>({residual.join(', ')})</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">
            {first === second
              ? '两只表都报 ' + mean + '，残差为零。如果都多报 2，实际车速只有 ' + (mean - 2) + '。'
              : '两只表相差 ' + Math.abs(second-first) + '。固定第二条滑杆，只动第一条，差值和残差都不动。'}
          </p>
        </div>
      </div>
    </section>
  );
}
