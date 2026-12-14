import { useState } from 'react';

function continuousPlan(hours: number) {
  if (hours <= 4) return { x: String(hours), y: '0', value: 4 * hours };
  if (hours >= 16) return { x: '0', y: '8', value: 40 };
  const third = (n: number) => n % 3 === 0 ? String(n / 3) : n + '/3';
  return { x: third(16 - hours), y: third(2 * hours - 8), value: 8 + 2 * hours };
}

function wholePlan(hours: number) {
  let best = { x: 0, y: 0, value: 0 };
  for (let x = 0; x <= Math.min(4, hours); x++) {
    const y = Math.min(8 - 2 * x, Math.floor((hours - x) / 2));
    const value = 4 * x + 5 * y;
    if (value > best.value) best = { x, y, value };
  }
  return best;
}

const samples = Array.from({ length: 19 }, (_, hours) => wholePlan(hours));
const left = (hours: number) => 42 + hours * 19;
const top = (value: number) => 190 - value * 4;
const line = [0, 4, 16, 18].map(h => left(h) + ',' + top(continuousPlan(h).value)).join(' ');

export function CapacityValueLab() {
  const [hours, setHours] = useState(6);
  const continuous = continuousPlan(hours);
  const whole = samples[hours];
  return <section className="svd-lab vector-lab" aria-labelledby="capacity-value-title">
    <div className="svd-lab-head">
      <h3 id="capacity-value-title">两种交付方式下的最高利润</h3>
      <p>折线表示允许分批生产时的最高利润。圆点表示在每个整数工时下，按整件交货能达到的最高利润。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 230" role="img" aria-label={'第二条产线 ' + hours + ' 小时，连续利润 ' + continuous.value + ' 元，整件利润 ' + whole.value + ' 元'}>
          <text x="8" y="16" fontSize="16" fill="var(--ink)">利润（元）</text>
          {[0, 10, 20, 30, 40].map(v => <g key={v}>
            <line x1={left(0)} x2={left(18)} y1={top(v)} y2={top(v)} stroke="var(--line-strong)" strokeDasharray="3 5"/>
            <text x="32" y={top(v) + 4} textAnchor="end" fontSize="16" fill="var(--ink)">{v}</text>
          </g>)}
          {[0, 4, 6, 10, 16, 18].map(h => <text key={h} x={left(h)} y="208" textAnchor="middle" fontSize="16" fill="var(--ink)">{h}</text>)}
          <text x="395" y="226" textAnchor="end" fontSize="16" fill="var(--ink)">第二条线工时</text>
          <line x1={left(hours)} x2={left(hours)} y1="25" y2="190" stroke="var(--ink)" strokeDasharray="4 4"/>
          <polyline points={line} fill="none" stroke="var(--green)" strokeWidth="2.5"/>
          {samples.map((point,h) => <circle key={h} cx={left(h)} cy={top(point.value)} r={hours === h ? 5 : 2.7} fill="var(--ink)"/>)}
          <circle cx={left(hours)} cy={top(continuous.value)} r="8" stroke="var(--green)" strokeWidth="2" fill="none"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls"><label>第二条线可用工时 <b>H = {hours}</b>
          <input type="range" min="0" max="18" step="1" value={hours} onChange={e => setHours(Number(e.target.value))}/>
        </label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>分批排班 (A, B)</dt><dd>({continuous.x}, {continuous.y})</dd></div>
          <div><dt>分批利润</dt><dd>{continuous.value} 元</dd></div>
          <div><dt>整件排班 (A, B)</dt><dd>({whole.x}, {whole.y})</dd></div>
          <div><dt>整件利润</dt><dd>{whole.value} 元</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">当前两种利润相差 {continuous.value-whole.value} 元。再开一小时，分批利润增加 {continuousPlan(hours+1).value-continuous.value} 元，整件利润增加 {wholePlan(hours+1).value-whole.value} 元。</p>
      </div>
    </div>
  </section>;
}
