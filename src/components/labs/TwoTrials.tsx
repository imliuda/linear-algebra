import { useState } from 'react';
import './TwoTrials.css';

type Point = [number, number];
const pair = (p: Point) => '(' + p.join(', ') + ')';
const choices = ['(7, 8)', '(8, 7)', '还缺一个条件'];

function TrialCard({ up }: { up: boolean }) {
  const color = up ? 'var(--orange)' : 'var(--green)';
  return <div className="trial-card">
    <svg viewBox="0 0 94 90" width="94" aria-hidden="true">
      <path d="M12 10V78H80V10H12 M12 44H80 M46 10V78" fill="none" stroke="var(--line-strong)" />
      <path d={up ? 'M12 78L46 10m-12 7 12-7 2 13' : 'M12 78L80 44m-13-2 13 2-7 12'}
        fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="12" cy="78" r="3" fill="var(--ink)" />
    </svg>
    <div>
      <div className="trial-input">
        <span className="pair-swatch" aria-hidden="true">
          <span className={up ? '' : 'lit'} /><span className={up ? 'lit' : ''} />
        </span>
        {up ? '(0, 1)' : '(1, 0)'}
      </div>
      {up ? '向上一步' : '向右一步'}<br/><b>{up ? '画到 (1, 2)' : '画到 (2, 1)'}</b>
    </div>
  </div>;
}

function Comparison({ x, y, extra }: { x: number; y: number; extra: boolean }) {
  const a: Point = [2*x+y, x+2*y];
  const b: Point = [a[0], a[1]+x*y];
  const end = extra ? b : a;
  // Both machines share one origin and one scale, even for negative steps.
  const left = 150 + 10*a[0];
  const topA = 150 - 10*a[1];
  const topB = 150 - 10*b[1];
  return <figure>
    <svg viewBox="0 0 300 300" width="300" height="300" role="img" aria-label={'甲画到'+pair(a)+'，乙画到'+pair(b)}>
      <defs>
        <pattern id="trial-unit" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10V0H10" fill="none" stroke="var(--line)" />
        </pattern>
      </defs>
      <rect width="300" height="300" fill="url(#trial-unit)" />
      <path d="M0 150H300M150 0V300" stroke="var(--muted)" strokeWidth="1" />
      <path d={'M150 150l'+(20*x)+' '+(-10*x)} stroke="var(--green)" strokeWidth="3" />
      <path d={'M'+(150+20*x)+' '+(150-10*x)+'L'+left+' '+topA} stroke="var(--orange)" strokeWidth="3" />
      <line x1={left} y1={topA} x2={left} y2={topB} stroke="var(--red)" strokeWidth="2.5" strokeDasharray="4 3" />
      <circle cx={left} cy={topA} r={extra ? 4 : 6} fill="var(--blue)" />
      {x*y !== 0 && <rect x={left-(extra?5:3)} y={topB-(extra?5:3)} width={extra?10:6} height={extra?10:6} fill="var(--red)" />}
      <g fontSize="14" fontWeight="600" stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">
        <text x={left-10} y={topA+5} fill="var(--blue)" textAnchor="end">甲</text>
        <text x={left+10} y={topB+5} fill="var(--red)">乙</text>
      </g>
    </svg>
    <figcaption aria-live="polite">{extra ? '乙' : '甲'}画到 <strong>{pair(end)}</strong></figcaption>
  </figure>;
}

export function TwoTrials() {
  const [guess, setGuess] = useState('');
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const [extra, setExtra] = useState(false);
  return <section className="inquiry trials" aria-labelledby="two-trials">
    <div className="trial-cards"><TrialCard up={false} /><TrialCard up /></div>
    <h3 id="two-trials">换成开头的 (3, 2)，能断定笔尖落在哪里吗？</h3>
    <div className="choices">{choices.map(choice =>
      <button key={choice} type="button" aria-pressed={guess === choice} onClick={() => {
        setGuess(choice); setX(3); setY(2); setExtra(false);
      }}>{choice}</button>
    )}</div>
    <div role="status">
      {guess && <p>{guess === choices[2] ? '缺少的条件藏在“两步一起走”里。' :
        guess === choices[1] ? '把第一支箭头取三份，第二支取两份，的确得到 (8, 7)。可谁保证机器会这样拼？' :
        '第一张单要取三份，水平方向就走了六格。加上第二张的两份，横坐标应当是 8。可这样拼一定对吗？'}
        甲和乙都能画出上面的两张单。甲照单相加，乙还会把横、竖步数的乘积加到高度上。</p>}
    </div>
    {guess && <div className="compare">
      <Comparison x={x} y={y} extra={extra} />
      <div>
        <p>现在把两个数当作纸上的步数。负数表示反向走。</p>
        <div className="choices">
          <button type="button" aria-pressed={!extra} onClick={() => setExtra(false)}>甲 · 照单拼</button>
          <button type="button" aria-pressed={extra} onClick={() => setExtra(true)}>乙 · 高度另加 xy</button>
        </div>
        <label>向右 x = {x}<input type="range" min="-3" max="3" value={x} onChange={e => setX(Number(e.target.value))} /></label>
        <label>向上 y = {y}<input type="range" min="-2" max="2" value={y} onChange={e => setY(Number(e.target.value))} /></label>
        <p className="result" aria-live="polite">{x*y === 0 ? '两点重合了。沿任一根轴试一万次，两台机器也不会露出差别。' :
          '乙比甲'+(x*y > 0 ? '高' : '低')+Math.abs(x*y)+' 格，图上用红色虚线标出。把任一步数调到零，看看会怎样。'}</p>
        <button type="button" onClick={() => setGuess('')}>重新预测</button>
      </div>
    </div>}
  </section>;
}
