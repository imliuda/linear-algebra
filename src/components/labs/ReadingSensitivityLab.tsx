import { useState } from 'react';

const settings = [
  { label: '10⁻²', epsilon: 1e-2 }, { label: '10⁻⁴', epsilon: 1e-4 },
  { label: '10⁻⁶', epsilon: 1e-6 }, { label: '10⁻⁸', epsilon: 1e-8 },
  { label: '0', epsilon: 0 },
];
const change = 1e-6;
const decimal = (v: number) => Number(v.toFixed(8)).toString().replace('-', '−');
const pair = (x: number, y: number) => '(' + decimal(x) + ', ' + decimal(y) + ')';

export function ReadingSensitivityLab() {
  const [index, setIndex] = useState(2);
  const [sign, setSign] = useState(1);
  const { epsilon } = settings[index];
  const delta = sign * change;
  const unique = epsilon !== 0;
  const dy = unique ? delta / epsilon : null;
  const changed = dy !== null ? pair(1 - dy, 1 + dy) : delta === 0 ? '(2 − t, t)，t 任取实数' : '无解';
  // Equal decades on each axis, ordered from the easiest setting to the hardest.
  const horizontal = (i: number) => 75 + 103 * i;
  const vertical = (i: number) => 178 - 46 * i;
  return <section className="svd-lab vector-lab" aria-labelledby="sensitivity-title">
    <div className="svd-lab-head"><h3 id="sensitivity-title">第二路差百万分之一伏，两根线上的电压会算差多少？</h3>
      <p>两根线上的电压 x、y 各为 1 伏。第一路准确报出 x + y = 2，第二路测 x + (1 + ε)y。选定 ε，再让第二路多报或少报百万分之一伏。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 440 232" role="img" aria-label={'两轴均按十的幂刻度。ε 从百分之一减到亿分之一，固定读数误差对应的参数变化幅度从万分之一增至一百。' + (unique ? '当前 ε 为 ' + settings[index].label : 'ε 为零时没有有限的放大倍数')}>
        <text x="12" y="20" fill="var(--ink)" fontSize="13">第二路差 0.000001 伏时，|Δy| 是几伏？</text>
        {['10⁻⁴','10⁻²','1','10²'].map((v,i) => <g key={v}>
          <line x1="64" x2="398" y1={vertical(i)} y2={vertical(i)} stroke="var(--line-strong)" strokeDasharray="3 5"/>
          <text x="53" y={vertical(i)+4} textAnchor="end" fontSize="13" fill="var(--ink)">{v}</text>
          <text x={horizontal(i)} y="201" textAnchor="middle" fontSize="13" fill="var(--ink)">{settings[i].label}</text>
        </g>)}
        <line x1={horizontal(0)} x2={horizontal(3)} y1={vertical(0)} y2={vertical(3)} stroke="var(--green)" strokeWidth="2.5"/>
        {settings.slice(0,4).map((s,i) => <circle key={s.label} cx={horizontal(i)} cy={vertical(i)} r={index === i ? 6 : 3} fill="var(--green)" />)}
        <text x="386" y="222" fontSize="13" fill="var(--ink)">ε</text>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="两列的差异 ε">
        {settings.map((s,i) => <button type="button" key={s.label} aria-pressed={i === index} className={i === index ? 'active' : ''} onClick={() => setIndex(i)}>ε = {s.label}</button>)}
      </div>
      <div className="vector-presets" role="group" aria-label="改动第二项读数">
        {['少报','原读数','多报'].map((label,i) => <button type="button" key={label} aria-pressed={sign === i-1} className={sign === i-1 ? 'active' : ''} onClick={() => setSign(i-1)}>{label}</button>)}
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>第二路应报（伏）</dt><dd>{decimal(2+epsilon)}</dd></div>
        <div><dt>第二路实报（伏）</dt><dd>{decimal(2+epsilon+delta)}</dd></div>
        <div><dt>倒推电压 (x, y)（伏）</dt><dd>{changed}</dd></div>
      </dl>
      <p className="svd-note">{unique ? '两式相减就能求出 y，再用 x = 2 − y 核对第一项。' : '两式左边相同。右端相同，留下整条解线。右端不同，出现矛盾。'}</p>
    </div></div>
  </section>;
}
