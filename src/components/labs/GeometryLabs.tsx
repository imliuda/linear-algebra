import { useState } from 'react';

const W = 500;
const H = 380;

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

function makePlot(xmin: number, xmax: number, ymin: number, ymax: number) {
  const scale = Math.min((W - 50) / (xmax - xmin), (H - 50) / (ymax - ymin));
  return {
    x: (v: number) => W / 2 + (v - (xmin + xmax) / 2) * scale,
    y: (v: number) => H / 2 - (v - (ymin + ymax) / 2) * scale,
    xmin, xmax, ymin, ymax,
  };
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

export function DetLab({ slideAlongBase = false }: { slideAlongBase?: boolean }) {
  const [a, setA] = useState(1);
  const [d, setD] = useState(1);
  const [b, setB] = useState(0);
  const [slide, setSlide] = useState(0);
  const p = slideAlongBase ? makePlot(-2, 6, -1, 6) : makePlot(-4.5, 5.5, -3, 4);
  const c1: [number, number] = slideAlongBase ? [2, 1] : [a, 0];
  const c2: [number, number] = slideAlongBase ? [1 + 2 * slide, 3 + slide] : [b, d];
  const det = c1[0] * c2[1] - c1[1] * c2[0];
  const outline = (u: number[], v: number[]) =>
    [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].map(([x, y]) => p.x(x) + ',' + p.y(y)).join(' ');
  const reference = slideAlongBase ? outline([2, 1], [1, 3]) : outline([1, 0], [0, 1]);
  const point = c1.every(v => v === 0) && c2.every(v => v === 0);
  const explanation = point ? '两列都为零，整块方格只留下原点。'
    : det === 0 ? '两列只张成一条直线，单位方格的像是一条线段。'
    : det < 0 ? '绕行方向翻转，有向面积为负。'
    : '绕行方向保持，有向面积为正。';

  return (
    <section className="svd-lab vector-lab" aria-labelledby="det-title">
      <div className="svd-lab-head">
        <h3 id="det-title">{slideAlongBase ? "沿底边推移对边" : "底、高与剪切"}</h3>
        <p>{slideAlongBase ? "虚线是原图。固定底边 u = (2, 1)，让第二条边 v + su 移到竖直位置。" : "虚线是单位方格。从原点沿第一条边走到圆点，再沿第二条边走到对角，经过空心方块回到原点。"}</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`两列为 (${c1.map(fmt).join(', ')}) 和 (${c2.map(fmt).join(', ')})。有向面积 ${fmt(det)}。${explanation}`}>
            <Grid p={p} />
            <polygon points={reference} fill="none" stroke="var(--muted)" strokeDasharray="6 5" strokeWidth={1.8} />
            <polygon points={outline(c1, c2)} fill="var(--green)" fillOpacity={0.12} stroke="var(--green)" strokeWidth={2} />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(c1[0])} y2={p.y(c1[1])} stroke="var(--green)" strokeWidth={2.6} />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(c2[0])} y2={p.y(c2[1])} stroke="var(--orange)" strokeWidth={2.6} />
            <circle cx={p.x(c1[0])} cy={p.y(c1[1])} r={5} fill="var(--green)" />
            <rect x={p.x(c2[0]) - 8} y={p.y(c2[1]) - 8} width={16} height={16} fill="none" stroke="var(--orange)" strokeWidth={2} />
            <g fill="var(--ink)" fontSize={18} fontWeight={600} textAnchor="middle">
              <text x={p.x(c1[0])} y={p.y(c1[1]) + (c2[1] < 0 ? -15 : 27)}>{slideAlongBase ? 'u' : 'c₁'}</text>
              <text x={p.x(c2[0])} y={p.y(c2[1]) + (c2[1] < 0 ? 28 : -16)}>{slideAlongBase ? 'v + su' : 'c₂'}</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            {slideAlongBase ? (
              <label>沿底边平移的倍数 s <b>{fmt(slide)}</b>
                <input type="range" min="-1" max="1" step="0.25" value={slide} onChange={(e) => setSlide(Number(e.target.value))} />
              </label>
            ) : (
              <>
                <label>水平倍率 a <b>{fmt(a)}</b>
                  <input type="range" min="-2" max="3" step="0.1" value={a} onChange={(e) => setA(Number(e.target.value))} />
                </label>
                <label>有向高度 d <b>{fmt(d)}</b>
                  <input type="range" min="-2" max="3" step="0.1" value={d} onChange={(e) => setD(Number(e.target.value))} />
                </label>
                <label>剪切 b <b>{fmt(b)}</b>
                  <input type="range" min="-2" max="2" step="0.1" value={b} onChange={(e) => setB(Number(e.target.value))} />
                </label>
              </>
            )}
          </div>
          <div className="vector-presets">
            {slideAlongBase
              ? <button type="button" onClick={() => setSlide(0)}>回到原图</button>
              : <button type="button" onClick={() => { setA(1); setB(0); setD(1); }}>还原单位方格</button>}
          </div>
          <dl className="svd-readout" aria-live="polite">
            {slideAlongBase && <div><dt>第二列 v + su</dt><dd>({fmt(c2[0])}, {fmt(c2[1])})</dd></div>}
            <div><dt>行列式</dt><dd>{fmt(det)}</dd></div>
            <div><dt>面积</dt><dd>{fmt(Math.abs(det))}</dd></div>
          </dl>
          <p className="svd-note">{explanation}</p>
        </div>
      </div>
    </section>
  );
}

export function DetParameterLab() {
  const [t, setT] = useState(0);
  const det = 4 - t * t;
  const squareX = (v: number) => 140 + 30 * v;
  const squareY = (v: number) => 190 - 30 * v;
  const square = { x: squareX, y: squareY, xmin: -3, xmax: 5, ymin: -3, ymax: 5 };
  const point = (x: number, y: number) => `${squareX(x)},${squareY(y)}`;
  const graphX = (v: number) => 150 + 39 * v;
  const graphY = (v: number) => 135 - 20 * v;
  const graph = { x: graphX, y: graphY, xmin: -3, xmax: 3, ymin: -5, ymax: 4 };
  const orientation = det === 0 ? '压成线段' : det > 0 ? '逆时针' : '顺时针';

  return (
    <section className="svd-lab vector-lab" aria-labelledby="det-parameter-title">
      <div className="svd-lab-head">
        <h3 id="det-parameter-title">同一块方格，两次压成线</h3>
        <p>虚线围住原来的单位方格。实线围住变形后的方格，圆点标出第一列的终点，空心方块标出第二列的终点。曲线上的圆点记录这一次的有向面积。</p>
      </div>
      <div className="vector-controls">
        <label>参数 t <b>{fmt(t)}</b>
          <input type="range" min="-3" max="3" step="0.5" value={t} onChange={e => setT(Number(e.target.value))} />
        </label>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 320 300" role="img" aria-label={`单位方格变形，第一条边到 (2, ${t})，第二条边到 (${t}, 2)，${orientation}`}>
            <Grid p={square} />
            <polygon points={[point(0, 0), point(2, t), point(2 + t, 2 + t), point(t, 2)].join(' ')}
              fill="var(--green)" fillOpacity={0.16} stroke="var(--green)" strokeWidth={2.5} />
            <rect x={squareX(0)} y={squareY(1)} width={30} height={30} fill="none" stroke="var(--muted)" strokeDasharray="3 3" />
            <line x1={squareX(0)} y1={squareY(0)} x2={squareX(2)} y2={squareY(t)} stroke="var(--orange)" strokeWidth={3} />
            <circle cx={squareX(2)} cy={squareY(t)} r={4} fill="var(--orange)" />
            <rect x={squareX(t) - 6} y={squareY(2) - 6} width={12} height={12} fill="none" stroke="var(--green)" strokeWidth={2} />
            <text x={squareX(2) + 6} y={squareY(t) + 16} fill="var(--ink)" fontSize={13}>第一步</text>
            <text x={squareX(0) - 4} y={squareY(0) + 16} textAnchor="end" fill="var(--ink)" fontSize={13}>起点</text>
          </svg>
        </div>
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 300 270" role="img" aria-label={`参数与行列式曲线，当前点 (${t}, ${det})`}>
            <Grid p={graph} />
            <path d={`M ${graphX(-3)} ${graphY(-5)} Q ${graphX(0)} ${graphY(13)} ${graphX(3)} ${graphY(-5)}`}
              fill="none" stroke="var(--green)" strokeWidth={2.5} />
            <g fill="var(--ink)" fontSize={13}>
              <text x={graphX(0)} y={25} textAnchor="middle">有向面积</text>
              <text x={282} y={graphY(0) + 4}>t</text>
              {[-2, 0, 2].map(v => <text key={v} x={graphX(v) + 4} y={graphY(0) + 16}>{fmt(v)}</text>)}
              <text x={graphX(0) - 14} y={graphY(4)}>4</text>
            </g>
            <circle cx={graphX(t)} cy={graphY(det)} r={5} fill="var(--orange)" />
          </svg>
        </div>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>有向面积</dt><dd>{fmt(det)}</dd></div>
        <div><dt>沿四角绕行</dt><dd>{orientation}</dd></div>
      </dl>
    </section>
  );
}

const toleranceRules = [
  { name: '直线距离', measure: Math.hypot },
  { name: '逐轴行程', measure: (x: number, y: number) => Math.abs(x) + Math.abs(y) },
  { name: '最大轴偏差', measure: (x: number, y: number) => Math.max(Math.abs(x), Math.abs(y)) },
] as const;
const stations = [{ name: '甲', x: 3, y: -4 }, { name: '乙', x: 5, y: 0 }];

export function ToleranceLab() {
  const [rule, setRule] = useState(0);
  const [limit, setLimit] = useState(5);
  const p = { xmin: -7, xmax: 7, ymin: -7, ymax: 7,
    x: (v: number) => 180 + 21 * v, y: (v: number) => 175 - 21 * v };
  const radius = 21 * limit;
  const diamond = [[limit,0], [0,limit], [-limit,0], [0,-limit]].map(([x,y]) => `${p.x(x)},${p.y(y)}`).join(' ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="tolerance-title">
      <div className="svd-lab-head">
        <h3 id="tolerance-title">换一条验收规定</h3>
        <p>以目标为原点，每小格一毫米。阴影内和边界上的误差都合格。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 360 350" role="img" aria-label={`${toleranceRules[rule].name}不超过 ${limit} 毫米的区域，以及甲、乙的误差点`}>
            <Grid p={p} />
            <g fill="var(--green)" fillOpacity={0.13} stroke="var(--green)" strokeWidth={2}>
              {rule === 0 && <circle cx={p.x(0)} cy={p.y(0)} r={radius} />}
              {rule === 1 && <polygon points={diamond} />}
              {rule === 2 && <rect x={p.x(-limit)} y={p.y(limit)} width={2 * radius} height={2 * radius} />}
            </g>
            <g fill="var(--ink)" fontSize={13}>
              <text x={p.x(0) + 4} y={p.y(0) - 5}>目标</text>
              <text x={p.x(7) - 5} y={p.y(0) + 20}>横向</text>
              <text x={p.x(0) + 5} y={p.y(7) - 6}>纵向</text>
              {stations.map(({ name, x, y }) => <g key={name}>
                <circle cx={p.x(x)} cy={p.y(y)} r={4.5} fill="var(--orange)" />
                <text x={p.x(x) + 6} y={p.y(y) - 6}>{name}</text>
              </g>)}
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="验收规定">
            {toleranceRules.map(({ name }, i) => <button type="button" key={name}
              aria-pressed={rule === i} className={rule === i ? 'active' : ''} onClick={() => setRule(i)}>{name}</button>)}
          </div>
          <div className="vector-controls"><label>允许上限（毫米）<b>{limit}</b>
            <input type="range" min="1" max="7" step="1" value={limit} onChange={e => setLimit(Number(e.target.value))} />
          </label></div>
          <dl className="svd-readout" aria-live="polite">
            {stations.map(({name, x, y}) => {
              const value = toleranceRules[rule].measure(x, y);
              return <div key={name}><dt>{name} ({x}, {fmt(y)})</dt><dd>{value} mm · {value <= limit ? '合格' : '超限'}</dd></div>;
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function DotAngleLab() {
  const [deg, setDeg] = useState(60);
  const theta = (deg * Math.PI) / 180;
  const p = { xmin: -1.55, xmax: 1.55, ymin: -1.5, ymax: 0.5,
    x: (v: number) => W / 2 + 150 * v, y: (v: number) => 110 - 150 * v };
  const dot = deg === 90 ? 0 : Math.cos(theta);
  const a: [number, number] = [dot, -Math.sin(theta)];
  const side = dot === 0 ? '就在原点' : dot > 0 ? '在原点右侧' : '在原点左侧';

  return (
    <section className="svd-lab vector-lab" aria-labelledby="dot-title">
      <div className="svd-lab-head">
        <h3 id="dot-title">垂足落在哪里？</h3>
        <p>固定向右的单位向量 b，转动单位向量 a。沿虚线找到水平轴上的圆点，读出它的横坐标。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 500 345" role="img" aria-label={'b 水平向右，a 与 b 的夹角为 ' + deg + ' 度，垂足' + side + '，横坐标为 ' + fmt(dot)}>
            <defs>
              <marker id="dot-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--green)" /></marker>
              <marker id="dot-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--orange)" /></marker>
            </defs>
            <Grid p={p} />
            <path d="M100 110 A150 150 0 0 0 400 110" fill="none" stroke="var(--muted)" opacity="0.55" />
            <line x1={p.x(dot)} y1={p.y(a[1])} x2={p.x(dot)} y2={p.y(0)} stroke="var(--muted)" strokeWidth="2" strokeDasharray="5 4" />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(1)} y2={p.y(0)} stroke="var(--green)" strokeWidth={2.6} markerEnd="url(#dot-b)" />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(a[0])} y2={p.y(a[1])} stroke="var(--orange)" strokeWidth={2.6} markerEnd="url(#dot-a)" />
            <circle cx={p.x(dot)} cy={p.y(0)} r="5" fill="var(--ink)" />
            <text x={p.x(0)} y={p.y(0)-13} textAnchor="middle" fill="var(--ink)" fontSize={17}>O</text>
            <text x={p.x(1) + 10} y={p.y(0) - 9} fill="var(--green)" fontSize={18}>b</text>
            <text x={p.x(a[0])} y={p.y(a[1]) + 26} textAnchor="middle" fill="var(--orange)" fontSize={18}>a</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>夹角 θ（度） <b>{fmt(deg)}</b>
              <input type="range" min="0" max="180" step="1" value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => setDeg(60)}>60°</button>
            <button type="button" onClick={() => setDeg(120)}>120°</button>
            <button type="button" onClick={() => setDeg(90)}>垂直</button>
            <button type="button" onClick={() => setDeg(0)}>同向</button>
            <button type="button" onClick={() => setDeg(180)}>反向</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>cos θ</dt><dd>{fmt(dot)}</dd></div>
            <div><dt>符号</dt><dd>{dot > 1e-9 ? '正' : dot < -1e-9 ? '负' : '零'}</dd></div>
          </dl>
          <p className="svd-note">垂足{side}。两支箭头都长 1，垂足的横坐标就是内积 a·b = {fmt(dot)}。</p>
        </div>
      </div>
    </section>
  );
}
