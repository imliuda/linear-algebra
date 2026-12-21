import { useState } from 'react';

const fmt = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
const series = [
  {label: '同向配对', second: [-3,0,3]},
  {label: '反向配对', second: [3,0,-3]},
  {label: '交换后两次', second: [-3,3,0]},
];
const px = (x: number) => 183 + 37*x;
const py = (y: number) => 172 - 37*y;

export function SampleAxisLab() {
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);
  const {label, second} = series[index];
  const radians = Math.PI / 180;
  const c = Math.cos(angle*radians);
  const s = Math.sin(angle*radians);
  const points = second.map((y, i) => {
    const x = i-1;
    const score = c*x+s*y;
    return {x, y, score, xhat:c*score, yhat:s*score};
  });
  const cov = points.reduce((sum,p)=>sum+p.x*p.y,0)/2;
  const best = Math.atan2(2*cov,1-9)/(2*radians);
  const variance = points.reduce((sum,p)=>sum+p.score**2,0)/2;
  const error = points.reduce((sum,p)=>sum+(p.x-p.xhat)**2+(p.y-p.yhat)**2,0);
  const extent = 4 / Math.max(Math.abs(c),Math.abs(s));
  const scores = points.map(p=>fmt(p.score)).join('，');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="sample-axis-title">
      <div className="svd-lab-head">
        <h3 id="sample-axis-title">给三次观测各留一个坐标</h3>
        <p>横、纵坐标分别是甲、乙两表的车速减去各自的平均值，单位为千米每小时。实心点是原记录，空圈是沿所选直线重构的点。虚线段表示重构误差。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 366 350" role="img" aria-label={label+'，三个中心化样本 '+points.map(p=>'('+p.x+','+p.y+')').join('、')+'。沿所选轴的三个得分为 '+scores}>
            <g className="v-grid">
              {[-4,-3,-2,-1,0,1,2,3,4].map(n=><g key={n}>
                <line className={n===0?'v-axis':''} x1={px(n)} y1={py(4)} x2={px(n)} y2={py(-4)} />
                <line className={n===0?'v-axis':''} y1={py(n)} x1={px(-4)} y2={py(n)} x2={px(4)} />
              </g>)}
            </g>
            <g textAnchor="middle" fill="var(--ink)" fontSize={14}>
              {[-3,-1,0,1,3].map(n=><g key={n}>
                <text x={px(n)} y={340}>{fmt(n)}</text>
                <text x={19} y={py(n)+5}>{fmt(n)}</text>
              </g>)}
              <text x={347} y={177}>甲</text>
              <text x={183} y={17}>乙</text>
            </g>
            <line x1={px(-c*extent)} y1={py(-s*extent)} x2={px(c*extent)} y2={py(s*extent)}
              stroke="#3265b6" strokeWidth={2.5} />
            {points.map(p=><line key={p.x} x1={px(p.x)} y1={py(p.y)} x2={px(p.xhat)} y2={py(p.yhat)}
              stroke="var(--orange)" strokeWidth={2} strokeDasharray="5 4" />)}
            {points.map(p=><circle key={p.x} cx={px(p.x)} cy={py(p.y)} r={5} fill="var(--green)" />)}
            {points.map(p=><circle key={p.x} cx={px(p.xhat)} cy={py(p.yhat)} r={8} fill="none" stroke="var(--orange)" strokeWidth={2.4} />)}
          </svg>
        </div>
        <div className="svd-panel">
          <div role="group" aria-label="乙表的配对顺序" className="vector-presets">
            {series.map((row,i)=><button key={row.label} type="button" aria-pressed={index===i}
              className={index===i?'active':''} onClick={()=>setIndex(i)}>{row.label}</button>)}
          </div>
          <div className="vector-controls">
            <label>投影方向 <b>{fmt(angle)}°</b>
              <input type="range" min="-90" max="90" step="0.1" value={angle} onChange={e=>setAngle(e.target.valueAsNumber)} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={()=>setAngle(0)}>水平</button>
            <button type="button" onClick={()=>setAngle(90)}>竖直</button>
            <button type="button" onClick={()=>setAngle(best)}>第一主成分方向</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>甲乙协方差</dt><dd>{fmt(cov)}</dd></div>
            <div><dt>投影样本方差</dt><dd>{fmt(variance)}</dd></div>
            <div><dt>重构误差平方和</dt><dd>{fmt(error)}</dd></div>
            <div><dt>保留的方差比例</dt><dd>{fmt(10*variance)}%</dd></div>
            <div style={{gridColumn:'1 / -1'}}><dt>三个投影坐标（按甲表从小到大）</dt><dd>{scores}</dd></div>
          </dl>
          <p className="svd-note">{Math.abs(angle-best)<1e-9
            ? (error<1e-10?'三点共线，这一项坐标足以准确还原。':'三个点不共线。沿最佳方向投影也会有损失。')
            : '甲表的方差为 1，乙表的方差为 9。保持方向不动，试着换一次配对。'} 数值显示到小数点后三位。</p>
        </div>
      </div>
    </section>
  );
}
