import { useState } from 'react';
import '@/styles/inquiry.css';

type Stage = 'image' | 'nearest' | 'shortest';
type Point = [number, number];
const targets: Point[] = [[3, 1], [2, 2], [3, 0], [0, 0]];
const pair = ([x,y]: Point) => '(' + x + ', ' + y + ')';
const norm2 = ([x,y]: Point) => x*x + y*y;

// The two projections in §12.5 use the same scale on separate planes.
const closeUp = 'translate(65 143) scale(26 -26)';

function Grid({ zoom = false }: { zoom?: boolean }) {
  const lo = zoom ? -2 : -6;
  const hi = zoom ? 5 : 6;
  return <>{Array.from({length: hi-lo+1}, (_, i) => {
    const p = i+lo;
    return <path key={i} d={'M'+lo+' '+p+'H'+hi+' M'+p+' '+lo+'V'+hi}
      stroke={p===0?'var(--muted)':'var(--line)'} strokeWidth=".05"/>;
  })}</>;
}

function InputLine({input}: {input: Point}) {
  const [x,y] = input;
  return <figure>
    <figcaption><strong>原图 · x + y = 3</strong></figcaption>
    <svg viewBox="0 0 208 208" width="100%" style={{maxWidth:300}} role="img"
      aria-label={'输入点 '+pair(input)+' 在直线 x + y = 3 上，到原点的距离平方为 '+norm2(input)}>
      <g transform={closeUp}>
        <Grid zoom />
        <path d="M-2 5L5 -2" stroke="var(--green)" strokeWidth=".11" />
        <line x1={0} y1={0} x2={x} y2={y} stroke="var(--ink)" strokeWidth=".1" />
        {x === y && <path d="M1.25 1.25l.25 -.25 .25 .25" stroke="var(--ink)" strokeWidth=".06" fill="none" />}
        <circle cx="0" cy="0" r=".1" fill="var(--ink)"/>
        <circle cx={x} cy={y} r=".2" fill="var(--blue)"/>
      </g>
      <text x="49" y="157" fontSize="13" fill="var(--ink)">O</text>
    </svg>
    <div aria-live="polite">原来的点 {pair(input)}</div>
    <strong>输入长度平方 {norm2(input)}</strong>
  </figure>;
}

function Screen({ diagonal, sum, target, stage }: {
  diagonal: boolean; sum: number; target: Point; stage: Stage;
}) {
  const [a,b] = target;
  const reading: Point = diagonal ? [2*sum, 2*sum] : [sum, 0];
  const [x,y] = reading;
  const residual: Point = [a-x,b-y];
  const exact = norm2(residual) === 0;
  const best = diagonal ? a+b === 4*sum : a === sum;
  const possible = diagonal ? a === b : b === 0;
  const zoom = stage==='shortest';
  const rule = diagonal ? '甲图 · (2s, 2s)' : zoom ? '乙图 · (x + y, 0)' : '乙图 · (s, 0)';
  const result = stage === 'image'
    ? exact ? '刚好命中' : possible ? '能画到，再调总和' : '目标在线外'
    : '误差平方和 ' + norm2(residual) + (best ? ' · 最小' : '');
  return <figure>
    <figcaption><strong>{rule}</strong></figcaption>
    <svg viewBox="0 0 208 208" width="100%" style={{maxWidth:300}} role="img"
      aria-label={rule+'，落点'+pair(reading)+'，目标'+pair(target)+'，'+result}>
      <g transform={zoom ? closeUp : 'translate(104 104) scale(16 -16)'}>
        <Grid zoom={zoom} />
        <path d={diagonal ? 'M-6 -6L6 6' : zoom ? 'M-2 0H5' : 'M-6 0H6'} stroke="var(--green)" strokeWidth={zoom ? .11 : .16}/>
        {stage!=='image' && <line x1={x} y1={y} x2={a} y2={b} stroke="var(--ink)" strokeWidth=".12" strokeDasharray=".25 .2"/>}
        <circle cx={a} cy={b} r={zoom ? .28 : .49} fill="var(--paper)" stroke="var(--orange)" strokeWidth={zoom ? .09 : .15}/>
        <circle cx={x} cy={y} r={zoom ? .2 : .29} fill="var(--blue)"/>
      </g>
    </svg>
    <div>落点 {pair(reading)}</div>
    {stage!=='image' && <div>残差 {pair(residual)}</div>}
    <strong>{result}</strong>
  </figure>;
}

export function TwoMachines({stage}: {stage: Stage}) {
  const [sum,setSum] = useState(stage==='shortest'?3:1);
  const [offset,setOffset] = useState(1);
  const [target,setTarget] = useState<Point>(targets[0]);
  const input: Point = [sum/2+offset, sum/2-offset];
  const heading = stage==='image'?'同一个点，按两种规则重画':stage==='nearest'?'同一个目标，两幅图各能画到多近？':'乙图的落点不动，哪支输入箭头最短？';
  return <section className="inquiry" id="two-machines" aria-labelledby="machines-title">
    <h3 id="machines-title">{heading}</h3>
    {stage!=='shortest' && <div className="choices" role="group" aria-label="选择目标">
      {targets.map(t=><button key={pair(t)} type="button" aria-pressed={pair(target)===pair(t)}
        onClick={()=>setTarget(t)}>目标 {pair(t)}</button>)}
    </div>}
    {stage==='shortest'
      ? <p>拖动滑块，让左图的点沿直线移动。右图的空圈是目标 {pair(target)}，实心点是离它最近的落点。</p>
      : <p>每格为 1。甲图只能画到对角线上，乙图只能画到横轴上。实心点是当前落点，空圈是目标 {pair(target)}。{stage==='nearest' && '虚线连接落点与目标。'}</p>}
    <div className="planes">
      {stage==='shortest' ? <InputLine input={input}/> : <Screen diagonal sum={sum} target={target} stage={stage}/>}
      <Screen diagonal={false} sum={sum} target={target} stage={stage}/>
    </div>
    {stage!=='shortest' && <p aria-live="polite">输入 (x, y) = {pair(input)}　总和 s = {sum}</p>}
    {stage!=='shortest' && <label>总和 s
      <input type="range" min="-3" max="3" step="0.25" value={sum} onChange={e=>setSum(+e.target.value)}/>
    </label>}
    <label>从 y 挪给 x 的份数
      <input type="range" min="-2" max="2" step="0.25" value={offset} onChange={e=>setOffset(+e.target.value)}/>
      <span>{offset}</span>
    </label>
    {stage==='shortest' && <p aria-live="polite">输入纸上 {pair(input)}，长度平方 {input[0]**2+input[1]**2}。输出纸上 ({sum}, 0)，离目标仍有 1 格。</p>}
    <div className="result" role="status">
      {stage==='image' ? '保持总和不动，试两种分法。再换一个目标，哪幅图能画到它？'
        : stage==='nearest' ? '先在甲图找最近点，记下总和。再在乙图找一次。两边可以用不同的输入。'
        : offset===0 ? '此时左图的线段与直线垂直，输入长度平方最小。右图的落点仍在垂足上。'
        : '把 x 和 y 调得更接近，左图的线段会变长还是变短？'}
    </div>
  </section>;
}
