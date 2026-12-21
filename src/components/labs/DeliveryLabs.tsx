import { useId, useState } from 'react';

const nodes = {
  s: [46, 124], a: [200, 42], b: [200, 206], t: [356, 124],
} as const;
type Station = keyof typeof nodes;
const cuts: Station[][] = [['s'], ['s','a'], ['s','b'], ['s','a','b']];
const edges: [Station, Station][] = [['s','a'], ['s','b'], ['a','b'], ['a','t'], ['b','t']];
const labels = [[109,66],[109,191],[226,126],[291,66],[291,191]];

export function FreightCutLab() {
  const [bridge, setBridge] = useState(1);
  const [selection, setSelection] = useState(1);
  const marker = useId();
  const sourceSide = cuts[selection];
  const capacities = [4, 2, bridge, 2, 4];
  const routed = Math.min(2, bridge);
  const loads = [2 + routed, 2, routed, 2, 2 + routed];
  const crosses = edges.map(([from,to]) => sourceSide.includes(from) && !sourceSide.includes(to));
  const bound = capacities.reduce((total,c,i) => total + (crosses[i] ? c : 0), 0);
  const flow = loads[0] + loads[1];
  return <section className="svd-lab vector-lab" aria-labelledby="freight-cut-title">
    <div className="svd-lab-head"><h3 id="freight-cut-title">这道割能证明已经运得最多吗？</h3>
      <p>线上标出实际流量 / 容量。实色节点属于源点一侧，加粗的边从这一侧穿出。先选两侧的分法，再调整中转通道的容量。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 402 248" role="img" aria-label={'运输量 ' + flow + '，所选割容量 ' + bound}>
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink)"/></marker></defs>
        {edges.map(([from,to],i) => {
          const [x1,y1] = nodes[from], [x2,y2] = nodes[to];
          const length = Math.hypot(x2-x1,y2-y1);
          const dx = (x2-x1)/length, dy = (y2-y1)/length;
          return <g key={from+to}>
            <line x1={x1+19*dx} y1={y1+19*dy} x2={x2-20*dx} y2={y2-20*dy} stroke={crosses[i] ? 'var(--green)' : 'var(--ink)'} strokeWidth={crosses[i] ? 4 : 1.5} markerEnd={'url(#'+marker+')'}/>
            <text x={labels[i][0]} y={labels[i][1]} textAnchor="middle" fill="var(--ink)" fontSize="14">{loads[i]} / {capacities[i]}</text>
          </g>;
        })}
        {(Object.keys(nodes) as Station[]).map(key => <g key={key}>
          <circle cx={nodes[key][0]} cy={nodes[key][1]} r="17" fill={sourceSide.includes(key) ? 'var(--ink)' : 'var(--paper)'} stroke="var(--ink)" strokeWidth="2"/>
          <text x={nodes[key][0]} y={nodes[key][1]+5} textAnchor="middle" fill={sourceSide.includes(key) ? 'var(--paper)' : 'var(--ink)'} fontSize="16">{key}</text>
        </g>)}
      </svg></div><div className="svd-panel">
        <p>源点一侧的节点</p><div className="vector-presets">{cuts.map((cut,i) => <button type="button" key={i} aria-pressed={i===selection} className={i===selection?'active':''} onClick={() => setSelection(i)}>{cut.join('、')}</button>)}</div>
        <label>通道 a → b 的容量 {bridge} 箱<input type="range" min="0" max="4" step="1" value={bridge} onChange={e => setBridge(Number(e.target.value))}/></label>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>已送到 t</dt><dd>{flow} 箱</dd></div>
          <div><dt>该割给出的上界</dt><dd>{bound} 箱</dd></div>
          <div><dt>上界与方案的差额</dt><dd>{bound-flow} 箱</dd></div>
        </dl>
        <p className="svd-note">{bound===flow ? '可行流达到这道割的容量，已经证明最优。' : '这道割仍给出上界。换一道割，看能否与已运箱数相等。'}</p>
      </div></div>
  </section>;
}

const programs = ['两拍方案', '三拍方案', '状态反馈'];
const number = (v: number) => String(Number(v.toFixed(4))).replace('-', '−');

export function CartArrivalLab() {
  const [policy,setPolicy] = useState(0);
  const [limit,setLimit] = useState(1);
  const [deadline, setDeadline] = useState(24);
  const roundTrip = limit === 1 ? 4 : 6;
  const trips = Math.floor(deadline / roundTrip);
  const [step,setStep] = useState(2);
  const positions = [0], speeds = [0];
  const requested: number[] = [], applied: number[] = [];
  for (let k = 0; k < 8; k++) {
    const p = positions[k], v = speeds[k];
    const plan = policy === 0 ? ([1,-1][k] ?? 0) : policy === 1 ? ([0.5,0,-0.5][k] ?? 0) : -0.25*(p-1)-v;
    const u = Math.max(-limit, Math.min(limit, plan));
    requested.push(plan);
    applied.push(u);
    positions.push(p + v);
    speeds.push(v + u);
  }
  const left = (k: number) => 40 + k*42;
  const top = (p: number) => 162 - 110*p;
  return <section className="svd-lab vector-lab" aria-labelledby="cart-arrival-title">
    <div className="svd-lab-head"><h3 id="cart-arrival-title">到交接点时，车停住了吗？</h3>
      <p>小车从位置 0 静止出发，目标是在位置 1 停稳。图中圆点是每拍结束的位置，虚线是交接点。选择方案后，逐拍核对位置与速度。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 410 208" role="img" aria-label={'第 ' + step + ' 拍，位置 ' + number(positions[step]) + '，速度 ' + number(speeds[step])}>
        <text x="12" y="20" fill="var(--ink)" fontSize="13">位置（格）</text>
        {[0,0.5,1].map(p => <g key={p}>
          <line x1={left(0)} x2={left(8)} y1={top(p)} y2={top(p)} stroke={p===1 ? 'var(--orange)' : 'var(--line-strong)'} strokeDasharray={p===1 ? '5 3' : undefined}/>
          <text x="32" y={top(p)+4} textAnchor="end" fill="var(--ink)" fontSize="12">{p}</text></g>)}
        {[0,2,4,6,8].map(k => <text key={k} x={left(k)} y="184" textAnchor="middle" fill="var(--ink)" fontSize="12">{k}</text>)}
        <text x="350" y="202" fill="var(--ink)" fontSize="12">拍数</text>
        <polyline fill="none" stroke="var(--green)" strokeWidth="2" points={positions.map((p,k) => left(k)+','+top(p)).join(' ')}/>
        {positions.map((p,k) => <circle key={k} cx={left(k)} cy={top(p)} r="3" fill="var(--green)"/>)}
        <circle cx={left(step)} cy={top(positions[step])} r="7" fill="none" stroke="var(--ink)" strokeWidth="2"/>
      </svg>
      <div className="vector-presets" role="group" aria-label="回仓期限">
        {[24, 28, 30].map(t => <button key={t} type="button" aria-pressed={t === deadline} className={t === deadline ? 'active' : ''} onClick={() => setDeadline(t)}>回仓期限 {t} 拍</button>)}
      </div>
      <p className="svd-note" aria-live="polite">
        单算运力，假定货已备齐，另选最快方案。上限 {limit}，往返最快 {roundTrip} 拍。{deadline} 拍最多跑 {trips} 趟，剩 {deadline % roundTrip} 拍。
        {deadline % roundTrip > 0 && '再给 ' + (roundTrip - deadline % roundTrip) + ' 拍才能多跑一趟。'}
      </p>
      </div><div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="控制方案">{programs.map((name,i) => <button key={name} type="button" aria-pressed={policy===i} className={policy===i?'active':''} onClick={() => setPolicy(i)}>{name}</button>)}</div>
        <div className="vector-presets" role="group" aria-label="每拍速度变化上限">{[1,0.5].map(u => <button key={u} type="button" aria-pressed={limit===u} className={limit===u?'active':''} onClick={() => setLimit(u)}>输入上限 {u}</button>)}</div>
        <label>观察第 {step} 拍<input type="range" min="0" max="8" step="1" value={step} onChange={e => setStep(Number(e.target.value))}/></label>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>位置（格）</dt><dd>{number(positions[step])}</dd></div>
          <div><dt>速度（格 / 拍）</dt><dd>{number(speeds[step])}</dd></div>
          <div><dt>上一拍的指令 / 实际输入</dt><dd>{step===0 ? '尚未更新' : number(requested[step-1])+' / '+number(applied[step-1])}</dd></div>
        </dl>
      </div></div>
  </section>;
}
