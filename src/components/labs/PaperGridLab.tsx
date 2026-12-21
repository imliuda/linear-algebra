import { useState, type PointerEvent } from 'react';
import './intro-labs.css';

const frames = [
  { label: '正方格', dx: 0, dy: 1 },
  { label: '斜格', dx: 1, dy: 1 },
  { label: '抽走格纸', dx: 0, dy: 1 },
  { label: '压平', dx: 1, dy: 0 },
];
const gridLines = Array.from({ length: 31 }, (_, i) => i - 15);
const px = (x: number) => 202 + x * 35;
const py = (y: number) => 172 - y * 35;

export function PaperGridLab() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const { dx, dy } = frames[frameIndex];
  const [second, setSecond] = useState(1);
  const [keepSteps, setKeepSteps] = useState(false);
  const bare = frameIndex === 2;
  const compare = frameIndex === 1 && keepSteps;
  // P stays fixed. The copied square-grid instruction ends at Q.
  const tip = compare ? x+y : x;
  const width = 474;
  const first = dy ? x - dx*y : x - second;
  const turnX = compare ? x : first;
  const note = compare ? `在斜格上照抄 (${x}, ${y})。` + (y === 0
      ? '没有走斜步，终点仍是 P。'
      : `按正方格读数，终点 Q 在 (${tip}, ${y})，比 P 偏${y > 0 ? '右' : '左'} ${Math.abs(y)} 格。`)
    : bare ? 'O 和 P 的位置都没变。抽走格纸，还能看出每一步有多长、朝哪边走吗？'
    : dy ? `在${frames[frameIndex].label}上，P 的坐标是 (${first}, ${y})。横步取 ${first} 份，${dx ? '斜步' : '竖步'}取 ${y} 份。` + (first < 0 || y < 0 ? '负数表示反向走。' : '')
    : y !== 0 ? '两种步子都沿着横线走，够不到点 P。把竖直位置调到 0，再看看。'
    : '记录一是 ('+x+', 0)，记录二是 ('+first+', '+second+')。'+(second === 0 ? '两份暂时相同，试着改动第二栏。' : '两栏加起来一样，终点就是同一个 P。');

  function placePoint(e: PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    setX(Math.max(-1, Math.min(4, Math.round((p.x - px(0)) / 35 * 2) / 2)));
    setY(Math.max(-1, Math.min(3, Math.round((py(0) - p.y) / 35 * 2) / 2)));
  }

  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="paper-grid-title">
      <div className="svd-lab-head">
        <h3 id="paper-grid-title">同一个点，在两张格纸上各走几格？</h3>
        <p>实线表示横步，虚线表示第二种步子。换成斜格，试试照抄原步数，还能走到 P 吗？可以拖动 P，滑块始终按正方格标位置。</p>
      </div>
      <div className="vector-presets">
        {frames.map((frame, i) => <button key={frame.label} type="button" aria-pressed={frameIndex === i} onClick={() => { setFrameIndex(i); setSecond(1); setKeepSteps(false); }}>{frame.label}</button>)}
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${width} 250`} role="img" aria-label={`点 P 的方格坐标为 (${x}, ${y})，当前为${frames[frameIndex].label}。${note}`} style={{touchAction:'none',cursor:'crosshair'}}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); placePoint(e); }}
            onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) placePoint(e); }}>
            <defs>
              <marker id="paper-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="var(--blue)" /></marker>
            </defs>
            {!bare && dy !== 0 && gridLines.map(i => <g key={i} stroke="var(--line)">
              <line x1="0" y1={py(i)} x2={width} y2={py(i)} />
              <line x1={px(i - 6*dx)} y1={py(-6)} x2={px(i + 6*dx)} y2={py(6)} />
            </g>)}
            {!bare && <line x1="0" y1={py(0)} x2={width} y2={py(0)} stroke="var(--muted)" strokeWidth={dy ? 1 : 3} />}
            {!bare && dy !== 0 && <g fill="none" strokeWidth="4">
              <line x1={px(0)} y1={py(0)} x2={px(turnX)} y2={py(0)} stroke="var(--green)" />
              <line x1={px(turnX)} y1={py(0)} x2={px(tip)} y2={py(y)} stroke="var(--orange)" strokeDasharray="5 3" />
            </g>}
            {(x !== 0 || y !== 0) && <line x1={px(0)} y1={py(0)} x2={px(x)} y2={py(y)} stroke="var(--blue)" strokeWidth="2" markerEnd="url(#paper-tip)" />}
            {!dy && !y && <g>
              <path d={'M'+px(0)+' '+(py(0)-9)+'H'+px(turnX)} stroke="var(--green)" strokeWidth="3" />
              <path d={'M'+px(turnX)+' '+(py(0)-9)+'V'+(py(0)-18)+'H'+px(x)} stroke="var(--orange)" strokeWidth="3" strokeDasharray="5 3" fill="none" />
              <circle cx={px(turnX)} cy={py(0)-9} r="4" fill="var(--green)" />
            </g>}
            {compare && y!==0 && <g>
              <path d={'M'+px(x)+' '+py(y)+'H'+px(tip)} stroke="var(--muted)" strokeWidth="1.7" strokeDasharray="2 4"/>
              <rect x={px(tip)-4.5} y={py(y)-4.5} width="9" height="9" fill="var(--orange)"/>
              <text x={px(tip)+7} y={py(y)+18} fill="var(--ink)" fontSize="16">Q</text>
            </g>}
            <circle cx={px(0)} cy={py(0)} r="3" fill="var(--ink)" />
            <circle cx={px(x)} cy={py(y)} r="5" fill="var(--blue)" />
            <g fontSize="14" fill="var(--ink)"><text x={px(0)-14} y={py(0)+17}>O</text><text x={px(x)+8} y={py(y)-8}>P</text></g>
          </svg>
        </div>
        <div className="svd-panel">
          {frameIndex===1 && <div className="vector-presets" role="group" aria-label="换成斜格后">
            <button type="button" aria-pressed={!keepSteps} onClick={()=>setKeepSteps(false)}>走到 P</button>
            <button type="button" aria-pressed={keepSteps} onClick={()=>setKeepSteps(true)}>照抄原步数</button>
          </div>}
          {!bare && <div className="vector-controls">
            <label>正方格上 P 的水平位置 <b>{x}</b><input type="range" min="-1" max="4" step="0.5" value={x} onChange={e => setX(Number(e.target.value))}/></label>
            <label>正方格上 P 的竖直位置 <b>{y}</b><input type="range" min="-1" max="3" step="0.5" value={y} onChange={e => setY(Number(e.target.value))}/></label>
          </div>}
          {!dy && <div className="vector-controls">{y === 0
            ? <label>第二栏的步数 <b>{second}</b><input type="range" min="-1" max="3" step=".5" value={second} onChange={e => setSecond(Number(e.target.value))} /></label>
            : <div className="vector-presets"><button type="button" onClick={() => setY(0)}>把 P 放到横线上</button></div>}</div>}
          <div className="vector-presets"><button type="button" onClick={() => {setFrameIndex(0); setX(3); setY(2); setSecond(1); setKeepSteps(false);}}>回到起始图</button></div>
          <p className="svd-note feedback" role="status">{note}</p>
        </div>
      </div>
    </section>
  );
}
