import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 420;
const H = 340;

function eig2(a: number, b: number, d: number) {
  const midpoint = (a + d) / 2;
  const radius = Math.hypot((a - d) / 2, b);
  // Sliders use tenths for a,d and twentieths for b. Test the determinant
  // on that integer grid so exact singularities survive floating point noise.
  const singular = 4 * Math.round(10*a) * Math.round(10*d) === Math.round(20*b) ** 2;
  const l1 = singular && midpoint <= 0 ? 0 : midpoint + radius;
  const l2 = singular && midpoint >= 0 ? 0 : midpoint - radius;
  return { l1, l2 };
}

function eigenvalue(x: number) {
  return x !== 0 && Number(x.toFixed(2)) === 0
    ? x.toExponential(3).replaceAll('-', '−') : fmt(x);
}

type Preset = [label: string, a: number, b: number, d: number];

function MatrixPresets({ values, options, onChange }: {
  values: [number, number, number];
  options: Preset[];
  onChange: (a: number, b: number, d: number) => void;
}) {
  const [a,b,d] = values;
  return (
    <div className="vector-presets" role="group" aria-label="矩阵示例">
      {options.map(([label,x,y,z]) => {
        const active = a===x && b===y && d===z;
        return <button key={label} type="button" aria-pressed={active}
          className={active ? 'active' : ''} onClick={() => onChange(x,y,z)}>{label}</button>;
      })}
    </div>
  );
}

export function EigenLab() {
  const [a, setA] = useState(2);
  const [d, setD] = useState(1);
  const [b, setB] = useState(0);
  const [degrees, setDegrees] = useState(0);
  const { l1, l2 } = eig2(a, b, d);
  const scale = 130 / Math.max(1, Math.abs(l1), Math.abs(l2));
  const sx = (x: number) => W / 2 + x * scale;
  const sy = (y: number) => H / 2 - y * scale;
  const angle = degrees * Math.PI / 180;
  const vx = Math.cos(angle);
  const vy = Math.sin(angle);
  const ax = a * vx + b * vy;
  const ay = b * vx + d * vy;
  const collinear = Math.abs(vx * ay - vy * ax) < 1e-10;
  const multiple = ax * vx + ay * vy;
  const ellipse: string[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const t = (i / 120) * Math.PI * 2;
    const x = Math.cos(t);
    const y = Math.sin(t);
    ellipse.push(`${sx(a * x + b * y)},${sy(b * x + d * y)}`);
  }
  return (
    <section className="svd-lab vector-lab" aria-labelledby="eigen-lab-title">
      <div className="svd-lab-head">
        <h3 id="eigen-lab-title">转动一支箭头，寻找留在原直线上的输入</h3>
        <p>矩阵的两行是 [a　b] 和 [b　d]。蓝点标出单位输入 v，橙点标出输出 Av。转动输入，观察橙点何时落在穿过蓝点和原点的虚线上。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'单位圆经对称矩阵映射后的' + (l1 && l2 ? '椭圆' : l1 || l2 ? '线段' : '原点')}>
            <g className="v-grid">
              <line className="v-axis" x1={sx(-3)} y1={sy(0)} x2={sx(3)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-2.5)} x2={sx(0)} y2={sy(2.5)} />
            </g>
            <circle cx={sx(0)} cy={sy(0)} r={scale} fill="none" stroke="var(--muted)" strokeDasharray="3 5" />
            <polyline points={ellipse.join(' ')} fill="none" stroke="var(--green)" strokeWidth={2} />
            <line x1={sx(-5 * vx)} y1={sy(-5 * vy)} x2={sx(5 * vx)} y2={sy(5 * vy)} stroke="var(--muted)" strokeDasharray="6 4" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(ax)} y2={sy(ay)} stroke="var(--orange)" strokeWidth={3} />
            <circle cx={sx(ax)} cy={sy(ay)} r={7} fill="var(--orange)" />
            <circle cx={sx(vx)} cy={sy(vy)} r={4} fill="#3b6ea5" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>输入方向 <b>{degrees}°</b>
              <input type="range" min="0" max="180" step="1" value={degrees} onChange={e => setDegrees(Number(e.target.value))} />
            </label>
            <label>a <b>{fmt(a)}</b>
              <input type="range" min="-2" max="3" step="0.1" value={a} onChange={(e) => setA(Number(e.target.value))} />
            </label>
            <label>d <b>{fmt(d)}</b>
              <input type="range" min="-2" max="3" step="0.1" value={d} onChange={(e) => setD(Number(e.target.value))} />
            </label>
            <label>b <b>{fmt(b)}</b>
              <input type="range" min="-1.5" max="1.5" step="0.05" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            <MatrixPresets values={[a,b,d]} options={[['水平伸长',2,0,1], ['竖直翻转',1,0,-1], ['压到横轴',1,0,0]]}
              onChange={(x,y,z)=>{ setA(x); setB(y); setD(z); }} />
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>λ₁</dt><dd>{eigenvalue(l1)}</dd></div>
            <div><dt>λ₂</dt><dd>{eigenvalue(l2)}</dd></div>
            <div><dt>输入 v</dt><dd>({fmt(vx)}, {fmt(vy)})</dd></div>
            <div><dt>输出 Av</dt><dd>({fmt(ax)}, {fmt(ay)})</dd></div>
            <div><dt>当前输入</dt><dd>{collinear ? `特征向量，倍率 ${fmt(multiple)}` : '输出偏离原直线'}</dd></div>
          </dl>
          <p className="svd-note">试试“竖直翻转”。输入方向为 45° 和 90° 时，两次输出都与输入等长；哪一次有一个倍率能描述整支箭头的变化？</p>
        </div>
      </div>
    </section>
  );
}

export function QuadraticFormLab() {
  const [a, setA] = useState(1);
  const [d, setD] = useState(2);
  const [b, setB] = useState(0.5);
  const { l1, l2 } = eig2(a, b, d);
  const [fit, setFit] = useState(false);
  const radii = [l1, l2].filter(x => x !== 0).map(x => 1 / Math.sqrt(Math.abs(x)));
  const scale = fit ? Math.min(55, 140 / Math.max(1, ...radii)) : 55;
  const cx = W / 2;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const paths: Record<string, string[]> = { positive: [], negative: [] };
  const visible = { positive: false, negative: false };
  // Include the principal axes exactly, even for very narrow hyperbolas.
  const phase = Math.atan2(2*b, a-d) / 2;
  let lastLevel = '';
  for (let i = 0; i <= 1440; i += 1) {
    const angle = phase + (i / 1440) * Math.PI * 2;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const value = a * x * x + 2 * b * x * y + d * y * y;
    const radius = 1 / Math.sqrt(Math.abs(value));
    if (radius > Math.hypot(cx, cy) / scale) {
      lastLevel = '';
      continue;
    }
    const level = value > 0 ? 'positive' : 'negative';
    if (Math.abs(radius * x * scale) <= cx && Math.abs(radius * y * scale) <= cy) visible[level] = true;
    paths[level].push(`${lastLevel === level ? 'L' : 'M'} ${sx(radius * x)} ${sy(radius * y)}`);
    lastLevel = level;
  }
  let kind = '不定 · 双曲线';
  if (l1 === 0 && l2 === 0) kind = '零矩阵 · 两条等高线都为空';
  else if (l2 > 1e-10) kind = '正定 · 椭圆';
  else if (l1 < -1e-10) kind = '负定 · 椭圆';
  else if (Math.abs(l2) < 1e-10) kind = '半正定 · 平行线';
  else if (Math.abs(l1) < 1e-10) kind = '半负定 · 平行线';

  return (
    <section className="svd-lab vector-lab" aria-labelledby="quad-lab-title">
      <div className="svd-lab-head">
        <h3 id="quad-lab-title">二次型的正负等值线</h3>
        <p>两条轴上的平方项系数为 a 和 d，交叉项的系数为 2b。绿色曲线表示得分 1，橙色曲线表示得分 −1。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="二次型的等高线">
            <g className="v-grid">
              <line className="v-axis" x1={sx(-3)} y1={sy(0)} x2={sx(3)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-2.8)} x2={sx(0)} y2={sy(2.8)} />
            </g>
            <path d={paths.positive.join(' ')} fill="none" stroke="var(--green)" strokeWidth={2.2} />
            <path d={paths.negative.join(' ')} fill="none" stroke="var(--orange)" strokeWidth={2.2} />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>a <b>{fmt(a)}</b>
              <input type="range" min="-2" max="3" step="0.1" value={a} onChange={(e) => setA(Number(e.target.value))} />
            </label>
            <label>d <b>{fmt(d)}</b>
              <input type="range" min="-2" max="3" step="0.1" value={d} onChange={(e) => setD(Number(e.target.value))} />
            </label>
            <label>b <b>{fmt(b)}</b>
              <input type="range" min="-1.5" max="1.5" step="0.05" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            <MatrixPresets values={[a,b,d]} options={[['椭圆',1,0.5,2], ['双曲线',1,0,-1], ['退化',1,1,1]]}
              onChange={(x,y,z)=>{ setA(x); setB(y); setD(z); }} />
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>λ₁</dt><dd>{eigenvalue(l1)}</dd></div>
            <div><dt>λ₂</dt><dd>{eigenvalue(l2)}</dd></div>
            <div><dt>类型</dt><dd>{kind}</dd></div>
          </dl>
          <p className="svd-note" role="status">
            {l1 <= 0 ? '得分 1 不可达。' : !visible.positive && '得分 1 可达，等值线在画框外。'}
            {l2 >= 0 ? '得分 −1 不可达。' : !visible.negative && '得分 −1 可达，等值线在画框外。'}
          </p>
          {(fit || (l1 > 0 && !visible.positive) || (l2 < 0 && !visible.negative)) &&
            <button type="button" onClick={() => setFit(!fit)}>{fit ? '恢复原比例' : '缩放到可见范围'}</button>}
          <p className="svd-note">试着把 a 和 d 都设为 1。让 b 从 0 经过 1 再继续增大，留意较小特征值的符号。</p>
        </div>
      </div>
    </section>
  );
}
