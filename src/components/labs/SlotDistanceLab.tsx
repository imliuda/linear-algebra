import { useState } from 'react';
import './intro-labs.css';

const fmt = (v: number) => String(+v.toFixed(3)).replace('-', '−');
const positions = [[0, '回到起点'], [1, '走一步'], [0.5, '走半步'], [2, '走两步']] as const;

export function SlotDistanceLab() {
  const [t, setT] = useState(0);
  const [show, setShow] = useState(false);
  const x = 3 + t;
  const y = -4 + t;
  const square = x * x + y * y;
  const rate = 2 * (x + y);
  const cx = 64 + 42*x;
  const cy = 46 - 42*y;
  const message = t === 0 ? '先走一步，再试试中间的位置。' :
    t === 1 ? '走完一步，横、竖偏差的大小刚好交换。回到这一步的中点试试。' :
    rate === 0 ? '向两边各试四分之一步，两次距离有什么关系？' :
    '从这里向'+(rate < 0 ? '右上' : '左下')+'试走四分之一步，看看距离会不会缩短。';
  return <section className="svd-lab vector-lab" aria-labelledby="slot-distance-title">
    <div className="svd-lab-head">
      <h3 id="slot-distance-title">沿斜槽找最近的位置</h3>
      <p>圆弧上每一点离钻头都是 5 毫米。沿斜槽移动十字，看它在圆弧的哪一侧。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 320 288" role="img" aria-label={'十字中心相对钻头为（'+fmt(x)+'，'+fmt(y)+'），距离平方为 '+fmt(square)+'。'}>
          <g fill="none" stroke="var(--line)">
            {[0,1,2,3,4,5].map(i=><path key={i} d={'M64 '+(46+i*42)+'h210M'+(64+i*42)+' 46v210'}/>)}
          </g>
          <path d="M64 256 A210 210 0 0 0 274 46" fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeDasharray="5 3"/>
          <path d="M134 270L288 116" stroke="var(--ink)" strokeWidth="2" fill="none"/>
          <path d={'M64 46L'+cx+' '+cy} stroke="var(--blue)" strokeWidth="2.4"/>
          <circle cx="64" cy="46" r="5" fill="var(--ink)" />
          <g fill="var(--ink)" fontSize="15">
            <text x="38" y="29">钻头</text>
            <text x="278" y="107">槽</text>
            <text x="12" y="280">半径 5 毫米</text>
            <text x="270" y="35">右</text>
            <text x="32" y="252">下</text>
          </g>
          <circle cx={cx} cy={cy} r="9" fill="var(--paper)" stroke="var(--green)" strokeWidth="1.6"/>
          <path d={'M'+(cx-13)+' '+cy+'h26M'+cx+' '+(cy-13)+'v26'} stroke="var(--green)" strokeWidth="3"/>
          {rate===0 && show && <path d="M203 185l8 -8 8 8" stroke="var(--ink)" strokeWidth="2" fill="none"/>}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>从起点走 <b>{fmt(t)} 步</b>
            <input type="range" min="-1" max="2" step="0.25" value={t} onChange={e=>setT(e.target.valueAsNumber)} />
          </label>
        </div>
        <div className="vector-presets">{positions.map(([v,label])=><button type="button" key={v} onClick={()=>setT(v)} aria-pressed={t===v} className={t===v?'active':''}>{label}</button>)}</div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>十字的位置（毫米）</dt><dd>({fmt(x)}, {fmt(y)})</dd></div>
          <div><dt>距离平方（平方毫米）</dt><dd>{fmt(square)}</dd></div>
          <div><dt>距离（毫米，约）</dt><dd>{fmt(Math.sqrt(square))}</dd></div>
        </dl>
        <p role="status" className="svd-note">{message}</p>
        <div className="vector-presets">
          <button type="button" aria-expanded={show} onClick={()=>setShow(!show)}>{show?'收起计算':'从这里再走 h 步'}</button>
        </div>
        {show && <p className="svd-note" aria-live="polite">距离平方变成 {fmt(square)} {rate!==0 && <>{rate<0?'−':'+'} {fmt(Math.abs(rate))}h </>}+ 2h²。{rate===0?'一次项消失了。只要再移动，距离就会增加。':'把滑块每次移一格，找出 h 前面的数由负变正的位置。'}</p>}
      </div>
    </div>
  </section>;
}
