import { useState } from 'react';

type Pair = [number, number];
const orders: [string, Pair][] = [
  ['五箱', [5,5]], ['六箱', [6,6]], ['末箱换货', [5,7]],
];
const qty = (v: number) => +v.toFixed(4);
const pair = ([a,b]: Pair) => qty(a) + '，' + qty(b);

export function SupplyLayersLab() {
  const [order, choose] = useState(1);
  const [depth, change] = useState(1);
  const demand = orders[order][1];
  const [a,b] = demand;
  const total: Pair = [(4*a+2*b)/3, (2*a+16*b)/9];
  const made: Pair = [0,0];
  let due = demand;
  const layers: Pair[] = [];
  for (let k=0; k<=depth; k++) {
    layers.push([...made]);
    made[0] += due[0];
    made[1] += due[1];
    due = [0.2*due[0]+0.3*due[1], 0.1*due[0]+0.4*due[1]];
  }
  const rest: Pair = [total[0]-made[0], total[1]-made[1]];
  const x = (v: number) => 38 + 24*v;
  return <section className="svd-lab vector-lab" aria-labelledby="supply-layers-title">
    <div className="svd-lab-head"><h3 id="supply-layers-title">逐层补足两厂的领料</h3>
      <p>从第 0 层的客户需求开始。每推一层，就把上一层要领的料也列进生产计划。数对按甲、乙排列，单位均为标准单位。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 400 204" role="img" aria-label={'已列入计划 ' + pair(made) + '，最终需生产 ' + pair(total) + '。两厂的上限都是 12。'}>
          {[0,1].map(i=>{
            const y = 42+60*i;
            return <g key={i}>
              <text x="8" y={y+21} fill="var(--ink)" fontSize="16">{i?'乙':'甲'}</text>
              <rect x={x(0)} width={24*total[i]} y={y} height="30" fill="var(--green-soft)" stroke="var(--green)"/>
              <rect x={x(0)} width={24*demand[i]} y={y} height="30" fill="var(--ink)"/>
              <rect x={x(demand[i])} width={24*(made[i]-demand[i])} y={y} height="30" fill="var(--green)"/>
              {layers.slice(1).map((v,k)=><path key={k} d={'M'+x(v[i])+' '+y+'v30'} stroke="var(--paper)" strokeWidth="1"/>)}
            </g>;
          })}
          <path d={'M'+x(12)+' 24v115'} stroke="var(--orange)" strokeDasharray="4 3" strokeWidth="2"/>
          <text x={x(12)} y="17" textAnchor="middle" fontSize="14" fill="var(--ink)">产能 12</text>
          {[0,2,4,6,8,10,12,14].map(t=><text key={t} x={x(t)} y="156" fontSize="14" textAnchor="middle" fill="var(--ink)">{t}</text>)}
          {['客户需求','已补的料','仍需生产'].map((s,i)=><g key={s} transform={'translate('+(35+119*i)+' 177)'}>
            <rect width="14" height="14" fill={['var(--ink)','var(--green)','var(--green-soft)'][i]} stroke="var(--green)"/>
            <text x="21" y="12" fontSize="14" fill="var(--ink)">{s}</text>
          </g>)}
        </svg>
        <p className="svd-note">末箱换货时，前五箱不变，第六箱只装乙两单位。</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="客户需求">{orders.map(([name],i)=>
          <button key={name} type="button" aria-pressed={order===i} className={order===i?'active':''} onClick={()=>choose(i)}>{name}</button>)}</div>
        <label>计入到第 {depth} 层<input type="range" min="0" max="6" step="1" value={depth} onChange={e=>change(Number(e.target.value))}/></label>
        <dl className="svd-readout" aria-live="polite">
          {([['已列入计划',made],['仅下一层要补',due],['余下各层合计',rest],['最终总产出',total]] as [string,Pair][]).map(([s,v])=>
            <div key={s} style={{gridColumn:'1 / -1'}}><dt>{s}</dt><dd>{pair(v)}</dd></div>)}
        </dl>
        <p className="svd-note">{total[1]>12?'即便当前只算了几层，乙厂最终仍会超过产能。':'两厂最终都能完成。'}显示值四舍五入到小数点后四位。</p>
      </div>
    </div>
  </section>;
}

export function ProjectScheduleLab() {
  const [mode, choose] = useState(0);
  const [delay, change] = useState(0);
  const b = mode===2 ? 5 : mode===1 ? 2 : 2+delay;
  const c = mode===1 ? 3 : 2;
  const d = Math.max(b+1,c+3);
  const x = (t:number) => 30+44*t;
  return <section className="svd-lab vector-lab" aria-labelledby="project-schedule-title">
    <div className="svd-lab-head"><h3 id="project-schedule-title">甘特图上的并行与等待</h3>
      <p>A 完工后才能做 B、C，两项都完成才能做 D。横轴为开工后经过的天数。共用一班人时，两项按选定顺序紧接着做。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 406 216" role="img" aria-label={'各任务开工时刻依次为 0、'+b+'、'+c+'、'+d+'，第 '+(d+1)+' 天末完工。'}>
          {Array.from({length:9},(_,i)=><g key={i}>
            <path d={'M'+x(i)+' 28v178'} stroke="var(--line-strong)" strokeDasharray="3 3"/>
            <text x={x(i)} y="19" textAnchor="middle" fill="var(--ink)" fontSize="15">{i}</text></g>)}
          {[0,b,c,d].map((start,i)=>{
            const days=[2,1,3,1][i];
            return <g key={i} transform={'translate(0 '+(34+i*44)+')'}>
              <text x="6" y="21" fill="var(--ink)" fontSize="16">{'ABCD'[i]}</text>
              <rect x={x(start)} width={44*days} height="30" rx="4" fill={i===1||i===2?'var(--green)':'var(--ink)'}/>
              <text x={x(start+days/2)} y="20" fill="var(--paper)" fontSize="14" textAnchor="middle">{days} 天</text>
            </g>;
          })}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="人员安排">{['两班并行','一班先做 B','一班先做 C'].map((s,i)=>
          <button type="button" key={s} aria-pressed={mode===i} className={mode===i?'active':''} onClick={()=>choose(i)}>{s}</button>)}</div>
        {mode===0 && <label>B 推迟 {delay} 天开工<input type="range" min="0" max="4" step="1" value={delay} onChange={e=>change(Number(e.target.value))}/></label>}
        <dl className="svd-readout" aria-live="polite">
          <div><dt>B 完成时刻</dt><dd>{b+1}</dd></div><div><dt>C 完成时刻</dt><dd>{c+3}</dd></div>
          <div><dt>D 开始时刻</dt><dd>{d}</dd></div><div><dt>总工期</dt><dd>{d+1} 天</dd></div>
        </dl>
        <p className="svd-note">{mode?'同一班人必须依次做完共 4 天的工作。':b+1<c+3?'B 已经完成，D 还在等 C。':b+1===c+3?'B 和 C 同时完成。B 的机动时间刚好用完。':'C 已经完成，D 还在等 B。'}</p>
      </div>
    </div>
  </section>;
}
