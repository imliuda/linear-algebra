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
        <h3 id="hidden-move-title">试着改变设置，保住原来的读数</h3>
        <p>每走一格，前两个旋钮各减 1，第三个加 1。负格数让三个旋钮反向转动。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>改动格数 <b>{fmt(step)}</b>
            <input type="range" min="-2" max="2" step="0.5" value={step} onChange={event => setStep(Number(event.target.value))} />
          </label>
          <label>补测什么？
            <select value={probe} onChange={event => setProbe(event.target.value)}>
              <option value="x+z">x + z</option><option value="z">z</option>
            </select>
          </label>
        </div>
        <table className="calc-table" aria-label="比较原设置与调整后的读数" aria-live="polite">
          <thead><tr><th scope="col">比较项</th><th scope="col">原设置</th><th scope="col">现设置</th></tr></thead>
          <tbody>
            <tr><th scope="row">旋钮 (x, y, z)</th><td>(2, 1, 0)</td><td>({[x,y,z].map(fmt).join(', ')})</td></tr>
            <tr><th scope="row">三块旧表</th><td>(4, 8, 1)</td><td>({[first,2*first,y+z].map(fmt).join(', ')})</td></tr>
            <tr><th scope="row">补测表 {probe}</th><td>{initialFourth}</td><td>{fmt(fourth)}</td></tr>
          </tbody>
        </table>
      </div>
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
        <h3 id="readings-title">固定前两个读数，还能改动后两个吗？</h3>
        <p>把前两块表固定在 3 和 2。改变 z 时，x 和 y 随之补偿。也可以单独改一项抄录值，检验这张记录能否复现。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>输入 z <b>{fmt(z)}</b>
            <input type="range" min="-3" max="4" step="0.5" value={z} onChange={(event) => setZ(Number(event.target.value))} />
          </label>
          <div className="vector-presets">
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
            <thead><tr><th scope="col">表</th><th scope="col">抄录值</th><th scope="col">实际输出</th></tr></thead>
            <tbody>{observed.map((value, i) => (
              <tr key={i}><th scope="row">第 {i + 1} 块</th><td>{fmt(value)}</td><td>{fmt(predicted[i])}</td></tr>
            ))}</tbody>
          </table>
          <p className="svd-note" aria-live="polite">{consistent
            ? '记录相容。沿 (−1, −1, 1) 改变输入，四块表始终复现同一份记录。'
            : '记录无解。前两块一旦固定，后两块的真实输出就必须是 5 和 4。'}</p>
        </div>
      </div>
    </section>
  );
}
