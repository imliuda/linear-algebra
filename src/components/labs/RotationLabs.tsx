import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

type V3 = [number, number, number];
type M3 = number[][];

const W = 440;
const H = 360;

function mul(A: M3, B: M3): M3 {
  return A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
}
function apply(A: M3, v: V3): V3 {
  return [A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2], A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2], A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2]];
}
function Rz(t: number): M3 {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}
function Rx(t: number): M3 {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [[1, 0, 0], [0, c, -s], [0, s, c]];
}

const bookAxes: Array<{ key: string; start: string; direction: V3 }> = [
  { key: 'x', start: '向右', direction: [1, 0, 0] },
  { key: 'y', start: '向前', direction: [0, 1, 0] },
  { key: 'z', start: '向上', direction: [0, 0, 1] },
];

export function RotationOrderLab({ showBookAxes = false } = {}) {
  const [zDeg, setZDeg] = useState(90);
  const [xDeg, setXDeg] = useState(90);
  const [order, setOrder] = useState<'zx' | 'xz'>('zx');

  const [stage, setStage] = useState(0);
  const [bodyFrame, setBodyFrame] = useState(false);
  const [bookAxis, setBookAxis] = useState('x');
  const rz = Rz(zDeg * Math.PI / 180);
  const rx = Rx(xDeg * Math.PI / 180);
  const [first, second] = order === 'zx' ? [rz, rx] : [rx, rz];
  const afterBoth = bodyFrame ? mul(first, second) : mul(second, first);
  const pose = [Rz(0), first, afterBoth][stage];
  const arrows = bookAxes.map(axis => ({ ...axis, current: apply(pose, axis.direction) }));
  const arrow = arrows.find(axis => axis.key === bookAxis)!.current;
  const namedAxis: V3 = order === 'zx' ? [1, 0, 0] : [0, 0, 1];
  const secondAxis = bodyFrame ? apply(first, namedAxis) : namedAxis;
  const project = ([x, y, z]: V3) => [212 + 98*x - 48*y, 177 + 24*x - 38*y - 99*z];
  const [tipX, tipY] = project(arrow);
  const [axisX, axisY] = project(secondAxis);
  const corners: V3[] = showBookAxes
    ? [[-1.12,-1.02,0],[1.12,-1.02,0],[1.12,1.02,0],[-1.12,1.02,0]]
    : [[-0.8,-0.55,0],[1.15,-0.55,0],[1.15,0.55,0],[-0.8,0.55,0]];
  const axes: V3[] = [[1.6,0,0],[0,1.6,0],[0,0,1.45]];
  const stages = ['起点','第一步后','第二步后'];
  return <section className="svd-lab vector-lab" aria-labelledby="rotation-lab-title">
    <div className="svd-lab-head"><h3 id="rotation-lab-title">固定轴与随书转动的轴</h3>
    <p>{showBookAxes ? '三支实线箭头都随书转动。绿色标出正在跟踪的那一支。灰色虚线是房间轴，第一步完成后，蓝色点线标出第二次转动的正轴。' : '轮廓是书面，绿色箭头画在书上，灰色虚线是房间轴。第一步完成后，蓝色点线标出第二次转动的正轴。'}</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox={'0 0 '+W+' '+H} role="img" aria-label={stages[stage]+'，书上箭头的世界坐标 '+arrow.map(fmt).join('，')}>
        <defs><marker id="book-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--green)"/></marker></defs>
        {showBookAxes && <defs><marker id="book-reference" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--ink)"/></marker></defs>}
        {axes.map((v,i) => { const [x,y]=project(v); return <g key={i}>
          <line x1="212" y1="177" x2={x} y2={y} stroke="var(--muted)" strokeDasharray="4 4"/>
          <text x={x+3} y={y-3} fill="var(--ink)" fontSize="14">{['x 右','y 前','z 上'][i]}</text></g>; })}
        <polygon points={corners.map(v=>project(apply(pose,v)).join(',')).join(' ')} fill="var(--orange)" fillOpacity=".13" stroke="var(--orange)" strokeWidth="2"/>
        {showBookAxes && <path d={'M' + project(apply(pose, [-1.01,-1.02,0])).join(' ') + 'L' + project(apply(pose, [-1.01,1.02,0])).join(' ')}
          fill="none" stroke="var(--orange)" strokeWidth="1.5" />}
        {showBookAxes && arrows.map(({key,current}) => key === bookAxis ? null :
          <path key={key} d={'M212 177L' + project(current).join(' ')} fill="none"
            stroke="var(--ink)" strokeWidth="2.5" opacity=".72" markerEnd="url(#book-reference)"/>)}
        {stage > 0 && <line x1="212" y1="177" x2={212 + 1.35 * (axisX - 212)} y2={177 + 1.35 * (axisY - 177)}
          stroke="var(--blue)" strokeWidth="3" strokeDasharray="3 4" />}
        <line x1="212" y1="177" x2={tipX} y2={tipY} stroke="var(--green)" strokeWidth="4" markerEnd="url(#book-arrow)"/>
        {showBookAxes && <circle cx="212" cy="177" r="3.4" fill="var(--ink)"/>}
      </svg>
      {showBookAxes && <table className="calc-table" aria-live="polite">
        <caption>{stages[stage]}的三支箭头</caption>
        <thead><tr><th>初始方向</th><th>当前房间坐标</th></tr></thead>
        <tbody>{arrows.map(({ key, start, current }) =>
          <tr key={key} style={bookAxis === key ? { background: 'var(--green-soft)', fontWeight: 600 } : undefined}>
            <th scope="row">{start}</th><td>({current.map(fmt).join(', ')})</td>
          </tr>)}</tbody>
      </table>}
    </div><div className="svd-panel">
      <div className="vector-controls">
        <div className="vector-presets">{(['zx','xz'] as const).map(key=><button type="button" key={key} aria-pressed={order===key} className={order===key?'active':''} onClick={()=>setOrder(key)}>{key==='zx'?'先 z 后 x':'先 x 后 z'}</button>)}</div>
        <div className="vector-presets">{stages.map((label,i)=><button type="button" key={label} aria-pressed={stage===i} className={stage===i?'active':''} onClick={()=>setStage(i)}>{label}</button>)}</div>
        <label>第二次转动绕哪一套轴<select value={bodyFrame ? 'book' : 'room'} onChange={e=>setBodyFrame(e.target.value === 'book')}>
          <option value="room">房间固定轴</option><option value="book">转过后的书轴</option>
        </select></label>
        <label>跟踪哪支书面箭头<select value={bookAxis} onChange={e=>setBookAxis(e.target.value)}>
          <option value="x">起初向右的箭头</option><option value="y">起初向前的箭头</option>
          {showBookAxes && <option value="z">垂直封面向外的箭头</option>}
        </select></label>
        <label>绕{bodyFrame && order === 'xz' ? '书的' : '房间'} z 轴 {zDeg}°<input type="range" min="-180" max="180" step="1" value={zDeg} onChange={e=>setZDeg(Number(e.target.value))}/></label>
        <label>绕{bodyFrame && order === 'zx' ? '书的' : '房间'} x 轴 {xDeg}°<input type="range" min="-180" max="180" step="1" value={xDeg} onChange={e=>setXDeg(Number(e.target.value))}/></label>
      </div>
      <dl className="svd-readout" aria-live="polite"><div><dt>书上箭头在房间里的方向</dt><dd>({arrow.map(fmt).join(', ')})</dd></div>
        {stage > 0 && <div><dt>第二次转轴在房间里的方向</dt><dd>({secondAxis.map(fmt).join(', ')})</dd></div>}</dl>
    </div></div>
  </section>;
}

export function RotationArcLab() {
  const [degrees, setDegrees] = useState(120);
  const [negative, setNegative] = useState(true);
  const [shortest, setShortest] = useState(true);
  const [t, setT] = useState(0.5);
  const [firstHalfShare, setFirstHalfShare] = useState(0.5);
  // Rotations about z lie on a great circle in the (w,z) plane.
  const sign = negative ? -1 : 1;
  const half = degrees * Math.PI / 360;
  const w = degrees === 180 ? 0 : sign*Math.cos(half);
  const z = sign*Math.sin(half);
  const flip = shortest && w < 0 ? -1 : 1;
  const ambiguous = degrees === 0 && flip*w === -1;
  const sweep = 2*Math.atan2(flip*z, flip*w);
  const progress = t <= 0.5
    ? 2 * t * firstHalfShare
    : firstHalfShare + (2 * t - 1) * (1 - firstHalfShare);
  const angle = ambiguous ? null : progress * sweep;
  const tip = (a: number) => [168+99*Math.cos(a), 140-99*Math.sin(a)];
  const end = tip(2*half);
  const path = Array.from({length:65},(_,i)=>tip(sweep*i/64).join(',')).join(' ');
  const tipAtTime = angle === null ? (t===0 || t===1 ? tip(0) : null) : tip(angle);
  return <section className="svd-lab vector-lab" aria-labelledby="rotation-arc-title">
    <div className="svd-lab-head"><h3 id="rotation-arc-title">同一终点的不同转动路径</h3>
    <p>俯视绕 z 轴转动的箭头。起点向右，空心圆标终点，虚线画出所选路径，实线箭杆显示当前帧。</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 340 280" role="img" aria-label={angle===null?'对径四元数之间的弧尚未选定':'当前相对起点转过 '+fmt(angle*180/Math.PI)+' 度'}>
        <circle cx="168" cy="140" r="99" fill="none" stroke="var(--line)"/>
        <line x1="48" x2="294" y1="140" y2="140" stroke="var(--line)"/>
        <line x1="168" x2="168" y1="18" y2="259" stroke="var(--line)"/>
        <text x="296" y="145" fill="var(--ink)" fontSize="13">x</text><text x="177" y="22" fill="var(--ink)" fontSize="13">y</text>
        {!ambiguous && <polyline points={path} fill="none" stroke="var(--orange)" strokeWidth="3" strokeDasharray="5 4"/>}
        <circle cx={end[0]} cy={end[1]} r="7" fill="none" stroke="var(--orange)" strokeWidth="2"/>
        {tipAtTime && <g><line x1="168" y1="140" x2={tipAtTime[0]} y2={tipAtTime[1]} stroke="var(--green)" strokeWidth="3"/>
          <circle cx={tipAtTime[0]} cy={tipAtTime[1]} r="4" fill="var(--green)"/></g>}
      </svg></div><div className="svd-panel"><div className="vector-controls">
        <label>终点姿态<select value={degrees} onChange={e=>setDegrees(Number(e.target.value))}>
          {[0,1,120,180].map(v=><option key={v} value={v}>绕 z 转 {v}°</option>)}</select></label>
        <label><input type="checkbox" checked={negative} onChange={e=>setNegative(e.target.checked)}/> 用相反符号记录终点</label>
        <label><input type="checkbox" checked={shortest} onChange={e=>setShortest(e.target.checked)}/> 点积为负时换号，取短弧</label>
        <div className="vector-presets" role="group" aria-label="沿所选弧转动的节奏">
          {[
            { label: '匀速', share: 0.5 },
            { label: '先慢后快', share: 0.375 },
            { label: '先快后慢', share: 0.625 },
          ].map(({ label, share }) =>
            <button key={label} type="button" aria-pressed={firstHalfShare === share}
              className={firstHalfShare === share ? 'active' : ''} onClick={() => setFirstHalfShare(share)}>{label}</button>)}
        </div>
        <label>已用时间占比 t = {fmt(t)}<input type="range" min="0" max="1" step="0.05" value={t} onChange={e=>setT(Number(e.target.value))}/></label>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>原始点积</dt><dd>{String(+w.toFixed(6)).replace('-','−')}</dd></div>
        <div><dt>所选路径的有向总转角</dt><dd>{ambiguous?'弧未确定':fmt(sweep*180/Math.PI)+'°'}</dd></div>
        <div><dt>当前累计转角</dt><dd>{angle===null?'弧未确定':fmt(angle*180/Math.PI)+'°'}</dd></div>
      </dl><p className="svd-note">{ambiguous?'两份记录恰好互为负数，直接套球面插值会除以零。勾选短弧选项，两端一致，最短路径是停在原姿态。':
        degrees===180?'相对转角正好半圈，两条反向路径同样短。点积为零，终点的符号选定其中一条。':'切换终点的记录符号。保留换号选项时，负点积会触发换号，物理路径不变。'}</p>
    </div></div>
  </section>;
}
