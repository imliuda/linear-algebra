import { useEffect, useState } from 'react';
import './TurningPathLab.css';

type Pair = [number,number];
const fmt=(x:number)=>String(+x.toFixed(5)).replace('-', '−');
const show=([x,y]:Pair)=>'('+fmt(x)+', '+fmt(y)+')';
const X=(x:number)=>114+252*x;
const Y=(y:number)=>267-252*y;
const points=(path:Pair[])=>path.map(([x,y])=>X(x)+','+Y(y)).join(' ');

function walk(theta:number,steps:number){
  const path:Pair[]=[[0,0]];
  for(let k=0;k<steps;k++){
    const [x,y]=path[k];
    const heading=theta*k/steps;
    path.push([x+Math.cos(heading)/steps,y+Math.sin(heading)/steps]);
  }
  return path;
}

// The map uses centimetres. One centimetre along the path is 100 m on the road.
function position(theta:number, fraction:number):Pair {
  if (theta === 0) return [fraction, 0];
  const a = theta * fraction;
  return [Math.sin(a) / theta, 2 * Math.sin(a / 2) ** 2 / theta];
}

function Vehicle({ at, heading }:{ at:Pair; heading:number }) {
  return <g transform={'translate('+X(at[0])+' '+Y(at[1])+') rotate('+(-heading)+')'}>
    <g fill="var(--ink)">
      <rect x="-14" y="-11" width="8" height="22" rx="2"/>
      <rect x="6" y="-11" width="8" height="22" rx="2"/>
    </g>
    <path d="M-16-9H10Q18-9 18-2V2Q18 9 10 9H-16Q-19 9-19 6V-6Q-19-9-16-9Z"
      fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.6"/>
    <path d="M-12-6H-7V6H-12ZM6-6H10L13-4V4L10 6H6Z" fill="var(--green)"/>
    <path d="M17 0H35M28-6L35 0L28 6" stroke="var(--ink)" strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle r="3.8" fill="var(--green)" stroke="var(--paper)" strokeWidth="1.4"/>
  </g>;
}

export function TurningPathLab() {
  const [degrees, turn] = useState(90);
  const [steps, divide] = useState(4);
  const [metres, setMetres] = useState(50);
  const [runFrom, setRunFrom] = useState<number | null>(null);
  const [compare, setCompare] = useState(false);
  const running = runFrom !== null;

  // Playback starts only on request. Manual stops use the same trajectory.
  useEffect(() => {
    if (runFrom === null) return;
    let start:number | undefined;
    let frame:number;
    function tick(now:number) {
      start ??= now;
      const travelled = Math.min(100, (runFrom ?? 0) + (now - start) / 60);
      setMetres(travelled);
      if (travelled === 100) setRunFrom(null);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runFrom]);

  function stopAt(distance:number) {
    setRunFrom(null);
    setMetres(distance);
  }
  function togglePlayback() {
    if (running) setRunFrom(null);
    else {
      const from = metres >= 100 ? 0 : metres;
      setMetres(from);
      setRunFrom(from);
    }
  }

  const theta = degrees * Math.PI / 180;
  const path = walk(theta, steps);
  const [px,py] = path[steps];
  const arc = Array.from({length:181}, (_,i) => position(theta, i / 180));
  const [x,y] = arc[180];
  const here = position(theta, metres / 100);
  const heading = degrees * metres / 100;
  const chord = 100 * Math.hypot(...here);
  const direction = metres === 0 || (degrees === 360 && metres === 100)
    ? '车在起点，位移为零，没有方向。'
    : '从起点指向车的虚线与正 x 轴成 '+Number((Math.atan2(here[1], here[0]) * 180 / Math.PI).toFixed(2))+'°。';
  const trip = metres.toFixed(1)+' 米，离起点 '+chord.toFixed(2)+' 米，车头转过 '+Number(heading.toFixed(1))+'°。'+direction;
  return <section className="svd-lab vector-lab turning-road" aria-labelledby="turning-path-title">
    <div className="svd-lab-head">
      <h3 id="turning-path-title">沿弯道开 100 米，离起点多远？</h3>
      <p>箭头指向车头的朝向，蓝色虚线从起点连到车上的圆点。纸上 1 厘米代表路上的 100 米。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="turning-road-map">
        <div className="turning-road-gauges" aria-live={running ? 'off' : 'polite'} aria-atomic="true">
          <span>已行驶<b>{Number(metres.toFixed(1))} 米</b></span>
          <span>离起点<b>{chord.toFixed(2)} 米</b></span>
          <span>车头已转<b>{Number(heading.toFixed(1))}°</b></span>
        </div>
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 420 320" role="img"
            aria-label={'已行驶 '+trip+'图上终点坐标以厘米计。'+(compare ? steps+' 段的终点 '+show([px,py])+'，' : '')+'连续转动的终点 '+show([x,y])}>
            {[0,0.25,0.5,0.75,1].map(t=><g key={t}>
              <line x1={X(t)} x2={X(t)} y1="15" y2="267" stroke={t ? 'var(--line-strong)' : 'var(--ink)'}/>
              <line x1="35" x2="378" y1={Y(t)} y2={Y(t)} stroke={t ? 'var(--line-strong)' : 'var(--ink)'}/>
              <text x={X(t)} y="305" textAnchor="middle" fontSize="16" fill="var(--ink)">{t}</text>
              {(t===0.5 || t===1) && <text x="29" y={Y(t)+6} textAnchor="end" fontSize="16" fill="var(--ink)">{t}</text>}
            </g>)}
            <g fontSize="17" fill="var(--ink)">
              <text x="402" y="305">x</text>
              <text x="93" y="23">y</text>
              <text x="76" y="305" textAnchor="middle">起点</text>
            </g>
            <path d={'M'+points(arc)} fill="none" stroke="var(--green)" strokeOpacity=".22" strokeWidth="6"/>
            <polyline fill="none" stroke="var(--orange)" strokeWidth="2.7" strokeDasharray="7 5"
              visibility={compare ? 'visible' : 'hidden'} points={points(path)}/>
            {compare && steps<=8 && path.slice(1,-1).map(([a,b],i)=>
              <rect x={X(a)-3} y={Y(b)-3} width="6" height="6" key={i} fill="var(--orange)"/>)}
            <polyline fill="none" stroke="var(--green)" strokeWidth="4.8" strokeLinecap="round"
              points={points(arc)} pathLength="100" strokeDasharray={metres+' 101'}/>
            <line x1={X(0)} y1={Y(0)} x2={X(here[0])} y2={Y(here[1])}
              stroke="var(--blue)" strokeWidth="2.6" strokeDasharray="3 4"/>
            <circle cx={X(0)} cy={Y(0)} r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2"/>
            <circle cx={X(x)} cy={Y(y)} r="5.5" fill="var(--green)" stroke="var(--paper)" strokeWidth="1.5"/>
            <Vehicle at={here} heading={heading}/>
            {compare && <rect x={X(px)-7} y={Y(py)-7} width="14" height="14"
              stroke="var(--orange)" fill="none" strokeWidth="2.5"/>}
          </svg>
          <div className="turning-road-key" aria-hidden="true">
            <span>已走路线</span><span>直线距离</span>{compare && <span>分段折线</span>}
          </div>
        </div>
        <p className="svd-note">{direction}</p>
        <div className="vector-presets turning-road-trip" role="group" aria-label="行驶进度">
          <button type="button" onClick={togglePlayback}>{running ? '暂停' : metres===0 || metres===100 ? '行驶' : '继续'}</button>
          {[0,25,50,75,100].map(m=><button type="button" key={m} onClick={()=>stopAt(m)}
            aria-pressed={!running && metres===m}>{m===0 ? '起点' : m===100 ? '终点' : m+' 米'}</button>)}
        </div>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>全程转角 {degrees}°<input type="range" min="0" max="360" step="1" value={degrees}
            onChange={e=>turn(Number(e.target.value))} aria-valuetext={degrees+' 度'}/></label>
        </div>
        <div className="vector-presets" role="group" aria-label="转角示例">{[0,90,180,360].map(a=>
          <button key={a} type="button" aria-pressed={a===degrees} onClick={()=>turn(a)}>{a}°</button>)}</div>
        <label className="turning-road-check">
          <input type="checkbox" checked={compare} onChange={e=>setCompare(e.target.checked)}/>
          显示全程折线，每段沿段首的车头方向走
        </label>
        <div className="vector-presets turning-road-parts" role="group" aria-label="分段数">
          {[1,2,4,8,32,128].map(n=><button key={n} type="button"
            aria-pressed={n===steps && compare} onClick={()=>{ divide(n); setCompare(true); }}>{n} 段</button>)}
        </div>
        <div className="turning-road-caption">全程在纸上的结果（厘米）</div>
        <dl className="svd-readout" aria-live="polite">
          {compare && <div style={{gridColumn:'1 / -1'}}><dt>分成 {steps} 段的终点</dt><dd>{show([px,py])}</dd></div>}
          <div style={{gridColumn:'1 / -1'}}><dt>连续转动的终点</dt><dd>{show([x,y])}</dd></div>
          {compare && <div><dt>终点间距</dt><dd>{fmt(Math.hypot(px-x,py-y))}</dd></div>}
          <div><dt>全程净位移长度</dt><dd>{fmt(Math.hypot(x,y))}</dd></div>
        </dl>
        <p className="svd-note">{degrees===360 ? '走满一圈，里程表增加 100 米，车回到起点。' : degrees===0 ?
          '全程直行，离起点的距离始终等于已走的路程。' :
          compare ? '方块是折线终点，圆点是弯道终点。两条路线的全长都等于图上的 1 厘米。' : '选取分段数，可以比较折线与弯道的终点。'}</p>
        <p className="svd-note" aria-live="polite">
          {degrees===360 ? '停车不动、绕一圈、绕两圈，终点和车头朝向相同，里程却依次是 0、100、200 米。'
            : degrees===0 ? '要从位移读出里程，还需知道全程沿一条直线向前。'
            : <>用弦长 {Number((100*Math.hypot(x,y)).toFixed(2))} 米除以 2sin({degrees/2}°)，得半径约 {Number((100/theta).toFixed(2))} 米。
              沿同一圆再走一圈，总转角为 {degrees+360}°，里程变为 {Number((100+36000/degrees).toFixed(2))} 米。终点和朝向都不变。</>}
        </p>
      </div>
    </div>
  </section>;
}
