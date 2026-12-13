import { useState } from 'react';
import '@/styles/inquiry.css';

type Stage = 'image' | 'nearest' | 'shortest';
type Point = [number, number];
const targets: Point[] = [[3, 1], [2, 2], [3, 0], [0, 0]];
const pair = ([x,y]: Point) => '(' + x + ', ' + y + ')';
const norm2 = ([x,y]: Point) => x*x + y*y;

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
  const rule = diagonal ? '甲 · (2s, 2s)' : '乙 · (s, 0)';
  const result = stage === 'image'
    ? exact ? '刚好命中' : possible ? '能画到，再调总和' : '目标在线外'
    : '误差平方和 ' + norm2(residual) + (best ? ' · 最小' : '');
  return <figure>
    <figcaption><strong>{rule}</strong></figcaption>
    <svg viewBox="0 0 208 208" width="100%" style={{maxWidth:300}} role="img"
      aria-label={rule+'，读数'+pair(reading)+'，目标'+pair(target)+'，'+result}>
      <g transform="translate(104 104) scale(16 -16)">
        {Array.from({length:13},(_,i)=> <path key={i} d={'M-6 '+(i-6)+'h12 M'+(i-6)+' -6v12'}
          stroke={i===6?'var(--muted)':'var(--line)'} strokeWidth=".05"/>)}
        <path d={diagonal?'M-6 -6L6 6':'M-6 0H6'} stroke="var(--green)" strokeWidth=".16"/>
        {stage!=='image' && <line x1={x} y1={y} x2={a} y2={b} stroke="var(--ink)" strokeWidth=".12" strokeDasharray=".25 .2"/>}
        <circle cx={a} cy={b} r=".49" fill="none" stroke="var(--orange)" strokeWidth=".15"/>
        <circle cx={x} cy={y} r=".29" fill="var(--blue)"/>
      </g>
    </svg>
    <div>读数 {pair(reading)}</div>
    {stage!=='image' && <div>残差 {pair(residual)}</div>}
    <strong>{result}</strong>
  </figure>;
}

export function TwoMachines({stage}: {stage: Stage}) {
  const [sum,setSum] = useState(stage==='shortest'?3:1);
  const [offset,setOffset] = useState(1);
  const [target,setTarget] = useState<Point>(stage==='shortest'?[3,0]:targets[0]);
  const input: Point = [sum/2+offset, sum/2-offset];
  const heading = stage==='image'?'同一份输入，两张输出纸':stage==='nearest'?'目标相同，两台机器该停在哪里？':'乙的读数不动，哪份输入最短？';
  return <section className="inquiry" id="two-machines" aria-labelledby="machines-title">
    <h3 id="machines-title">{heading}</h3>
    {stage!=='shortest' && <div className="choices" role="group" aria-label="选择目标">
      {targets.map(t=><button key={pair(t)} type="button" aria-pressed={pair(target)===pair(t)}
        onClick={()=>setTarget(t)}>目标 {pair(t)}</button>)}
    </div>}
    <p>每格为 1。绿线是所有可达读数，实心点是当前读数，空圈是目标 {pair(target)}。{stage!=='image' && '虚线连接当前读数与目标。'}</p>
    <div className="planes">
      <Screen diagonal sum={sum} target={target} stage={stage}/>
      <Screen diagonal={false} sum={sum} target={target} stage={stage}/>
    </div>
    <p aria-live="polite">输入 (x, y) = {pair(input)}　总和 s = {sum}
      {stage==='shortest' && '　输入长度平方 '+norm2(input)}</p>
    {stage!=='shortest' && <label>总和 s
      <input type="range" min="-3" max="3" step="0.25" value={sum} onChange={e=>setSum(+e.target.value)}/>
    </label>}
    <label>从 y 挪给 x 的份数
      <input type="range" min="-2" max="2" step="0.25" value={offset} onChange={e=>setOffset(+e.target.value)}/>
      <span>{offset}</span>
    </label>
    <div className="result" role="status">
      {stage==='image' ? '保持总和不动，试两种分法。换一个目标，哪台机器能命中？'
        : stage==='nearest' ? '先为甲找最小值，记下总和。再为乙找一次。两边可以用不同的输入。'
        : offset===0 ? '两项一样大。此时乙仍命中，输入长度平方最小。' : '只看乙。把两项调得更接近，长度平方会怎样变？'}
    </div>
  </section>;
}
