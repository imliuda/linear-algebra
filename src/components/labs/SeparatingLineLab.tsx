import { useState } from 'react';

const targets = [
  { name: '斜边外', x: 4, y: 2 }, { name: '顶点外', x: 6, y: 0 },
  { name: '边上', x: 3, y: 1 }, { name: '内部', x: 2, y: 1 },
];
const ticks = [0, 1, 2, 3, 4, 5, 6];
const px = (x: number) => 70 + 44 * x;
const py = (y: number) => 230 - 44 * y;
const fmt = (x: number) => (Math.abs(x) < 0.0005 ? 0 : x).toFixed(3);

export function SeparatingLineLab() {
  const [angle, setAngle] = useState(0);
  const [targetIndex, setTargetIndex] = useState(0);
  const target = targets[targetIndex];
  const nx = Math.cos(angle * Math.PI / 180);
  const ny = Math.sin(angle * Math.PI / 180);
  const support = Math.max(0, 4 * nx, 4 * ny);
  const reading = nx * target.x + ny * target.y;
  const gap = reading - support;
  const separate = gap > 1e-9;
  const verdict = separate ? '可以严格分离' : Math.abs(gap) < 1e-9 ? '目标落在支撑线上' : '这个方向无法排除目标';

  // For a unit normal n, the point b*n lies on the line, and (-ny,nx) runs along it.
  function line(b: number, dashed = false) {
    return <line x1={px(b*nx - 12*ny)} y1={py(b*ny + 12*nx)}
      x2={px(b*nx + 12*ny)} y2={py(b*ny - 12*nx)}
      stroke={dashed ? 'var(--orange)' : 'var(--ink)'} strokeWidth="2" strokeDasharray={dashed ? '6 4' : undefined}/>;
  }
  return <section className="svd-lab vector-lab" aria-labelledby="separating-line-title">
    <div className="svd-lab-head"><h3 id="separating-line-title">支撑线与目标的投影差</h3>
      <p>三角形是能配出的全部方案，圆点是客户的要求。实线经过投影读数最大的点。若目标读数更大，虚线平分这段间隔。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 388 294" role="img" aria-label={'目标 ('+target.x+', '+target.y+')，法向角 '+angle+' 度，'+verdict}>
        <defs><clipPath id="separator-frame"><rect x="8" y="8" width="369" height="257"/></clipPath></defs>
        <g clipPath="url(#separator-frame)">
          {ticks.map(t => <line key={'x'+t} x1={px(t)} x2={px(t)} y1="8" y2="265" stroke="var(--line)"/>)}
          {ticks.slice(0,6).map(t => <line key={'y'+t} y1={py(t)} y2={py(t)} x1="8" x2="377" stroke="var(--line)"/>)}
          <polygon points={[[0,0],[4,0],[0,4]].map(([x,y])=>px(x)+','+py(y)).join(' ')}
            fill="var(--green)" fillOpacity=".15" stroke="var(--green)" strokeWidth="2"/>
          {line(support)}
          {separate && line((reading+support)/2, true)}
          <circle cx={px(target.x)} cy={py(target.y)} r="5" fill="var(--orange)" stroke="var(--ink)"/>
          <text x={px(target.x)+(target.x===6?-10:11)} textAnchor={target.x===6?'end':'start'} y={py(target.y)-10} fill="var(--ink)" fontSize="16">({target.x}, {target.y})</text>
        </g>
        {[0,2,4,6].map(t=><text key={t} x={px(t)} y="283" textAnchor="middle" fill="var(--muted)" fontSize="15">{t}</text>)}
        {[0,2,4].map(t=><text key={t} x="10" y={py(t)-4} fill="var(--muted)" fontSize="15">{t}</text>)}
      </svg></div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="客户的目标点">
        {targets.map((item,i)=><button type="button" key={item.name} aria-pressed={i===targetIndex}
          className={i===targetIndex ? 'active' : ''} onClick={()=>setTargetIndex(i)}>{item.name}</button>)}
      </div>
      <div className="vector-controls"><label>法向角（从正横轴逆时针）<b>{angle}°</b>
        <input type="range" min="-180" max="180" step="1" value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
      </label></div>
      <div className="vector-presets" role="group" aria-label="常用法向角">
        {[0,45,90].map(v=><button key={v} type="button" aria-pressed={angle===v} className={angle===v?'active':''} onClick={()=>setAngle(v)}>{v}°</button>)}
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>三角形的最大读数</dt><dd>{fmt(support)}</dd></div>
        <div><dt>目标读数</dt><dd>{fmt(reading)}</dd></div>
        <div><dt>目标读数减最大读数</dt><dd>{fmt(gap)}</dd></div>
        <div><dt>判定</dt><dd>{verdict}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">{separate ? '虚线把整块三角形和目标严格分在两侧。' : Math.abs(gap)<1e-9 ?
        '读数相等。目标还可能落在这条线的延长部分，须再查另外的限制。' : '没有超出这个方向的上界。请换一个方向或直接求配比。'}</p>
    </div></div>
  </section>;
}
