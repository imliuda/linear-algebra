import { useState } from 'react';

const W = 500;
const H = 380;
const TMIN = -2.5;
const TMAX = 2.5;
const YMIN = -12;
const YMAX = 12;
const px = (t: number) => 30 + ((t - TMIN) / (TMAX - TMIN)) * (W - 60);
const py = (y: number) => H - 30 - ((y - YMIN) / (YMAX - YMIN)) * (H - 60);

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(3)).toString().replace('-', '−');
}

function path(f: (t: number) => number) {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const t = TMIN + (i / 120) * (TMAX - TMIN);
    pts.push(`${px(t).toFixed(2)},${py(f(t)).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')}`;
}

function Grid() {
  const lines = [];
  for (let t = -2; t <= 2; t += 1) {
    lines.push(<line key={`x${t}`} x1={px(t)} y1={py(YMIN)} x2={px(t)} y2={py(YMAX)} />);
  }
  for (let y = YMIN; y <= YMAX; y += 2) {
    lines.push(<line key={`y${y}`} x1={px(TMIN)} y1={py(y)} x2={px(TMAX)} y2={py(y)} />);
  }
  return (
    <g className="v-grid">
      {lines}
      <line className="v-axis" x1={px(TMIN)} y1={py(0)} x2={px(TMAX)} y2={py(0)} />
      <line className="v-axis" x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} />
      <g fill="var(--muted)" stroke="none" fontSize={12}>
        {[-2, -1, 0, 1, 2].map(t => <text key={t} x={px(t) - 5} y={py(0) + 15}>{fmt(t)}</text>)}
        {[-8, -4, 4, 8].map(y => <text key={y} x={px(0) - 7} y={py(y) + 4} textAnchor="end">{fmt(y)}</text>)}
        <text x={px(TMAX) + 6} y={py(0) + 5}>t</text>
      </g>
    </g>
  );
}

export function PolyLab() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(-1);
  const f = (t: number) => a + b * t + c * t * t;
  const at1 = a + b + c;
  const plot = (fn: (t: number) => number, color: string, dash = '') => (
    <path d={path(fn)} fill="none" stroke={color} strokeWidth={2.4} strokeDasharray={dash} />
  );

  return (
    <section className="svd-lab vector-lab" aria-labelledby="poly-title">
      <div className="svd-lab-head">
        <h3 id="poly-title">三个系数怎样确定一整条曲线？</h3>
        <p>固定基 1, t, t²。改变系数 a,b,c；图中三条虚线分别是 a、bt、ct² 的贡献，实线是相加后的 f(t)。红点标出它与纵轴的交点。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="二次函数由三个基函数叠加">
            <Grid />
            {plot(() => a, 'var(--green)', '6 4')}
            {plot((t) => b * t, 'var(--orange)', '6 4')}
            {plot((t) => c * t * t, 'var(--blue)', '6 4')}
            {plot(f, 'var(--ink)', '')}
            <line x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} stroke="var(--red)" strokeWidth={1.2} strokeDasharray="4 4" />
            <circle cx={px(0)} cy={py(a)} r={5} fill="var(--red)" />
            <text x={px(0) + 8} y={py(a) - 8} fill="var(--red)" fontSize={12} fontWeight={600}>f(0)={fmt(a)}</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>常数 a <b>{fmt(a)}</b>
              <input type="range" min="-4" max="4" step="0.5" value={a} onChange={(e) => setA(Number(e.target.value))} />
            </label>
            <label>一次系数 b <b>{fmt(b)}</b>
              <input type="range" min="-4" max="4" step="0.5" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
            <label>二次系数 c <b>{fmt(c)}</b>
              <input type="range" min="-3" max="3" step="0.5" value={c} onChange={(e) => setC(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => { setA(2); setB(3); setC(-1); }}>书中曲线</button>
            <button type="button" onClick={() => { setA(0); setB(0); setC(1); }}>只留二次项</button>
            <button type="button" onClick={() => { setA(0); setB(2); setC(0); }}>过原点的直线</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>f(0)=a</dt><dd>{fmt(a)}</dd></div>
            <div><dt>f(1)=a+b+c</dt><dd>{fmt(at1)}</dd></div>
          </dl>
          <p className="svd-note">三个基函数各自贡献一条曲线；把同一横坐标处的高度相加，得到完整的 f(t)。</p>
        </div>
      </div>
    </section>
  );
}

export function PolynomialSplitLab() {
  const [leftLinear, setLeftLinear] = useState(1);
  const [sharedLinear, setSharedLinear] = useState(true);
  const rightLinear = 3 - leftLinear;
  const valid = sharedLinear || rightLinear === 0;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="poly-split-title">
      <div className="svd-lab-head">
        <h3 id="poly-split-title">把同一条曲线分写在两张记录单上</h3>
        <p>第一张可以写常数项和一次项。改变它分到的一次项系数，第二张补足剩下的部分。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>第一张的一次项系数 <b>{fmt(leftLinear)}</b>
            <input type="range" min="-2" max="5" step="0.5" value={leftLinear}
              onChange={(event) => setLeftLinear(Number(event.target.value))} />
          </label>
          <div className="vector-presets" role="group" aria-label="第二张允许填写的项">
            <button type="button" aria-pressed={sharedLinear} className={sharedLinear ? 'active' : ''}
              onClick={() => setSharedLinear(true)}>第二张可写一次、二次项</button>
            <button type="button" aria-pressed={!sharedLinear} className={sharedLinear ? '' : 'active'}
              onClick={() => setSharedLinear(false)}>第二张只写二次项</button>
          </div>
        </div>
        <table className="calc-table" aria-label="两张记录单和总和的系数">
          <thead><tr><th scope="col">记录单</th><th scope="col">常数项</th><th scope="col">一次项</th><th scope="col">二次项</th></tr></thead>
          <tbody>
            <tr><th scope="row">第一张</th><td>2</td><td>{fmt(leftLinear)}</td><td>0</td></tr>
            <tr><th scope="row">第二张</th><td>0</td><td>{fmt(rightLinear)}</td><td>−1</td></tr>
            <tr className="sum"><th scope="row">总和</th><td>2</td><td>3</td><td>−1</td></tr>
          </tbody>
        </table>
      </div>
      <p className="svd-note" aria-live="polite">{valid
        ? (sharedLinear ? '这份拆法符合约定。试着再挪半份一次项，观察总和。' : '这份拆法符合约定。再挪任意非零份数的一次项，第二张就会超出范围。')
        : '总和正确，但第二张仍有一次项。要符合约定，这一格必须归零。'}</p>
    </section>
  );
}

export function SampleFreedomLab() {
  const [k, setK] = useState(1);
  const [sample, setSample] = useState(-1);
  const linear = (t: number) => 1 + t;
  const curve = (t: number) => linear(t) + k * t * (t - 1);
  const reading = curve(sample);
  const repeated = sample === 0 || sample === 1;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="sample-freedom-title">
      <div className="svd-lab-head">
        <h3 id="sample-freedom-title">第三次在哪里测，才能分辨这些曲线？</h3>
        <p>虚线连接固定的两个采样点。先改变 k，再把第三个采样位置 s 移到 0 或 1，观察第三次读数还会不会随 k 变化。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="经过固定两点的多项式，以及可移动的第三个采样点">
            <Grid />
            <path d={path(linear)} fill="none" stroke="var(--orange)" strokeWidth={2} strokeDasharray="6 4" />
            <path d={path(curve)} fill="none" stroke="var(--ink)" strokeWidth={2.5} />
            <line x1={px(sample)} y1={py(YMIN)} x2={px(sample)} y2={py(YMAX)} stroke="var(--red)" strokeWidth={1} strokeDasharray="4 4" />
            <circle cx={px(0)} cy={py(1)} r={4} fill="var(--green)" />
            <circle cx={px(1)} cy={py(2)} r={4} fill="var(--green)" />
            <circle cx={px(sample)} cy={py(reading)} r={7} fill="none" stroke="var(--red)" strokeWidth={2} />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>系数 k <b>{fmt(k)}</b>
              <input type="range" min="-2" max="2" step="0.5" value={k} onChange={(event) => setK(Number(event.target.value))} />
            </label>
            <label>第三个位置 s <b>{fmt(sample)}</b>
              <input type="range" min="-1.5" max="1.5" step="0.5" value={sample} onChange={(event) => setSample(Number(event.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>原有读数 p(0), p(1)</dt><dd>({fmt(curve(0))}, {fmt(curve(1))})</dd></div>
            <div><dt>第三次读数 p(s)</dt><dd>{fmt(reading)}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">{repeated
            ? '这里重复了原有采样点。无论怎样改变 k，这一处的读数都相同。'
            : '这个位置与前两处都不同。保持 s 不动，试着调节 k，观察新增读数怎样区分曲线。'}</p>
        </div>
      </div>
    </section>
  );
}
