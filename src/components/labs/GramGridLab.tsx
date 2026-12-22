import { useState } from 'react';

const fmt = (v: number) => String(v).replace('-', '−');
const x = (v: number) => 100 + 50 * v;
const y = (v: number) => 188 - 50 * v;
const presets = [[0, '正方格'], [1, '斜步 (1, 1)'], [2, '横步后退']] as const;
const ticks = Array.from({length: 20}, (_, i) => i - 9);

export function GramGridLab() {
  const [k, setK] = useState(1);
  const [weighted, setWeighted] = useState(false);
  const s = 3 - 2 * k;
  const diagonal = s * s + 4 * (1 + k * k);
  const cross = 4 * s * k;
  const label = '斜步为 (' + fmt(k) + ', 1)，先横走 ' + fmt(s) + '，再走两次斜步，到达固定终点 (3, 2)。';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="gram-grid-title">
      <div className="svd-lab-head">
        <h3 id="gram-grid-title">固定向量，改变斜步</h3>
        <p>蓝线从原点直达终点。沿绿色横线走 s 步，再沿橙线走两步，也到达同一个点。圆点把两次斜步分开。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 400 244" role="img" aria-label={label}>
            <g className="v-grid">
              {ticks.map(t => <line key={t} x1={x(t - 1.25*k)} y1={y(-1.25)} x2={x(t + 4*k)} y2={y(4)} />)}
              {[0,1,2,3].map(t => <line key={'row'+t} className={t===0 ? 'v-axis' : ''} x1={0} x2={400} y1={y(t)} y2={y(t)} />)}
            </g>
            <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(3.25)} stroke="var(--muted)" strokeDasharray="4 5" />
            <line x1={x(3)} y1={y(0)} x2={x(3)} y2={y(2)} stroke="var(--muted)" strokeDasharray="4 5" />
            <line x1={x(0)} y1={y(0)} x2={x(3)} y2={y(2)} stroke="#3265b6" strokeWidth={4} />
            <line x1={x(0)} y1={y(0)} x2={x(s)} y2={y(0)} stroke="var(--green)" strokeWidth={4} />
            <line x1={x(s)} y1={y(0)} x2={x(3)} y2={y(2)} stroke="var(--orange)" strokeWidth={3}
              strokeDasharray={s===0 ? '6 5' : undefined} />
            <circle cx={x(s+k)} cy={y(1)} r={5} fill="var(--orange)" stroke="var(--paper)" strokeWidth={1.3} />
            <circle cx={x(s)} cy={y(0)} r={4} fill="var(--green)" />
            <circle cx={x(0)} cy={y(0)} r={4} fill="var(--ink)" />
            <circle cx={x(3)} cy={y(2)} r={5} fill="#3265b6" />
            <g fill="var(--ink)" fontSize={16} fontWeight={600} textAnchor="middle">
              <text x={x(3)} y={y(2)-16}>(3, 2)</text>
              <text x={x(0)} y={y(0)+23}>O</text>
              <text x={x(s)} y={y(0)+44}>s = {fmt(s)}</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>斜步的水平分量 k <b>{fmt(k)}</b>
              <input type="range" min="-1" max="2" step="0.25" value={k} onChange={e=>setK(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {presets.map(([v,name])=>
              <button type="button" key={v} aria-pressed={k===v} className={k===v ? 'active' : ''} onClick={()=>setK(v)}>{name}</button>
            )}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>斜步</dt><dd>({fmt(k)}, 1)</dd></div>
            <div><dt>坐标 (s, t)</dt><dd>({fmt(s)}, 2)</dd></div>
            <div><dt>两段长度平方和</dt><dd>{fmt(diagonal)}</dd></div>
            <div><dt>交叉项 2kst</dt><dd>{fmt(cross)}</dd></div>
            <div style={{gridColumn:'1 / -1'}}><dt>合位移的长度平方</dt>
              <dd>{fmt(diagonal)} {cross < 0 ? '−' : '+'} {fmt(Math.abs(cross))} = {fmt(diagonal+cross)}</dd>
            </div>
          </dl>
          <label style={{display: 'block', marginTop: '0.75rem'}}>
            <input type="checkbox" checked={weighted} onChange={e => setWeighted(e.target.checked)} /> 竖直偏差的平方计四份
          </label>
          <p aria-live="polite" style={{fontVariantNumeric: 'tabular-nums'}}>
            {weighted ? '评分 3² + 4 × 2² = 25。直线长度平方仍是 13。' : '评分 3² + 2² = 13。移动滑块，看看评分会不会变。'}
          </p>
          <p className="svd-note">{s===0 ? '横步为零，只走两次斜步就够了。' : k===0 ? '两段互相垂直，可以直接用勾股定理。' : cross>0 ? '两段的横向分量同向，交叉项为正。' : '两段的横向分量相反，交叉项为负。'}</p>
        </div>
      </div>
    </section>
  );
}
