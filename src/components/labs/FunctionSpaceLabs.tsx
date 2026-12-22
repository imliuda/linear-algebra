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

// The bridge measurements fix the endpoints. Only the quadratic term
// controls the vertical distance from the chord at the halfway mark.
function ArchSpan({ c }: { c: number }) {
  const middle = 3 - c / 4;
  const y = (value: number) => 244 - 92 * (value - 2);
  const gap = fmt(Math.abs(c) * 25);
  const note = c === 0 ? '与细绳重合' : `比细绳${c < 0 ? '高' : '低'} ${gap} 厘米`;
  // For a quadratic Bézier, the height at t=1/2 is (A + 2C + B)/4.
  const curve = `M48 244 Q200 ${y(2 * middle - 3)} 352 60`;
  return (
    <svg viewBox="0 0 400 316" role="img" aria-label={`A 到 B 的局部放大图。两端高 2 米和 4 米，中间高 ${fmt(middle)} 米，${note}。`}>
      <g fontSize="16" fill="var(--ink)" textAnchor="middle">
        <g stroke="var(--line)" strokeWidth="1.2">
          <path d="M48 60H352M48 152H352M48 244H352M48 60V244M352 60V244"/>
          <path d="M200 60V244" stroke="var(--muted)" strokeDasharray="3 5"/>
        </g>
        <path d={curve + ' Z'} fill="var(--green)" fillOpacity=".13"/>
        <path d="M48 244L352 60" stroke="var(--muted)" strokeWidth="2" strokeDasharray="6 4"/>
        <path d={curve} stroke="var(--green)" strokeWidth="3.5" fill="none"/>
        <path d={`M200 152V${y(middle)}`} stroke="var(--orange)" strokeWidth="3"/>
        <g stroke="var(--paper)" strokeWidth="1.5">
          <circle cx="48" cy="244" r="5.5" fill="var(--green)"/>
          <circle cx="352" cy="60" r="5.5" fill="var(--green)"/>
          <circle cx="200" cy="152" r="4" fill="var(--muted)"/>
          <circle cx="200" cy={y(middle)} r="5.5" fill="var(--orange)"/>
        </g>
        <text x="44" y="199" stroke="var(--bg)" strokeWidth="5" paintOrder="stroke">A · 2 米</text>
        <text x="340" y="40">B · 4 米</text>
        <text x="50" y="271">0 米</text>
        <text x="200" y="271">2 米</text>
        <text x="351" y="271">4 米</text>
        <text x="200" y="300" fontSize="14" fill="var(--muted)">从 A 向右的水平距离</text>
        <text x="46" y="35" textAnchor="start" fontSize="19" fontWeight="600">中间高 {fmt(middle)} 米</text>
        <text x="60" y="86" textAnchor="start">{note}</text>
      </g>
    </svg>
  );
}

export function PolyLab() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(-1);
  const f = (t: number) => a + b * t + c * t * t;
  const at1 = a + b + c;
  const matches = a === 2 && at1 === 4;
  const [showTerms, setShowTerms] = useState(false);
  const zoom = matches && !showTerms;
  function selectArch(value: number) {
    setA(2);
    setB(2 - value);
    setC(value);
    setShowTerms(false);
  }
  const plot = (fn: (t: number) => number, color: string, dash = '') => (
    <path d={path(fn)} fill="none" stroke={color} strokeWidth={2.4} strokeDasharray={dash} />
  );

  return (
    <section className="svd-lab vector-lab" aria-labelledby="poly-title">
      <div className="svd-lab-head">
        <h3 id="poly-title">两处读数不变，拱线能变吗？</h3>
        <p>{zoom ? '虚线段表示细绳，实线表示选中的曲线。圆点标出正中间的高度。' :
          '调节三个系数，观察常数项、一次项和二次项相加后怎样得到整条曲线。'}</p>
        <div className="vector-presets">
          {([[-1, '书中曲线'], [-0.5, '较平的拱线'], [0, '两点连线']] as const).map(([value, label]) =>
            <button type="button" key={value} aria-pressed={zoom && c === value}
              className={zoom && c === value ? 'active' : ''} onClick={() => selectArch(value)}>{label}</button>
          )}
        </div>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap" style={{order: 0}}>
          {zoom ? <ArchSpan c={c} /> : <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="二次函数由三个基函数叠加">
            <Grid />
            {plot(() => a, 'var(--green)', '6 4')}
            {plot((t) => b * t, 'var(--orange)', '6 4')}
            {plot((t) => c * t * t, 'var(--blue)', '6 4')}
            {plot(f, 'var(--ink)', '')}
            <line x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} stroke="var(--red)" strokeWidth={1.2} strokeDasharray="4 4" />
            <circle cx={px(0)} cy={py(a)} r={5} fill="var(--red)" />
            <text x={px(0) + 8} y={py(a) - 8} fill="var(--red)" fontSize={12} fontWeight={600}>f(0)={fmt(a)}</text>
          </svg>}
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
            {matches && <button type="button" onClick={() => setShowTerms(!showTerms)}>{zoom ? '分开看三项' : '放大两点之间'}</button>}
            <button type="button" onClick={() => { setA(0); setB(0); setC(1); }}>只留二次项</button>
            <button type="button" onClick={() => { setA(0); setB(2); setC(0); }}>过原点的直线</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>f(0)=a</dt><dd>{fmt(a)}</dd></div>
            <div><dt>f(1)=a+b+c</dt><dd>{fmt(at1)}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">
            {zoom ? `两端仍为 2 米和 4 米。此时 k = −c = ${fmt(-c)}，中点高 3 + k/4 = ${fmt(f(0.5))} 米。` :
              '三条虚线分别表示 a、bt、ct²，实线是它们的和。' + (matches ? '' : '调到 a = 2，b + c = 2，曲线就会重新通过 A、B。')}
          </p>
        </div>
      </div>
    </section>
  );
}

const sampleNodes = [-1, 0, 1];
const originalValues = [-2, 2, 4];

// On [-1, 1] the middle sample is halfway along the Bézier parameter.
function CorrectionPlot({ heights, difference }: { heights: number[]; difference: boolean }) {
  const x = (t: number) => 192 + 148 * t;
  const y = (v: number) => difference ? 192 - 128 * v : 170 - 23 * v;
  const curve = ([left, middle, right]: number[]) => {
    const control = 2 * middle - (left + right) / 2;
    return `M${x(-1)} ${y(left)} Q${x(0)} ${y(control)} ${x(1)} ${y(right)}`;
  };
  const title = difference ? '各处的改变量' : '改动前后的高度';
  const ticks = difference ? [0, 0.5, 1] : [-2, 0, 2, 4, 5];
  const half = atHalf(heights);
  return (
    <div className="svd-plot-wrap">
      <svg viewBox="0 0 378 256" role="img" aria-label={`${title}。从左到右三个测点分别为 ${heights.map(fmt).join('、')}，在 t 为二分之一处是 ${fmt(half)}。`}>
        <g fontSize="16" fill="var(--ink)">
          <text x="20" y="28" fontWeight="600">{title}</text>
          <text x="356" y="28" textAnchor="end">{difference ? 'h' : 'q'}(½) = {fmt(half)}</text>
          {ticks.map(v => <g key={v}>
            <line x1="38" x2="350" y1={y(v)} y2={y(v)} stroke={v === 0 ? 'var(--muted)' : 'var(--line)'} />
            <text x="31" y={y(v) + 5} textAnchor="end" fontSize="15">{fmt(v)}</text>
          </g>)}
          {[-1, 0, 0.5, 1].map(t => <g key={t}>
            <line x1={x(t)} x2={x(t)} y1="45" y2="222" stroke={t === 0.5 ? 'var(--orange)' : 'var(--line)'} strokeDasharray={t === 0.5 ? '4 4' : undefined} />
            <text x={x(t)} y="243" textAnchor="middle">{t === 0.5 ? '½' : fmt(t)}</text>
          </g>)}
          <text x="361" y="243" fontStyle="italic">t</text>
        </g>
        {difference
          ? <path d={curve(heights) + ` V${y(0)} H${x(-1)} Z`} fill="var(--green)" opacity=".11"/>
          : <path d={curve(originalValues)} stroke="var(--muted)" strokeDasharray="6 4" strokeWidth="2" fill="none"/>}
        <path d={curve(heights)} stroke="var(--green)" strokeWidth="3" fill="none"/>
        {sampleNodes.map((t, i) => <circle key={t} cx={x(t)} cy={y(heights[i])} r="5" strokeWidth="2" stroke="var(--paper)" fill="var(--green)" />)}
        <circle cx={x(0.5)} cy={y(half)} r="6" fill="var(--orange)" stroke="var(--paper)" strokeWidth="2" />
      </svg>
    </div>
  );
}

// The three interpolation basis functions at t = 1/2 have weights −1/8, 6/8 and 3/8.
function atHalf([left, middle, right]: number[]) {
  return (-left + 6 * middle + 3 * right) / 8;
}

export function CurveCorrectionLab() {
  const [changes, setChanges] = useState([1, 0, 0]);
  const values = originalValues.map((v, i) => v + changes[i]);
  const change = atHalf(changes);
  const result = change === 0 ? '高度不变' : `${change > 0 ? '升高' : '降低'}了 ${fmt(Math.abs(change))}`;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="curve-correction-title">
      <div className="svd-lab-head">
        <h3 id="curve-correction-title">试着改动表里的三个数</h3>
        <p>先看左栏加 1 的结果。再选其他栏，改动会叠加。按已选的按钮可以取消这一项。</p>
      </div>
      <div className="vector-presets">
        {['左栏', '中栏', '右栏'].map((label, i) =>
          <button key={label} type="button" className={changes[i] ? 'active' : ''} aria-pressed={!!changes[i]}
            onClick={() => setChanges(prev => prev.map((v, j) => i === j ? 1 - v : v))}>
            {label}加 1
          </button>
        )}
        <button type="button" onClick={() => setChanges([1, 0, 0])}>重置</button>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 18rem), 1fr))', gap: '0.75rem'}}>
        <CorrectionPlot heights={values} difference={false} />
        <CorrectionPlot heights={changes} difference />
      </div>
      <p className="svd-note" aria-live="polite">
        三个高度为 ({values.map(fmt).join(', ')})。在 t = ½ 处，原来是 {fmt(atHalf(originalValues))}，现在是 {fmt(atHalf(values))}，{result}。
      </p>
    </section>
  );
}

export function InterpolationBasisLab() {
  const [values, setValues] = useState(originalValues);
  const [u, v, w] = values;
  const coefficients = [v, (w-u)/2, (u+w)/2-v];
  const tuple = (xs: number[]) => '(' + xs.map(fmt).join(', ') + ')';
  const projectX = (t: number) => 250 + 155*t;
  const projectY = (h: number) => 174 - 30*h;
  // A quadratic Bézier represents the interpolating parabola exactly on [-1.35, 1.35].
  function curve([a, b, c]: number[]) {
    const t = 1.35;
    const y = (s: number) => projectY(a + b*s + c*s*s);
    return 'M' + projectX(-t) + ' ' + y(-t) + ' Q250 ' + projectY(a-c*t*t) + ' ' + projectX(t) + ' ' + y(t);
  }

  return (
    <section className="svd-lab vector-lab" aria-labelledby="interpolation-title">
      <div className="svd-lab-head">
        <h3 id="interpolation-title">用三个高度调节一条曲线</h3>
        <p>虚线表示初始曲线，实线经过三个圆点。先把中间的高度从 2 调到 3，观察两端。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 500 380" role="img" aria-label={'三个高度依次为 ' + tuple(values) + '，多项式系数为 ' + tuple(coefficients)}>
            {[-4,-2,0,2,4].map(h => <g key={h}>
              <line x1={40} x2={460} y1={projectY(h)} y2={projectY(h)} stroke={h ? 'var(--line)' : 'var(--muted)'} />
              <text x={33} y={projectY(h)+6} fontSize={17} fill="var(--muted)" textAnchor="end">{fmt(h)}</text>
            </g>)}
            {sampleNodes.map(t => <g key={t}>
              <line x1={projectX(t)} x2={projectX(t)} y1={24} y2={324} stroke="var(--line-strong)" strokeDasharray={t ? '4 5' : undefined}/>
              <text x={projectX(t)} y={353} textAnchor="middle" fontSize={18} fill="var(--ink)">t = {fmt(t)}</text>
            </g>)}
            <svg x={40} y={24} width={420} height={300} viewBox="40 24 420 300" overflow="hidden">
              <path d={curve([2,3,-1])} stroke="var(--muted)" strokeDasharray="7 6" strokeWidth={2} fill="none" />
              <path d={curve(coefficients)} stroke="var(--green)" strokeWidth={3} fill="none" />
            </svg>
            {values.map((h,i) => <g key={i} transform={'translate('+projectX(sampleNodes[i])+' '+projectY(h)+')'}>
              <circle r={7} fill="var(--paper)" stroke="var(--green)" strokeWidth={3}/>
              <text y={-15} fontSize={20} fontWeight={600} fill="var(--ink)" stroke="var(--bg)" strokeWidth={5} paintOrder="stroke" textAnchor="middle">{fmt(h)}</text>
            </g>)}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            {sampleNodes.map((t,i) => <label key={t}>p({fmt(t)}) <b>{fmt(values[i])}</b>
              <input type="range" min="-4" max="4" step="1" value={values[i]}
                onChange={e=>setValues(values.map((value,j)=>i===j ? e.target.valueAsNumber : value))} />
            </label>)}
          </div>
          <div className="vector-presets">
            <button type="button" onClick={()=>setValues(originalValues)}>恢复初始曲线</button>
            {sampleNodes.map((t,i) => <button type="button" key={t}
              onClick={()=>setValues(sampleNodes.map((_,j)=>i===j ? 1 : 0))}>只在 {fmt(t)} 处取 1</button>)}
          </div>
          <dl className="svd-readout" style={{gridTemplateColumns:'1fr'}} aria-live="polite">
            <div><dt>三个函数值 p(−1), p(0), p(1)</dt><dd>{tuple(values)}</dd></div>
            <div><dt>常数项、一次项、二次项的系数</dt><dd>{tuple(coefficients)}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function PolynomialSplitLab() {
  const [leftLinear, setLeftLinear] = useState(1);
  const [sharedLinear, setSharedLinear] = useState(true);
  const [bridge, setBridge] = useState(false);
  const rightLinear = 3 - leftLinear;
  const valid = bridge ? rightLinear === 1 : sharedLinear || rightLinear === 0;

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
            <button type="button" aria-pressed={!bridge && sharedLinear} className={!bridge && sharedLinear ? 'active' : ''}
              onClick={() => {setBridge(false);setSharedLinear(true)}}>第二张可写一次、二次项</button>
            <button type="button" aria-pressed={!bridge && !sharedLinear} className={!bridge && !sharedLinear ? 'active' : ''}
              onClick={() => {setBridge(false);setSharedLinear(false)}}>第二张只写二次项</button>
            <button type="button" aria-pressed={bridge} className={bridge ? 'active' : ''}
              onClick={() => setBridge(true)}>第二张在两端为零</button>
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
      <p className="svd-note" aria-live="polite">{bridge ?
        <>第二张在左端为 0，在右端为 {fmt(rightLinear-1)}。{valid?'这份拆法符合约定。第一张正是连接两端的细绳，第二张在中间多出 0.25 米。':'总和没变，但第一张直线在右端没有穿过指定的点。'}</> : valid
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
  const sensitivity = sample * (sample - 1);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="sample-freedom-title">
      <div className="svd-lab-head">
        <h3 id="sample-freedom-title">第三次在哪里测，才能分辨这些曲线？</h3>
        <p>虚线是连接 (0, 1) 和 (1, 2) 的直线，实线是 rₖ。把第三个位置 s 移到 0 或 1，再调 k，读数还会变吗？</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`在 ${fmt(sample)} 处，曲线的高度是 ${fmt(reading)}，直线的高度是 ${fmt(linear(sample))}。`}>
            <Grid />
            <path d={path(linear)} fill="none" stroke="var(--orange)" strokeWidth={2} strokeDasharray="6 4" />
            <path d={path(curve)} fill="none" stroke="var(--ink)" strokeWidth={2.5} />
            <line x1={px(sample)} y1={py(YMIN)} x2={px(sample)} y2={py(YMAX)} stroke="var(--red)" strokeWidth={1} strokeDasharray="4 4" />
            <circle cx={px(0)} cy={py(1)} r={4} fill="var(--green)" />
            <circle cx={px(1)} cy={py(2)} r={4} fill="var(--green)" />
            <line x1={px(sample)} x2={px(sample)} y1={py(linear(sample))} y2={py(reading)} stroke="var(--red)" strokeWidth={3} />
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
            <div><dt>两端读数 rₖ(0), rₖ(1)</dt><dd>({fmt(curve(0))}, {fmt(curve(1))})</dd></div>
            <div><dt>第三次读数 rₖ(s)</dt><dd>{fmt(reading)}</dd></div>
          </dl>
          <div className="vector-presets">
            <button type="button" onClick={() => setSample(0.5)}>在两点正中量</button>
            <button type="button" onClick={() => setSample(-1)}>在左侧延长线上量</button>
            <button type="button" onClick={() => setSample(1)}>重测右端</button>
          </div>
          <p className="svd-note" aria-live="polite">{repeated
            ? '这里重复了原有采样点。s(s−1) 等于零，怎样改变 k，读数都不变。'
            : <>这一处与两端不同。k 每增加 1，读数就{sensitivity > 0 ? '升高' : '降低'} {fmt(Math.abs(sensitivity))}，因为 s(s−1) = {fmt(sensitivity)}。
              {k===0 ? '眼下 k 为零，曲线暂时与直线重合。试着移动 k。' : '看空心圈与虚线相隔多远。'}</>}</p>
        </div>
      </div>
    </section>
  );
}
