import { useState } from 'react';

const fmt=(x:number)=>String(+x.toFixed(4)).replace('-', '−');

export function HalfAngleLab(){
  const [angle,set]=useState(179);
  const alpha=angle*Math.PI/360;
  const w=Math.cos(alpha),z=Math.sin(alpha);
  const x=Math.cos(2*alpha),y=Math.sin(2*alpha);
  return <section className="svd-lab vector-lab" aria-labelledby="half-angle-title">
    <div className="svd-lab-head"><h3 id="half-angle-title">同一次转动的两只圆盘</h3>
      <p>左盘用单位四元数的第一和第四个分量记录半角，右盘显示书面箭头的全角。从 179° 走到 181°，两根指针分别经过哪里？</p></div>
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
        <div className="vector-presets" role="group" aria-label="绕竖轴的转动">{[0,90,179,180,181,360,450,720].map(v=>
          <button key={v} type="button" className={v===angle?'active':''} aria-pressed={v===angle} onClick={()=>set(v)}>{v}°</button>)}</div>
        <div className="vector-controls"><label>累计转角 {angle}°<input type="range" min="0" max="720" step="1" value={angle} onChange={e=>set(+e.target.value)}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>连续记录 q</dt><dd>({fmt(w)}, 0, 0, {fmt(z)})</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>旋转后的箭头</dt><dd>({fmt(x)}, {fmt(y)}, 0)</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">{angle===180?'半角是 90°，记录指向正上方。书面箭头指向正左方，这一帧正好在两张照片之间。':angle===179||angle===181?'先记下左盘读数，再与另一张照片比较。哪一只指针经过正上方？':angle===360?'箭头回到起点，记录恰好与起初相反。':angle===720?'书转了两整圈，记录也回到起点。':'比较 90° 和 450° 的记录，留意两个分量的符号。'}</p>
      </div>
    </div>
  </section>;
}

export function MidpointSignLab() {
  const [flipped, setFlipped] = useState(false);
  const c = Math.sin(Math.PI / 360), s = Math.cos(Math.PI / 360);
  const second = flipped ? [c, -s] : [-c, s];
  const average = [(c + second[0]) / 2, (s + second[1]) / 2];
  const length = Math.hypot(...average);
  const [w, z] = average.map(v => v / length);
  const record = ([a, b]: number[]) => '(' + fmt(a) + ', 0, 0, ' + fmt(b) + ')';
  const middle = 2 * Math.atan2(z, w) * 180 / Math.PI;
  return <section className="svd-lab vector-lab" aria-labelledby="midpoint-sign-title">
    <div className="svd-lab-head"><h3 id="midpoint-sign-title">第二帧换个符号，补出的箭头还朝左吗？</h3>
      <p>第一帧为 179°，第二帧为 181°。中间一帧取两份记录的平均值，再把长度调成一。只改变第二帧的记法。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 375 176" role="img" aria-label={'两端箭头仍指向 179 度、181 度，中间箭头指向 ' + middle + ' 度'}>
          {[179, middle, 181].map((deg, i) => <g transform={'translate(' + (63 + i * 124) + ' 79)'} key={i}>
            <circle r="52" stroke="var(--line-strong)" fill="none"/>
            <path d="M-48 0H48M0 -48V48" stroke="var(--line-strong)"/>
            <path transform={'rotate(' + (-deg) + ')'} d="M0 0H44M33 -8L44 0L33 8" strokeWidth="3.5" fill="none" stroke={i === 1 ? 'var(--orange)' : 'var(--green)'}/>
            <text y="-61" fill="currentColor" textAnchor="middle" fontSize="15">{['第一帧','补出的帧','第二帧'][i]}</text>
            <text y="78" fill="currentColor" textAnchor="middle" fontSize="15">{deg}°</text>
          </g>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="第二帧的记法">
          {[false,true].map(mode => <button key={String(mode)} type="button" aria-pressed={flipped === mode} className={flipped === mode ? 'active' : ''} onClick={() => setFlipped(mode)}>{mode ? '第二帧整体换号' : '沿用连续记录'}</button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>第一帧</dt><dd>{record([c,s])}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>第二帧</dt><dd>{record(second)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>平均后归一化</dt><dd>{record([w,z])}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">{flipped ? '最后一个分量相消，归一化后只剩实部。箭头朝右。' : '实部相消，归一化后只剩最后一个分量。箭头朝左。'}</p>
      </div>
    </div>
  </section>;
}
