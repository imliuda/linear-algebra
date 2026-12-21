import { useState, type PointerEvent } from 'react';
import '@/styles/inquiry.css';

const tasks = [
  ['压平', '拖动 t，让两支箭头落在同一条直线上。还有第二个位置吗？'],
  ['重合', '空心圈标出 (1, 0) 重画后的位置。另找一个点，让它重画后也落进圈里。'],
  ['落空', '三个目标中，哪一个无论怎样选原来的点都画不到？'],
  ['最近', '目标空圈在 (3, 1)。沿对角线拖动实心点，让连向空圈的虚线尽量短。'],
  ['拆解', '把整张纸的变化拆成三步。试试 t 超过 2 时，哪一步负责翻面？'],
  ['误差', '让 t 靠近 2。给读数加上同样长的误差，沿哪一个方向最难恢复？'],
];
const ticks = [-2, -1, 0, 1, 2];
const fmt = (n: number) => Number(n.toFixed(6));
const pair = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
const targets = [[2,2], [3,1], [-1,-1]];

export function MapInvestigation({ start = 0, through = 5 }: { start?: number; through?: number }) {
  const [task, setTask] = useState(start);
  const [parameter, setParameter] = useState(start === 5 ? 1.9 : 1);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [choice, setChoice] = useState(-1);
  const [position, setPosition] = useState(0);
  const [step, setStep] = useState(3);
  const [difference, setDifference] = useState(false);
  const t = task >= 1 && task <= 3 ? 2 : parameter;
  const det = 4 - t*t;
  const p = 2*x + t*y;
  const q = t*x + 2*y;
  let target = targets[choice];
  if (task === 1) target = targets[0];
  if (task === 3) target = targets[1];
  const error = (3-position)**2 + (1-position)**2;
  const gain = difference ? 2-t : 2+t;
  const weak = Math.abs(2-t);
  const strong = 2+t;

  function chooseTask(index: number) {
    setTask(index);
    setParameter(index === 5 ? 1.9 : 1);
    setX(0);
    setY(0);
    setChoice(-1);
    setPosition(0);
    setDifference(false);
    setStep(3);
  }

  // The fixed orthogonal frame has columns (1,1) and (-1,1), normalized.
  function transform(a: number, b: number) {
    if (task === 4 && step < 3) {
      if (step === 0) return [a,b];
      const u = (a+b) / Math.SQRT2;
      const v = (b-a) / Math.SQRT2;
      return step === 1 ? [u,v] : [strong*u,weak*v];
    }
    return [2*a+t*b, t*a+2*b];
  }
  function coords(a: number, b: number) {
    return transform(a,b).map(fmt).join(',');
  }
  function moveOnLine(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const mouse = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const value = (mouse.x - mouse.y) / 2;
    setPosition(Math.max(-2, Math.min(4, Math.round(value*10)/10)));
  }
  const scale = task === 1 ? 8.6 : 6;
  const radius = scale / 25;
  const circle = Array.from({length: 121}, (_, i) => {
    const angle = i*Math.PI/60;
    return coords(Math.cos(angle), Math.sin(angle));
  });
  return <section className="inquiry" aria-labelledby="investigation-title" id="investigation">
    <h3 id="investigation-title">重画方格图 · (x, y) → (2x + ty, tx + 2y)</h3>
    {through > 0 && <div className="choices">{tasks.slice(0, through+1).map(([label],i) =>
      <button key={label} type="button" aria-pressed={task === i} onClick={() => chooseTask(i)}>{label}</button>
    )}</div>}
    <p>{tasks[task][1]}</p>
    <svg viewBox={[-scale,-scale,2*scale,2*scale].join(' ')} width="360" role="img"
      aria-label={'参数 ' + t + '，' + tasks[task][0] + '实验。' + (det === 0 ? '输出都在同一条直线上。' : '两支箭头张成平面。')}
      style={task === 3 ? {touchAction:'none', cursor:'crosshair'} : undefined}
      onPointerDown={e => {
        if (task !== 3) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveOnLine(e);
      }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) moveOnLine(e); }}>
      <g transform="scale(1 -1)" fill="none" strokeWidth={radius/6}>
        <path d="M-8 0H8 M0 -8V8" stroke="var(--line-strong)" />
        {ticks.map(i => <g key={i} stroke="var(--line-strong)">
          <polyline points={coords(i,-2)+' '+coords(i,2)} />
          <polyline points={coords(-2,i)+' '+coords(2,i)} />
        </g>)}
        {det === 0 && <line x1="-6" y1={t > 0 ? -6 : 6} x2="6" y2={t > 0 ? 6 : -6} stroke="var(--muted)" />}
        {(task === 0 || task >= 4) && <polyline points={circle.join(' ')} stroke="var(--blue)" strokeWidth={radius/3} />}
        {[[1,0],[0,1]].map(([a,b],i) => {
          const [u,v] = transform(a,b);
          const color = i ? 'var(--orange)' : 'var(--green)';
          return <g key={i} stroke={color}>
            <line x1="0" y1="0" x2={u} y2={v} strokeWidth={radius*.52} strokeDasharray={i ? '0.22 0.12' : undefined} />
            <circle cx={u} cy={v} r={radius*(i ? 1.2 : .7)} fill={i ? 'none' : color} strokeWidth={radius/3} />
          </g>;
        })}
        {task === 3 && <line x1="3" y1="1" x2={position} y2={position} stroke="var(--red)" strokeDasharray=".15 .1" />}
        {target && <circle cx={target[0]} cy={target[1]} r={radius*1.6} stroke="var(--red)" strokeWidth={radius/3} />}
        {(task === 1 || task === 3) && <circle cx={task === 1 ? p : position} cy={task === 1 ? q : position} r={radius} fill="var(--blue)" />}
      </g>
    </svg>
    {task === 4 && <div className="choices">{['原图','换到斜轴','分别伸缩','送回纸面'].map((name,i) =>
      <button key={name} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>{name}</button>
    )}</div>}
    {(task === 0 || task >= 4) && <>
      <label>参数 t = {t}<input type="range" min={task === 0 ? -3 : 0} max="3" step={task === 5 ? .001 : .1} value={t} onChange={e => setParameter(Number(e.target.value))} /></label>
      <div className="choices">{(task === 5 ? [1,1.9,1.999,2,2.001] : [0,1,2,3]).map(value =>
        <button type="button" key={value} aria-pressed={t===value} onClick={() => setParameter(value)}>t = {value}</button>
      )}</div>
      <p>实心点和空心圈分别跟着向右、向上的单位步走。实线轮廓标出单位圆的去向。</p>
    </>}
    {task === 0 && <p className="result" role="status">两步分别到 {pair(2,t)}、{pair(t,2)}。
      {det === 0 ? (t === 2 ? '两步重合，落点只取决于和 x + y。' : '两步正好相反，落点只取决于差 x − y。') : '两步还能围出一块有面积的平行四边形。'}</p>}
    {task >= 1 && task <= 3 && <p>固定 t = 2，每个输入都变成 (2x + 2y, 2x + 2y)。</p>}
    {task === 1 && <>
      <label>横步数 x = {x}<input type="range" min="-1" max="2" step=".25" value={x} onChange={e => setX(Number(e.target.value))}/></label>
      <label>竖步数 y = {y}<input type="range" min="-1" max="2" step=".25" value={y} onChange={e => setY(Number(e.target.value))}/></label>
      <p role="status">输出 {pair(p,q)}。{p !== 2 ? '横、竖步数之和为 ' + (x+y) + '，目标是 1。' : x===1 ? '这就是原来的点，试试别的位置。' : '找到了。如果 x 再增加一点，y 要怎样改？'}</p>
    </>}
    {task === 2 && <>
      <div className="choices">{targets.map(([a,b],i) => <button type="button" key={i} aria-pressed={choice === i} onClick={() => setChoice(i)}>{pair(a,b)}</button>)}</div>
      <p role="status">{choice >= 0 && (choice === 1 ? '重画后的两个坐标必相等，这个目标的两个坐标却相差 2。' : '试试输入 ' + pair(target[0]/2,0) + '，正好能画到。')}</p>
    </>}
    {task === 3 && <>
      <label>落点的横坐标 = {position}<input type="range" min="-2" max="4" step=".1" value={position} onChange={e => setPosition(Number(e.target.value))}/></label>
      <p role="status">输出 {pair(position,position)}，平方误差 {fmt(error)}。{position === 2 ? '再动就远了。剩下的 (1, −1) 与整条线垂直。' : '连向目标的虚线还能缩短。试着让它与可达直线成直角。'}</p>
    </>}
    {task === 4 && <>
      <p role="status">{[
        '从横、竖两个单位步出发，先看圆。',
        '把输入改写成沿 (1, 1) 与 (−1, 1) 两条单位斜轴的分量。圆仍是圆。',
        '横向乘 ' + fmt(strong) + '，纵向乘 ' + fmt(weak) + '。两个倍率都非负。',
        (t > 2 ? '先把第二轴翻向，再' : '') + '把两根轴转回纸面。竖直单位步的终点是 ' + pair(t,2) + '。',
      ][step]} 每一步都用同一把尺子。</p>
      <details open><summary>对照这张图上的量</summary>
        <p>两列 {pair(2,t)} 与 {pair(t,2)}，有向面积倍率 {fmt(det)}，秩 {det === 0 ? 1 : 2}。
        沿和、差方向的特征值分别为 {fmt(strong)}、{fmt(2-t)}，奇异值为 {fmt(strong)}、{fmt(weak)}。</p>
        <p>{det === 0 ? '差方向进了核。目标的两个坐标相等时有无穷多解，否则无解。' : '核只含零，每一份输出都能唯一倒推。'} 条件数 {weak === 0 ? '∞' : fmt(strong/weak)}。</p>
      </details>
    </>}
    {task === 5 && <>
      <div className="choices">{['沿和方向','沿差方向'].map((label,i) =>
        <button key={label} type="button" aria-pressed={difference === Boolean(i)} onClick={() => setDifference(Boolean(i))}>{label}</button>
      )}</div>
      <p className="result" role="status">读数误差的长度固定为 0.001。{gain === 0 ?
        '误差把读数推到了可达直线之外，找不到精确解。' :
        '沿这个方向倒推，输入分量的误差为 ' + fmt(.001 / Math.abs(gain)) + '。'}
        {weak === 0 ? '原来的差分量已经无法确定。' : '相对误差的最坏放大倍数为 ' + fmt(strong/weak) + '。'}</p>
    </>}
    <button type="button" onClick={() => chooseTask(task)}>本题重来</button>
  </section>;
}
