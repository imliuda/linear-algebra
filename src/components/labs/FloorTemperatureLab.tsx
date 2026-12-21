import { useState } from 'react';

const sensors = [
  { name: 'A', x: 0, y: 0 },
  { name: 'B', x: 2, y: 0 },
  { name: 'C', x: 0, y: 2 },
  { name: 'D', x: 2, y: 2 },
];
const plotX = (x: number) => 68 + 86.5 * x;
const plotY = (y: number) => 195 - 86.5 * y;

export function FloorTemperatureLab() {
  const [percent, setPercent] = useState(0);
  const [fourthReading, setFourthReading] = useState(34);
  const t = percent / 100;
  const weights = [t / 2, (1 - t) / 2, (1 - t) / 2, t / 2];
  const readings = [18, 22, 26, fourthReading];
  const estimate = weights.reduce((sum, weight, i) => sum + weight * readings[i], 0);
  const x = sensors.reduce((sum, sensor, i) => sum + weights[i] * sensor.x, 0);
  const y = sensors.reduce((sum, sensor, i) => sum + weights[i] * sensor.y, 0);
  const location = '(' + Number(x.toFixed(2)) + ', ' + Number(y.toFixed(2)) + ')';
  const weightText = weights.map(weight => Number(weight.toFixed(3))).join(', ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="floor-temperature-title">
      <div className="svd-lab-head">
        <h3 id="floor-temperature-title">同一位置的不同温度估计</h3>
        <p>四支温度计放在地板的四个角。每条对角线两端平分这条线的权重。把权重从 B、C 逐渐挪给 A、D，看看中心的位置和估计温度各有什么变化。</p>
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 310 242" role="img" aria-label={'四个角的权重依次为 ' + weightText + '，中心温度估计为 ' + estimate.toFixed(2) + ' 摄氏度'}>
            <rect x="68" y="22" width="173" height="173" fill="none" stroke="var(--line-strong)" />
            <path d="M68 195L241 22 M241 195L68 22" fill="none" stroke="var(--line-strong)" strokeDasharray="4 4" />
            {sensors.map((sensor, i) => (
              <g key={sensor.name}>
                <circle cx={plotX(sensor.x)} cy={plotY(sensor.y)} r={4 + 14 * weights[i]}
                  stroke="var(--green)" strokeWidth="2" fill={weights[i] > 0 ? 'var(--green)' : 'var(--paper)'} />
                <text x={plotX(sensor.x) + (sensor.x === 0 ? -13 : 13)} y={plotY(sensor.y) + (sensor.y === 0 ? 25 : -2)}
                  textAnchor={sensor.x === 0 ? 'end' : 'start'} fontSize="15" fill="var(--ink)">
                  {sensor.name} {readings[i]}°
                </text>
              </g>
            ))}
            <circle cx={plotX(x)} cy={plotY(y)} r="5" fill="var(--orange)" />
            <text x="154.5" y="137" textAnchor="middle" fontSize="15" fill="var(--ink)">中心 {location}</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>分给 A、D 的总权重 <b>{percent}%</b>
              <input type="range" min="0" max="100" step="5" value={percent} onChange={e => setPercent(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets" role="group" aria-label="第四支温度计的读数">
            {[34, 30].map(value => <button key={value} type="button" aria-pressed={fourthReading === value}
              className={fourthReading === value ? 'active' : ''} onClick={() => setFourthReading(value)}>D 读 {value}°C</button>)}
          </div>
          <dl className="svd-readout affine-values" aria-live="polite">
            <div><dt>A、B、C、D 的权重</dt><dd>({weightText})</dd></div>
            <div><dt>组合点坐标</dt><dd>{location}</dd></div>
            <div><dt>用这些权重估计的温度</dt><dd>{Number(estimate.toFixed(2))} °C</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
