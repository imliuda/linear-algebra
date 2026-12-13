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
  const radians = angle * Math.PI / 180;
  const start: Point = [Math.cos(radians), Math.sin(radians)];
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
      <svg viewBox="0 0 316 290" role="img" aria-label={'输入 ' + coordinates(start) + '，经过 ' + steps + ' 次后终点为 ' + coordinates(tip)}>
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
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls">
        <label>输入方向 <b>{angle}°</b><input type="range" min="-180" max="180" step="1" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
        <label>连续经过装置的次数 <b>{steps}</b><input type="range" min="0" max="4" step="1" value={steps} onChange={e=>setSteps(Number(e.target.value))}/></label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>所选箭头的终点</dt><dd>{coordinates(tip)}</dd></div>
        <div><dt>所选箭头的长度</dt><dd>{format(Math.hypot(...tip))}</dd></div>
        <div><dt>这一轮全部终点离原点的最大距离</dt><dd>{format(Math.max(radiusX, radiusY))}</dd></div>
      </dl>
    </div></div>
  </section>;
}
