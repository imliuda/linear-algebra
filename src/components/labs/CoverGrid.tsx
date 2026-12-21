import { useRef, useState, type PointerEvent } from 'react';
import './CoverGrid.css';

type Point = [number, number];
type Basis = [Point, Point];
const presets: [string, Basis][] = [
  ['原方格', [[1, 0], [0, 1]]],
  ['甲图', [[2, 1], [1, 2]]],
  ['旋转', [[0, 1], [-1, 0]]],
  ['拉伸', [[2, 0], [0, 1]]],
  ['剪切', [[1, 0], [1, 1]]],
  ['压成直线', [[2, 2], [2, 2]]],
];
const names = ['向右一步', '向上一步'];
const colors = ['var(--green)', 'var(--orange)'];
const ticks = Array.from({ length: 19 }, (_, i) => i - 9);
const screen = ([x, y]: Point) => [240 + 48 * x, 174 - 48 * y];
const pair = (p: Point) => '(' + p.join(', ') + ')';
const snap = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v*2)/2));
const keys: Record<string, Point> = { ArrowUp: [0,.5], ArrowDown: [0,-.5], ArrowLeft: [-.5,0], ArrowRight: [.5,0] };

export function CoverGrid() {
  const [basis, setBasis] = useState<Basis>(presets[1][1]);
  const drag = useRef<{ id: number; index: number } | null>(null);
  const [u, v] = basis;
  const sum: Point = [u[0]+v[0], u[1]+v[1]];
  const flat = u[0]*v[1] === u[1]*v[0];
  const [dx, dy] = u[0] || u[1] ? u : v;
  const zero = !dx && !dy;
  const same = u[0] === v[0] && u[1] === v[1];

  function change(index: number, x: number, y: number) {
    const point: Point = [snap(x,-3,3), snap(y,-2.5,2.5)];
    setBasis(index === 0 ? [point, v] : [u, point]);
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    change(drag.current.index, (p.x-240)/48, (174-p.y)/48);
  }

  return <section className="cover-grid" aria-label="拖动两支箭头，观察线性变换">
    <div className="grid-tools">
      {presets.map(([name, value]) => <button key={name} type="button"
        aria-pressed={value.every((p,i) => p[0] === basis[i][0] && p[1] === basis[i][1])}
        onClick={() => setBasis(value)}>{name}</button>)}
    </div>
    <svg viewBox="0 0 480 300" width="480" height="300" aria-label="虚线方格是原图，实线网格是线性变换后的图"
      onPointerMove={move} onLostPointerCapture={() => {drag.current = null;}}>
      <defs>
        <pattern id="paper-lines" width="48" height="48" x="0" y="30" patternUnits="userSpaceOnUse">
          <path d="M0 48V0H48" fill="none" stroke="var(--line-strong)" strokeDasharray="2 3" />
        </pattern>
      </defs>
      <rect width="480" height="300" fill="url(#paper-lines)" />
      <path d="M0 174H480M240 0V300" stroke="var(--line-strong)" />
      {!flat && <g transform={'matrix('+[48*u[0],-48*u[1],48*v[0],-48*v[1],240,174].join(' ')+')'}>
        {ticks.map(i => <g key={i}>
          <path d={'M-10 '+i+'h20'} stroke={colors[0]} opacity=".48" vectorEffect="non-scaling-stroke" />
          <path d={'M'+i+' -10v20'} stroke={colors[1]} opacity=".48" vectorEffect="non-scaling-stroke" />
        </g>)}
        <path d="M-1.6 0V.9L-1 1.45 -.4 .9V0ZM-1.15 0V.56H-.85V0" fill="var(--green)" fillOpacity=".13"
          stroke="var(--green)" vectorEffect="non-scaling-stroke" strokeWidth="2" />
      </g>}
      {flat && !zero && <line x1={240-600*dx} y1={174+600*dy}
        x2={240+600*dx} y2={174-600*dy} stroke="var(--blue)" strokeWidth="2" />}
      <polygon points={[[240,174],screen(u),screen(sum),screen(v)].join(' ')}
        fill="var(--green)" fillOpacity=".14" stroke="var(--green)" strokeDasharray="5 4" />
      <circle cx="240" cy="174" r="4" fill="var(--ink)" />
      {basis.map((p,i) => {
        const [x,y] = screen(p);
        const length = Math.hypot(y-174,x-240);
        return <g key={i} stroke={colors[i]} fill={colors[i]} transform={'translate('+x+' '+y+')'}>
          <line x2={240-x} y2={174-y} strokeWidth="4" strokeDasharray={same && i ? '6 5' : undefined} />
          {length > 20 && <path d="M-19 -7 L-5 0 L-19 7" strokeWidth="2" transform={'rotate('+Math.atan2(174-y,x-240)*(-180/Math.PI)+')'} />}
          <circle r={same && i ? 5 : 10} stroke="var(--paper)" strokeWidth="2" />
          <circle className="grid-handle" r="19" strokeWidth="1.5" fillOpacity=".1"
            tabIndex={0} role="button" aria-label={names[i]+'变为'+pair(p)+'，用方向键移动，回车恢复甲图'}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBasis(presets[1][1]); }
              const delta = keys[e.key];
              if (delta) { e.preventDefault(); change(i, p[0]+delta[0],p[1]+delta[1]); }
            }}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return;
              drag.current = { id: e.pointerId, index: i };
              e.currentTarget.setPointerCapture(e.pointerId);
            }} />
        </g>;
      })}
    </svg>
    <div className="grid-readout" aria-live="polite">
      {basis.map((p,i) => <span key={i}>{names[i]} <b>{pair(p)}</b></span>)}
    </div>
    <p>{zero ? '两步都停在原点，整张纸只剩一个点。' : flat ? '所有点都落在同一条直线上。拖开圆点，平面就回来了。' : '拖动圆点，看一个方格和整张纸怎样一起变。'}</p>
  </section>;
}
