import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 440;
const H = 320;
const DATA: Array<[number, number]> = [[0, 1], [1, 2], [2, 4], [3, 5]];

export function LeastSquaresLab() {
  const [mode, setMode] = useState<'manual'|'weight'|'ridge'>('manual');
  const [slope, setM] = useState(0);
  const [intercept, setB] = useState(3);
  const [last, setLast] = useState(4);
  const [lambda, setLambda] = useState(2);
  // For these four observations, x̄ = 1.5, ȳ = 3, Sxx = 5 and Sxy = 7.
  const m = mode === 'weight' ? 0 : mode === 'ridge' ? 7 / (5 + lambda) : slope;
  const b = mode === 'weight' ? (7 + last * 5) / (3 + last) : mode === 'ridge' ? 3 - 1.5 * m : intercept;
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
  const presets = [
    {label: '水平均值', active: mode==='manual' && m===0 && b===3,
      choose: () => { setMode('manual'); setM(0); setB(3); }},
    {label: '甲 · 末次加权', active: mode==='weight', choose: () => setMode('weight')},
    {label: '乙 · 最优直线', active: mode==='manual' && m===optimalM && b===optimalB,
      choose: () => { setMode('manual'); setM(optimalM); setB(optimalB); }},
    {label: '丙 · 斜率计分', active: mode==='ridge', choose: () => setMode('ridge')},
  ];
  const linearTerm = m===1 ? 'x' : m===-1 ? '−x' : fmt(m,3)+'x';
  const equation = m===0 ? fmt(b,3) : linearTerm + (b===0 ? '' : (b<0 ? ' − ' : ' + ') + fmt(Math.abs(b),3));
  const negative = DATA.find(([x]) => pred(x) < -1e-9);
  function guide() {
    if (mode === 'weight') return last === 1
      ? '四项同权，水平线经过平均车速 3。多计最后一次，水平线会往哪边移？'
      : '水平线仍只能上下移动。高度是 (1 + 2 + 4 + ' + last + ' × 5) / ' + (3 + last) +
        '。这时普通残差和为 ' + fmt(sum, 3) + '，按份数加起来才是零。';
    if (mode === 'ridge') return lambda === 0
      ? '把斜率的代价降到零，回到了等权拟合的最优直线。'
      : '只罚斜率。直线仍过 (1.5, 3)，斜率降到 7 / ' + (5 + lambda) + '。Σxr = ' + fmt(weightedSum, 3) + '，恰好等于 λm。';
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
        <h3 id="ls-lab-title">同一辆车的四次读数</h3>
        <p>横轴是经过的秒数，纵轴是车速，单位为米每秒。四次记录是 (0,1)、(1,2)、(2,4)、(3,5)。从“水平均值”开始，只调斜率，再看“最优直线”还改了哪个数。</p>
      </div>
      <div className="vector-presets">
        {presets.map(({label,active,choose}) =>
          <button type="button" key={label} aria-pressed={active} className={active?'active':''} onClick={choose}>{label}</button>)}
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
                <circle cx={sx(x)} cy={sy(y)} r={mode==='weight' && i===3 ? 5*Math.sqrt(last) : 5} fill="var(--green)" />
              </g>
            ))}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            {mode === 'weight' ? (
              <label>只调水平线的高度，末次计 <b>{last} 份</b>
                <input type="range" min="1" max="4" value={last} onChange={e=>setLast(e.target.valueAsNumber)} />
              </label>
            ) : mode === 'ridge' ? (
              <label>罚分 λm²，系数 λ = <b>{lambda}</b>
                <input type="range" min="0" max="5" step="0.5" value={lambda} onChange={e=>setLambda(e.target.valueAsNumber)} />
              </label>
            ) : <>
            <label>斜率 m <b>{fmt(m)}</b>
              <input type="range" min="-1" max="3" step="0.05" value={m} onChange={(e) => setM(Number(e.target.value))} />
            </label>
            <label>截距 b <b>{fmt(b)}</b>
              <input type="range" min="-2" max="4" step="0.05" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            </>}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>残差平方和</dt><dd>{fmt(sse,3)}</dd></div>
            <div><dt>{mode==='manual' ? '当前直线' : '最优解（约）'}</dt><dd>y = {equation}</dd></div>
            <div><dt>残差（观测减预测）</dt><dd>({residuals.map(r => fmt(r,3)).join(', ')})</dd></div>
            {mode==='weight' ? <>
              <div><dt>加权平方和</dt><dd>{fmt(sse+(last-1)*residuals[3]**2,3)}</dd></div>
              <div><dt>加权残差和</dt><dd>{fmt(sum+(last-1)*residuals[3])}</dd></div>
            </> : <>
              {mode==='ridge' && <div><dt>含罚分的总分</dt><dd>{fmt(sse+lambda*m*m,3)}</dd></div>}
              <div><dt>残差和 Σr</dt><dd>{fmt(sum)}</dd></div>
              <div><dt>按横坐标加权 Σxr</dt><dd>{fmt(weightedSum,3)}</dd></div>
            </>}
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
