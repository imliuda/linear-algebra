import { useState } from 'react';

type Point = [number, number, number];
export const blockHeights: Point = [6, 4, 2];
const bottom = [0, 1, 1, 2]; // 从桌面往上依次为甲、乙、乙、丙。
const along: Point = [0.25, 0.25, -1.25];

function tower(name: string, blocks: number[], total: number, color: string, u: Point, v: Point) {
  const counts = blockHeights.map((_, i) => blocks.filter(k => k === i).length);
  return { name, blocks, counts, total, color, u, v };
}

export const towers = [
  tower('一', [...bottom, 0, 0], 28, 'var(--green)', along, [1, -1.5, 0]),
  tower('二', [...bottom, 0, 1], 26, 'var(--blue)', along, [1.5, -1, 0]),
  tower('三', [...bottom, 2, 2], 20, 'var(--orange)', [1.4, -0.7, 0], [0, 1.2, -0.8]),
  tower('四', [0, 1, 2], 12.5, 'var(--red)', [1.3, -1.3, 0], [0, 1, -1]),
];
const fourthPoint: Point = [blockHeights[0], blockHeights[1], towers[3].total - blockHeights[0] - blockHeights[1]];
const fixed = (x: number) => Number(x.toFixed(3)).toString();
const height = (tower: typeof towers[number], guess: Point) =>
  tower.counts.reduce((total,coef,i) => total + coef * guess[i], 0);
const sum = (base: Point, u: Point, s: number, v: Point, t: number): Point => [
  base[0] + s*u[0] + t*v[0], base[1] + s*u[1] + t*v[1], base[2] + s*u[2] + t*v[2],
];

export function TowerPlanesLab() {
  const [count, setCount] = useState(1);
  const [turn, setTurn] = useState(35);
  const [position, setPosition] = useState(-4);
  const [across, setAcross] = useState(-4);
  const [previous, setPrevious] = useState<{ count: number; guess: Point } | null>(null);
  const a = turn * Math.PI / 180;
  const sample = sum(blockHeights, along, count < 3 ? position/5 : 0, towers[0].v, count === 1 ? across/5 : 0);

  function showTowers(next: number) {
    if (next === count) return;
    setPrevious(next > count && next < 4 ? { count, guess: sample } : null);
    setCount(next);
  }

  function reset() {
    setCount(1);
    setPosition(-4);
    setAcross(-4);
    setTurn(35);
    setPrevious(null);
  }

  function screen([x,y,z]: Point) {
    const dx = x-blockHeights[0], dy = y-blockHeights[1], dz = z-blockHeights[2];
    return [210 + 66*(dx*Math.cos(a)-dy*Math.sin(a)),
      140 + 66*(0.43*(dx*Math.sin(a)+dy*Math.cos(a))-0.9*dz)];
  }

  const [cx,cy] = screen(sample);
  const [fx,fy] = screen(fourthPoint);
  const old = previous && screen(previous.guess);
  return <section className="svd-lab vector-lab" aria-labelledby="tower-lab">
    <div className="svd-lab-head"><h3 id="tower-lab">量到第几座，才能确定每块的高度？</h3>
      <p>实心点的三个坐标依次是甲、乙、丙的高度。每座塔的读数给出一个平面，图中只画出其中一小片。先猜下一座会有多高，再点按钮核对。</p></div>
    <div className="vector-presets" role="group" aria-label="用几座塔的高度来核对">
      {['只看第一座','加上第二座','加上第三座','核对第四座'].map((label,i) =>
        <button type="button" key={label} aria-pressed={count===i+1} className={count===i+1?'active':''} onClick={()=>showTowers(i+1)}>{label}</button>)}
      <button type="button" onClick={reset}>复原</button>
    </div>
    {previous && <p role="status" className="svd-note">
      空圈保留上次的猜测（{previous.guess.map(fixed).join('、')}）。{towers.slice(previous.count,count).map(tower => {
        const predicted = height(tower, previous.guess);
        const gap = predicted - tower.total;
        return <span key={tower.name}>按这组数，第{tower.name}座高 {fixed(predicted)} 厘米，{Math.abs(gap) < 1e-8 ? '恰好与实测相符'
          : `比实测的 ${tower.total} 厘米${gap > 0 ? '高' : '低'} ${fixed(Math.abs(gap))} 厘米`}。</span>;
      })}
      {count === 2 && (across === 0
        ? '这组数本来就在两个平面的交线上。'
        : '刚加上第二座时，图中先保持丙的高度不变，调整甲和乙，让前两座都对上。')}
    </p>}
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 420 295" role="img" aria-label={`已用 ${count} 座塔核对，甲、乙、丙的候选高度为 ${sample.map(fixed).join('、')} 厘米`}>
        {towers.slice(0,count).map((r,i) => {
          const center = i===3 ? fourthPoint : blockHeights;
          const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>screen(sum(center,r.u,s,r.v,t)).join(','));
          return <polygon key={r.name} points={corners.join(' ')} fill={r.color} fillOpacity=".19" stroke={r.color} strokeWidth="1.6"/>;
        })}
        {count>=2 && <polyline points={[-1,1].map(s=>screen(sum(blockHeights,along,s,along,0)).join(',')).join(' ')} stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="5 3"/>}
        <g transform="translate(61 250)" textAnchor="middle" fill="var(--ink)" fontSize="15" stroke="var(--paper)" strokeWidth="3" paintOrder="stroke">
          {['甲','乙','丙'].map((label,i)=>{
            const end: Point = [...blockHeights]; end[i]+=0.55;
            const [x,y]=screen(end);
            return <g key={label}>
              <line x2={x-210} y2={y-140} stroke="var(--ink)" strokeWidth="1.3"/>
              <text x={1.4*(x-210)} y={1.4*(y-140)+5}>{label}</text>
            </g>;
          })}
        </g>
        {count===4 && <g>
          <path d={`M${cx} ${cy}V${fy}`} stroke="var(--red)" strokeWidth="3" />
          <circle cx={fx} cy={fy} r="5" fill="var(--paper)" stroke="var(--red)" strokeWidth="2.5" />
          <g fontSize="15" fill="var(--ink)" stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">
            <text x={fx+12} y={fy+5}>丙高 {fourthPoint[2]} 厘米</text>
            <text x={cx+12} y={cy+5}>丙高 {blockHeights[2]} 厘米</text>
          </g>
        </g>}
        {old && <circle cx={old[0]} cy={old[1]} r="9" fill="none" stroke="var(--red)" strokeWidth="2.5"/>}
        <circle cx={cx} cy={cy} r="5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="2"/>
      </svg>
    </div><div className="svd-panel"><div className="vector-controls">
      {count<3 && <label>{count===1?'沿平面移动':'沿交线移动'}<input type="range" min="-5" max="5" value={position} onChange={e=>setPosition(Number(e.target.value))}/></label>}
      {count===1 && <label>沿平面内另一个方向移动<input type="range" min="-5" max="5" value={across} onChange={e=>setAcross(Number(e.target.value))}/></label>}
      <label>转动视角 <b>{turn}°</b><input type="range" min="-180" max="180" value={turn} onChange={e=>setTurn(Number(e.target.value))}/></label>
    </div>
    <div aria-live="polite">
      <p>甲、乙、丙各高 <b>{sample.map(fixed).join('、')}</b> 厘米。</p>
      <dl className="svd-readout">{towers.slice(0,count).map(r=><div key={r.name}><dt>第{r.name}座 · 实测 {r.total} 厘米</dt>
        <dd>算得 {fixed(height(r,sample))} 厘米</dd></div>)}</dl>
    </div>
    </div></div>
    <p className="svd-note" aria-live="polite">{[
      '两个方向都能走。每换一组高度，三块甲、两块乙和一块丙摞在一起仍高 28 厘米。',
      '把第一座里的一块甲换成乙就成了第二座，塔矮了 2 厘米。沿虚线移动实心点，甲始终比乙高 2 厘米。丙的高度能确定了吗？',
      '把第一座里的两块甲换成两块丙就成了第三座，塔矮了 8 厘米。甲还得比丙高 4 厘米。第三个平面只在实心点处穿过交线。',
      '第四座各用一块。固定甲高 6 厘米、乙高 4 厘米，丙就得高 2.5 厘米才能凑够实测的 12.5 厘米。这次的空圈表示第四座需要的高度组合，沿丙轴比实心点高了半厘米。',
    ][count-1]}</p>
  </section>;
}

// 高度用整毫米相加，绘图时每毫米对应一个单位。
const guesses = [
  blockHeights.map(h => 10*h),
  [59, 42, 19],
];

export function FifthTowerLab() {
  const [counts, setCounts] = useState([1,1,1]);
  const blocks = counts.flatMap((n,i) => Array<number>(n).fill(i));
  const totals = guesses.map(h => blocks.reduce((sum,i) => sum+h[i], 0));
  const gap = totals[1]-totals[0];
  return <section className="svd-lab vector-lab" aria-labelledby="fifth-tower-title">
    <div className="svd-lab-head">
      <h3 id="fifth-tower-title">第五座怎么搭，量一次就能分清两种猜法？</h3>
      <p>把同一座塔横过来画，左端是塔底，右端是塔顶。上图按 A 算，下图按 B 算。从各一块开始，只添一块甲。再把甲调回一块，只添一块乙。哪次更容易量出差别？</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 408 208" role="img" aria-label={`甲、乙、丙各用 ${counts.join('、')} 块。两种猜法分别算得 ${totals[0]/10} 和 ${totals[1]/10} 厘米。`}>
        {guesses.map((h,j) => {
          let start = 24;
          return <g key={j} transform={`translate(0 ${j*78})`} fill="var(--ink)" fontSize="16">
            <text x="24" y="26">{j===0?'A':'B'} · 每块高 {h.map(v=>v/10).join('、')} 厘米</text>
            <text x="384" y="26" textAnchor="end">{totals[j]/10} 厘米</text>
            {blocks.map((kind,i) => {
              const x = start;
              start += h[kind];
              return <g key={i}>
                <rect x={x} y="36" width={h[kind]} height="36" fill="var(--green)" fillOpacity={[.14,.06,0][kind]} stroke="var(--ink)"/>
                <text x={x+h[kind]/2} y="59" fontSize="14" textAnchor="middle">{'甲乙丙'[kind]}</text>
              </g>;
            })}
            <line x1={24+totals[j]} x2={24+totals[j]} y1="36" y2="72" stroke="var(--orange)" strokeWidth="2" />
          </g>;
        })}
        <path d="M24 168H384" stroke="var(--ink)" />
        {[0,10,20,30,36].map(cm=><g key={cm}>
          <path d={`M${24+10*cm} 168v5`} stroke="var(--ink)" />
          <text x={24+10*cm} y="192" fontSize="15" textAnchor="middle" fill="var(--ink)">{cm}</text>
        </g>)}
      </svg>
    </div>
    <div className="svd-panel">
      <div className="vector-controls">
        {counts.map((n,i)=><label key={i}>{'甲乙丙'[i]} <b>{n} 块</b>
          <input type="range" min="0" max="3" step="1" value={n}
            onChange={e=>setCounts(counts.map((v,k)=>k===i ? e.target.valueAsNumber : v))}/>
        </label>)}
      </div>
      <div className="vector-presets" role="group" aria-label="照前四座塔的搭法试算">
        {towers.map(t => {
          const active = counts.every((v,i)=>v===t.counts[i]);
          return <button key={t.name} type="button" aria-pressed={active} className={active?'active':''}
            onClick={()=>setCounts(t.counts)}>照第{t.name}座搭</button>;
        })}
      </div>
      <p role="status" className="svd-note">{!blocks.length ? '还没放积木。先搭一座塔。'
        : gap===0 ? `两种猜法都算得 ${totals[0]/10} 厘米，分不清。试着只改变一种积木的块数。`
        : `按 B 算出的塔顶比按 A 算的${gap>0?'高':'矮'} ${Math.abs(gap)} 毫米。只要这次量得准确，就能把两种猜法分开。`}</p>
    </div></div>
  </section>;
}
