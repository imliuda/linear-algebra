import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 440;
const H = 320;
const DATA: Array<[number, number]> = [[0, 1], [1, 2], [2, 4], [3, 5]];

export function LeastSquaresLab() {
  const [m, setM] = useState(0);
  const [b, setB] = useState(3);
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
  const negative = DATA.find(([x]) => pred(x) < -1e-9);
  function guide() {
    if (b === 3 && m === 0) return '四次车速的平均值是 3。保持截距不动，把斜率调到 0.5，看哪一个内积先变成零。';
    if (b === 3 && m === 0.5) return '固定截距 3 时，斜率已经调到最好，Σxr = 0。可四次预测合计比实测多了 3。把整条直线往下移一点试试。';
    if (m === optimalM && b === optimalB) return '残差仍有正有负，但 Σr 和 Σxr 都是零。平移、改变斜率，或把两者合起来，都不能再减小平方和。';
    if (m === optimalM) return '斜率已是 1.4。四个预测都比最优直线' + (b > optimalB ? '高' : '低') +
      '了 ' + fmt(Math.abs(b-optimalB)) + ' 米每秒。把截距调回 0.9，看看四条虚线怎样变。';
    if (b === 3) return '截距仍是 3，直线只能绕 (0, 3) 转。把斜率调' + (m > 0.5 ? '小' : '大') + '到 0.5，比较平方和。';
    if (Math.abs(sum) < 1e-9) return '残差和为零，只上下平移已经没法改善。看看改变斜率能否让平方和再小些。';
    if (b === 4 && sum > 0) return '截距已经调到上限，四次预测平均仍偏低。把斜率调大一点，看看哪几个时刻的预测会升高。';
    return '先固定斜率。残差和' + (sum > 0 ? '为正，预测平均偏低，试着增大截距。' : '为负，预测平均偏高，试着减小截距。');
  }

  return (
    <section className="svd-lab vector-lab" aria-labelledby="ls-lab-title">
      <div className="svd-lab-head">
        <h3 id="ls-lab-title">让残差平方和最小</h3>
        <p>横轴是经过的秒数，纵轴是车速，单位为米每秒。四次记录是 (0,1)、(1,2)、(2,4)、(3,5)。从“水平均值”开始，只调斜率，再看“最优直线”还改了哪个数。</p>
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
            <div><dt>残差平方和</dt><dd>{fmt(sse,3)}</dd></div>
            <div><dt>当前直线</dt><dd>y = {fmt(m)}x {b < 0 ? '−' : '+'} {fmt(Math.abs(b))}</dd></div>
            <div><dt>残差（观测减预测）</dt><dd>({residuals.map(r => fmt(r)).join(', ')})</dd></div>
            <div><dt>残差和 Σr</dt><dd>{fmt(sum)}</dd></div>
            <div><dt>按横坐标加权 Σxr</dt><dd>{fmt(weightedSum)}</dd></div>
          </dl>
          <p role="status" className="svd-note">
            {negative && `在 ${negative[0]} 秒时，直线给出 ${fmt(pred(negative[0]))} 米每秒。这里记录的是车速的大小，负值不可能出现在车速表上。算平方和时仍保留这个预测。`}
            {guide()}
          </p>
        </div>
      </div>
    </section>
  );
}
