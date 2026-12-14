import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

const inputs = [[4,1,3,2], [5,0,4,1]];
const W = 440;
const H = 296;

export function ConvolutionLab() {
  const [h0, setH0] = useState(0.5);
  const [h1, setH1] = useState(0.5);
  const [cyclic, setCyclic] = useState(true);

  const [sample,select]=useState(0);
  const X=inputs[sample];
  const linear = Array.from({length: X.length + 1}, (_, n) => h0 * (X[n] ?? 0) + h1 * (X[n - 1] ?? 0));
  const y = cyclic ? [linear[0] + linear[X.length], ...linear.slice(1, X.length)] : linear;
  const left = (i: number) => 63 + 76 * i;
  const top = (v: number) => 134 - 15 * v;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="conv-lab-title">
      <div className="svd-lab-head">
        <h3 id="conv-lab-title">边界、滤波权重与交替成分</h3>
        <p>两份输入相差 (1, −1, 1, −1)。先比较周期平均后的结果，再微调权重，或保留零填充后的第五项。</p>
      </div>
      <div className="vector-presets" role="group" aria-label="四个输入样本">
        {inputs.map((values,i)=><button type="button" key={i} className={i===sample?'active':''}
          aria-pressed={i===sample} onClick={()=>select(i)}>({values.join(', ')})</button>)}
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'卷积输出 '+y.map(fmt).join('，')}>
            {[-6,-3,0,3,6].map(tick => <g key={tick}>
              <line x1="42" x2="422" y1={top(tick)} y2={top(tick)} stroke={tick === 0 ? 'var(--ink)' : 'var(--line)'}/>
              <text x="32" y={top(tick)+4} textAnchor="end" fontSize="16" fill="var(--ink)">{tick}</text>
            </g>)}
            {y.map((v, i) => <g key={i}>
              <rect x={left(i)} y={Math.min(top(v),top(0))} width="38" height={15*Math.abs(v)} rx="3" fill={v<0 ? 'var(--orange)' : 'var(--green)'}/>
              <text x={left(i)+19} y="283" textAnchor="middle" fontSize="16" fill="var(--ink)">y{i}</text>
              <text x={left(i)+19} y={top(v)+(v<0 ? 14 : -7)} textAnchor="middle" fontSize="16" fill="var(--ink)">{fmt(v)}</text>
            </g>)}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="滤波权重">
            {[[0.5,0.5,'等权平均'],[0.51,0.49,'略偏当前项'],[1,-1,'相邻差分']].map(([a,b,title])=>
              <button key={title} type="button" className={h0===a&&h1===b?'active':''} aria-pressed={h0===a&&h1===b}
                onClick={()=>{setH0(Number(a));setH1(Number(b));}}>{title}</button>)}
          </div>
          <div className="vector-controls">
            <label>h₀ <b>{fmt(h0)}</b>
              <input type="range" min="-1" max="1" step="0.01" value={h0} onChange={(e) => setH0(Number(e.target.value))} />
            </label>
            <label>h₁ <b>{fmt(h1)}</b>
              <input type="range" min="-1" max="1" step="0.01" value={h1} onChange={(e) => setH1(Number(e.target.value))} />
            </label>
            <div className="vector-presets">
              <button type="button" className={cyclic ? 'active' : ''} aria-pressed={cyclic} onClick={() => setCyclic(true)}>周期边界</button>
              <button type="button" className={!cyclic ? 'active' : ''} aria-pressed={!cyclic} onClick={() => setCyclic(false)}>零填充</button>
            </div>
          </div>
          <dl className="svd-readout signal-values" aria-live="polite">
            <div><dt>输出 y</dt><dd>({y.map((v) => fmt(v)).join(', ')})</dd></div>
            <div><dt>计算 y₀ 用的前项</dt><dd>{cyclic ? `x₃=${X[3]}` : '0'}</dd></div>
            <div><dt>{cyclic?'交替倍率':'第五项'}</dt><dd>{fmt(cyclic?h0-h1:linear[4])}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">{cyclic?
            '周期边界下，常量列乘 '+fmt(h0+h1)+'，交替列乘 '+fmt(h0-h1)+'。':
            '零填充时，第一项和第五项分别为 '+fmt(linear[0])+'、'+fmt(linear[4])+'。首尾接起来，两项之和为 '+fmt(linear[0]+linear[4])+'。'}</p>
        </div>
      </div>
    </section>
  );
}
