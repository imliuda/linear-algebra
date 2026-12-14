import { useState } from 'react';

const fmt=(x:number)=>String(+x.toFixed(4)).replace('-', '−');

export function HalfAngleLab(){
  const [angle,set]=useState(360);
  const alpha=angle*Math.PI/360;
  const w=Math.cos(alpha),z=Math.sin(alpha);
  const x=Math.cos(2*alpha),y=Math.sin(2*alpha);
  return <section className="svd-lab vector-lab" aria-labelledby="half-angle-title">
    <div className="svd-lab-head"><h3 id="half-angle-title">同一次转动的两只圆盘</h3>
      <p>左盘记录单位四元数的第一和第四个分量，右盘看书面箭头。两根指针都从向右开始，蓝色走半角，绿色走全角。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 430 268" role="img" aria-label={'角度 '+angle+' 度，四元数在平面内为 '+fmt(w)+'、'+fmt(z)+'，箭头为 '+fmt(x)+'、'+fmt(y)}>
          {[[109,w,z],[321,x,y]].map(([cx,a,b],i)=><g key={i}>
            <circle cx={cx} cy="137" r="83" fill="none" stroke="var(--muted)" strokeWidth="1.5"/>
            <path d={'M'+(cx-94)+' 137h188 M'+cx+' 43v188'} stroke="var(--line-strong)" strokeWidth="1.5"/>
            <g fill="var(--ink)" fontSize="17" textAnchor="middle">
              <text x={cx} y="24">{i?'箭头 (x, y)':'记录 (w, z)'}</text>
              <text x={cx} y="257">{i?angle:angle/2}°</text>
            </g>
            <g stroke={i?'var(--green)':'var(--blue)'} fill={i?'var(--green)':'var(--blue)'}>
              <line x1={cx} y1="137" x2={cx+83*a} y2={137-83*b} strokeWidth="3"/>
              <circle cx={cx+83*a} cy={137-83*b} r="5"/>
            </g>
          </g>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="绕竖轴的转动">{[0,90,180,360,450,720].map(v=>
          <button key={v} type="button" className={v===angle?'active':''} aria-pressed={v===angle} onClick={()=>set(v)}>{v}°</button>)}</div>
        <div className="vector-controls"><label>累计转角 {angle}°<input type="range" min="0" max="720" step="1" value={angle} onChange={e=>set(+e.target.value)}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>连续记录 q</dt><dd>({fmt(w)}, 0, 0, {fmt(z)})</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>旋转后的箭头</dt><dd>({fmt(x)}, {fmt(y)}, 0)</dd></div>
        </dl>
        <p className="svd-note">{angle===360?'箭头回到起点，记录恰好与起初相反。':angle===720?'书转了两整圈，记录也回到起点。':'比较 90° 和 450° 的记录，留意两个分量的符号。'}</p>
      </div>
    </div>
  </section>;
}
