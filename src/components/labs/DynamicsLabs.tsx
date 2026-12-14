import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

const W = 420;
const H = 360;

export function MatrixPowerLab() {
  const [a, setA] = useState(0.8);
  const [b, setB] = useState(0.4);
  const [steps, setSteps] = useState(10);

  let x = 1;
  let y = 0;
  const pts: Array<[number, number]> = [[x, y]];
  for (let i = 0; i < steps; i += 1) {
    const nx = a * x - b * y;
    const ny = b * x + a * y;
    x = nx;
    y = ny;
    pts.push([x, y]);
  }

  const rho = Math.hypot(a, b);
  const angle = (Math.atan2(b, a) * 180) / Math.PI;
  const extent = Math.max(1, ...pts.map(([px, py]) => Math.max(Math.abs(px), Math.abs(py))));
  const tick = 2 ** Math.ceil(Math.log2(extent / 2));
  const scale = 72 / tick;
  const sx = (x: number) => W / 2 + x * scale;
  const sy = (y: number) => H / 2 - y * scale;
  const critical = Math.round(100 * a) ** 2 + Math.round(100 * b) ** 2 === 10000;
  const radiusText = rho !== 0 && !critical && fmt(rho) === '1' ? rho.toFixed(5) : fmt(rho);
  const magnitude = Math.hypot(x, y);
  const magnitudeText = magnitude > 0 && magnitude < 0.005 ? magnitude.toExponential(2) : fmt(magnitude);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="dynamics-lab-title">
      <div className="svd-lab-head">
        <h3 id="dynamics-lab-title">旋转、缩放与矩阵幂</h3>
        <p>从 (1, 0) 出发，每一步把 (x, y) 变成 (ax − by, bx + ay)。调节步数，比较位置和长度。绘图区会随轨迹调整刻度。</p>
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="矩阵幂作用的二维轨迹">
            <g className="v-grid">
              {[-2 * tick, -tick, tick, 2 * tick].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(-2.25 * tick)} x2={sx(v)} y2={sy(2.25 * tick)} />
                  <line x1={sx(-2.5 * tick)} y1={sy(v)} x2={sx(2.5 * tick)} y2={sy(v)} />
                </g>
              ))}
              <line className="v-axis" x1={sx(-2.5 * tick)} y1={sy(0)} x2={sx(2.5 * tick)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-2.25 * tick)} x2={sx(0)} y2={sy(2.25 * tick)} />
            </g>
            <text x="12" y="18" fontSize="16" fill="var(--ink)">每格 {tick} 单位</text>
            <polyline points={pts.map(([px, py]) => `${sx(px)},${sy(py)}`).join(' ')} fill="none" stroke="var(--green)" strokeWidth={2} opacity={0.7} />
            {pts.map(([px, py], i) => (
              <circle key={i} cx={sx(px)} cy={sy(py)} r={i === 0 ? 5 : 3.5} fill={i === 0 ? 'var(--orange)' : 'var(--green)'} />
            ))}
            <circle cx={sx(x)} cy={sy(y)} r="7" fill="none" stroke="var(--ink)" strokeWidth="2" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>a <b>{fmt(a)}</b>
              <input type="range" min="-1.1" max="1.1" step="0.01" value={a} onChange={(e) => setA(Number(e.target.value))} />
            </label>
            <label>b <b>{fmt(b)}</b>
              <input type="range" min="-1.1" max="1.1" step="0.01" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            <label>步数 k <b>{steps}</b>
              <input type="range" min="0" max="20" step="1" value={steps} onChange={(e) => setSteps(Number(e.target.value))} />
            </label>
            <div className="vector-presets">
              <button type="button" onClick={() => { setA(0); setB(1); }}>转直角</button>
              <button type="button" onClick={() => { setA(0); setB(0.9); }}>转直角并缩短</button>
              <button type="button" onClick={() => { setA(0.8); setB(0.2); }}>收敛</button>
              <button type="button" onClick={() => { setA(0.6); setB(0.75); }}>螺旋向内</button>
              <button type="button" onClick={() => { setA(1.02); setB(0.1); }}>发散</button>
              <button type="button" onClick={() => { setA(0.6); setB(0.8); }}>临界</button>
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>谱半径</dt><dd>{radiusText}</dd></div>
            <div><dt>每步转角</dt><dd>{rho === 0 ? "无方向" : fmt(angle) + "°"}</dd></div>
            <div><dt>当前长度</dt><dd>{magnitudeText}</dd></div>
          </dl>
          <p className="svd-note">{critical ? '谱半径等于 1，每一步保持长度。' : rho < 1 ? '谱半径小于 1，轨迹收敛到原点。' : '谱半径大于 1，轨迹向外发散。'}</p>
        </div>
      </div>
    </section>
  );
}

const chains = [
  { name: '天气转移', stay: 0.8, enter: 0.3 },
  { name: '每步互换', stay: 0, enter: 1 },
  { name: '各留原地', stay: 1, enter: 0 },
  { name: 'A 只进不出', stay: 1, enter: 0.25 },
];

export function TwoStateChainLab() {
  const [model, setModel] = useState(0);
  const [percent, setPercent] = useState(100);
  const [step, setStep] = useState(2);
  const { stay, enter } = chains[model];
  const history = [percent / 100];
  for (let k = 0; k < 12; k++) {
    const a = history[k];
    history.push(stay * a + enter * (1 - a));
  }
  const stationary = stay === 1 && enter === 0 ? null : enter / (1 - stay + enter);
  const x = (k: number) => 56 + 26 * k;
  const y = (p: number) => 178 - 144 * p;
  const pct = (p: number) => Number((100 * p).toFixed(3)) + '%';
  return <section className="svd-lab vector-lab" aria-labelledby="two-state-title">
    <div className="svd-lab-head">
      <h3 id="two-state-title">起始分布与两状态链的长期变化</h3>
      <p>折线连接每一步的概率，空心圆标出所选步数。虚线表示唯一稳态中 A 的概率。</p>
    </div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 220" role="img" aria-label={'第 ' + step + ' 步，处于 A 的概率 ' + pct(history[step])}>
        <text x="10" y="18" fill="var(--ink)" fontSize="16">处于 A 的概率</text>
        {[0, 0.5, 1].map(p => <g key={p}>
          <text x="50" y={y(p)+4} textAnchor="end" fontSize="15" fill="var(--ink)">{pct(p)}</text>
          <line x1={x(0)} x2={x(12)} y1={y(p)} y2={y(p)} stroke="var(--line-strong)"/>
        </g>)}
        {[0, 3, 6, 9, 12].map(k => <text key={k} x={x(k)} y="198" textAnchor="middle" fontSize="15" fill="var(--ink)">{k}</text>)}
        <text x="335" y="215" fontSize="15" fill="var(--ink)">步数</text>
        {stationary !== null && <line x1={x(0)} x2={x(12)} y1={y(stationary)} y2={y(stationary)} stroke="var(--orange)" strokeWidth="2" strokeDasharray="4 4"/>}
        <polyline points={history.map((p,k) => x(k) + ',' + y(p)).join(' ')} fill="none" stroke="var(--green)" strokeWidth="2"/>
        {history.map((p,k) => <circle key={k} cx={x(k)} cy={y(p)} r="2.5" fill="var(--green)"/>)}
        <circle cx={x(step)} cy={y(history[step])} r="6" fill="none" stroke="var(--ink)" strokeWidth="2"/>
      </svg></div><div className="svd-panel">
        <div className="vector-presets">{chains.map((chain,i) => <button type="button" key={chain.name} className={model===i ? 'active' : ''} aria-pressed={model===i} onClick={() => setModel(i)}>{chain.name}</button>)}</div>
        <p>从 A 转到 A 的概率为 {pct(stay)}，从 B 转到 A 的概率为 {pct(enter)}。</p>
        <div className="vector-controls">
          <label>初始 A 占比 {percent}%<input type="range" min="0" max="100" step="5" value={percent} onChange={e => setPercent(Number(e.target.value))}/></label>
          <label>观察第 {step} 步<input type="range" min="0" max="12" value={step} onChange={e => setStep(Number(e.target.value))}/></label>
        </div>
        <dl className="svd-readout affine-values" aria-live="polite">
          <div><dt>此步 (A, B)</dt><dd>({pct(history[step])}, {pct(1-history[step])})</dd></div>
          <div><dt>稳态中 A 占比</dt><dd>{stationary === null ? '任意占比' : pct(stationary)}</dd></div>
          <div><dt>差异每步的倍率</dt><dd>{fmt(stay-enter)}</dd></div>
        </dl>
      </div></div>
  </section>;
}
