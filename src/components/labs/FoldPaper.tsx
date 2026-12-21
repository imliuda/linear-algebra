import { useState } from 'react';

const pos = (x: number, y: number) => [36+62*x, 284-62*y];
const steps = [0,1,2,3,4];
const pair = (x: number, y: number) => '(' + x + ', ' + y + ')';

export function FoldPaper() {
  const [t, setT] = useState(1);
  const [sum, setSum] = useState<number | null>(null);
  const flat = t === 2;
  const s = sum ?? 1;
  const [ax, ay] = pos(2*s, t*s);
  const [bx, by] = pos(t*s, 2*s);
  const [tx, ty] = pos(3,1);
  const [ox, oy] = pos(0,0);
  const a = pair(2*s,t*s);
  const b = pair(t*s,2*s);
  return <section className="inquiry compare" aria-labelledby="fold-title">
    <figure>
      <svg viewBox="0 0 320 320" width="320" height="320" role="img"
        aria-label={pair(s,0)+' 画到 '+a+'，'+pair(0,s)+' 画到 '+b+(sum === null ? '' : '，目标是 (3, 1)')}>
        {steps.map(i => <g key={i} fontSize="13" fill="var(--muted)">
          <path d={'M36 '+pos(0,i)[1]+'h248 M'+pos(i,0)[0]+' 284v-248'} stroke={i?'var(--line)':'var(--muted)'} />
          <text x={pos(i,0)[0]} y="304" textAnchor="middle">{i}</text>
          {i > 0 && <text x="22" y={pos(0,i)[1]+4} textAnchor="end">{i}</text>}
        </g>)}
        {flat ? <path d="M15 305L305 15" stroke="var(--blue)" strokeWidth="2" /> :
          <polygon points={[[ox,oy],[ax,ay],pos(2+t,2+t),[bx,by]].join(' ')}
            stroke="var(--green)" strokeDasharray="5 4" fill="var(--green-soft)" />}
        <line x1={ox} y1={oy} x2={ax} y2={ay} stroke="var(--green)" strokeWidth="4" />
        <line x1={ox} y1={oy} x2={bx} y2={by} stroke="var(--orange)" strokeWidth="3" strokeDasharray={flat?'6 5':undefined} />
        <circle cx={ax} cy={ay} r="8" fill="var(--green)" />
        <circle cx={bx} cy={by} r={flat?5:8} fill="var(--orange)" />
        {sum !== null && <>
          <line x1={tx} y1={ty} x2={ax} y2={ay} stroke="var(--red)" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx={tx} cy={ty} r="5" fill="var(--red)" />
          <text x={tx} y={ty+24} fill="var(--red)" fontSize="15" textAnchor="middle">目标 (3, 1)</text>
        </>}
      </svg>
      <figcaption>{pair(s,0)} → {a}<br/>{pair(0,s)} → {b}</figcaption>
    </figure>
    <div>
      <h3 id="fold-title">{sum === null ? '让两个终点靠近' : '哪一点离目标最近？'}</h3>
      {sum === null ? <>
        <label>横步的高度和竖步的宽度 t = {t}<input type="range" min="1" max="2" step=".05" value={t} onChange={e => setT(Number(e.target.value))} /></label>
        <p aria-live="polite">{flat ? '两支箭头的终点都落在 (2, 2)。整张图压成了一条直线。' : '把 t 从 1 调到 2。第一支箭头的终点往上走，第二支的终点往右走。'}</p>
        <button type="button" onClick={() => { setT(2); setSum(.5); }}>压平后，试着够到 (3, 1)</button>
      </> : <>
        <label>总步数 {s}<input type="range" min="0" max="2" step=".125" value={s} onChange={e => setSum(Number(e.target.value))} /></label>
        <p aria-live="polite">距离的平方为 <strong>{(2*s-3)**2+(2*s-1)**2}</strong>。{s === 1 ? '最短了！红线正好与蓝线垂直。' : '拖动滑块，让红色虚线尽量短。'}</p>
        <button type="button" onClick={() => {setSum(null); setT(1);}}>重新展开方格</button>
      </>}
    </div>
  </section>;
}
