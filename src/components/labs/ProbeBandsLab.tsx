import { useState } from 'react';

const scale = 210;
const px = (x: number) => 45 + (x - 3.4) * scale;
const py = (y: number) => 248 - (y - 1.4) * scale;
const format = (value: number) => value.toFixed(3);

export function ProbeBandsLab() {
  const [includeDiagonal, setIncludeDiagonal] = useState(false);
  const [limit, setLimit] = useState(0);
  const horizontal = 4.1;
  const vertical = 2.1;
  const sum = 5.8;
  // The diagonal probe reads (x + y) / sqrt(2), so its bound has to be rescaled.
  const sumRadius = Math.SQRT2 * limit;
  const low = includeDiagonal ? Math.max(horizontal - limit, sum - sumRadius - (vertical + limit)) : horizontal - limit;
  const high = includeDiagonal ? Math.min(horizontal + limit, sum + sumRadius - (vertical - limit)) : horizontal + limit;
  const feasible = low <= high;
  const bandWidth = 2 * scale * limit;
  // At 0.12 mm the small triangle has legs of only about two pixels in the main view.
  const zoom = includeDiagonal && limit === 0.12;
  const leg = (high - low) * scale * 20;
  const diagonal = { x1: px(3.4), x2: px(4.5), y1: py(sum - 3.4), y2: py(sum - 4.5) };

  return <section className="svd-lab vector-lab" aria-labelledby="probe-bands-title">
    <div className="svd-lab-head">
      <h3 id="probe-bands-title">哪一个位置能同时解释这些读数？</h3>
      <p>俯视台面，横轴向右，纵轴向前。这里放大了十字可能停下的区域，每格 0.1 毫米。先看水平、竖直两把尺，再加上斜探头。调大容许误差，实心点或填实的区域表示所有启用探头共同允许的位置。</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 320 290" role="img" aria-label={feasible ? '共同允许的水平位移范围约为 ' + format(low) + ' 至 ' + format(high) + ' 毫米' : '各测量带没有公共位置'}>
        <defs>
          <clipPath id="probe-band-frame"><rect x={px(3.4)} y={py(2.5)} width={1.1*scale} height={1.1*scale}/></clipPath>
          <clipPath id="probe-band-box"><rect x={px(horizontal-limit)} y={py(vertical+limit)} width={bandWidth} height={bandWidth}/></clipPath>
        </defs>
        <g clipPath="url(#probe-band-frame)">
          {Array.from({length: 12}, (_, i) => <g key={i} stroke="var(--line)">
            <line x1={px(3.4+i/10)} x2={px(3.4+i/10)} y1={py(1.4)} y2={py(2.5)} />
            <line x1={px(3.4)} x2={px(4.5)} y1={py(1.4+i/10)} y2={py(1.4+i/10)} />
          </g>)}
          <rect x={px(horizontal-limit)} y={py(2.5)} width={bandWidth} height={1.1*scale} fill="var(--green)" opacity=".2" />
          <rect x={px(3.4)} y={py(vertical+limit)} width={1.1*scale} height={bandWidth} fill="var(--blue)" opacity=".2" />
          <line x1={px(horizontal)} x2={px(horizontal)} y1={py(1.4)} y2={py(2.5)} stroke="var(--green)" strokeWidth="1.5"/>
          <line x1={px(3.4)} x2={px(4.5)} y1={py(vertical)} y2={py(vertical)} stroke="var(--blue)" strokeWidth="1.5"/>
          {includeDiagonal && <g stroke="var(--orange)">
            <line {...diagonal} strokeWidth={bandWidth} opacity=".22" strokeLinecap="square"/>
            <line {...diagonal} strokeWidth="1.5" strokeDasharray="5 3"/>
          </g>}
          {feasible && (limit === 0
            ? <circle cx={px(horizontal)} cy={py(vertical)} r="4" fill="var(--ink)"/>
            : <g clipPath="url(#probe-band-box)" fill="var(--ink)" stroke="var(--ink)" opacity=".76">
                {includeDiagonal
                  ? <line {...diagonal} strokeWidth={bandWidth} strokeLinecap="square"/>
                  : <rect x={px(horizontal-limit)} y={py(vertical+limit)} width={bandWidth} height={bandWidth}/>}
              </g>)}
        </g>
        {zoom && <g>
          <circle cx={px(low)+1} cy={py(vertical-limit)-1} r="6" stroke="var(--ink)" strokeWidth="1.4" fill="none"/>
          <path d="M172 130L191 148" stroke="var(--ink)" strokeWidth="1.3"/>
          <rect x="176" y="148" width="96" height="96" rx="5" fill="var(--paper)" stroke="var(--line-strong)"/>
          <text x="224" y="168" fontSize="15" textAnchor="middle" fill="var(--ink)">放大 20 倍</text>
          <path d={'M201 229 v-'+leg+' l'+leg+' '+leg+'Z'} fill="var(--ink)" opacity=".76"/>
          <path d="M201 179V237" stroke="var(--green)" strokeWidth="2.1"/>
          <path d="M193 229H252" stroke="var(--blue)" strokeWidth="2.1"/>
          <path d={'M193 '+(221-leg)+'l57 57'} stroke="var(--orange)" strokeWidth="2.1"/>
        </g>}
        {[3.5,4,4.5].map(t => <text key={t} x={px(t)} y="265" textAnchor="middle" fontSize="12" fill="var(--ink)">{t}</text>)}
        {[1.5,2,2.5].map(t => <text key={t} x="38" y={py(t)+4} textAnchor="end" fontSize="12" fill="var(--ink)">{t}</text>)}
        <text x="52" y="13" fontSize="12" fill="var(--ink)">竖直位移</text>
        <text x="250" y="284" fontSize="12" fill="var(--ink)">水平位移</text>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls">
        <label><input type="checkbox" checked={includeDiagonal} onChange={e => setIncludeDiagonal(e.target.checked)}/> 加上 45° 斜探头</label>
        <label>每路绝对误差上限（mm）
          <select value={limit} onChange={e => setLimit(Number(e.target.value))}>
            {[0, 0.1, 0.12, 0.2].map(v => <option key={v} value={v}>{v.toFixed(2)}</option>)}
          </select>
        </label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>启用的读数（mm）</dt><dd>{includeDiagonal ? '水平 4.1，竖直 2.1，斜向 2.9√2' : '水平 4.1，竖直 2.1'}</dd></div>
        <div><dt>共同允许的水平位移（mm，约）</dt><dd>{feasible ? limit === 0 ? format(low) : '[' + format(low) + ', ' + format(high) + ']' : '无公共位置'}</dd></div>
      </dl>
    </div></div>
  </section>;
}
