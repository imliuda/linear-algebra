import { useState } from 'react';

function fmt(x: number) {
  return Number(x.toFixed(2)).toString().replace('-', '−');
}

const point = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const vertices = [[0, 0], [2, 0], [0, 2]];

export function AffineLab() {
  const [segment, setSegment] = useState(false);
  const [translated, setTranslated] = useState(false);
  const [showOmitted, setShowOmitted] = useState(false);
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
  const original = point(x,y);
  const output = point(x+offset, y+offset);
  // P₀ starts at (0,0). Omitting it removes its share of the translation.
  const partialOffset = offset * (second + third);
  const omittedX = x + partialOffset;
  const omittedY = y + partialOffset;
  const omitted = point(omittedX, omittedY);
  const sameResult = Math.abs(weights[0]) < 1e-9;
  const low = showOmitted ? Math.min(-1, Math.floor(Math.min(omittedX,omittedY))) : -1;
  const high = showOmitted ? Math.max(4, Math.ceil(Math.max(omittedX,omittedY))) : 4;
  const ticks = Array.from({length:high-low+1}, (_,i) => low+i);
  const unit = 285/(high-low);
  const sx = (u: number) => 37 + unit*(u-low);
  const sy = (v: number) => 309 - unit*(v-low);
  const labels = segment ? vertices.slice(0, 2) : vertices;
  const shape = labels.map(([u,v]) => sx(u+offset) + ',' + sy(v+offset)).join(' ');
  const description = translated ? '原位置 ' + original + '，完整结果 ' + output : '当前组合点 ' + output;
  const comparison = sameResult
    ? '第一点的权重为 0，叉号与实心点重合。'
    : omitted === original
      ? '保留的权重之和为 0，叉号停在原位置。'
      : '补回第一项，横、纵坐标各' + (weights[0] > 0 ? '增加 ' : '减少 ') + fmt(Math.abs(weights[0])) + '，就从叉号回到实心点。';

  return <section className="svd-lab vector-lab" aria-labelledby="affine-lab-title">
    <div className="svd-lab-head"><h3 id="affine-lab-title">从权重读出位置</h3>
      <p>试把各顶点向右、向上各移一格。若漏算第一点 P₀ 的贡献，组合点会落在哪里？</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 370 333" role="img" aria-label={description +
        (inside ? '，在所选顶点的凸包内（含边界）' : '，在所选顶点的凸包外') +
        (showOmitted ? '。叉号表示漏掉第一项的结果 ' + omitted : '')}>
        <g className="v-grid">{ticks.map(i => <g key={i}>
          <line className={i===0 ? 'v-axis' : ''} x1={sx(i)} x2={sx(i)} y1={sy(low)+9} y2={sy(high)-9}/>
          <line className={i===0 ? 'v-axis' : ''} y1={sy(i)} y2={sy(i)} x1={sx(low)-9} x2={sx(high)+9}/>
        </g>)}</g>
        <g fill="var(--muted)" fontSize="14">
          {ticks.filter(i=>i!==0).map(i => <g key={i}><text x={sx(i)} y={sy(0)+15} textAnchor="middle">{i}</text><text x={sx(0)-8} y={sy(i)+4} textAnchor="end">{i}</text></g>)}
        </g>
        {segment ? <polyline points={shape} fill="none" stroke="var(--green)" strokeWidth="3"/> :
          <polygon points={shape} fill="var(--green)" fillOpacity=".12" stroke="var(--green)" strokeWidth="2"/>}
        {labels.map(([u,v],i) => <g key={i}><circle cx={sx(u+offset)} cy={sy(v+offset)} r="4" fill="var(--green)"/>
          <text x={sx(u+offset)+6} y={sy(v+offset)-6} fill="var(--green)" fontSize="16">{['P₀','P₁','P₂'][i]}</text></g>)}
        {translated && <g stroke="var(--ink)"><circle cx={sx(x)} cy={sy(y)} r="7" fill="none" strokeWidth="1.8"/>
          <line x1={sx(x)} y1={sy(y)} x2={sx(x+offset)} y2={sy(y+offset)} strokeDasharray="3 4"/></g>}
        <circle cx={sx(x+offset)} cy={sy(y+offset)} r="6" fill="var(--orange)" />
        {showOmitted && <g data-omitted="" transform={'translate('+sx(omittedX)+','+sy(omittedY)+')'} strokeLinecap="round">
          <path d="M-7 -7L7 7M-7 7L7 -7" strokeWidth="5" stroke="var(--paper)"/>
          <path d="M-7 -7L7 7M-7 7L7 -7" strokeWidth="2.5" stroke="var(--blue)"/>
        </g>}
      </svg>
      {translated && <div className="svd-note">○ 原位置　● 完整结果{showOmitted && '　× 漏掉第一项'}</div>}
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
      <div className="vector-presets">
        <button type="button" aria-pressed={translated} className={translated ? 'active' : ''} onClick={()=>{
          setTranslated(!translated);
          setShowOmitted(false);
        }}>整体平移 (1, 1)</button>
        {translated && <button type="button" aria-pressed={showOmitted} className={showOmitted ? 'active' : ''} onClick={()=>setShowOmitted(!showOmitted)}>显示漏项结果</button>}
      </div>
      <dl className="svd-readout affine-values" aria-live="polite">
        <div><dt>顶点权重</dt><dd>({weights.slice(0, labels.length).map(fmt).join(', ')})</dd></div>
        <div><dt>{showOmitted ? '○ 原位置' : translated ? '● 完整结果' : '组合点坐标'}</dt><dd>{showOmitted ? original : output}</dd></div>
        <div><dt>实心点{segment ? '在线段上' : '在三角形内'}（含边界）</dt><dd>{inside ? '是' : '否'}</dd></div>
        {showOmitted && <>
          <div><dt>● 完整结果</dt><dd>{output}</dd></div>
          <div><dt>× 漏掉第一项</dt><dd>{omitted}</dd></div>
        </>}
      </dl>
      {showOmitted && <p className="svd-note" role="status">{comparison}</p>}
    </div></div>
  </section>;
}

const meetingRules = [
  {label:'路口中点', a:0.5, b:0.5},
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
      <p>空心圈标出用旧图算出的地点。把新图算出的地点换回旧图，画成实心点。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 406 292" role="img" aria-label={'旧图算出的地点 ' + point(oldX,oldY) + '，新图算出的地点换回旧图为 ' + point(actualX,actualY)}>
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
        <div><dt>旧图算出的地点</dt><dd>{point(oldX,oldY)}</dd></div>
        <div><dt>该地点在新图上</dt><dd>{point(oldX+1,oldY-1)}</dd></div>
        <div><dt>新图算出的地点</dt><dd>{point(newX,newY)}</dd></div>
        <div><dt>从空心圈到实心点的位移</dt><dd>{point(actualX-oldX,actualY-oldY)}</dd></div>
      </dl>
      <p className="svd-note" role="status">换回旧图时，{point(newX,newY)} − (1, −1) = {point(actualX,actualY)}。{a+b === 1 ? '两个标记重合。' : '实心点在空心圈右方两格、下方两格。'}</p>
    </div></div>
  </section>;
}
