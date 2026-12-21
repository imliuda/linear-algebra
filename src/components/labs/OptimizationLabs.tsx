import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 420;
const H = 360;

export function SimplexLab({ initialC1 = 2, initialC2 = 3 } = {}) {
  const [c1, setC1] = useState(initialC1);
  const [c2, setC2] = useState(initialC2);
  const vertices: Array<[number, number]> = [[0, 0], [4, 0], [4, 2], [2, 4], [0, 4]];
  const values = vertices.map(([x, y]) => c1 * x + c2 * y);
  const best = Math.max(...values);
  const winners = vertices.filter((_, i) => Math.abs(values[i] - best) < 1e-9);

  const length = Math.hypot(c1, c2);
  const nx = length ? c1 / length : 0;
  const ny = length ? c2 / length : 0;
  const [vx, vy] = winners[0];
  const scale = 52;
  const ox = 60;
  const oy = H - 50;
  const sx = (x: number) => ox + x * scale;
  const sy = (y: number) => oy - y * scale;
  const pts = vertices.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');

  return (
    <section className="svd-lab vector-lab" aria-labelledby="simplex-lab-title">
      <div className="svd-lab-head">
        <h3 id="simplex-lab-title">收益方向与最优面</h3>
        <p>两种散茶各有 4 千克，一天最多包装 6 千克。改变每千克的收益，观察表示收益增长方向的箭头和标出最高收益的虚线。</p>
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="线性规划可行域与等收益线">
            <g className="v-grid">
              {[1, 2, 3, 4].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(4.6)} />
                  <line x1={sx(0)} y1={sy(v)} x2={sx(4.6)} y2={sy(v)} />
                </g>
              ))}
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(4.8)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(4.8)} />
            </g>
            <defs>
              <clipPath id="lp-window"><rect x={sx(-0.45)} y={sy(5)} width={5.45*scale} height={5.45*scale}/></clipPath>
              <marker id="lp-normal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--blue)"/></marker>
            </defs>
            <polygon points={pts} fill={length ? 'var(--green)' : 'var(--orange)'} fillOpacity={length ? 0.12 : 0.32} stroke="var(--green)" strokeWidth={2.2} />
            {length > 0 && <g>
              <line x1={sx(vx-10*ny)} y1={sy(vy+10*nx)} x2={sx(vx+10*ny)} y2={sy(vy-10*nx)} clipPath="url(#lp-window)" stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 4" />
              <line x1={sx(1.5)} y1={sy(1.5)} x2={sx(1.5+nx)} y2={sy(1.5+ny)} markerEnd="url(#lp-normal)" stroke="var(--blue)" strokeWidth="2.5"/>
            </g>}
            {winners.length === 2 && <line x1={sx(vx)} y1={sy(vy)} x2={sx(winners[1][0])} y2={sy(winners[1][1])} stroke="var(--orange)" strokeWidth="5" />}
            {vertices.map(([x, y], i) => (
              <g key={i}>
                <circle cx={sx(x)} cy={sy(y)} r={5} fill={winners.some(([wx, wy]) => wx === x && wy === y) ? 'var(--orange)' : 'var(--green)'} />
                <text x={sx(x) + (y === 2 ? 13 : 6)} y={sy(y) + (y === 0 ? 22 : y === 2 ? 6 : -9)}
                  fontSize={16} fill="var(--ink)" stroke="var(--bg)" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">({x},{y})</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>c₁ <b>{fmt(c1, 1)}</b>
              <input type="range" min="-5" max="5" step="0.1" value={c1} onChange={(e) => setC1(Number(e.target.value))} />
            </label>
            <label>c₂ <b>{fmt(c2, 1)}</b>
              <input type="range" min="-5" max="5" step="0.1" value={c2} onChange={(e) => setC2(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets" role="group" aria-label="每份收益">
            {[[1,1],[1,1.1],[1,2],[2,3],[1,0],[0,0]].map(([a,b])=>
              <button key={a+','+b} type="button" aria-pressed={a===c1 && b===c2} className={a===c1 && b===c2?'active':''}
                onClick={()=>{ setC1(a); setC2(b); }}>({a}, {b})</button>)}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>最优值</dt><dd>{fmt(best)}</dd></div>
            <div><dt>全部最优方案</dt><dd>{!length ? '整个五边形' : (winners.length === 2 ? '线段 ' : '顶点 ') + winners.map(([x, y]) => `(${x},${y})`).join(' — ')}</dd></div>
            <div><dt>目标方向</dt><dd>({fmt(c1, 1)}, {fmt(c2, 1)})</dd></div>
          </dl>
          <p className="svd-note">{!length ? '任一可行点的收益都为零。' : winners.length === 2 ? '沿两个最优顶点之间的边移动时，位移与箭头垂直，收益保持最大值。' : '最大收益的等值线只接触一个顶点。'}</p>
        </div>
      </div>
    </section>
  );
}

const residual = (x: number) => x * x - 4;

export function TrialStepLab({ damping = false }) {
  const [x, setX] = useState(damping ? 0.5 : 3);
  const [mu, setMu] = useState(0);
  const r = residual(x);
  const slope = 2 * x;
  const denominator = slope * slope + mu;
  // When the linearized residual is constant, choose the shortest minimizer.
  const h = denominator === 0 ? 0 : -slope * r / denominator;
  const trial = x + h;
  const linear = (t: number) => r + slope * (t - x);
  const predicted = linear(trial);
  const actual = residual(trial);
  const modelDrop = (r * r - predicted * predicted) / 2;
  const realDrop = (r * r - actual * actual) / 2;
  const ratio = modelDrop > 0 ? realDrop / modelDrop : null;
  const accepted = ratio !== null && ratio > 0.1 && trial !== x;
  // Only manual edits snap to the slider grid. An accepted iterate keeps its full precision.
  const display = (v: number, digits = 4) =>
    damping && v !== 0 && Math.abs(v) < 10 ** -digits
      ? v.toExponential(2).replace(/^-/, '−')
      : fmt(v, digits);
  const position = (v: number) => damping && Math.abs(residual(v)) < 0.0001
    ? String(v).replace('-', '−')
    : fmt(v, damping ? 6 : 4);
  const title = damping ? 'damped-trial-title' : 'gn-lab-title';

  const left = Math.min(-2.5, x - 0.3, trial - 0.3);
  const right = Math.max(2.5, x + 0.3, trial + 0.3);
  const bottom = Math.min(-4, linear(left), linear(right)) - 0.5;
  const top = Math.max(residual(left), residual(right), linear(left), linear(right)) + 0.5;
  const sx = (v: number) => 42 + 350 * (v - left) / (right - left);
  const sy = (v: number) => 215 - 175 * (v - bottom) / (top - bottom);
  const curve = Array.from({ length: 121 }, (_, i) => {
    const t = left + (right - left) * i / 120;
    return sx(t) + ',' + sy(residual(t));
  }).join(' ');

  return <section className="svd-lab vector-lab" aria-labelledby={title}>
    <div className="svd-lab-head"><h3 id={title}>{damping ? '阻尼、预测下降与真实下降' : '切线上的预测与曲线上的真实残差'}</h3>
    <p>方板目标面积为 4 平方米。横轴是边长 x（米），纵轴是面积偏差 x² − 4（平方米）。负半轴只看函数，裁板只取正边长。实线是原函数，虚线是切线。方块是起点，空心圆按切线预测，实心圆按原式重算。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 420 260" role="img" aria-label={'从 '+position(x)+' 到 '+position(trial)+'，预测残差 '+display(predicted)+'，实际残差 '+display(actual)}>
        <g stroke="var(--line)"><line x1="42" x2="392" y1={sy(0)} y2={sy(0)}/>
          <line x1={sx(0)} x2={sx(0)} y1="38" y2="216"/></g>
        <text x="12" y="23" fill="var(--ink)" fontSize="13">残差（平方米）</text>
        <text x="331" y="250" fill="var(--ink)" fontSize="13">x（米）</text>
        {[left,0,right].map(t => <text key={t} x={sx(t)} y="233" fontSize="12" fill="var(--ink)" textAnchor="middle">{fmt(t)}</text>)}
        <text x="34" y={sy(0)+4} fontSize="12" textAnchor="end" fill="var(--ink)">0</text>
        <polyline points={curve} fill="none" stroke="var(--green)" strokeWidth="2.5"/>
        <line x1="42" x2="392" y1={sy(linear(left))} y2={sy(linear(right))} stroke="var(--blue)" strokeDasharray="6 4" strokeWidth="2"/>
        <rect x={sx(x)-4} y={sy(r)-4} width="8" height="8" fill="var(--ink)"/>
        <line x1={sx(trial)} x2={sx(trial)} y1={sy(predicted)} y2={sy(actual)} stroke="var(--orange)" strokeWidth="2"/>
        <circle cx={sx(trial)} cy={sy(predicted)} r="6" fill="none" stroke="var(--blue)" strokeWidth="2"/>
        <circle cx={sx(trial)} cy={sy(actual)} r="3.8" fill="var(--orange)"/>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="起点示例">{(damping?[0.5,1,0,2]:[3,1,0.1,0,2]).map(v=>
        <button key={v} type="button" className={x===v?'active':''} aria-pressed={x===v} onClick={()=>setX(v)}>x = {v}</button>)}</div>
      <div className="vector-controls">
        <label>起点 x = {position(x)}<input type="range" min="-3" max="3" step={damping?'any':0.05} value={x} onChange={e => setX(Math.round(Number(e.target.value)*20)/20)}/></label>
        {damping && <label>阻尼 μ = {fmt(mu)}<input type="range" min="0" max="12" step="0.25" value={mu} onChange={e => setMu(Number(e.target.value))}/></label>}
      </div>
      <dl className="svd-readout trial-values" aria-live="polite">
        <div><dt>候选步 h</dt><dd>{display(h)}</dd></div>
        <div><dt>新点 x+h</dt><dd>{position(trial)}</dd></div>
        <div><dt>预测残差 / 实际残差</dt><dd>{display(predicted)} / {display(actual)}</dd></div>
        {damping && <>
          <div><dt>预测下降 / 实际下降</dt><dd>{display(modelDrop,5)} / {display(realDrop,5)}</dd></div>
          <div><dt>增益比 ρ</dt><dd>{ratio === null ? '无预测下降' : fmt(ratio,4)}</dd></div>
          <div><dt>起点处的斜率 2x</dt><dd>{fmt(slope,6)}</dd></div>
        </>}
      </dl>
      <p className="svd-note" aria-live="polite">{x < 0 && r !== 0 && '负半轴只看函数，新点不能用作裁板尺寸。'}
        {x === 0 ? '切线水平，任何步长都给出相同的线性预测。取最短步 0，实际残差仍为 −4。' :
        x === -2 ? '在 x = −2 处，方程成立，残差和步长都是零。要裁一块板，请选正边长 2 米。' :
        r === 0 ? 'x² = 4，达到目标。步长和残差都为零。' :
        damping ? (accepted ? '可以接受。点下按钮，保留当前阻尼，在新起点重画切线。' : '按本节阈值拒绝。保留当前点，加大阻尼后重算。') :
        '两枚圆点的纵向差恰好等于 h²。试试把起点移到 0.1，再移到 0。'}</p>
      {damping && <div className="vector-presets" role="group" aria-label="更新起点">
        <button type="button" disabled={!accepted} className={accepted?'active':''}
          style={accepted?undefined:{opacity:0.55,cursor:'not-allowed'}} onClick={()=>setX(trial)}>接受这一步</button>
        <button type="button" onClick={()=>{ setX(0.5); setMu(0); }}>复位</button>
      </div>}
    </div></div>
  </section>;
}

const readings = [2, 3.2, 5.1, 7.9];

export function GrowthReadingsLab() {
  const [factor, setFactor] = useState(1.6);
  const [fitStart, setFitStart] = useState(false);
  const model = readings.map((_, t) => factor ** t);
  const start = fitStart
    ? model.reduce((sum, u, t) => sum + u * readings[t], 0) / model.reduce((sum, u) => sum + u * u, 0)
    : 2;
  const predict = (t: number) => start * factor ** t;
  const errors = readings.map((y,t) => predict(t) - y);
  const sx = (t: number) => 48 + 105 * t;
  const sy = (y: number) => 196 - 17 * y;
  const curve = Array.from({ length: 61 }, (_,i) => sx(i/20) + ',' + sy(predict(i/20))).join(' ');
  return <section className="svd-lab vector-lab" aria-labelledby="growth-fit-title">
    <div className="svd-lab-head"><h3 id="growth-fit-title">方块放大时，哪一帧的边长误差最大？</h3>
    <p>第 0 分钟从边长 a 开始，每分钟乘 q。上图圆点记实测值，曲线给出预测值。下排每分钟截一帧，浅色方块按实测边长画，虚线框按预测边长画。哪一帧的两条上边相差最远？</p></div>
    <div className="svd-lab-grid geometry-grid growth-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 420 350" role="img" aria-label={'每分钟乘 '+fmt(factor)+'，第三分钟预测 '+fmt(predict(3),4)+' 厘米'}>
        {[0,2,4,6,8,10].map(y => <g key={y}><line x1="48" x2="364" y1={sy(y)} y2={sy(y)} stroke="var(--line)"/>
          <text x="40" y={sy(y)+4} textAnchor="end" fontSize="12" fill="var(--ink)">{y}</text></g>)}
        <text x="56" y="17" fontSize="13" fill="var(--ink)">边长（厘米）</text>
        <text x="372" y="222" fontSize="13" fill="var(--ink)">分钟</text>
        <polyline points={curve} fill="none" stroke="var(--green)" strokeWidth="2.5"/>
        {readings.map((y,t) => <g key={t}><line x1={sx(t)} x2={sx(t)} y1={sy(y)} y2={sy(predict(t))} stroke="var(--orange)" strokeWidth="3"/>
          <circle cx={sx(t)} cy={sy(y)} r="4" fill="var(--ink)"/>
          <text x={sx(t)} y="221" textAnchor="middle" fontSize="12" fill="var(--ink)">{t}</text></g>)}
        {readings.map((y,t) => {
          const measured = 8*y, expected = 8*predict(t);
          return <g key={t} transform={'translate('+(sx(t)-36)+' 318)'}>
            <rect y={-measured} width={measured} height={measured} fill="var(--green)" fillOpacity=".2" stroke="var(--green)" />
            <rect y={-expected} width={expected} height={expected} fill="none" stroke="var(--ink)" strokeDasharray="4 3" strokeWidth="1.6" />
            <text x="36" y="21" textAnchor="middle" fill="var(--ink)">{y} cm</text>
          </g>;
        })}
      </svg></div><div className="svd-panel">
      <div className="vector-controls"><label>每分钟的倍数 q = {factor.toFixed(2)}<input type="range" min="1" max="1.7" step="0.01" value={factor} onChange={e => setFactor(Number(e.target.value))}/></label>
      <label>起始值的依据<select value={fitStart ? 'fit' : 'known'} onChange={e => setFitStart(e.target.value === 'fit')}>
        <option value="known">固定起始边长为 2 厘米</option>
        <option value="fit">四帧都用尺量，等权估计</option>
      </select></label></div>
      <p className="svd-note" aria-live="polite">{fitStart ? '按给定倍数，用四帧估出 a ≈ '+fmt(start,5)+' 厘米。' : '只调倍数，a 固定为 2 厘米。'}残差为预测减实测，单位是厘米。</p>
      <table className="calc-table"><thead><tr><th>分钟</th><th>实测边长</th><th>预测边长</th><th>残差</th></tr></thead>
        <tbody>{readings.map((y,t) => <tr key={t}><th>{t}</th><td>{y}</td><td>{fmt(predict(t),5)}</td><td>{fmt(errors[t],5)}</td></tr>)}</tbody>
      </table>
      <dl className="svd-readout" aria-live="polite"><div style={{gridColumn:'1 / -1'}}><dt>四项误差平方和的一半</dt><dd>{fmt(errors.reduce((sum,e) => sum + e*e,0)/2,6)}</dd></div></dl>
    </div></div>
  </section>;
}
