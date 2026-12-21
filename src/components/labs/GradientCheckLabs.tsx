import { useState } from 'react';

const fmt = (value: number) => String(Number(value.toFixed(8))).replace('-', '−');

export function WeightChangeLab() {
  const [h, setH] = useState(0.01);
  const [k, setK] = useState(0);
  const shift = 2*h + k;
  const actual = 0.5*(1+shift)**2 - 0.5;
  const left = (v: number) => 207 + 1450*v;
  const top = (v: number) => 119 - 870*v;
  return <section className="svd-lab vector-lab" aria-labelledby="weight-change-title">
    <div className="svd-lab-head"><h3 id="weight-change-title">保持预测不变的权重改动</h3>
      <p>原图的点 (2, 1) 要画到 (1, 1)，程序起初照抄坐标。只改第一行，横轴是左上权重的改动 h，纵轴是右上权重的改动 k。圆点代表这次调节，斜线上的调节都给出原来的预测。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 418 240" role="img" aria-label={'当前改动 (' + fmt(h) + ', ' + fmt(k) + ')，损失变化 ' + fmt(actual)}>
        {[-0.1,-0.05,0,0.05,0.1].map(v => <g key={v}>
          <line x1={left(v)} x2={left(v)} y1={top(0.1)} y2={top(-0.1)} stroke={v===0?'var(--ink)':'var(--line)'}/>
          <line x1={left(-0.1)} x2={left(0.1)} y1={top(v)} y2={top(v)} stroke={v===0?'var(--ink)':'var(--line)'}/>
          <text x={left(v)} y="224" textAnchor="middle" fill="var(--ink)" fontSize="12">{fmt(v)}</text>
          <text x="54" y={top(v)+4} textAnchor="end" fill="var(--ink)" fontSize="12">{fmt(v)}</text></g>)}
        <text x="44" y="18" fontSize="13" fill="var(--ink)">k</text><text x="374" y="225" fontSize="13" fill="var(--ink)">h</text>
        <line x1={left(-0.05)} x2={left(0.05)} y1={top(0.1)} y2={top(-0.1)} stroke="var(--green)" strokeWidth="3"/>
        <circle cx={left(h)} cy={top(k)} r="6" fill="var(--orange)" stroke="var(--ink)"/>
      </svg></div><div className="svd-panel">
        <div className="vector-controls">
          <label>左上权重改动 h = {fmt(h)}<input type="range" min="-0.1" max="0.1" step="0.005" value={h} onChange={e=>setH(Number(e.target.value))}/></label>
          <label>右上权重改动 k = {fmt(k)}<input type="range" min="-0.1" max="0.1" step="0.005" value={k} onChange={e=>setK(Number(e.target.value))}/></label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>新的横坐标</dt><dd>{fmt(2+shift)}</dd></div>
          <div><dt>损失的一阶变化</dt><dd>{fmt(shift)}</dd></div>
          <div><dt>损失的实际变化</dt><dd>{fmt(actual)}</dd></div>
          <div><dt>余项</dt><dd>{fmt(actual-shift)}</dd></div>
        </dl>
      </div></div>
  </section>;
}

const directions = [
  { name: '只改左上角', entries: [1,0,0,0] },
  { name: '交叉改两项', entries: [0,1,-1,0] },
  { name: '保持隐藏输出', entries: [2,-1,0,0] },
];
const gradients = [[1,2,2.5,5],[1,2.5,2,5]];

export function DirectionCheckLab() {
  const [direction, setDirection] = useState(0);
  const [candidate, setCandidate] = useState(0);
  const [step, setStep] = useState(0.1);
  const entries = directions[direction].entries;
  const [a,b,c,d] = entries;
  function loss(t: number) {
    const hidden1 = (1+t*a) + 2*t*b;
    const hidden2 = t*c + 2*(1+t*d);
    const residual1 = hidden1 + 0.5*hidden2 - 1;
    return (residual1**2 + hidden2**2)/2;
  }
  const slope = gradients[candidate].reduce((total,g,j)=>total+g*entries[j],0);
  const center = (loss(step)-loss(-step))/(2*step);
  const forward = (loss(step)-loss(0))/step;
  return <section className="svd-lab vector-lab" aria-labelledby="direction-check-title">
    <div className="svd-lab-head"><h3 id="direction-check-title">用方向差分核对两张梯度表</h3>
      <p>只改第一层，按 W₁ + tD 重新计算网络损失。先选梯度表和要测的方向，再对比三种斜率。</p></div>
    <div className="svd-lab-grid gradient-check-grid"><div>
      <table className="calc-table"><caption>矩阵的两行依次列出</caption><thead><tr><th>矩阵</th><th>第一行</th><th>第二行</th></tr></thead>
        <tbody><tr><th>候选梯度</th><td>[{gradients[candidate].slice(0,2).join('　')}]</td><td>[{gradients[candidate].slice(2).join('　')}]</td></tr>
        <tr><th>方向 D</th><td>[{fmt(a)}　{fmt(b)}]</td><td>[{fmt(c)}　{fmt(d)}]</td></tr></tbody></table>
      <table className="calc-table"><caption>同一网络的三次实际损失</caption><thead><tr><th>步长</th><th>−t</th><th>0</th><th>+t</th></tr></thead>
        <tbody><tr><th>损失</th><td>{fmt(loss(-step))}</td><td>{fmt(loss(0))}</td><td>{fmt(loss(step))}</td></tr></tbody></table>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="候选梯度表">{['表 A','表 B'].map((name,i)=><button key={name} type="button" className={candidate===i?'active':''} aria-pressed={candidate===i} onClick={()=>setCandidate(i)}>{name}</button>)}</div>
      <div className="vector-presets" role="group" aria-label="检验方向">{directions.map((item,i)=><button key={item.name} type="button" className={direction===i?'active':''} aria-pressed={direction===i} onClick={()=>setDirection(i)}>{item.name}</button>)}</div>
      <div className="vector-presets" role="group" aria-label="差分步长">{[0.1,0.01,0.001].map(t=><button key={t} type="button" className={step===t?'active':''} aria-pressed={step===t} onClick={()=>setStep(t)}>t = {t}</button>)}</div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>候选表给出的斜率</dt><dd>{fmt(slope)}</dd></div>
        <div><dt>前向差分</dt><dd>{fmt(forward)}</dd></div>
        <div><dt>中心差分</dt><dd>{fmt(center)}</dd></div>
      </dl></div></div>
  </section>;
}
