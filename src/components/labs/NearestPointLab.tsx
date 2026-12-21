import { useState } from 'react';

const marks = [[3,4], [5,3], [3,8]];
const fmt = (n: number) => String(Number(n.toFixed(3))).replace('-', '−');
const pair = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';

export function NearestPointLab({ intro = false, compare = false }: { intro?: boolean; compare?: boolean }) {
  const [z, setZ] = useState(compare ? 2.2 : 2);
  const [selected, select] = useState(0);
  const [bx, by] = marks[selected];
  const foot = (bx + 2 * by) / 5;
  const limit = compare ? 8 : 6;
  const ticks = Array.from({length: limit+1}, (_, i) => i);
  const sx = (x: number) => 36 + 252 * x / limit;
  const sy = (y: number) => 288 - 252 * y / limit;
  const labelRight = z < 0.45 || by === 8;
  const rx = bx - z, ry = by - 2 * z;
  const dot = rx + 2 * ry;
  const perpendicular = Math.abs(dot) < 1e-8;
  const length2 = rx * rx + ry * ry;
  const change = pair(rx, ry);
  const point = pair(z, 2 * z);
  const mark = pair(bx, by);
  return (
    <section className="svd-lab vector-lab" aria-labelledby="nearest-title">
      <div className="svd-lab-head">
        <h3 id="nearest-title">{compare ? '换一个标记，垂足会跟着动吗？' : '沿着尺边移动笔尖，在哪里离 B 最近？'}</h3>
        <p>每格 1 毫米。实心点是笔尖，空圈是标记 B。笔尖只能沿斜线移动，向右 1 格就要向上 2 格。{compare ? '换标记时笔尖留在原处。先看虚线还垂不垂直，再找新的垂足。' : '看虚线段的长度怎样变。'}</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 312 334" role="img" aria-label={'笔尖在 ' + point + '，标记 B 在 ' + mark + '，距离平方为 ' + fmt(length2) + ' 平方毫米。' + (perpendicular ? '连线与尺边垂直。' : '')}>
            <g className="v-grid" stroke="var(--line)">
              {ticks.map(k => <path key={k} d={`M36 ${sy(k)}H288M${sx(k)} 36V288`} fill="none" />)}
              <path className="v-axis" d="M36 28V288H296" fill="none" stroke="var(--ink)" />
            </g>
            <g fill="var(--ink)" fontSize="13" textAnchor="middle">
              {ticks.map(k => <text key={k} x={sx(k)} y="307">{k}</text>)}
              {ticks.slice(1).map(k => <text key={k} x="21" y={sy(k)+4}>{k}</text>)}
              <text x="264" y="329">横向 / 毫米</text>
              <text x="52" y="17">竖向 / 毫米</text>
            </g>
            <path d="M36 288L162 36" stroke="var(--green)" strokeWidth="2.5" />
            <path d={`M${sx(z)} ${sy(2*z)}H${sx(bx)}V${sy(by)}`} stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="2 3" fill="none"/>
            <line x1={sx(z)} y1={sy(2*z)} x2={sx(bx)} y2={sy(by)} stroke="var(--orange)" strokeWidth="3" strokeDasharray="6 3" />
            {perpendicular && <path transform={'translate('+sx(z)+' '+sy(2*z)+') scale(' + Math.sign(rx) + ')'} d="M0 0l4 -8 8 4 -4 8" stroke="var(--ink)" fill="none" strokeWidth="1.6" />}
            <circle cx={sx(z)} cy={sy(2*z)} r="5" fill="var(--green)" />
            <circle cx={sx(bx)} cy={sy(by)} r="6" stroke="var(--orange)" fill="var(--paper)" strokeWidth="2.5" />
            <text x={sx(bx)+(by===8?-19:10)} y={sy(by)-7} fontSize="16" fill="var(--ink)">B</text>
            <text x={sx(z)+(labelRight?10:-9)} y={sy(2*z)-7} textAnchor={labelRight ? 'start' : 'end'} fontSize="15" fill="var(--ink)">{compare && perpendicular ? 'H' : 'P'}</text>
          </svg>
        </div>
        <div className="svd-panel">
          {compare && <div className="vector-presets" role="group" aria-label="标记 B 的位置">
            {marks.map(([x,y],i)=><button type="button" key={i} className={selected===i ? 'active' : undefined}
              aria-pressed={selected===i} onClick={()=>select(i)}>B = {pair(x,y)}</button>)}
          </div>}
          <div className="vector-controls">
            <label><span>笔尖的横坐标 z = <b>{fmt(z)}</b> 毫米</span>
              <input type="range" min="0" max={limit/2} step="0.1" value={z} onChange={e => setZ(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {compare ? <button type="button" onClick={()=>setZ(foot)}>回到垂足 H</button> :
              ['与 B 同高','取中点','与 B 同列'].map((name,i)=><button type="button" key={name} className={z===2+i/2 ? 'active' : undefined} aria-pressed={z===2+i/2} onClick={()=>setZ(2+i/2)}>{name}</button>)}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>笔尖位置</dt><dd>{point}</dd></div>
            <div><dt>{intro ? '从笔尖到 B' : '残差 r（B 减笔尖）'}</dt><dd>{change}</dd></div>
            <div><dt>距离平方（平方毫米）</dt><dd>{fmt(length2)}</dd></div>
            {!intro && <div><dt>方向 (1, 2) 与残差的内积</dt><dd>{fmt(dot)}</dd></div>}
          </dl>
          <p className="svd-note" role="status">{perpendicular ? '虚线与尺边垂直。' : '试着缩短虚线。'}横、竖方向各差 {fmt(Math.abs(rx))} 和 {fmt(Math.abs(ry))} 毫米。</p>
        </div>
      </div>
    </section>
  );
}
