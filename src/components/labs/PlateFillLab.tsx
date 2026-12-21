import { useState } from 'react';

const orders = [
  { name: '按列顺序', ids: [1,2,3,4,5,6,7,8,9] },
  { name: '先消中心', ids: [5,1,3,7,9,2,4,6,8] },
  { name: '先消四角', ids: [1,3,7,9,2,4,6,8,5] },
];
const ids = orders[0].ids;
const row = (v: number) => (v-1)%3;
const col = (v: number) => Math.floor((v-1)/3);
const x = (v: number) => 36 + 74*col(v);
const y = (v: number) => 49 + 74*row(v);

function fillSteps(order: number[], step: number) {
  // Count each pair once. In this grounded grid all nonzero off-diagonal
  // entries are negative, so the Schur updates never cancel existing edges.
  const links = ids.map(i => ids.map(j =>
    Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1 ? 0 : -1));
  const history: number[] = [];
  for (let k=0;k<step;k++) {
    const v = order[k];
    const neighbors = order.slice(k+1).filter(j => links[v-1][j-1] >= 0);
    let count = 0;
    for (const i of neighbors) for (const j of neighbors) {
      if (i < j && links[i-1][j-1] < 0) {
        links[i-1][j-1] = links[j-1][i-1] = k+1;
        count++;
      }
    }
    history.push(count);
  }
  return { links, history };
}

export function PlateFillLab() {
  const [choice,setChoice] = useState(0);
  const [step,setStep] = useState(1);
  const order = orders[choice].ids;
  const { links, history } = fillSteps(order,step);
  const live = order.slice(step);
  const total = history.reduce((a,b)=>a+b,0);
  const color = (k: number) => k === 0 ? 'var(--green)' : 'var(--orange)';
  return <section className="svd-lab vector-lab" aria-labelledby="plate-fill-title">
    <div className="svd-lab-head">
      <h3 id="plate-fill-title">九点网格的消元次序与填充</h3>
      <p>圆点间的实线表示原有连接，虚线表示填充。已消去的点显示为小圈。三角图按消元次序重新排列，方块标出原有位置，圆点标出到这一步为止新增的位置。</p>
    </div>
    <div className="svd-lab-grid plate-fill-grid">
      <div className="svd-plot-wrap" style={{display:'flex', flexWrap:'wrap', justifyContent:'center', alignContent:'center'}}>
        <svg viewBox="0 0 220 230" style={{flex:'1 1 184px'}} role="img"
          aria-label={'还未消去的内点为 '+(live.join('、') || '无')+'。'+live.map(i=>{const near=live.filter(j=>links[i-1][j-1]>=0);return near.length ? i+' 与 '+near.join('、')+' 相连' : i+' 无剩余邻居'}).join('。')}>
          <text x="110" y="19" textAnchor="middle" fill="var(--ink)" fontSize="14">{step===9?'全部消元完毕':'剩余方程的连接'}</text>
          {live.map(i=>live.map(j=>{
            const k = links[i-1][j-1];
            if(i>=j || k < 0) return null;
            return <line key={i+'-'+j} x1={x(i)} y1={y(i)} x2={x(j)} y2={y(j)} stroke={color(k)}
              strokeWidth={k>0 && k===step ? 3 : 1.8} strokeDasharray={k>0?'6 3':undefined}/>;
          }))}
          {ids.map(i=><g key={i}>
            <circle cx={x(i)} cy={y(i)} r={live.includes(i)?14:4} fill="var(--bg)" stroke={i===order[step]?'var(--blue)':'var(--muted)'} strokeWidth={i===order[step]?3:1.3}/>
            {live.includes(i) && <text x={x(i)} y={y(i)+5} textAnchor="middle" fontSize="15" fill="var(--ink)">{i}</text>}
          </g>)}
        </svg>
        <svg viewBox="0 0 220 230" style={{flex:'1 1 184px'}} role="img"
          aria-label={'三角位置累计 '+(21+total)+' 个，新增 '+total+' 个'}>
          <text x="110" y="19" textAnchor="middle" fill="var(--ink)" fontSize="14">下三角的非零位置</text>
          {order.map((i,r)=><g key={i}>
            <text x="16" y={55+20*r} fill="var(--ink)" fontSize="13" textAnchor="middle">{i}</text>
            <text x={36+20*r} y="35" fill="var(--ink)" fontSize="13" textAnchor="middle">{i}</text>
            {order.slice(0,r+1).map((j,c)=>{
              const k = r===c?0:links[i-1][j-1];
              if(k<0)return null;
              return k===0?<rect key={j} x={30+20*c} y={44+20*r} width="12" height="12" fill={i===j?'var(--ink)':color(0)}/>
                :<circle key={j} cx={36+20*c} cy={50+20*r} r="6" fill={color(k)} data-fill={k}/>;
            })}
          </g>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="九点消元次序">
          {orders.map(({name},i)=><button type="button" key={name} className={choice===i?'active':''}
            aria-pressed={choice===i} onClick={()=>setChoice(i)}>{name}</button>)}
        </div>
        <p className="svd-note">顺序为 {order.join('、')}。{step<9?'粗圆圈标出下一步要消的 '+order[step]+' 号点。':'九个点都已消去。'}</p>
        <div className="vector-controls">
          <label>已消去的点数 <b>{step}</b>
            <input type="range" min="0" max="9" step="1" value={step} onChange={e=>setStep(e.target.valueAsNumber)}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>本步消去</dt><dd>{step?order[step-1]+' 号':'尚未开始'}</dd></div>
          <div><dt>本步新增连接</dt><dd>{history[step-1] ?? 0}</dd></div>
          <div><dt>累计新增连接</dt><dd>{total}</dd></div>
          <div><dt>下三角累计位置</dt><dd>{21+total}</dd></div>
        </dl>
        <p className="svd-note">每步新增数为 {history.length?history.join('、'):'空'}。消完九个点时，下三角累计位置就是乔莱斯基因子的非零项数。</p>
        <p className="svd-note" aria-live="polite">只给数值留 26 个位置。{total>5
          ? '已经超出 '+(total-5)+' 个，后面的消元收不回这些位置。'
          : step===9 ? '刚好够用。另存行号和列号还要占空间。'
          : '还允许增加 '+(5-total)+' 个。要走到最后才知道够不够。'}</p>
      </div>
    </div>
  </section>;
}
