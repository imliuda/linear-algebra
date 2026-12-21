import { useState } from 'react';

const fmt = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
const coords = (...values: number[]) => '(' + values.map(fmt).join(', ') + ')';

export function ScreenAxesLab() {
  const [degrees, setDegrees] = useState(0);
  const [offset, setOffset] = useState(0);
  const [side, setSide] = useState(false);
  const angle = degrees * Math.PI / 180;
  const s = Math.cos(angle), t = Math.sin(angle);
  const x = (s+t) / Math.SQRT2, y = (s-t) / Math.SQRT2;
  const a = Math.sqrt(3) * s, b = t;
  const d = offset / Math.sqrt(3);
  const target = coords(x-d, y-d, x+y+d);

  // Orthographic view in the orthonormal frame u1, u2, u3.
  const az = (side ? 65 : 28) * Math.PI / 180;
  const tilt = (side ? 16 : 34) * Math.PI / 180;
  const project = (p: number, q: number, h = 0) => [
    198 + 66 * (p*Math.cos(az)-q*Math.sin(az)),
    154 + 66 * ((p*Math.sin(az)+q*Math.cos(az))*Math.sin(tilt)-h*Math.cos(tilt)),
  ];
  const point = (p: number, q: number, h = 0) => project(p,q,h).join(',');
  const ellipse = Array.from({length: 145}, (_,i) => {
    const theta = i*Math.PI/72;
    return point(Math.sqrt(3)*Math.cos(theta),Math.sin(theta));
  }).join(' ');
  const [mx,my] = project(a,b);
  const [tx,ty] = project(a,b,offset);
  const [x1,y1] = project(2.14,0);
  const [x2,y2] = project(0,1.64);
  return (
    <section className="svd-lab vector-lab" aria-labelledby="screen-axes-title">
      <div className="svd-lab-head">
        <h3 id="screen-axes-title">两个分项和一个合计，第三根轴量什么？</h3>
        <p>实心点是按 (x, y, x+y) 算出的一行，空圈是要核对的记录。转动输入，或沿垂直于平面的 u₃ 移动目标。图中角度从输入轴 v₁ 起算。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 396 296" role="img" aria-label={'单位输入 '+coords(x,y)+'，目标 '+target+'，与可达平面的距离 '+fmt(Math.abs(offset))}>
            <polygon points={[point(-2,-1.4),point(2,-1.4),point(2,1.4),point(-2,1.4)].join(' ')}
              fill="var(--green)" fillOpacity="0.08" stroke="var(--line-strong)" />
            <g stroke="var(--muted)" strokeWidth={1.4} fill="none">
              <path d={'M'+point(-2,0)+' L'+point(2.1,0)+' M'+point(0,-1.4)+' L'+point(0,1.55)} />
              <path d={'M'+point(0,0,-1.65)+' L'+point(0,0,2)} strokeDasharray="5 4" />
            </g>
            <polyline points={ellipse} fill="none" stroke="var(--green)" strokeWidth={2.4} />
            <line x1={198} y1={154} x2={mx} y2={my} stroke="var(--green)" strokeWidth={2.6} />
            <line x1={mx} y1={my} x2={tx} y2={ty} stroke="var(--orange)" strokeWidth={3} strokeDasharray="5 3" />
            <circle cx={198} cy={154} r={3} fill="var(--ink)" />
            <circle cx={mx} cy={my} r={5} fill="var(--green)" />
            <circle cx={tx} cy={ty} r={9} stroke="var(--orange)" strokeWidth={3} fill="none" />
            <g fontSize={17} textAnchor="middle" fill="var(--ink)" stroke="var(--bg)" strokeWidth={3} paintOrder="stroke">
              <text x={x1+12} y={y1+8}>u₁</text>
              <text x={x2-10} y={y2+11}>u₂</text>
              <text x="198" y={project(0,0,2)[1]-8}>u₃</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>输入角度 <b>{degrees}°</b>
              <input type="range" min="-180" max="180" step="1" value={degrees} onChange={e=>setDegrees(e.target.valueAsNumber)} />
            </label>
            <label>目标沿 u₃ 的位移 <b>{fmt(offset)}</b>
              <input type="range" min="-1" max="1" step="0.1" value={offset} onChange={e=>setOffset(e.target.valueAsNumber)} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={()=>setDegrees(0)}>沿 v₁</button>
            <button type="button" onClick={()=>setDegrees(90)}>沿 v₂</button>
            <button type="button" onClick={()=>setOffset(0)}>目标回到平面</button>
            <button type="button" aria-pressed={side} className={side?'active':''} onClick={()=>setSide(!side)}>换个视角</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>分项 (x, y)</dt><dd>{coords(x,y)}</dd></div>
            <div><dt>输出长度</dt><dd>{fmt(Math.hypot(a,b))}</dd></div>
            <div style={{gridColumn:'1 / -1'}}><dt>目标记录（第一项、第二项、合计）</dt><dd>{target}</dd></div>
            <div style={{gridColumn:'1 / -1'}}><dt>目标在 u₁、u₂、u₃ 上的坐标</dt><dd>{coords(a,b,offset)}</dd></div>
            <div style={{gridColumn:'1 / -1'}}><dt>目标经 Mᵀ 回传的两项</dt><dd>{coords(2*x+y,x+2*y)}</dd></div>
          </dl>
          <p className="svd-note">{offset===0?'此时目标就在平面内，第三格等于前两格之和。':
            '目标到平面的距离为 '+fmt(Math.abs(offset))+'。所有合格记录在 u₃ 上的坐标都为零。'} 回传时把第三格分别加到前两格。只动 u₃，回传不变。数值显示到小数点后三位。</p>
        </div>
      </div>
    </section>
  );
}
