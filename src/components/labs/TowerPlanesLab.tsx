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
const sum = (base: Point, u: Point, s: number, v: Point, t: number): Point => [
  base[0] + s*u[0] + t*v[0], base[1] + s*u[1] + t*v[1], base[2] + s*u[2] + t*v[2],
];

export function TowerPlanesLab() {
  const [count, setCount] = useState(1);
  const [turn, setTurn] = useState(35);
  const [position, setPosition] = useState(-4);
  const [across, setAcross] = useState(-4);
  const a = turn * Math.PI / 180;
  const sample = sum(blockHeights, along, count < 3 ? position/5 : 0, towers[0].v, count === 1 ? across/5 : 0);

  function screen([x,y,z]: Point) {
    const dx = x-blockHeights[0], dy = y-blockHeights[1], dz = z-blockHeights[2];
    return [210 + 66*(dx*Math.cos(a)-dy*Math.sin(a)),
      140 + 66*(0.43*(dx*Math.sin(a)+dy*Math.cos(a))-0.9*dz)];
  }

  const [cx,cy] = screen(sample);
  const [fx,fy] = screen(fourthPoint);
  return <section className="svd-lab vector-lab" aria-labelledby="tower-lab">
    <div className="svd-lab-head"><h3 id="tower-lab">量到第几座，才能确定每块的高度？</h3>
      <p>实心点的三个坐标是猜出的三种高度。每量一座塔，就多一个平面。图中只画出各个平面靠近交点的一小片。</p></div>
    <div className="vector-presets" role="group" aria-label="用几座塔的高度来核对">
      {['只看第一座','加上第二座','加上第三座','核对第四座'].map((label,i) =>
        <button type="button" key={label} aria-pressed={count===i+1} className={count===i+1?'active':''} onClick={()=>setCount(i+1)}>{label}</button>)}
    </div>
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
        <dd>算得 {fixed(r.counts.reduce((total,coef,i)=>total+coef*sample[i],0))} 厘米</dd></div>)}</dl>
    </div>
    </div></div>
    <p className="svd-note" aria-live="polite">{[
      '两个方向都能走。每换一组高度，三块甲、两块乙和一块丙摞在一起仍高 28 厘米。',
      '虚线是两个平面的交线。点只能沿这条线走，前两座塔仍高 28 和 26 厘米。',
      '第三个平面只在实心点处穿过交线。转动视角，看看三张薄片在哪里相交。',
      '第四座各用一块。固定甲高 6 厘米、乙高 4 厘米，丙就得高 2.5 厘米才能凑够实测的 12.5 厘米。空圈在第四个平面上，比前三个平面的交点沿丙轴高了半厘米。',
    ][count-1]}</p>
  </section>;
}
