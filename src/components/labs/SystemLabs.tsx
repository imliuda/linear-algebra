import { useState, type ReactNode } from 'react';

const W = 520;
const H = 400;
const XMIN = -2;
const XMAX = 10;
const YMIN = -2;
const YMAX = 10;
const sx = (W - 60) / (XMAX - XMIN);
const sy = (H - 60) / (YMAX - YMIN);
const px = (x: number) => 30 + (x - XMIN) * sx;
const py = (y: number) => H - 30 - (y - YMIN) * sy;

function fmt(x: number) {
  if (!Number.isFinite(x)) return '∞';
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(3)).toString().replace('-', '−');
}

function Grid() {
  const lines = [];
  for (let v = 0; v <= 10; v += 1) {
    lines.push(<line key={`x${v}`} x1={px(v)} y1={py(YMIN)} x2={px(v)} y2={py(YMAX)} />);
    lines.push(<line key={`y${v}`} x1={px(XMIN)} y1={py(v)} x2={px(XMAX)} y2={py(v)} />);
  }
  return (
    <g className="v-grid">
      {lines}
      <line className="v-axis" x1={px(XMIN)} y1={py(0)} x2={px(XMAX)} y2={py(0)} />
      <line className="v-axis" x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} />
    </g>
  );
}

export function SystemIntersectionLab({ photo = false }: { photo?: boolean }) {
  const [k, setK] = useState(1);
  const [b, setB] = useState(8);
  const coefficient = k - 2;
  const right = b - 10;
  const unique = coefficient !== 0;
  const y = unique ? right / coefficient : NaN;
  const x = unique ? 5 - y : NaN;
  const coincident = !unique && right === 0;
  const onGraph = unique && x >= XMIN && x <= XMAX && y >= YMIN && y <= YMAX;
  const rounded = unique && (Math.abs(x - Number(x.toFixed(3))) > 1e-9 || Math.abs(y - Number(y.toFixed(3))) > 1e-9);
  const pointLabel = (rounded ? '≈ ' : '') + '(' + fmt(x) + ', ' + fmt(y) + ')';
  const status = unique ? '两条直线交于一点' : coincident ? '两条直线重合' : '两条直线平行，无解';
  const brightness = !unique
    ? coincident ? '粗线段上的每一点都能表示一张符合条件的照片。' : '方程组连实数解都没有，当然也找不到这样的照片。'
    : x >= 0 && x <= 5 && y >= 0 && y <= 5
      ? '交点在粗线段上，两格亮度都在 0 到 5 之间。'
      : '方程组有唯一实数解，但交点落在粗线段以外。' + (x < 0 ? '左格' : '右格') + '亮度为负，找不到这样的照片。';

  return (
    <section className="svd-lab vector-lab" aria-labelledby="sys-title">
      <div className="svd-lab-head">
        <h3 id="sys-title">{photo ? '交点能表示一张照片吗？' : '约束相交还是冲突？'}</h3>
        <p>第一条固定为 x+y=5，第二条是 2x+ky=b。{photo
          ? '横轴是左格亮度，纵轴是右格亮度。粗线段从 (0, 5) 到 (5, 0)。先把 b 调到 11，再把 k 调到 2。'
          : '改变 k 和 b，观察交点数怎样变化。'}</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={photo ? status + '。' + brightness : '两条直线的交点、平行与重合'}>
            <Grid />
            <line x1={px(XMIN)} y1={py(5 - XMIN)} x2={px(XMAX)} y2={py(5 - XMAX)} stroke="var(--green)" strokeWidth={photo ? 1.4 : 2.6} />
            {photo && <g fill="var(--ink)" fontSize="16" textAnchor="middle">
              <line x1={px(0)} y1={py(5)} x2={px(5)} y2={py(0)} stroke="var(--green)" strokeWidth="7" strokeLinecap="round" />
              <text x={px(0)-14} y={py(0)+18}>0</text>
              <text x={px(0)-14} y={py(5)+6}>5</text>
              <text x={px(5)} y={py(0)+22}>5</text>
            </g>}
            {Math.abs(k) > 1e-9 ? (
              <line x1={px(XMIN)} y1={py((b - 2 * XMIN) / k)} x2={px(XMAX)} y2={py((b - 2 * XMAX) / k)} stroke="var(--orange)" strokeDasharray="7 4" strokeWidth={2.6} />
            ) : (
              <line x1={px(b / 2)} y1={py(YMIN)} x2={px(b / 2)} y2={py(YMAX)} stroke="var(--orange)" strokeDasharray="7 4" strokeWidth={2.6} />
            )}
            {onGraph && <circle cx={px(x)} cy={py(y)} r={photo ? 7 : 5} fill="var(--red)" stroke={photo ? 'var(--paper)' : 'none'} strokeWidth="2"/>}
            {onGraph && <text x={px(x) + 8} y={py(y) - 8} fill="var(--red)" stroke={photo ? 'var(--paper)' : 'none'} strokeWidth="3" paintOrder="stroke" fontSize={photo ? 16 : 12} fontWeight={600}>{pointLabel}</text>}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>第二条的 y 系数 k <b>{fmt(k)}</b>
              <input type="range" min="-2" max="4" step="0.25" value={k} onChange={(e) => setK(Number(e.target.value))} />
            </label>
            <label>右端 b <b>{fmt(b)}</b>
              <input type="range" min="0" max="14" step="0.5" value={b} onChange={(e) => setB(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => { setK(1); setB(8); }}>交于一点</button>
            {photo && <button type="button" onClick={() => { setK(1); setB(11); }}>k = 1，b = 11</button>}
            <button type="button" onClick={() => { setK(2); setB(10); }}>重合</button>
            <button type="button" onClick={() => { setK(2); setB(11); }}>平行</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>消元后第二式</dt><dd>{equationText(0, coefficient, right)}</dd></div>
            <div><dt>{photo ? '实数解' : '解'}</dt><dd>{unique ? pointLabel : coincident ? '无穷多解' : '无解'}</dd></div>
          </dl>
          <p className="svd-note" role="status">{status}。{unique && !onGraph && '交点在当前方格之外，可在上方读取坐标。'}{photo && brightness}</p>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    label: '原方程组',
    note: '从增广矩阵开始，三行分别是三个方程。',
    rows: [[1, 1, 1, 6], [2, 1, 3, 13], [1, -1, 1, 2]],
    changedRows: [],
  },
  {
    label: '消去 x',
    note: 'R₂←R₂−2R₁，R₃←R₃−R₁。第二、三行的 x 系数变成 0。',
    rows: [[1, 1, 1, 6], [0, -1, 1, 1], [0, -2, 0, -4]],
    changedRows: [1, 2],
  },
  {
    label: '消去 y',
    note: 'R₃←R₃−2R₂。第三行变成 −2z=−6。',
    rows: [[1, 1, 1, 6], [0, -1, 1, 1], [0, 0, -2, -6]],
    changedRows: [2],
  },
  {
    label: '主元归一化',
    note: 'R₂←−R₂，R₃←−½R₃。主元都变成 1。',
    rows: [[1, 1, 1, 6], [0, 1, -1, -1], [0, 0, 1, 3]],
    changedRows: [1, 2],
  },
  {
    label: '消去上方的 z',
    note: 'R₁←R₁−R₃，R₂←R₂+R₃。此时第二行已经能读出 y。',
    rows: [[1, 1, 0, 3], [0, 1, 0, 2], [0, 0, 1, 3]],
    changedRows: [0, 1],
  },
  {
    label: '消去上方的 y',
    note: 'R₁←R₁−R₂，得到简化行阶梯形：x=1，y=2，z=3。',
    rows: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]],
    changedRows: [0],
  },
];

export function EliminationStepsLab() {
  const [step, setStep] = useState(0);
  const s = steps[step];

  return (
    <section className="svd-lab vector-lab" aria-labelledby="elim-title">
      <div className="svd-lab-head">
        <h3 id="elim-title">跟着消元的每一步</h3>
        <p>用滑块推进步骤，比较每一行对应的方程怎样变简单。目标是主元为 1、主元列其余元素为 0 的简化行阶梯形。</p>
      </div>
      <div className="elim-lab">
        <div className="elim-table-wrap">
          <table className="elim-table" aria-label="增广矩阵的消元步骤">
            <thead><tr><th>x</th><th>y</th><th>z</th><th>=</th></tr></thead>
            <tbody>
              {s.rows.map((row, i) => (
                <tr key={i} className={s.changedRows.includes(i) ? 'changed' : ''}>
                  {row.map((v, j) => <td key={j}>{fmt(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="elim-panel">
          <label className="elim-progress">消元进度 <b>{step} / {steps.length - 1}</b>
            <input type="range" min="0" max={steps.length - 1} step="1" value={step} onChange={(e) => setStep(Number(e.target.value))} />
          </label>
          <div className="vector-presets">
            <button type="button" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>上一步</button>
            <button type="button" disabled={step === steps.length - 1} onClick={() => setStep(Math.min(steps.length - 1, step + 1))}>下一步</button>
            <button type="button" onClick={() => setStep(0)}>恢复初值</button>
          </div>
          <p className="elim-step-title">{s.label}</p>
          <p className="svd-note">{s.note}</p>
          {step === steps.length - 1 && <p className="elim-solution" aria-live="polite">解：x=1，y=2，z=3</p>}
        </div>
      </div>
    </section>
  );
}

const secondEquations = [
  { y: 1, total: 8, label: '2x + y = 8' },
  { y: 2, total: 10, label: '2x + 2y = 10' },
  { y: 2, total: 11, label: '2x + 2y = 11' },
];

function equationText(a: number, b: number, c: number) {
  let left = '';
  for (const [coeff, symbol] of [[a, 'x'], [b, 'y']] as const) {
    if (!coeff) continue;
    const sign = coeff < 0 ? '−' : left ? '+' : '';
    const amount = Math.abs(coeff) === 1 ? '' : fmt(Math.abs(coeff));
    left += sign + amount + symbol;
  }
  return (left || '0') + ' = ' + fmt(c);
}

export function EquationPencilLab() {
  const [choice, setChoice] = useState(0);
  const [factor, setFactor] = useState(0);
  const equation = secondEquations[choice];
  const a = 2 - factor;
  const b = equation.y - factor;
  const c = equation.total - 5 * factor;
  const hasLine = a !== 0 || b !== 0;
  const answer = choice === 0 ? '只有 (3, 2)' : choice === 1 ? '实线上的每一点' : '没有公共点';
  const equationLabel = equationText(a, b, c);
  const plotLine = b !== 0
    ? { x1: px(XMIN), y1: py((c - a * XMIN) / b), x2: px(XMAX), y2: py((c - a * XMAX) / b) }
    : hasLine ? { x1: px(c / a), y1: py(YMIN), x2: px(c / a), y2: py(YMAX) } : null;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="eq-pencil-title">
      <div className="svd-lab-head">
        <h3 id="eq-pencil-title">改写第二条方程，交点会动吗？</h3>
        <p>保留实线 x + y = 5。拖动滑块，从第二式两边减去第一式两边的相同倍数，观察虚线。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`第一式 x+y=5，第二式改写为 ${equationLabel}。公共解：${answer}。`}>
            {!hasLine && c === 0 && <rect width={W} height={H} fill="var(--orange)" opacity=".12" />}
            <Grid />
            {[0, 2, 4, 6, 8].map(t => <g key={t} fontSize="13" fill="var(--muted)">
              <text x={px(t)} y={py(0) + 17} textAnchor="middle">{t}</text>
              {t !== 0 && <text x={px(0) - 8} y={py(t) + 4} textAnchor="end">{t}</text>}
            </g>)}
            <g fill="var(--ink)" fontSize="16"><text x={W - 22} y={py(0) - 6}>x</text><text x={px(0) + 7} y="23">y</text></g>
            <line x1={px(XMIN)} y1={py(5-XMIN)} x2={px(XMAX)} y2={py(5-XMAX)} stroke="var(--green)" strokeWidth="3" />
            {plotLine && <line {...plotLine} stroke="var(--orange)" strokeDasharray="7 5" strokeWidth="3" />}
            {choice === 0 && <g fill="var(--ink)"><circle cx={px(3)} cy={py(2)} r="5"/><text x={px(3)+9} y={py(2)-9} fontSize="14">(3, 2)</text></g>}
            {!hasLine && <text x={W - 12} y={26} textAnchor="end" fill="var(--ink)" fontSize="14">
              {c === 0 ? '第二式在整张纸上成立' : '纸上没有点满足第二式'}
            </text>}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="选择原来的第二式">
            {secondEquations.map((eq, i) => <button key={eq.label} type="button" aria-pressed={choice === i} className={choice === i ? 'active' : ''} onClick={() => {setChoice(i); setFactor(0);}}>{eq.label}</button>)}
          </div>
          <div className="vector-controls">
            <label>减去第一式的倍数 <b>{fmt(factor)}</b>
              <input type="range" min="0" max="2" step="0.25" value={factor} onChange={e => setFactor(Number(e.target.value))}/>
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>改写后的第二式</dt><dd>{equationLabel}</dd></div>
            <div><dt>两式的公共解</dt><dd>{answer}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function LedgerPlane({ label, horizontal, vertical, width, height, scale, children }: {
  label: string; horizontal: string; vertical: string;
  width: number; height: number; scale: number; children: ReactNode;
}) {
  const left = 28;
  const bottom = 178;
  const right = left + width * scale;
  const top = bottom - height * scale;
  return (
    <div className="svd-plot-wrap">
      <svg viewBox="0 0 270 221" role="img" aria-label={label}>
        <text x={left} y={19} fill="var(--ink)" fontSize="15">{vertical}</text>
        <g transform={`translate(${left} ${bottom}) scale(${scale} ${-scale})`}>
          {Array.from({ length: width + 1 }, (_, i) =>
            <line key={'x'+i} x1={i} x2={i} y1="0" y2={height} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
          {Array.from({ length: height + 1 }, (_, i) =>
            <line key={'y'+i} x1="0" x2={width} y1={i} y2={i} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
          {children}
        </g>
        <text x={left-9} y={bottom+15} fill="var(--muted)" fontSize="12">0</text>
        <text x={right} y={bottom+15} textAnchor="middle" fill="var(--muted)" fontSize="12">{width}</text>
        <text x={left-6} y={top+4} textAnchor="end" fill="var(--muted)" fontSize="12">{height}</text>
        <text x={right} y={212} textAnchor="end" fill="var(--ink)" fontSize="15">{horizontal}</text>
      </svg>
    </div>
  );
}

export function LedgerLab() {
  const [juice, setJuice] = useState(2);
  const [milk, setMilk] = useState(3);
  const first = 2*juice + milk;
  const second = juice + milk;
  const prices = '(' + fmt(juice) + ', ' + fmt(milk) + ')';
  const totals = '(' + fmt(first) + ', ' + fmt(second) + ')';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="ledger-title">
      <div className="svd-lab-head">
        <h3 id="ledger-title">改一次单价，两笔总额各变多少？</h3>
        <p>单价图的实线表示两杯果汁和一杯牛奶共 8 元，虚线表示两种饮料各一杯共 5 元。用两根滑杆调整单价，看总额图的实心点何时落在空圈中心。单价图每格是 1 元/杯，总额图每格是 1 元。</p>
      </div>
      <div className="ledger-planes">
        <LedgerPlane label={'单价图，候选单价 '+prices} horizontal="果汁单价（元/杯）" vertical="牛奶单价（元/杯）" width={5} height={5} scale={28}>
          <line x1="1.5" y1="5" x2="4" y2="0" stroke="var(--green)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <line x1="0" y1="5" x2="5" y2="0" stroke="var(--orange)" strokeDasharray="7 5" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <circle cx={juice} cy={milk} r={0.17} fill="var(--blue)" />
        </LedgerPlane>
        <LedgerPlane label={'总额图，两笔实际总额 '+totals} horizontal="两杯果汁那笔（元）" vertical="各一杯那笔（元）" width={15} height={10} scale={14}>
          <circle cx={first} cy={second} r={0.34} fill="var(--blue)" />
          <circle cx={8} cy={5} r={0.52} fill="none" stroke="var(--red)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </LedgerPlane>
      </div>
      <div className="vector-controls">
        <label>果汁单价 <b>{fmt(juice)} 元/杯</b><input type="range" min="0" max="5" step="0.5" value={juice} onChange={e=>setJuice(Number(e.target.value))} /></label>
        <label>牛奶单价 <b>{fmt(milk)} 元/杯</b><input type="range" min="0" max="5" step="0.5" value={milk} onChange={e=>setMilk(Number(e.target.value))} /></label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>候选单价（元/杯）</dt><dd>{prices}</dd></div>
        <div><dt>算得总额（元）</dt><dd>{totals}</dd></div>
        <div><dt>核对账单</dt><dd>{first === 8 && second === 5 ? '两笔都吻合' : first === 8 ? '只有两杯果汁那笔吻合' : second === 5 ? '只有各一杯那笔吻合' : '两笔都需核对'}</dd></div>
      </dl>
      <p className="svd-note" role="status">{first===8 && second===5 ?
        '单价图的点在两条线上，总额图的点落在空圈中心。现在试试果汁涨 1 元、牛奶降 1 元。'
        : '和原单上的 8 元、5 元相比，两笔总额分别相差 '+fmt(first-8)+' 元、'+fmt(second-5)+' 元。正数表示算多了，负数表示算少了。'}</p>
    </section>
  );
}
