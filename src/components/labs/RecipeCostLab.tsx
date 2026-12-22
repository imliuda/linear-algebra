import { useState } from 'react';

function fmt(x: number) {
  return String(+x.toFixed(6)).replace('-', '−');
}

// Recompute both production quantities from the perturbed balance equations.
function solve(row: number, t: number) {
  const b = 0.3 + (row===1 ? 0 : t);
  const c = 0.1 + (row===1 ? t : row===2 ? -t : 0);
  const det = 0.8*0.6-b*c;
  const x = (0.6*65+b*20)/det;
  const y = (c*65+0.8*20)/det;
  const exact = 3*x+9*y-750;
  const estimate = [300, 1800, -1500][row]*t;
  return {x,y,exact,estimate,error:exact-estimate};
}

export function RecipeCostLab() {
  const [row,choose] = useState(0);
  const [h,change] = useState(0.01);
  const {x,y,exact,estimate} = solve(row,h);
  const [coefficient,base] = row===0 ? ['A₁₂',0.3] : ['A₂₁',0.1];
  return <section className="svd-lab vector-lab" aria-labelledby="recipe-cost-title">
    <div className="svd-lab-head"><h3 id="recipe-cost-title">用重新结算的费用检查一阶估计</h3>
      <p>保持最终需求为甲 65、乙 20。先单改一格，再让两格一增一减，按新配方重解两个平衡方程。表中金额单位为元，余项取实际增量减去估计值。</p></div>
    <div className="vector-presets" role="group" aria-label="改动哪份配方">
      {['乙厂领甲 A₁₂','甲厂领乙 A₂₁','交叉改两格'].map((label,i)=>
        <button key={label} type="button" aria-pressed={row===i} className={row===i?'active':''} onClick={()=>choose(i)}>{label}</button>)}
    </div>
    <div className="svd-lab-grid geometry-grid pivot-grid">
      <div>
        <div className="vector-controls"><label>用料改动 h = {fmt(h)}，{row===2
          ? <>A₁₂ = 0.3 + h = {fmt(0.3+h)}，A₂₁ = 0.1 − h = {fmt(0.1-h)}</>
          : <>{coefficient} 从 {base} 变到 {fmt(base+h)}</>}
          <input type="range" min="-0.05" max="0.05" step="0.005" value={h} onChange={e=>change(Number(e.target.value))}/></label></div>
        <table className="calc-table">
          <caption>逐次减半的费用余项</caption>
          <thead><tr><th>改动量</th><th>一阶估计</th><th>余项</th></tr></thead>
          <tbody>{[h,h/2,h/4].map((t,j)=>{
            const v=solve(row,t);
            return <tr key={j}><th scope="row">{fmt(t)}</th><td>{fmt(v.estimate)}</td><td>{fmt(v.error)}</td></tr>;
          })}</tbody>
        </table>
      </div>
      <div className="svd-panel">
        <p className="pivot-step">改动 {fmt(h)} 时的结算</p>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>甲总产量</dt><dd>{fmt(x)}</dd></div><div><dt>乙总产量</dt><dd>{fmt(y)}</dd></div>
          <div><dt>一阶估计（元）</dt><dd>{fmt(estimate)}</dd></div>
          <div><dt>实际增量（元）</dt><dd>{fmt(exact)}</dd></div>
        </dl>
        {row===2 ? <p className="svd-note" aria-live="polite">
          两格同时改动的预报为 300h − 1800h。行列抄反就会得到相反的符号。
          {h===0?'改动量为零，两张表都预报零，无法分辨。':<>实际增量除以 h 得 {fmt(exact/h)}。逐次减半，观察它更接近 −1500 还是 1500。</>}
        </p> : <p className="svd-note" aria-live="polite">
          {row===0 ? '乙厂原计划生产 50 单位，甲的完全成本为每单位 6 元。' : '甲厂原计划生产 100 单位，乙的完全成本为每单位 18 元。'}
          一阶估计为 {row===0 ? 50 : 100} × ({fmt(h)}) × {row===0 ? 6 : 18} = {fmt(estimate)} 元。
          {h===0?'配方未变，两厂仍按原计划生产。':h>0?'增产时也要多领料，实际费用增加得更多。':'减产后新配方用得更少，实际节省低于原估计。'}
        </p>}
      </div>
    </div>
  </section>;
}
