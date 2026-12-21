import { useState } from 'react';

const W = 500;
const H = 380;

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

function makePlot(xmin: number, xmax: number, ymin: number, ymax: number) {
  const sx = (W - 50) / (xmax - xmin);
  const sy = (H - 50) / (ymax - ymin);
  return { x: (v: number) => 25 + (v - xmin) * sx, y: (v: number) => H - 25 - (v - ymin) * sy, xmin, xmax, ymin, ymax };
}

function Grid({ p }: { p: ReturnType<typeof makePlot> }) {
  const lines = [];
  for (let v = Math.ceil(p.xmin); v <= p.xmax; v += 1) lines.push(<line key={`x${v}`} x1={p.x(v)} y1={p.y(p.ymin)} x2={p.x(v)} y2={p.y(p.ymax)} />);
  for (let v = Math.ceil(p.ymin); v <= p.ymax; v += 1) lines.push(<line key={`y${v}`} x1={p.x(p.xmin)} y1={p.y(v)} x2={p.x(p.xmax)} y2={p.y(v)} />);
  return (
    <g className="v-grid">
      {lines}
      <line className="v-axis" x1={p.x(p.xmin)} y1={p.y(0)} x2={p.x(p.xmax)} y2={p.y(0)} />
      <line className="v-axis" x1={p.x(0)} y1={p.y(p.ymin)} x2={p.x(0)} y2={p.y(p.ymax)} />
    </g>
  );
}

export function HiddenMoveLab() {
  const [step, setStep] = useState(0);
  const [probe, setProbe] = useState('x+z');
  const x = 2 - step;
  const y = 1 - step;
  const z = step;
  const first = x + 2 * y + 3 * z;
  const fourth = probe === 'z' ? z : x + z;
  const initialFourth = probe === 'z' ? 0 : 2;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="hidden-move-title">
      <div className="svd-lab-head">
        <h3 id="hidden-move-title">成绩相同，答对的题也一样吗？</h3>
        <p>按基础题、挑战题、组合题的次序记数。组合题多一道，前两类就各少一道。成绩依次记积分、积分折分、奖章数。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>组合题数 z = <b>{fmt(step)}</b>
            <input type="range" min="-2" max="2" step="0.5" value={step} onChange={event => setStep(Number(event.target.value))} />
          </label>
          <label>补记哪一项？
            <select value={probe} onChange={event => setProbe(event.target.value)}>
              <option value="x+z">基础小问数 x + z</option><option value="z">组合题数 z</option>
            </select>
          </label>
        </div>
        <table className="calc-table" aria-label="比较两种答法的成绩与补记项" aria-live="polite">
          <thead><tr><th scope="col">比较项</th><th scope="col">原来</th><th scope="col">调整后</th></tr></thead>
          <tbody>
            <tr><th scope="row">(x, y, z)</th><td>(2, 1, 0)</td><td>({[x,y,z].map(fmt).join(', ')})</td></tr>
            <tr><th scope="row">成绩</th><td>(4, 8, 1)</td><td>({[first,2*first,y+z].map(fmt).join(', ')})</td></tr>
            <tr><th scope="row">补记 {probe}</th><td>{initialFourth}</td><td>{fmt(fourth)}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="svd-note" role="status">{step === 0 || step === 1
        ? '这组题数可以出现在答卷上，共答对 '+fmt(x+y+z)+' 道题。'
        : '只有计算表允许这些数。答对的题数必须是非负整数。'}</p>
    </section>
  );
}

export function RankPerturbLab() {
  const [t, setT] = useState(1);
  const p = makePlot(-1, 5, -1, 9);
  const a: [number, number] = [1, 2];
  const b: [number, number] = [2, 4 + t];
  const difference = b[1] - 2 * a[1];
  const rank = t === 0 ? 1 : 2;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="rank-title">
      <div className="svd-lab-head">
        <h3 id="rank-title">什么时候会把非零向量映到零？</h3>
        <p>两列是 (1,2) 和 (2,4+t)。输入 (−2,1) 会产生 −2a+b。让两列靠拢，看这项输出什么时候变为零。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="两列向量与它们张成的平行四边形">
            <defs>
              <marker id="rank-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--green)" /></marker>
              <marker id="rank-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--orange)" /></marker>
            </defs>
            <Grid p={p} />
            <polygon points={`${p.x(0)},${p.y(0)} ${p.x(a[0])},${p.y(a[1])} ${p.x(a[0] + b[0])},${p.y(a[1] + b[1])} ${p.x(b[0])},${p.y(b[1])}`} fill="var(--green)" fillOpacity={0.1} stroke="var(--line-strong)" strokeWidth={1} />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(a[0])} y2={p.y(a[1])} stroke="var(--green)" strokeWidth={2.6} markerEnd="url(#rank-a)" />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(b[0])} y2={p.y(b[1])} stroke="var(--orange)" strokeWidth={2.6} markerEnd="url(#rank-b)" />
            <text x={p.x(a[0]) + 7} y={p.y(a[1]) - 7} fill="var(--green)" fontSize={12}>a</text>
            <text x={p.x(b[0]) + 7} y={p.y(b[1]) - 7} fill="var(--orange)" fontSize={12}>b</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>扰动 t <b>{fmt(t)}</b>
              <input type="range" min="-2" max="2" step="0.1" value={t} onChange={(e) => setT(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => setT(0)}>让两列共线</button>
            <button type="button" onClick={() => setT(1)}>恢复初值</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入 (−2, 1) 的输出</dt><dd>(0, {fmt(difference)})</dd></div>
            <div><dt>秩</dt><dd>{rank}</dd></div>
            <div><dt>能到达哪里</dt><dd>{rank === 1 ? "沿 a 的直线" : "整个平面"}</dd></div>
          </dl>
          <p className="svd-note">{rank === 1 ? 't=0 时两列共线，核含非零向量，矩阵把某个方向压成零。' : '两列不共线，秩为 2，核只有零向量。'}</p>
        </div>
      </div>
    </section>
  );
}

export function ScoreSolutionsLab() {
  const [medals, setMedals] = useState(1);
  const [z, setZ] = useState(0);
  const x = 4 - 2*medals - z;
  const y = medals - z;
  const counts = [x, y, z];
  const negative = counts.findIndex(n => n < 0);
  const points = x + 2*y + 3*z;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="score-solutions-title">
      <div className="svd-lab-head">
        <h3 id="score-solutions-title">哪些点能填回答卷？</h3>
        <p>每张单子都写着 4 个积分、折合 8 分。选定奖章数，再沿解直线调整组合题数。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <div className="vector-presets">
            {[0,1,2,3].map(n => <button type="button" key={n} className={n===medals ? 'active' : ''} aria-pressed={n===medals} onClick={() => setMedals(n)}>{n} 枚奖章</button>)}
          </div>
          <label>组合题数 t <b>{fmt(z)}</b>
            <input type="range" min="-1" max="3" step="0.5" value={z} onChange={e => setZ(Number(e.target.value))} />
          </label>
        </div>
        <dl className="svd-readout">
          <div><dt>基础、挑战、组合</dt><dd>({counts.map(fmt).join(', ')})</dd></div>
          <div><dt>积分、折分、奖章</dt><dd>({points}, {2*points}, {y+z})</dd></div>
        </dl>
      </div>
      <p className="svd-note" role="status">{negative >= 0
        ? ['基础','挑战','组合'][negative] + '题数算出了 ' + fmt(counts[negative]) + '，不能为负。'
        : !Number.isInteger(z) ? '三个数都不是整数。半道题也能满足等式，却填不进答卷。'
        : '这组题数全是非负整数，可以填进答卷。试试再多答对一道组合题。'}
        {medals===3 && '每枚奖章至少带来 2 个积分。4 个积分够得 3 枚奖章吗？'}
      </p>
    </section>
  );
}

export function HeaderCheckLab() {
  const [sum, setSum] = useState(false);
  const [double, setDouble] = useState(false);
  const data = sum ? [2,1,3] : [4,8,1];
  const value = double ? data[1] - 2*data[0] : data[2] - data[1] - data[0];
  return (
    <section className="svd-lab vector-lab" aria-labelledby="header-check-title">
      <div className="svd-lab-head">
        <h3 id="header-check-title">同一份答卷，两张不同的表</h3>
        <p>基础题答对两道，挑战题答对一道，组合题没答对。选张表，再试两种核对办法。</p>
      </div>
      <div className="vector-presets">
        <button type="button" className={!sum ? 'active' : ''} aria-pressed={!sum} onClick={() => setSum(false)}>积分表</button>
        <button type="button" className={sum ? 'active' : ''} aria-pressed={sum} onClick={() => setSum(true)}>小问统计表</button>
      </div>
      <dl className="svd-readout">
        <div><dt>{sum ? '基础小问、挑战小问、合计' : '积分、折分、奖章'}</dt><dd>({data.join(', ')})</dd></div>
      </dl>
      <div className="vector-presets">
        <button type="button" className={!double ? 'active' : ''} aria-pressed={!double} onClick={() => setDouble(false)}>用 (−1, −1, 1)</button>
        <button type="button" className={double ? 'active' : ''} aria-pressed={double} onClick={() => setDouble(true)}>用 (−2, 1, 0)</button>
      </div>
      <p className="svd-note" role="status">
        {double ? '−2 × ' + data[0] + ' + ' + data[1] : '−' + data[0] + ' − ' + data[1] + ' + ' + data[2]} = {fmt(value)}。
        {sum === double ? '这张表的三栏都没抄错。看看每个权重乘的是哪一栏。'
          : sum ? '第三栏是前两栏的合计。' : '第二栏是第一栏的两倍，奖章数不用管。'}
      </p>
    </section>
  );
}

export function FreeVariableLab() {
  const [y, setY] = useState(1);
  const [b, setB] = useState(5);
  const p = makePlot(-12, 12, -5, 7);
  const x = b - 2 * y;
  const coordinates = (u: number, v: number) => '(' + fmt(u) + ', ' + fmt(v) + ')';
  function solutionLine(rhs: number) {
    const left = Math.max(p.xmin, rhs - 2 * p.ymax);
    const right = Math.min(p.xmax, rhs - 2 * p.ymin);
    return { x1: p.x(left), y1: p.y((rhs - left) / 2), x2: p.x(right), y2: p.y((rhs - right) / 2) };
  }
  const position = coordinates(x, y);
  const difference = coordinates(x - b, y);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="free-title">
      <div className="svd-lab-head">
        <h3 id="free-title">换一个解，还是换一整条解线？</h3>
        <p>虚线是齐次方程 x+2y=0 的解线。空心方块标出特解 (b, 0)，实心圆点是你选的解。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 500 380" role="img" aria-label={'方程 x+2y=' + fmt(b) + ' 的当前解为 ' + position + '，与特解的差为 ' + difference}>
            <Grid p={p} />
            {[-8, -4, 4, 8].map(t => <text key={t} x={p.x(t)} y={p.y(0)+16} textAnchor="middle" fill="var(--muted)" fontSize="12">{fmt(t)}</text>)}
            {[-4, 2, 4, 6].map(t => <text key={t} x={p.x(0)-6} y={p.y(t)+4} textAnchor="end" fill="var(--muted)" fontSize="12">{fmt(t)}</text>)}
            <g fill="var(--ink)" fontSize="14"><text x={p.x(p.xmax)} y={p.y(0)-7}>x</text><text x={p.x(0)+8} y={p.y(p.ymax)}>y</text></g>
            <line {...solutionLine(b)} stroke="var(--green)" strokeWidth="3" />
            <line {...solutionLine(0)} stroke="var(--ink)" strokeDasharray="6 5" strokeWidth="1.8" />
            <rect x={p.x(b)-7} y={p.y(0)-7} width="14" height="14" fill="none" stroke="var(--green)" strokeWidth="2.5" />
            <circle cx={p.x(x)} cy={p.y(y)} r="4.5" fill="var(--orange)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="改变方程右端">
            {[5, 0, -2].map(v => <button type="button" key={v} aria-pressed={b === v} className={b === v ? 'active' : ''} onClick={() => setB(v)}>b = {fmt(v)}</button>)}
          </div>
          <div className="vector-controls">
            <label>自由变量 y <b>{fmt(y)}</b>
              <input type="range" min="-2" max="4" step="0.25" value={y} onChange={e => setY(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>特解</dt><dd>{coordinates(b, 0)}</dd></div>
            <div><dt>当前解</dt><dd>{position}</dd></div>
            <div><dt>当前解减去特解</dt><dd>{difference}</dd></div>
            <div><dt>代回 x + 2y</dt><dd>{fmt(x + 2 * y)}</dd></div>
          </dl>
          <p className="svd-note">{b === 0 ? '两条线重合。零向量也在解线上。' : '两条线平行。当前解减去特解，得到的向量落在过原点的虚线上。'}</p>
        </div>
      </div>
    </section>
  );
}

export function ReadingConsistencyLab() {
  const [z, setZ] = useState(0);
  const [editThird, setEditThird] = useState(false);
  const [editFourth, setEditFourth] = useState(false);
  const observed = [3, 2, editThird ? 6 : 5, editFourth ? 5 : 4];
  const x = observed[0] - z;
  const y = observed[1] - z;
  const predicted = [x + z, y + z, x + y + 2 * z, 2 * x - y + z];
  const firstCheck = observed[2] - observed[0] - observed[1];
  const secondCheck = observed[3] - 2 * observed[0] + observed[1];
  const consistent = firstCheck === 0 && secondCheck === 0;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="readings-title">
      <div className="svd-lab-head">
        <h3 id="readings-title">两类小问的数目固定，合计和校验值还能变吗？</h3>
        <p>得分的基础小问 3 个、挑战小问 2 个。调节组合题数 z，前两类题数随之改变。试着多抄 1，再看哪一条核对式不再为零。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>组合题数 z = <b>{fmt(z)}</b>
            <input type="range" min="-3" max="4" step="0.5" value={z} onChange={(event) => setZ(Number(event.target.value))} />
          </label>
          <div className="vector-presets">
            <button type="button" onClick={()=>{setZ(0); setEditThird(false); setEditFourth(false);}}>重置为 (3, 2, 0) 和正确抄件</button>
            <button type="button" onClick={()=>setZ(1)}>换成 (2, 1, 1)，保留抄件</button>
            <button type="button" aria-pressed={editThird} className={editThird ? 'active' : ''} onClick={() => setEditThird(!editThird)}>第三项抄录值加 1</button>
            <button type="button" aria-pressed={editFourth} className={editFourth ? 'active' : ''} onClick={() => setEditFourth(!editFourth)}>第四项抄录值加 1</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入 (x, y, z)</dt><dd>({fmt(x)}, {fmt(y)}, {fmt(z)})</dd></div>
            <div><dt>b₃ − b₁ − b₂</dt><dd>{fmt(firstCheck)}</dd></div>
            <div><dt>b₄ − 2b₁ + b₂</dt><dd>{fmt(secondCheck)}</dd></div>
          </dl>
        </div>
        <div>
          <table className="calc-table">
            <thead><tr><th scope="col">栏名</th><th scope="col">抄录值</th><th scope="col">计算值</th></tr></thead>
            <tbody>{observed.map((value, i) => (
              <tr key={i}><th scope="row">{['基础小问','挑战小问','合计','校验值'][i]}</th><td>{fmt(value)}</td><td>{fmt(predicted[i])}</td></tr>
            ))}</tbody>
          </table>
          <p className="svd-note" aria-live="polite">{consistent
            ? '记录相容。沿 (−1, −1, 1) 改变输入，四栏结果不变。'
            : '记录无解。前两栏一旦固定，后两栏的计算结果就必须是 5 和 4。'}
            {!consistent && (' 现在只改组合题数，' + (editThird && editFourth ? '两条核对式' : editThird ? '第一条核对式' : '第二条核对式') + '仍会差 1。想让抄件相容，得改记录。')}
            {z===1 && ' 从 (3, 2, 0) 到 (2, 1, 1)，输入改了 (−1, −1, 1)。两条核对式都只读抄件，换答卷不会改变它们的值。'}
            {(!Number.isInteger(z) || z < 0 || z > 2) && '这里放宽到实数，答卷上的题数不能是负数或小数。'}</p>
        </div>
      </div>
    </section>
  );
}
