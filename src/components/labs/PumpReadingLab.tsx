import { useState } from 'react';

const runTimes = [0.99, 0.95, 0.5];
const tolerances = [0, 0.005, 0.01];
const format = (value: number) => String(Number(value.toFixed(3)));
const point = (rate: number) => 34 + 82 * rate;

export function PumpReadingLab() {
  const [time, setTime] = useState(0.99);
  const [tolerance, setTolerance] = useState(0.01);
  const first = 10;
  const second = 8 + 2 * time;
  const estimate = (first - second) / (1 - time);
  const uncertainty = 2 * tolerance / (1 - time);
  const low = estimate - uncertainty;
  const high = estimate + uncertainty;

  return <section className="svd-lab vector-lab" aria-labelledby="pump-reading-title">
    <div className="svd-lab-head">
      <h3 id="pump-reading-title">能确定乙泵每分钟超过 1.5 升吗？</h3>
      <p>甲、乙合开 1 分钟，量杯读到 10 升。第二次甲仍开 1 分钟，乙提前停。改变乙的运行时间或量杯精度，观察哪些流量仍与两次读数相符。0.01 分钟是 0.6 秒，0.01 升是 10 毫升。</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 408 156" role="img" aria-label={'乙泵可能的流量从 ' + format(low) + ' 到 ' + format(high) + ' 升每分钟，比较线为 1.5。'}>
        <text x="34" y="22" fontSize="14" fill="var(--ink)">乙泵流量（升 / 分钟）</text>
        {[0, 1, 2, 3, 4].map(rate => <g key={rate}>
          <line x1={point(rate)} x2={point(rate)} y1="47" y2="110" stroke="var(--line)" />
          <text x={point(rate)} y="130" textAnchor="middle" fontSize="13" fill="var(--ink)">{rate}</text>
        </g>)}
        <line x1={point(1.5)} x2={point(1.5)} y1="48" y2="110" stroke="var(--orange)" strokeWidth="2" strokeDasharray="4 3" />
        <text x={point(1.5)} y="43" textAnchor="middle" fontSize="12" fill="var(--ink)">要求超过 1.5</text>
        <line x1={point(low)} x2={point(high)} y1="84" y2="84" stroke="var(--blue)" strokeWidth="5" />
        {[low, high].map((rate, i) => <line key={i} x1={point(rate)} x2={point(rate)} y1="75" y2="93" stroke="var(--blue)" strokeWidth="2" />)}
        <circle cx={point(estimate)} cy="84" r="5" fill="var(--ink)" />
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls">
        <label>乙泵第二次的运行时间
          <select value={time} onChange={e => setTime(Number(e.target.value))}>{runTimes.map(t => <option key={t} value={t}>{t} 分钟</option>)}</select>
        </label>
        <label>每次读数最多偏离实际水量
          <select value={tolerance} onChange={e => setTolerance(Number(e.target.value))}>{tolerances.map(t => <option key={t} value={t}>{t} 升</option>)}</select>
        </label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>两次读数（升）</dt><dd>{first}，{format(second)}</dd></div>
        <div><dt>按读数推算的流量（黑点）</dt><dd>{format(estimate)} 升 / 分钟</dd></div>
        <div><dt>容许的流量范围（蓝线）</dt><dd>[{format(low)}, {format(high)}]</dd></div>
        <div><dt>能保证超过 1.5 吗？</dt><dd>{low > 1.5 ? '能，整个范围都超过 1.5' : '还不能，范围包含 1.5'}</dd></div>
      </dl>
    </div></div>
  </section>;
}
