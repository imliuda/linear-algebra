import { useState } from 'react';
import './intro-labs.css';

// The sliders use thirds of a centimetre. Keep integer ticks through the score calculation.
function fraction(n: number, d = 3): string {
  if (n < 0) return '−' + fraction(-n, d);
  return d === 1 ? String(n) : n % 3 === 0 ? fraction(n / 3, d / 3) : n + '/' + d;
}
const x = [44, 180, 316];
const y = (h: number) => 196 - (h - 8) * 16;
// A quadratic through the three equally spaced stations (the middle point is on the curve).
const arch = ([a, b, c]: number[]) =>
  'M44 ' + y(a) + ' Q180 ' + y(2 * b - (a + c) / 2) + ' 316 ' + y(c);

export function ArchAdjustmentLab() {
  const [adjust, setAdjust] = useState(false);
  const [weight, setWeight] = useState(1);
  const [lift, setLift] = useState(0);
  const [tilt, setTilt] = useState(0);
  const plan = [10, 14, 10];
  const delta = adjust ? [lift - tilt, 6 + lift, lift + tilt] : [0, 6, 0];
  const actual = plan.map((v, i) => v + delta[i] / 3);
  const score = delta.reduce((sum, v) => sum + v * v, 0);
  const compare = weight === 2 ? '两图都得 4 分。若改看三个测点中最大的一条缝，还会打平吗？'
    : weight === 1 ? '乙图两端各差 1 厘米，加起来比甲图中间差 2 厘米的代价小。'
      : '现在甲图更合适。三处高度都没变，变的是两端每差 1 厘米要计几分。';
  const note = lift === 0 && tilt === 0 ? '中间高了 2 厘米。哪一个滑块能改变中点的高度？'
    : tilt !== 0 ? '倾斜会让两端一升一降。把倾斜调回零，比较偏差平方和。'
      : lift === -2 ? '三处偏差加起来是零，左右两端又相等。升降和倾斜都不能再改进。'
        : '三处偏差之和是 ' + (lift + 2) + ' 厘米。还可以整体升降。向哪边调才能让这个和更接近零？';
  return <section className="svd-lab vector-lab intro-lab" aria-labelledby="arch-adjust-title">
    <div className="svd-lab-head">
      <h3 id="arch-adjust-title">两张图纸，同一段拱架</h3>
      <p>{adjust ? '只对照甲图，三处等权。每格是 1/3 厘米。正的倾斜量抬高右端，负的抬高左端。先决定该调哪一项，再试着把偏差平方和降到最低。'
        : '三处高度用厘米表示，曲线按二次多项式绘制。分数越小越贴合。先猜两端各多计一份，会让哪张图更吃亏。'}</p>
    </div>
    <div className="vector-presets">
      <button type="button" aria-pressed={!adjust} onClick={() => setAdjust(false)}>比较两张图</button>
      <button type="button" aria-pressed={adjust} onClick={() => setAdjust(true)}>按甲图调整</button>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 360 280" role="img" aria-label={'拱架相对甲图的三处偏差为 ' + delta.map(v => fraction(v)).join('，') + ' 厘米。'}>
          {x.map((u,i) => <g key={u}>
            <path d={'M'+u+' 34V218'} stroke="var(--line-strong)"/>
            <text x={u} y="232" textAnchor="middle" fill="currentColor" fontSize="15">{['左端','中间','右端'][i]}</text>
            <path d={'M'+u+' '+y(plan[i])+'V'+y(actual[i])} stroke="var(--orange)" strokeWidth="4"/>
          </g>)}
          <path d={arch(actual)} fill="none" stroke="currentColor" strokeWidth="2.4"/>
          <path d={arch(plan)} fill="none" stroke="var(--green)" strokeWidth="2.5" strokeDasharray="8 5"/>
          {!adjust && <path d={arch([9,16,9])} fill="none" stroke="var(--blue)" strokeWidth="2.8" strokeDasharray="2 4"/>}
          {x.map((u,i)=><circle key={u} cx={u} cy={y(actual[i])} r="4" fill="currentColor"/>)}
          <g fontSize="14" fill="currentColor">
            <path d="M20 259h32" stroke="currentColor" strokeWidth="2.4"/>
            <text x="59" y="264">拱架</text>
            <path d="M135 259h32" stroke="var(--green)" strokeWidth="2.5" strokeDasharray="8 5"/>
            <text x="174" y="264">甲图</text>
            {!adjust && <><path d="M248 259h32" stroke="var(--blue)" strokeWidth="2.8" strokeDasharray="2 4"/>
              <text x="287" y="264">乙图</text></>}
          </g>
        </svg>
      </div>
      <div className="svd-panel">
        {adjust ? <>
          <div className="vector-controls">
            <label>整体升降（厘米） <b>{fraction(lift)}</b>
              <input type="range" min="-3" max="3" value={lift} aria-valuetext={fraction(lift)+' 厘米'} onChange={e=>setLift(e.target.valueAsNumber)} />
            </label>
            <label>倾斜量（厘米） <b>{fraction(tilt)}</b>
              <input type="range" min="-3" max="3" value={tilt} aria-valuetext={fraction(tilt)+' 厘米'} onChange={e=>setTilt(e.target.valueAsNumber)} />
            </label>
          </div>
          <div className="vector-presets"><button type="button" onClick={()=>{setLift(0);setTilt(0)}}>回到原高度</button></div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>左、中、右偏差（厘米）</dt><dd>{delta.map(v=>fraction(v)).join('，')}</dd></div>
            <div><dt>偏差平方和（平方厘米）</dt><dd>{fraction(score, 9)}</dd></div>
          </dl>
        </> : <>
          <p>中间计一份，两端各计几份？</p>
          <div className="vector-presets">{[1,2,3].map(w=><button type="button" key={w} aria-pressed={weight===w} onClick={()=>setWeight(w)}>各计 {w} 份</button>)}</div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>甲图得分</dt><dd>4</dd></div>
            <div><dt>乙图得分</dt><dd>{2 * weight}</dd></div>
          </dl>
        </>}
        <p role="status" className="svd-note">{adjust ? note : compare}</p>
      </div>
    </div>
  </section>;
}
