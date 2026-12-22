import { useState } from 'react';

function update(eta: number) {
  const a=1-48*eta, b=2-24*eta, c=3-32*eta;
  const z=2*a+b;
  const prediction=c*z;
  return {a,b,c,z,prediction,loss:0.5*(prediction-4)**2};
}
const fmt = (v: number) => String(+v.toFixed(6)).replace('-', '−');
const x = (eta: number) => 45+1640*eta;
const y = (value: number) => 231-2.8*value;
const points = Array.from({length:201},(_,i)=>x(i/1000)+','+y(update(i/1000).prediction)).join(' ');

export function NetworkStepLab() {
  const [eta, change] = useState(0.01);
  const {a,b,c,z,prediction,loss} = update(eta);
  const linear = 12-488*eta;
  const gap = Math.abs(prediction-linear);
  return <section className="svd-lab vector-lab" aria-labelledby="network-step-title">
    <div className="svd-lab-head"><h3 id="network-step-title">同一份梯度，不同的更新幅度</h3>
      <p>每次从原来的三个权重出发，只走一步。圆点是新的预测。看它离横虚线有多远，再看它离起点处的切线有多远。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 410 300" role="img" aria-label={'学习率 '+fmt(eta)+'，新预测 '+fmt(prediction)+'，到目标相差 '+fmt(Math.abs(prediction-4))+'，与切线估计相差 '+fmt(gap)}>
          {[0,12,30,50,70].map(p=><g key={p}>
            <text x="34" y={y(p)+5} fill="var(--ink)" fontSize="14" textAnchor="end">{p}</text>
            <line x1="45" x2="373" y1={y(p)} y2={y(p)} stroke={p===0?'var(--ink)':'var(--line-strong)'}/>
          </g>)}
          <text x="45" y="21" fill="var(--ink)" fontSize="15">预测值</text>
          {[0,0.05,0.10,0.15,0.20].map(t=><text key={t} x={x(t)} y="265" fill="var(--ink)" fontSize="14" textAnchor="middle">{t.toFixed(2)}</text>)}
          <text x="375" y="290" fontSize="15" fill="var(--ink)" textAnchor="end">学习率 η</text>
          <path d={'M45 '+y(4)+'H373'} stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 4"/>
          <line x1={x(0)} y1={y(12)} x2={x(16/488)} y2={y(-4)} stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 3"/>
          <polyline points={points} stroke="var(--green)" strokeWidth="3" fill="none"/>
          <line x1={x(eta)} x2={x(eta)} y1={y(4)} y2={y(prediction)} stroke="var(--ink)" strokeWidth="2.5"/>
          <circle cx={x(eta)} cy={y(prediction)} r="5" fill="var(--orange)" stroke="var(--ink)" strokeWidth="1.5"/>
        </svg>
        <p className="svd-note" aria-live="polite">新权重为 ({fmt(a)}, {fmt(b)}) 和 {fmt(c)}，中间值为 {fmt(z)}。
          <br/>横虚线是目标 4，相差 {fmt(Math.abs(prediction-4))}。斜点线是切线，估计值 {fmt(linear)}，相差 {fmt(gap)}。{linear < -4 && '此时切线上的点已在图下方。'}
        </p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="学习率示例">{[0,0.01,0.02,0.10,0.20].map(t=>
          <button key={t} type="button" className={t===eta?'active':''} aria-pressed={t===eta} onClick={()=>change(t)}>{t.toFixed(2)}</button>)}</div>
        <div className="vector-controls"><label>学习率 η = {fmt(eta)}<input type="range" min="0" max="0.2" step="0.001" value={eta} onChange={e=>change(Number(e.target.value))}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>预测值</dt><dd>{fmt(prediction)}</dd></div>
          <div><dt>残差</dt><dd>{fmt(prediction-4)}</dd></div>
          <div><dt>更新前损失</dt><dd>32</dd></div>
          <div><dt>更新后损失</dt><dd>{fmt(loss)}</dd></div>
        </dl>
        <p className="svd-note">{eta===0?'参数保持原值。':loss<32?'这一步降低了损失。':loss===32?'这一步没有改变损失。':'沿原来的下降方向走得太远，损失已经高于起点。'}数值最多保留六位小数。</p>
      </div>
    </div>
  </section>;
}
