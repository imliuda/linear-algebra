import { useState } from 'react';

const fmt=(v:number)=>String(+v.toFixed(4)).replace('-', '−');
const labels=['只测 x 轴','再测一次 x 轴','改测 y 轴'];

export function MountAxisLab(){
  const [degrees,choose]=useState(30);
  const [mode,measure]=useState(0);
  const angle=degrees*Math.PI/180;
  const c=Math.cos(angle),s=Math.sin(angle);
  const error=mode===2?Math.hypot(c,s-1):0;
  return <section className="svd-lab vector-lab" aria-labelledby="mount-axis-title">
    <div className="svd-lab-head"><h3 id="mount-axis-title">给相机再选一根标定轴</h3>
      <p>已知相机和末端的 x 轴同向。从末端的正 x 轴看，绿色半径给出相机 y 轴的候选方向。第二次改测 y 轴时，空心圆标出测得的方向。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 414 390" role="img" aria-label={'假定安装角 '+degrees+' 度，'+labels[mode]+'，方向差的长度 '+fmt(error)}>
          <circle cx="204" cy="194" r="141" stroke="var(--muted)" strokeWidth="1.6" fill="none"/>
          <path d="M38 194H375 M204 29V359" stroke="var(--line-strong)" strokeWidth="1.5"/>
          <g fill="var(--ink)" fontSize="16">
            <text x="204" y="20" textAnchor="middle">末端 +z</text><text x="398" y="218" textAnchor="end">末端 +y</text>
            <text x="204" y="380" textAnchor="middle">视线沿 x 轴</text>
          </g>
          <line x1="204" y1="194" x2={204+141*c} y2={194-141*s} stroke="var(--green)" strokeWidth="3"/>
          {mode===2 && <g stroke="var(--orange)" fill="none" strokeWidth="2.5">
            <line x1="204" y1="53" x2={204+141*c} y2={194-141*s} strokeDasharray="5 4"/>
            <circle cx="204" cy="53" r="10"/>
          </g>}
          <circle cx="204" cy="194" r="4" fill="var(--ink)"/>
          <circle cx={204+141*c} cy={194-141*s} r="5" fill="var(--green)"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="标定记录">{labels.map((name,i)=>
          <button key={i} type="button" aria-pressed={mode===i} className={mode===i?'active':''} onClick={()=>measure(i)}>{name}</button>)}</div>
        <div className="vector-controls"><label>候选安装角 {degrees}°<input type="range" min="-180" max="180" step="1" value={degrees} onChange={e=>choose(+e.target.value)}/></label></div>
        <div className="vector-presets" role="group" aria-label="安装角示例">{[-90,0,30,90].map(a=>
          <button key={a} type="button" aria-pressed={degrees===a} className={degrees===a?'active':''} onClick={()=>choose(a)}>{a}°</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>候选安装下相机 y 轴的末端坐标</dt><dd>(0, {fmt(c)}, {fmt(s)})</dd></div>
          <div><dt>第一对轴向差</dt><dd>0</dd></div>
          <div><dt>第二对轴向差</dt><dd>{mode===0?'未测':fmt(error)}</dd></div>
        </dl>
        <p className="svd-note">{mode<2?'每个候选角都保持 x 轴。沿同一根轴继续测，仍然看不出安装角。':error<1e-9?'两对方向同时吻合。第三根轴由右手定向确定。':'虚线连接预测与观测。差值是两个单位向量之差的长度。'}</p>
      </div>
    </div>
  </section>;
}
