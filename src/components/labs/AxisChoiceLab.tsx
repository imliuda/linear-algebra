import { useState } from 'react';

export function AxisChoiceLab() {
  const [n, count] = useState(10);
  const [horizontal, choose] = useState(true);
  const total = 2 * n + 2;
  const sum = horizontal ? 18 : 8*n;
  const better = 18 < 8*n ? '横轴' : '纵轴';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="axis-choice-title">
      <div className="svd-lab-head">
        <h3 id="axis-choice-title">一批点只能传一个坐标</h3>
        <p>每个点发一个数，另一个坐标补零。实心点是原记录，空圈是重画的位置。重复的记录叠在一起。只改横向两点各出现几次。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 320 330" role="img" aria-label={'横轴两端各有 '+n+' 个点，纵轴两端各有一个。'+(horizontal?'纵':'横')+'轴两端都被画到原点。'}>
            <path d="M16 165H304 M160 19V311" stroke="currentColor" opacity=".35" />
            {[[2,0],[-2,0],[0,3],[0,-3]].map(([x,y]) => {
              const cx = 160 + x*42, cy = 165 - y*42;
              const kept = horizontal ? y===0 : x===0;
              return <g key={x+','+y}>
                {!kept && <line x1={cx} y1={cy} x2="160" y2="165" stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 4" />}
                <circle cx={cx} cy={cy} r={5} fill="var(--green)"/>
                <circle cx={kept?cx:160} cy={kept?cy:165} r="9" fill="none" stroke="currentColor"/>
                <text x={cx} y={cy+(y<0?27:-17)} fill="currentColor" fontSize="13" textAnchor="middle">({x}, {y}) × {y===0?n:1}</text>
              </g>;
            })}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets">
            {[true,false].map(h=><button key={String(h)} type="button" aria-pressed={horizontal===h}
              className={horizontal===h?'active':''} onClick={()=>choose(h)}>保留{h?'横':'纵'}轴</button>)}
          </div>
          <div className="vector-controls">
            <label>左右两端各出现 <b>{n} 次</b>
              <input type="range" min="1" max="15" value={n} onChange={e=>count(e.target.valueAsNumber)}/>
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>最远画偏</dt><dd>{horizontal?3:2}</dd></div>
            <div><dt>平均平方误差</dt><dd>{sum}/{total} ≈ {(sum/total).toFixed(2)}</dd></div>
            <div><dt>纵向两点的传值</dt><dd>{horizontal?'0，0':'3，−3'}</dd></div>
          </dl>
          <p className="svd-note" role="status">留横轴会丢掉上下两点，误差平方和总是 18。留纵轴会丢掉左右共 {2*n} 个点，平方和是 {8*n}。按平均平方误差选{better}。只看最远的一次，仍选纵轴。</p>
        </div>
      </div>
    </section>
  );
}
