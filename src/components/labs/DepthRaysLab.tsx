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
      <p className="svd-note">实线从第一次拍照的光心出发，虚线从第二次的光心出发。黑点标出两条视线在相机前方的交点。</p>
    </div><div className="svd-panel"><div className="vector-controls">
      <label>第二次拍照向右移（mm）<select value={baseline} onChange={e=>setBaseline(Number(e.target.value))}>
        {positions.map(b=><option key={b} value={b}>{b}</option>)}</select></label>
      <label>第二张横坐标（px）<select value={secondPixel} onChange={e=>setSecondPixel(Number(e.target.value))}>
        {pixels.map(u=><option key={u} value={u}>{u}</option>)}</select></label>
    </div><dl className="svd-readout" aria-live="polite">
      <div><dt>横坐标差 u₁ − u₂</dt><dd>{disparity} px</dd></div>
      <div><dt>两次记录</dt><dd>{result}</dd></div>
      <div><dt>第一相机系中的 (X, Z)</dt><dd>{x === null || depth === null ? '无法确定' : '(' + fmt(x) + ', ' + fmt(depth) + ') mm'}</dd></div>
    </dl></div></div>
  </section>;
}
