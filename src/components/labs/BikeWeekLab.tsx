import { useState } from 'react';
import data from '../../data/bike-week.json';

const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const px = (hour: number) => 42 + hour * 15;
const py = (count: number) => 182 - count * 0.25;
const points = (series: number[]) => series.map((n, h) => px(h) + ',' + py(n)).join(' ');

export function BikeWeekLab() {
  const [day, setDay] = useState(1);
  const [rank, setRank] = useState(1);
  const [hour, setHour] = useState(8);
  const observed = data.week[day];
  const reconstructed = observed.map((_, h) =>
    data.modes.slice(0, rank).reduce((sum, mode, i) => sum + data.weights[day][i] * mode[h], 0));
  return <section className="svd-lab vector-lab" aria-labelledby="bike-week-title">
    <div className="svd-lab-head"><h3 id="bike-week-title">一周的早高峰需要几项才能画出来？</h3>
      <p>实线是训练期同星期、同时段的平均租借次数，虚线是保留所选项数后的重构。移动竖线可以逐小时核对。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 410 216" role="img" aria-label={days[day] + '平均租借曲线和秩 ' + rank + ' 的重构曲线'}>
        {[0, 200, 400, 600].map(n => <g key={n}>
          <line x1={px(0)} x2={px(23)} y1={py(n)} y2={py(n)} stroke="var(--line)"/>
          <text x="35" y={py(n)+4} textAnchor="end" fill="var(--ink)" fontSize="12">{n}</text></g>)}
        {[0, 4, 8, 12, 16, 20, 23].map(h => <text key={h} x={px(h)} y="206" textAnchor="middle" fill="var(--ink)" fontSize="12">{h}时</text>)}
        <line x1={px(hour)} x2={px(hour)} y1="20" y2="187" stroke="var(--muted)" />
        <polyline points={points(observed)} fill="none" stroke="var(--green)" strokeWidth="3"/>
        <polyline points={points(reconstructed)} fill="none" stroke="var(--orange)" strokeWidth="2.5" strokeDasharray="6 4"/>
        <circle cx={px(hour)} cy={py(observed[hour])} r="4" fill="var(--green)"/>
        <circle cx={px(hour)} cy={py(reconstructed[hour])} r="4" fill="var(--paper)" stroke="var(--orange)" strokeWidth="2"/>
      </svg></div><div className="svd-panel">
      <div className="vector-controls">
        <label>查看星期 <select value={day} onChange={e=>setDay(Number(e.target.value))}>
          {days.map((name, i) => <option key={name} value={i}>{name}</option>)}
        </select></label>
        <label>保留项数 <b>{rank}</b><input type="range" min="1" max="3" value={rank} onChange={e=>setRank(Number(e.target.value))}/></label>
        <label>核对时刻 <b>{hour} 时</b><input type="range" min="0" max="23" value={hour} onChange={e=>setHour(Number(e.target.value))}/></label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>训练均值（次/小时）</dt><dd>{observed[hour].toFixed(1)}</dd></div>
        <div><dt>重构值（次/小时）</dt><dd>{reconstructed[hour].toFixed(1)}</dd></div>
        <div><dt>重构减均值（次/小时）</dt><dd>{(reconstructed[hour] - observed[hour]).toFixed(1)}</dd></div>
      </dl>
    </div></div>
  </section>;
}
