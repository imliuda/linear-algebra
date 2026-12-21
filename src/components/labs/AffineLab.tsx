import { useState } from 'react';

function fmt(x: number) {
  return Number(x.toFixed(2)).toString().replace('-', '−');
}

const point = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const sx = (x: number) => 94 + 57 * x;
const sy = (y: number) => 252 - 57 * y;
const vertices = [[0, 0], [2, 0], [0, 2]];

export function AffineLab() {
  const [segment, setSegment] = useState(false);
  const [translated, setTranslated] = useState(false);
  const [t, setT] = useState(0.5);
  const [b, setB] = useState(0.25);
  const [c, setC] = useState(0.5);
  const offset = translated ? 1 : 0;
  const second = segment ? t : b;
  const third = segment ? 0 : c;
  const weights = [1 - second - third, second, third];
  const inside = weights.every(v => v >= -1e-9);
  const x = 2 * second;
  const y = 2 * third;
  const labels = segment ? vertices.slice(0, 2) : vertices;
  const shape = labels.map(([u,v]) => sx(u+offset) + ',' + sy(v+offset)).join(' ');
  const output = point(x+offset, y+offset);

  return <section className="svd-lab vector-lab" aria-labelledby="affine-lab-title">
    <div className="svd-lab-head"><h3 id="affine-lab-title">从权重读出位置</h3>
      <p>第一项权重由其余各项决定。调好权重后，试着把所有顶点向右、向上各移一格，看组合点走几格。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 370 333" role="img" aria-label={'当前组合点 ' + output + (inside ? '，在所选顶点的凸包内（含边界）' : '，在所选顶点的凸包外')}>
        <g className="v-grid">{[-1,0,1,2,3,4].map(i => <g key={i}>
          <line className={i===0 ? 'v-axis' : ''} x1={sx(i)} x2={sx(i)} y1={sy(-1.2)} y2={sy(4.15)}/>
          <line className={i===0 ? 'v-axis' : ''} y1={sy(i)} y2={sy(i)} x1={sx(-1.2)} x2={sx(4.3)}/>
        </g>)}</g>
        <g fill="var(--muted)" fontSize="14">
          {[-1,1,2,3,4].map(i => <g key={i}><text x={sx(i)} y={sy(0)+15} textAnchor="middle">{i}</text><text x={sx(0)-8} y={sy(i)+4} textAnchor="end">{i}</text></g>)}
        </g>
        {segment ? <polyline points={shape} fill="none" stroke="var(--green)" strokeWidth="3"/> :
          <polygon points={shape} fill="var(--green)" fillOpacity=".12" stroke="var(--green)" strokeWidth="2"/>}
        {labels.map(([u,v],i) => <g key={i}><circle cx={sx(u+offset)} cy={sy(v+offset)} r="4" fill="var(--green)"/>
          <text x={sx(u+offset)+6} y={sy(v+offset)-6} fill="var(--green)" fontSize="16">{['P₀','P₁','P₂'][i]}</text></g>)}
        {translated && <g stroke="var(--ink)"><circle cx={sx(x)} cy={sy(y)} r="5" fill="none"/>
          <line x1={sx(x)} y1={sy(y)} x2={sx(x+offset)} y2={sy(y+offset)} strokeDasharray="3 4"/></g>}
        <circle cx={sx(x+offset)} cy={sy(y+offset)} r="6" fill="var(--orange)" />
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="使用哪些顶点">
        <button type="button" aria-pressed={segment} className={segment ? 'active' : ''} onClick={() => setSegment(true)}>线段</button>
        <button type="button" aria-pressed={!segment} className={!segment ? 'active' : ''} onClick={() => setSegment(false)}>三角形</button>
      </div>
      <div className="vector-controls">
        {segment ? <label>第二点权重 t <b>{fmt(t)}</b><input type="range" min="-0.5" max="1.5" step="0.01" value={t} onChange={e=>setT(Number(e.target.value))}/></label> : <>
          <label>第二点权重 α₁ <b>{fmt(b)}</b><input type="range" min="-0.5" max="1.5" step="0.01" value={b} onChange={e=>setB(Number(e.target.value))}/></label>
          <label>第三点权重 α₂ <b>{fmt(c)}</b><input type="range" min="-0.5" max="1.5" step="0.01" value={c} onChange={e=>setC(Number(e.target.value))}/></label></>}
      </div>
      <div className="vector-presets"><button type="button" aria-pressed={translated} className={translated ? 'active' : ''} onClick={()=>setTranslated(!translated)}>整体平移 (1, 1)</button></div>
      <dl className="svd-readout affine-values" aria-live="polite">
        <div><dt>顶点权重</dt><dd>({weights.slice(0, labels.length).map(fmt).join(', ')})</dd></div>
        <div><dt>组合点坐标</dt><dd>{output}</dd></div>
        <div><dt>属于{segment ? '线段' : '三角形'}（含边界）</dt><dd>{inside ? '是' : '否'}</dd></div>
      </dl>
    </div></div>
  </section>;
}

const meetingRules = [
  {label:'两人中点', a:0.5, b:0.5},
  {label:'2P − Q', a:2, b:-1},
  {label:'P + 2Q', a:1, b:2},
];

export function MeetingMapLab() {
  const [rule, setRule] = useState(0);
  const {a,b} = meetingRules[rule];
  const oldX = 2*a+4*b;
  const oldY = a+3*b;
  // New coordinate readings add (1,-1). Convert back before plotting on the old map.
  const newX = 3*a+5*b;
  const newY = 2*b;
  const actualX = newX-1;
  const actualY = newY+1;
  const mapX = (x:number) => 35+x*28;
  const mapY = (y:number) => 237-y*28;
  return <section className="svd-lab vector-lab" aria-labelledby="meeting-map-title">
    <div className="svd-lab-head"><h3 id="meeting-map-title">两张地图上的集合地点</h3>
      <p>图固定用旧地图画。空心圈标出按旧读数约定的地点，实心点标出按新读数算出的实际地点。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 406 292" role="img" aria-label={'旧规则落点 ' + point(oldX,oldY) + '，新地图的落点换回旧坐标为 ' + point(actualX,actualY)}>
        <g className="v-grid">
          {Array.from({length:13},(_,i)=><line key={i} className={i===0 ? 'v-axis' : ''} x1={mapX(i)} x2={mapX(i)} y1={mapY(-1)} y2={mapY(8)}/>)}
          {Array.from({length:10},(_,i)=>i-1).map(i=><line key={i} className={i===0 ? 'v-axis' : ''} y1={mapY(i)} y2={mapY(i)} x1={mapX(0)} x2={mapX(12)}/>)}
        </g>
        <g fontSize="14" fill="var(--ink)" textAnchor="middle">
          {[0,2,4,6,8,10,12].map(i=><text key={i} x={mapX(i)} y="282">{i}</text>)}
          {[0,2,4,6,8].map(i=><text key={i} x="14" y={mapY(i)+5}>{i}</text>)}
        </g>
        <line x1={mapX(2)} x2={mapX(4)} y1={mapY(1)} y2={mapY(3)} stroke="var(--green)" strokeWidth="2"/>
        {[[2,1],[4,3]].map(([x,y],i)=><g key={i}><circle cx={mapX(x)} cy={mapY(y)} r="4" fill="var(--green)"/>
          <text x={mapX(x)+(i===0 ? -18 : 6)} y={mapY(y)-8} fontSize="18" fill="var(--ink)">{i===0 ? 'P' : 'Q'}</text></g>)}
        {rule===1 && <line x1={mapX(oldX)} y1={mapY(oldY)} x2={mapX(2)} y2={mapY(1)} stroke="var(--green)" strokeWidth="2" strokeDasharray="5 3"/>}
        {rule===2 && <line x1={mapX(oldX)} y1={mapY(oldY)} x2={mapX(actualX)} y2={mapY(actualY)} stroke="var(--muted)" strokeWidth="2" strokeDasharray="5 3"/>}
        <circle cx={mapX(oldX)} cy={mapY(oldY)} r="8" fill="none" stroke="var(--blue)" strokeWidth="2"/>
        <circle cx={mapX(actualX)} cy={mapY(actualY)} r="4.5" fill="var(--orange)"/>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="集合地点规则">{meetingRules.map((r,i)=>
        <button key={r.label} type="button" aria-pressed={i===rule} className={i===rule ? 'active' : ''} onClick={()=>setRule(i)}>{r.label}</button>)}</div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>旧地图约定的位置</dt><dd>{point(oldX,oldY)}</dd></div>
        <div><dt>该地点应有的新坐标</dt><dd>{point(oldX+1,oldY-1)}</dd></div>
        <div><dt>用新坐标按规则算出</dt><dd>{point(newX,newY)}</dd></div>
        <div><dt>两个实际地点相差</dt><dd>{point(actualX-oldX,actualY-oldY)}</dd></div>
      </dl>
    </div></div>
  </section>;
}
