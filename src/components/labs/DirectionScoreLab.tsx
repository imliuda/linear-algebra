import { useState } from 'react';

const settings = [1, 2, 2.25];
const px = (s: number) => 46 + 71 * (s + 3);
const py = (value: number) => 220 - 18 * value;
const display = (n: number) => String(n).replace('-', '−');

export function DirectionScoreLab() {
  const [setting, setSetting] = useState(2);
  const [s, setS] = useState(-1);
  const b = settings[setting];
  const score = (slope: number) => 4 + 2 * b * slope + slope * slope;
  const value = score(s);
  const chart = Array.from({ length: 81 }, (_, i) => {
    const slope = -3 + i / 20;
    return px(slope) + ',' + py(score(slope));
  }).join(' ');

  return (
    <section className="svd-lab vector-lab" aria-labelledby="direction-score-title">
      <div className="svd-lab-head">
        <h3 id="direction-score-title">固定向右一毫米，再改变纵向偏差</h3>
        <p>横轴是金属板上的十字向上偏的毫米数 s，负数表示向下。纵轴是这次偏移的得分。圆点落在零线下方，就找到了一支得负分的箭头。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 365 275" role="img" aria-label={`校准单${setting+1}，位移 (1, ${s}) 得 ${value} 分`}>
            <g className="v-grid">
              {[-3,-2,-1,0,1].map(x => <line key={x} x1={px(x)} x2={px(x)} y1={py(-2)} y2={py(10)} />)}
              {[-2,0,2,4,6,8,10].map(y => <line key={y} x1={px(-3)} x2={px(1)} y1={py(y)} y2={py(y)} />)}
              <line className="v-axis" x1={px(-3)} x2={px(1)} y1={py(0)} y2={py(0)} />
            </g>
            <g fontSize={12} fill="currentColor">
              <text x={px(-3)} y={23}>分数</text>
              <text x={px(1)+9} y={py(0)+4}>s</text>
              {[-2,0,2,4,6,8,10].map(y => <text key={y} x={px(-3)-6} y={py(y)+4} textAnchor="end">{display(y)}</text>)}
              {[-3,-2,-1,0,1].map(x => <text key={x} x={px(x)} y={271} textAnchor="middle">{display(x)}</text>)}
            </g>
            <polyline points={chart} fill="none" stroke="var(--green)" strokeWidth={2.5} />
            <line x1={px(s)} x2={px(s)} y1={py(0)} y2={py(value)} stroke="var(--orange)" strokeWidth={2} strokeDasharray="3 3" />
            <circle cx={px(s)} cy={py(value)} r={5} fill="var(--orange)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="选择校准单">
            {settings.map((item,i) => <button key={item} type="button" className={setting === i ? 'active' : ''}
              aria-pressed={setting === i} onClick={() => setSetting(i)}>{['甲','乙','丙'][i]}单</button>)}
          </div>
          <div className="vector-controls">
            <label>纵向步数 s <b>{display(s)}</b>
              <input type="range" min="-3" max="1" step="0.25" value={s} onChange={e => setS(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>(1, 1) 的校准分</dt><dd>{score(1)}</dd></div>
            <div><dt>当前位移</dt><dd>(1, {display(s)})</dd></div>
            <div><dt>当前分数</dt><dd>{display(value)}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">沿这个方向只走一毫米，得分为
            {' '}{display(Number((value / (1 + s*s)).toFixed(4)))}。
            {setting === 0 && s === -3
              ? '这条线斜率为 −3，已经走到滑块尽头。有没有更低的单位得分？到 11.4 沿整个单位圆找一遍。'
              : '位移的长度平方是 '+display(1+s*s)+'。把当前得分除以这个数，再比较各方向的单位位移得分。'}
          </p>
        </div>
      </div>
    </section>
  );
}
