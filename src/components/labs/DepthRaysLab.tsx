import { useState } from 'react';

const focal = 500;
const principal = 320;
const firstPixel = 340;
const maxDepth = 1050;
const positions = [0, 10, 20];
const pixels = [300, 320, 330, 340, 350];
const sx = (x: number) => 81 + 3.35 * x;
const sy = (z: number) => 232 - 0.18 * z;
const fmt = (v: number) => String(Number(v.toFixed(3)));

export function DepthRaysLab() {
  const [baseline, setBaseline] = useState(0);
  const [secondPixel, setSecondPixel] = useState(340);
  const disparity = firstPixel - secondPixel;
  const depth = baseline > 0 && disparity > 0 ? focal * baseline / disparity : null;
  const slope = (firstPixel - principal) / focal;
  const x = depth === null ? null : depth * slope;
  let result = '两条前向视线相交';
  if (baseline === 0) result = disparity === 0 ? '视线重合，深度未定' : '仅在光心相交，无法解释前方标记';
  else if (disparity === 0) result = '视线平行，没有有限交点';
  else if (disparity < 0) result = '交点在相机后方，读数不相容';

  return <section className="svd-lab vector-lab" aria-labelledby="depth-rays-title">
    <div className="svd-lab-head"><h3 id="depth-rays-title">两次拍照的视线与深度</h3>
      <p>静止标记在两张照片上都位于水平中线。第一张横坐标为 340 px，两次拍照的朝向相同。横向已放大，网格标注的单位为毫米。</p></div>
    <div className="svd-lab-grid geometry-grid arm-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 268" role="img" aria-label={result + (depth === null ? '' : '，深度 ' + depth + ' 毫米')}>
        {[0, 250, 500, 750, 1000].map(z => <g key={z}>
          <line x1="15" x2="378" y1={sy(z)} y2={sy(z)} stroke="var(--line)" />
          <text x="15" y={sy(z)-4} fontSize="14" fill="var(--ink)">{z}</text></g>)}
        {[-10, 0, 20, 40, 60, 80].map(v => <g key={v}>
          <line x1={sx(v)} x2={sx(v)} y1="36" y2="236" stroke="var(--line)" />
          <text x={sx(v)} y="251" textAnchor="middle" fontSize="14" fill="var(--ink)">{v}</text></g>)}
        <text x="16" y="20" fontSize="13" fill="var(--ink)">前方 Z</text>
        <text x="350" y="263" fontSize="13" fill="var(--ink)">横向 X</text>
        <svg x="14" y="30" width="365" height="210" viewBox="14 30 365 210" overflow="hidden">
          <line x1={sx(0)} y1={sy(0)} x2={sx(maxDepth*slope)} y2={sy(maxDepth)} stroke="var(--green)" strokeWidth="3" />
          <line x1={sx(baseline)} y1={sy(0)} x2={sx(baseline+maxDepth*(secondPixel-principal)/focal)} y2={sy(maxDepth)}
            stroke="var(--orange)" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx={sx(0)} cy={sy(0)} r="4" fill="var(--green)" />
          <rect x={sx(baseline)-5} y={sy(0)-5} width="10" height="10" fill="none" stroke="var(--orange)" strokeWidth="2" />
          {depth !== null && x !== null && <circle cx={sx(x)} cy={sy(depth)} r="5" fill="var(--ink)" />}
        </svg>
      </svg>
      <p className="svd-note" aria-live="polite">实线和虚线分别从第一、第二次拍照的光心出发。
        {depth!==null ? <>交点深度为 500 × {baseline} ÷ {disparity} = {fmt(depth)} 毫米。折合相机每右移一毫米，标记向左移 {fmt(disparity/baseline)} 像素。</>
          : baseline===0 ? '光心没移动，同一个固定标记的横坐标应当保持不变。'
          : '相机向右移，前方的固定标记应向左移。试选一个小于 340 的横坐标。'}
      </p>
    </div><div className="svd-panel"><div className="vector-controls">
      <label>第二次拍照向右移（mm）<select value={baseline} onChange={e=>setBaseline(Number(e.target.value))}>
        {positions.map(b=><option key={b} value={b}>{b}</option>)}</select></label>
      <label>第二张横坐标（px）<select value={secondPixel} onChange={e=>setSecondPixel(Number(e.target.value))}>
        {pixels.map(u=><option key={u} value={u}>{u}</option>)}</select></label>
    </div><dl className="svd-readout" aria-live="polite">
      <div><dt>横坐标差 u₁ − u₂</dt><dd>{disparity} px</dd></div>
      <div><dt>两次记录</dt><dd>{result}</dd></div>
      <div><dt>第一相机系中的 (X, Z)</dt><dd>{x === null || depth === null ? '无法确定' : '(' + fmt(x) + ', ' + fmt(depth) + ') mm'}</dd></div>
    </dl>
    <p className="svd-note" aria-live="polite">若另有一份测量说明标记在深度 500 毫米的平面上，第一张照片就可定出 X = 20 毫米。第二张应读到 {firstPixel-baseline} 像素。{secondPixel===firstPixel-baseline?'现在的两次读数符合这个假设。':'读数不符，需复核平面、相机的移动和选中的标记。'}</p></div></div>
  </section>;
}

export function FrameIntervalLab() {
  const [interval, setInterval] = useState(2);
  const factor = 1 - interval;
  const values = [0,1,2,3].map(k => 20 * factor ** k);
  const limit = Math.max(...values.map(Math.abs));
  const x = (k: number) => 51 + 98 * k;
  const y = (v: number) => 124 - 88 * v / limit;
  const show = (v: number) => fmt(v).replace('-', '−');
  const continuous = Array.from({length: 121}, (_,j) => x(j/40) + ',' + y(20 * Math.exp(-interval*j/40)));
  return <section className="svd-lab vector-lab" aria-labelledby="frame-interval-title">
    <div className="svd-lab-head"><h3 id="frame-interval-title">两张照片之间，相机还在走</h3>
      <p>只看横向误差，正值表示偏右。虚线按连续反馈减速，实线在两个圆点之间保持滑轨速度不变。每个圆点拍一张照片，更新一次速度。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 376 267" role="img" aria-label={'每 ' + interval + ' 秒拍照，横向误差依次是 ' + values.map(show).join('、') + ' 像素'}>
          <text x="8" y="18" fontSize="15" fill="currentColor">偏差（像素）</text>
          {[limit,limit/2,0,-limit/2,-limit].map(v => <g key={v}>
            <line x1={x(0)} x2={x(3)} y1={y(v)} y2={y(v)} stroke={v === 0 ? 'var(--muted)' : 'var(--line-strong)'}/>
            <text x="43" y={y(v)+5} fontSize="15" textAnchor="end" fill="currentColor">{show(v)}</text>
          </g>)}
          {values.map((_,k) => <g key={k}>
            <line x1={x(k)} x2={x(k)} y1={y(-limit)} y2={y(limit)} stroke="var(--line-strong)"/>
            <text x={x(k)} y="235" fontSize="15" textAnchor="middle" fill="currentColor">{k*interval}</text>
          </g>)}
          <text x={x(3)} y="258" fontSize="15" textAnchor="end" fill="currentColor">时间（秒）</text>
          <polyline points={continuous.join(' ')} stroke="var(--green)" fill="none" strokeWidth="2.5" strokeDasharray="6 4"/>
          <polyline points={values.map((v,k) => x(k)+','+y(v)).join(' ')} stroke="var(--orange)" strokeWidth="2.5" fill="none"/>
          {values.map((v,k) => <circle key={k} cx={x(k)} cy={y(v)} r="4" fill="var(--orange)"/>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="拍照间隔">
          {[0.5,1,1.5,2,3].map(t => <button key={t} type="button" aria-pressed={interval === t} className={interval === t ? 'active' : ''} onClick={() => setInterval(t)}>间隔 {t} 秒</button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>增益（每秒）</dt><dd>1</dd></div>
          <div><dt>误差倍率</dt><dd>{show(factor)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>拍照时的误差（像素）</dt><dd>{values.map(show).join(' → ')}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">{interval < 1 ? '还没到达目标就更新指令，误差逐次减半。' :
          interval === 1 ? '下一张照片恰在对准时拍下，新指令让滑轨停住。' :
          interval < 2 ? '越过了目标，但每次都比上一次近了一半。' :
          interval === 2 ? '每次都冲到另一边，拍照时始终差 20 像素。' :
          '每次越过目标，下一张照片里的偏差都翻倍了。'}</p>
      </div>
    </div>
  </section>;
}
