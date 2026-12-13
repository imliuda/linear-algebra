import { useEffect, useState } from 'react';

type Point = [number, number];
const outline: Point[] = [[0,0], [1,0], [1,0.85], [0.4,0.65], [1,0.47]];
const tip: Point = [1,0];

function transform([x,y]: Point, time: number, stretchFirst: boolean): Point {
  const first = Math.min(time,1);
  const second = Math.max(time-1,0);
  const angle = (stretchFirst ? second : first)*Math.PI/2;
  const factor = 1 + (stretchFirst ? first : second);
  if (stretchFirst) x *= factor;
  const u = x*Math.cos(angle) - y*Math.sin(angle);
  return [stretchFirst ? u : factor*u, x*Math.sin(angle) + y*Math.cos(angle)];
}

const screen = ([x,y]: Point) => [110 + 66*x, 175 - 66*y];
const outlinePoints = (time: number, first: boolean) =>
  outline.map(p => screen(transform(p,time,first)).join(',')).join(' ');

export function FlagOrderLab() {
  const [stretchFirst,setStretchFirst] = useState(true);
  const [time,setTime] = useState(0);
  const [playing,setPlaying] = useState(false);
  useEffect(()=>{
    if (!playing) return;
    let frame: number;
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now-start)/1600,2);
      setTime(progress);
      if (progress<2) frame=requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);

  const mark = transform(tip,time,stretchFirst);
  const [x,y] = screen(mark);
  return <section className="svd-lab vector-lab" aria-labelledby="flag-order-title">
    <div className="svd-lab-head"><h3 id="flag-order-title">把两步的次序交换</h3>
    <p>旗杆底端的圆点原先在原点右边一格。先猜它会停在哪里，再播放两步。虚线保留了另一种次序在同一时刻的位置。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 300 220" role="img" aria-label={`旗杆底端横坐标 ${mark[0].toFixed(2)}，纵坐标 ${mark[1].toFixed(2)}`}>
        {[-1,0,1,2].map(k=><g stroke={k===0?'var(--muted)':'var(--line)'} key={k}>
          <line x1={110+k*66} x2={110+k*66} y1="18" y2="198"/>
          <line x1="18" x2="284" y1={175-k*66} y2={175-k*66}/></g>)}
        <text x="96" y="192" fontSize="13" fill="var(--ink)">O</text>
        <polyline points={outlinePoints(time,!stretchFirst)} fill="none" stroke="var(--orange)" strokeWidth="3" strokeDasharray="4 4"/>
        <polyline points={outlinePoints(time,stretchFirst)} fill="none" stroke="var(--green)" strokeWidth="3"/>
        <circle cx={x} cy={y} r="5" fill="var(--green)"/>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets">{['先拉宽，再旋转','先旋转，再拉宽'].map((label,i)=>
        <button key={label} type="button" aria-pressed={stretchFirst===(i===0)} className={stretchFirst===(i===0)?'active':''} onClick={()=>{setPlaying(false);setStretchFirst(i===0);}}>{label}</button>)}</div>
      <label>动作进度 <b>{Math.round(time*50)}%</b><input type="range" min="0" max="2" step=".01" value={time} onChange={e=>{setPlaying(false);setTime(Number(e.target.value));}}/></label>
      <div className="vector-presets"><button type="button" onClick={()=>{if (!playing) setTime(0);setPlaying(!playing);}}>{playing?'暂停':'从头播放'}</button></div>
      <p>旗杆底端的位置为 <b>({Number(mark[0].toFixed(2))}, {Number(mark[1].toFixed(2))})</b>。</p>
    </div></div>
  </section>;
}
