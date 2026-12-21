import { useState } from 'react';

type Point=[number,number];
const fmt=(v:number)=>String(+v.toFixed(5)).replace('-', '−');
const show=([a,b]:Point)=>'('+fmt(a)+', '+fmt(b)+')';
const step=(mu:number):Point=>[2/(1+mu),16/(16+mu)];
const norm=(v:Point)=>Math.hypot(...v);
function minimize(radius:number) {
  if(radius>=Math.sqrt(5)) return {point:step(0),mu:0};
  let left=0,right=1;
  // Only positive radii can have a finite multiplier.
  if(!(radius>0)) throw new RangeError('半径应为正数');
  while(norm(step(right))>radius) right*=2;
  for(let k=0;k<55;k++){
    const mid=(left+right)/2;
    if(norm(step(mid))>radius) left=mid;
    else right=mid;
  }
  return {point:step(right),mu:right};
}
const X=(v:number)=>38+131*v;
const Y=(v:number)=>365-131*v;

export function TrustDiskLab() {
  const [scale,change]=useState(0.4);
  const radius=Math.sqrt(5)*scale;
  const ratio=Math.min(scale,1);
  const ray:Point=[2*ratio,ratio];
  const [weight, setWeight] = useState(16);
  const loss=([a,b]:Point)=>((a-2)**2+weight*(b-1)**2)/2;
  const {point,mu}=weight === 1 ? {point:ray, mu:1/ratio-1} : minimize(radius);
  const level=Math.sqrt(2*loss(point));
  return <section className="svd-lab vector-lab" aria-labelledby="trust-disk-title">
    <div className="svd-lab-head"><h3 id="trust-disk-title">同一个半径，缩短原步与重新选步</h3>
      <p>图中只画第一象限。十字是无约束最优步 (2, 1)。方块沿原方向缩短，圆点在浅色区域里重新选取。以十字为中心的{weight === 1 ? '圆' : '椭圆'}上，各点的模型损失相同。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 410" role="img" aria-label={'半径 '+fmt(radius)+'，按比例缩短得到 '+show(ray)+'，圆内最优为 '+show(point)}>
          <svg x="38" y="8" width="359" height="357" overflow="hidden">
            <g transform="translate(-38 -8)">
              <circle cx={X(0)} cy={Y(0)} r={131*radius} fill="var(--green-soft)" stroke="var(--green)" strokeWidth="2"/>
              {[1,2].map(v=><g key={v} stroke="var(--line-strong)" strokeDasharray="2 4">
                <line x1={X(v)} x2={X(v)} y1="10" y2="365"/><line x1="38" x2="396" y1={Y(v)} y2={Y(v)}/></g>)}
              {level>1e-8 && <ellipse cx={X(2)} cy={Y(1)} rx={131*level} ry={131*level/Math.sqrt(weight)} fill="none" stroke="var(--orange)" strokeWidth="2"/>}
              <line x1="38" y1="365" x2={X(2)} y2={Y(1)} strokeDasharray="6 4" stroke="var(--blue)" strokeWidth="2"/>
              <line x1="38" y1="365" x2={X(point[0])} y2={Y(point[1])} stroke="var(--green)" strokeWidth="2"/>
            </g>
          </svg>
          <path d="M38 9V365H398" stroke="var(--ink)" fill="none"/>
          <g fontSize="16" fill="var(--ink)">
            {[0,1,2].map(v=><text key={v} x={X(v)} y="388" textAnchor="middle">{v}</text>)}
            {[1,2].map(v=><text key={v} x="26" y={Y(v)+5} textAnchor="end">{v}</text>)}
            <text x="11" y="24">h₂</text><text x="380" y="388">h₁</text>
          </g>
          <rect x={X(ray[0])-7} y={Y(ray[1])-7} width="14" height="14" stroke="var(--blue)" strokeWidth="2.5" fill="var(--paper)"/>
          <circle cx={X(point[0])} cy={Y(point[1])} r="5" fill="var(--green)" stroke="var(--paper)"/>
          <path d={'M'+(X(2)-10)+' '+Y(1)+'h20 M'+X(2)+' '+(Y(1)-10)+'v20'} stroke="var(--ink)" strokeWidth="2"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="第二项的权重">
          {[16,1].map(w => <button key={w} type="button" className={weight === w ? 'active' : ''} aria-pressed={weight === w} onClick={() => setWeight(w)}>第二项权重 {w}</button>)}
        </div>
        <div className="vector-presets" role="group" aria-label="半径与原步长之比">{[0.2,0.4,0.8,1,1.2].map(t=>
          <button key={t} type="button" aria-pressed={t===scale} className={t===scale?'active':''} onClick={()=>change(t)}>{Math.round(100*t)}%</button>)}</div>
        <div className="vector-controls"><label>半径为原步长的 {Math.round(100*scale)}%
          <input type="range" min="10" max="120" step="1" value={Math.round(100*scale)} onChange={e=>change(Number(e.target.value)/100)}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>半径 δ</dt><dd>{fmt(radius)}</dd></div><div><dt>对应阻尼 μ</dt><dd>{fmt(mu)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>原方向上的步子</dt><dd>{show(ray)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>圆内最优步</dt><dd>{show(point)}</dd></div>
          <div><dt>原方向损失</dt><dd>{fmt(loss(ray))}</dd></div><div><dt>圆内最小损失</dt><dd>{fmt(loss(point))}</dd></div>
        </dl>
        <p className="svd-note">{mu===0?'原来的最低点已在允许范围内，两种方案重合。':weight===1?'两项权重相同。沿原方向走到圆周，离十字最近，损失也最小。':'圆点处，模型等值线与圆周相切。优先修正第二项能更快压低模型损失。'}</p>
      </div>
    </div>
  </section>;
}
