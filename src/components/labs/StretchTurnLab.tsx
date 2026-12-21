import { useState } from 'react';

type Point = [number, number];

function transform([x, y]: Point): Point {
  return [-2 * y, x];
}

const format = (n: number) => String(Number(n.toFixed(3))).replace('-', '−');
const coordinates = (p: Point) => '(' + p.map(format).join(', ') + ')';
const px = (x: number) => 158 + 29 * x;
const py = (y: number) => 145 - 29 * y;

export function StretchTurnLab() {
  const [angle, setAngle] = useState(90);
  const [steps, setSteps] = useState(1);
  const [grouped, setGrouped] = useState(false);
  const radians = angle * Math.PI / 180;
  const start: Point = [Math.cos(radians), Math.sin(radians)];
  const alternate: Point = [-start[0], -4 * start[1]];
  let tip = start;
  let horizontal: Point = [1, 0];
  let vertical: Point = [0, 1];
  for (let k = 0; k < steps; k += 1) {
    tip = transform(tip);
    horizontal = transform(horizontal);
    vertical = transform(vertical);
  }
  // Both transformed axes are still parallel to grid lines.
  const radiusX = Math.hypot(horizontal[0], vertical[0]);
  const radiusY = Math.hypot(horizontal[1], vertical[1]);
  return <section className="svd-lab vector-lab" aria-labelledby="stretch-turn-title">
    <div className="svd-lab-head">
      <h3 id="stretch-turn-title">第一次拉长的方向，第二次还会拉长吗？</h3>
      <p>虚线圆表示全部单位输入，实线轮廓表示它们经过所选次数后的位置。虚线从原点指向所选输入，实心端点跟着这支箭头移动。</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 316 290" role="img" aria-label={'输入 ' + coordinates(start) + '，经过 ' + steps + ' 次后终点为 ' + coordinates(tip) + (grouped ? '，若先伸两次再转两次则为 ' + coordinates(alternate) : '')}>
        {[-4,-3,-2,-1,0,1,2,3,4].map(k => <g key={k} stroke={k === 0 ? 'var(--muted)' : 'var(--line)'}>
          <line x1={px(k)} x2={px(k)} y1={py(-4.25)} y2={py(4.25)} />
          <line x1={px(-4.25)} x2={px(4.25)} y1={py(k)} y2={py(k)} />
        </g>)}
        <text x={px(4)} y={py(0)+15} fill="var(--ink)" fontSize="12">4</text>
        <text x={px(0)+5} y={py(4)-4} fill="var(--ink)" fontSize="12">4</text>
        <ellipse cx={px(0)} cy={py(0)} rx={29*radiusX} ry={29*radiusY} fill="none" stroke="var(--blue)" strokeWidth="2" />
        <circle cx={px(0)} cy={py(0)} r="29" fill="none" stroke="var(--muted)" strokeDasharray="4 3" />
        <line x1={px(0)} y1={py(0)} x2={px(start[0])} y2={py(start[1])} stroke="var(--muted)" strokeWidth="2" strokeDasharray="3 2"/>
        <line x1={px(0)} y1={py(0)} x2={px(tip[0])} y2={py(tip[1])} stroke="var(--orange)" strokeWidth="2.5"/>
        <circle cx={px(tip[0])} cy={py(tip[1])} r="4.5" fill="var(--orange)" />
        {grouped && <g fill="none" stroke="var(--ink)" strokeWidth="2">
          <line x1={px(0)} y1={py(0)} x2={px(alternate[0])} y2={py(alternate[1])} strokeDasharray="2 4" />
          <rect x={px(alternate[0])-6} y={py(alternate[1])-6} width="12" height="12" />
        </g>}
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls">
        <label>输入方向 <b>{angle}°</b><input type="range" min="-180" max="180" step="1" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
        <label>连续经过装置的次数 <b>{steps}</b><input type="range" min="0" max="4" step="1" value={steps} onChange={e=>{setGrouped(false); setSteps(Number(e.target.value));}}/></label>
      </div>
      <div className="vector-presets">
        <button type="button" aria-pressed={grouped} className={grouped ? 'active' : ''}
          onClick={()=>{setSteps(2); setGrouped(!grouped);}}>对照先伸两次再转两次</button>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>所选箭头的终点</dt><dd>{coordinates(tip)}</dd></div>
        <div><dt>所选箭头的长度</dt><dd>{format(Math.hypot(...tip))}</dd></div>
        <div><dt>这一轮全部终点离原点的最大距离</dt><dd>{format(Math.max(radiusX, radiusY))}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">{steps===0
        ? '先选一支单位箭头。每一轮都把竖直分量加倍，再逆时针转 90°。'
        : steps===1 ? '第一步把这支箭头送到 '+coordinates(tip)+'。下一步要加倍的是现在的竖直分量 '+format(tip[1])+'。'
        : steps===2 ? '两次转向使箭头反向，原来的两个分量各加倍过一次。转动输入，长度仍是 2。'
        : steps===3 ? '第三次从反向、两倍长的箭头出发。试着与第一次比较长度。'
        : '每两次反向并加倍。四次后回到原方向，所有单位输入都变为 4 倍长。'}</p>
      {grouped && <p className="svd-note" aria-live="polite">实心点每轮先伸后转。空心方框把两次伸缩都用在最初的竖直分量上，再转两次，终点为 {coordinates(alternate)}，长度为 {format(Math.hypot(...alternate))}。把输入从 90° 调到 0°，看哪支箭头始终长 2，哪支从 4 缩到 1。</p>}
    </div></div>
  </section>;
}
