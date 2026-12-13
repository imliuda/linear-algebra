import { useState, type PointerEvent } from 'react';

const frames = [
  { label: '方格', dx: 0, dy: 1 },
  { label: '斜格', dx: 1, dy: 1 },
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
  const first = x - dx * y;

  function placePoint(e: PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    setX(Math.max(-1, Math.min(4, Math.round((p.x - px(0)) / 35 * 2) / 2)));
    setY(Math.max(-1, Math.min(3, Math.round((py(0) - p.y) / 35 * 2) / 2)));
  }

  return (
    <section className="svd-lab vector-lab" aria-labelledby="paper-grid-title">
      <div className="svd-lab-head">
        <h3 id="paper-grid-title">同一个点，在两张格纸上各走几格？</h3>
        <p>先切换方格和斜格，看点有没有动。再拖动点 P，或用下方滑块把它挪半格。</p>
      </div>
      <div className="vector-presets">
        {frames.map((frame, i) => <button key={frame.label} type="button" aria-pressed={frameIndex === i} className={frameIndex === i ? 'active' : ''} onClick={() => setFrameIndex(i)}>{frame.label}</button>)}
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 420 250" role="img" aria-label={`点 P 的方格坐标为 (${x}, ${y})，当前为${frames[frameIndex].label}`} style={{touchAction:'none',cursor:'crosshair'}}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); placePoint(e); }}
            onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) placePoint(e); }}>
            <defs>
              <marker id="paper-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="var(--blue)" /></marker>
            </defs>
            {dy !== 0 && gridLines.map(i => <g key={i} stroke="var(--line)">
              <line x1="0" y1={py(i)} x2="420" y2={py(i)} />
              <line x1={px(i - 6*dx)} y1={py(-6)} x2={px(i + 6*dx)} y2={py(6)} />
            </g>)}
            <line x1="0" y1={py(0)} x2="420" y2={py(0)} stroke="var(--muted)" strokeWidth={dy ? 1 : 3} />
            {dy !== 0 && <g fill="none" strokeWidth="4">
              <line x1={px(0)} y1={py(0)} x2={px(first)} y2={py(0)} stroke="var(--green)" />
              <line x1={px(first)} y1={py(0)} x2={px(x)} y2={py(y)} stroke="var(--orange)" strokeDasharray="5 3" />
            </g>}
            {(x !== 0 || y !== 0) && <line x1={px(0)} y1={py(0)} x2={px(x)} y2={py(y)} stroke="var(--blue)" strokeWidth="2" markerEnd="url(#paper-tip)" />}
            <circle cx={px(0)} cy={py(0)} r="3" fill="var(--ink)" />
            <circle cx={px(x)} cy={py(y)} r="5" fill="var(--blue)" />
            <g fontSize="14" fill="var(--ink)"><text x={px(0)-14} y={py(0)+17}>O</text><text x={px(x)+8} y={py(y)-8}>P</text></g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>P 的水平位置 <b>{x}</b><input type="range" min="-1" max="4" step="0.5" value={x} onChange={e => setX(Number(e.target.value))}/></label>
            <label>P 的竖直位置 <b>{y}</b><input type="range" min="-1" max="3" step="0.5" value={y} onChange={e => setY(Number(e.target.value))}/></label>
          </div>
          <p className="svd-note" role="status">{dy
            ? `先沿水平方向走 ${first} 格，再沿${dx ? '右上斜线' : '竖直方向'}走 ${y} 格。负数表示反向走。`
            : y === 0 ? 'P 在线上。两段都沿水平走，只要步数之和相同，就能到达同一点。' : '两段都沿水平走，拼出的箭头落在横线上，够不到 P。'}</p>
          <div className="vector-presets"><button type="button" onClick={() => {setFrameIndex(0); setX(3); setY(2);}}>回到起始图</button></div>
        </div>
      </div>
    </section>
  );
}
