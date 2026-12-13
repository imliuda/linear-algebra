import { useState } from 'react';

type V = [number, number];

const W = 520;
const H = 400;

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

function makePlot(xmin: number, xmax: number, ymin: number, ymax: number) {
  const scale = Math.min((W - 54) / (xmax - xmin), (H - 54) / (ymax - ymin));
  const midX = (xmin + xmax) / 2;
  const midY = (ymin + ymax) / 2;
  const halfWidth = (W - 54) / (2 * scale);
  const halfHeight = (H - 54) / (2 * scale);
  xmin = midX - halfWidth;
  xmax = midX + halfWidth;
  ymin = midY - halfHeight;
  ymax = midY + halfHeight;
  const x = (v: number) => 30 + (v - xmin) * scale;
  const y = (v: number) => H - 30 - (v - ymin) * scale;
  return { x, y, xmin, xmax, ymin, ymax };
}

function Grid({ plot, step = 1, origin = [0, 0] }: { plot: ReturnType<typeof makePlot>; step?: number; origin?: V }) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let v = Math.ceil(plot.xmin); v <= plot.xmax; v += step) xs.push(v);
  for (let v = Math.ceil(plot.ymin); v <= plot.ymax; v += step) ys.push(v);
  return (
    <g className="v-grid">
      {xs.map((v) => <line key={`x${v}`} x1={plot.x(v)} y1={plot.y(plot.ymin)} x2={plot.x(v)} y2={plot.y(plot.ymax)} />)}
      {ys.map((v) => <line key={`y${v}`} x1={plot.x(plot.xmin)} y1={plot.y(v)} x2={plot.x(plot.xmax)} y2={plot.y(v)} />)}
      <line className="v-axis" x1={plot.x(plot.xmin)} y1={plot.y(origin[1])} x2={plot.x(plot.xmax)} y2={plot.y(origin[1])} />
      <line className="v-axis" x1={plot.x(origin[0])} y1={plot.y(plot.ymin)} x2={plot.x(origin[0])} y2={plot.y(plot.ymax)} />
    </g>
  );
}

function Arrow({ plot, from, to, color, marker, label }: { plot: ReturnType<typeof makePlot>; from: V; to: V; color: string; marker: string; label?: string }) {
  return (
    <g>
      <line x1={plot.x(from[0])} y1={plot.y(from[1])} x2={plot.x(to[0])} y2={plot.y(to[1])} stroke={color} strokeWidth={2.6} markerEnd={`url(#${marker})`} />
      {label && <text x={plot.x(to[0]) + 7} y={plot.y(to[1]) - 7} fill={color} fontSize={12} fontWeight={600}>{label}</text>}
    </g>
  );
}

function Markers({ colors }: { colors: Record<string, string> }) {
  return (
    <defs>
      {Object.entries(colors).map(([id, color]) => (
        <marker id={id} key={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
        </marker>
      ))}
    </defs>
  );
}

export function ArrowOriginLab() {
  const [shiftArrow, setShiftArrow] = useState(false);
  const [shiftOrigin, setShiftOrigin] = useState(false);
  const origin: V = shiftOrigin ? [1, -1] : [0, 0];
  const start: V = shiftArrow ? [-1, 0] : [2, 1];
  const end: V = [start[0] + 3, start[1] + 2];
  // Equal horizontal and vertical scales keep each cell square.
  const plot = makePlot(-3, 7, -2, -2 + 10 * (H - 54) / (W - 54));
  function difference(point: V, base: V) {
    return '(' + fmt(point[0] - base[0]) + ', ' + fmt(point[1] - base[1]) + ')';
  }
  return (
    <section className="svd-lab vector-lab" aria-labelledby="origin-title">
      <div className="svd-lab-head"><h3 id="origin-title">挪动箭头，还是挪动原点？</h3>
        <p>每格一个单位。试着让箭尾 P 落在原点左边，再从 P 数到 Q。</p></div>
      <div className="svd-lab-grid"><div className="svd-plot-wrap">
        <svg viewBox="0 0 520 400" role="img" aria-label={'相对原点，P 在 ' + difference(start, origin) + '，Q 在 ' + difference(end, origin)}>
          <Markers colors={{ 'origin-arrow': 'var(--blue)' }} />
          <Grid plot={plot} origin={origin} />
          <Arrow plot={plot} from={start} to={end} marker="origin-arrow" color="var(--blue)" label="Q" />
          <circle cx={plot.x(start[0])} cy={plot.y(start[1])} r="4" fill="var(--blue)" />
          <text x={plot.x(start[0])-16} y={plot.y(start[1])-7} fill="var(--blue)">P</text>
          <circle cx={plot.x(origin[0])} cy={plot.y(origin[1])} r="4" fill="var(--ink)" />
          <text x={plot.x(origin[0])+5} y={plot.y(origin[1])+17} fill="var(--ink)">O</text>
        </svg>
      </div><div className="svd-panel">
        <div className="vector-presets">
          <button type="button" aria-pressed={shiftArrow} className={shiftArrow ? 'active' : ''} onClick={() => setShiftArrow(!shiftArrow)}>平移箭头</button>
          <button type="button" aria-pressed={shiftOrigin} className={shiftOrigin ? 'active' : ''} onClick={() => setShiftOrigin(!shiftOrigin)}>移动原点</button>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>P 相对 O 的坐标</dt><dd>{difference(start, origin)}</dd></div>
          <div><dt>Q 相对 O 的坐标</dt><dd>{difference(end, origin)}</dd></div>
          <div><dt>位移 Q − P</dt><dd>{difference(end, start)}</dd></div>
        </dl>
      </div></div>
    </section>
  );
}

export function VectorAdditionLab() {
  const [aMul, setAMul] = useState(1);
  const [bMul, setBMul] = useState(1);
  const a: V = [2, 1];
  const b: V = [-1, 2];
  const av: V = [a[0] * aMul, a[1] * aMul];
  const bv: V = [b[0] * bMul, b[1] * bMul];
  const sum: V = [av[0] + bv[0], av[1] + bv[1]];
  const plot = makePlot(-7, 8, -7, 7);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="va-title">
      <div className="svd-lab-head">
        <h3 id="va-title">两次移动怎样合成？</h3>
        <p>绿色是先走的位移，橙色是第二步。把橙色箭头的尾部接在绿色箭头头部，终点就是两次移动的合成。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="向量加法的头尾相接示意图">
            <Markers colors={{ 'va-a': 'var(--green)', 'va-b': 'var(--orange)', 'va-r': 'var(--blue)' }} />
            <Grid plot={plot} />
            <Arrow plot={plot} from={[0, 0]} to={av} color="var(--green)" marker="va-a" />
            <Arrow plot={plot} from={av} to={sum} color="var(--orange)" marker="va-b" />
            <Arrow plot={plot} from={[0, 0]} to={sum} color="var(--blue)" marker="va-r" />
            <circle cx={plot.x(sum[0])} cy={plot.y(sum[1])} r={4} fill="var(--blue)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>a=(2,1) 的倍数 <b>{fmt(aMul)}</b>
              <input type="range" min="-2" max="2" step="0.25" value={aMul} onChange={(e) => setAMul(Number(e.target.value))} />
            </label>
            <label>b=(−1,2) 的倍数 <b>{fmt(bMul)}</b>
              <input type="range" min="-2" max="2" step="0.25" value={bMul} onChange={(e) => setBMul(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => { setAMul(1); setBMul(1); }}>回到初值</button>
            <button type="button" onClick={() => { setAMul(1); setBMul(-1); }}>反向一步</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>第一步</dt><dd>({fmt(av[0])}, {fmt(av[1])})</dd></div>
            <div><dt>第二步</dt><dd>({fmt(bv[0])}, {fmt(bv[1])})</dd></div>
            <div><dt>合位移</dt><dd>({fmt(sum[0])}, {fmt(sum[1])})</dd></div>
          </dl>
          <p className="svd-note">先走 a，再走 b，和先走 b 再走 a，终点相同。这是向量加法的交换律。</p>
        </div>
      </div>
    </section>
  );
}

export function SpanLab() {
  const [s, setS] = useState(3);
  const [t, setT] = useState(0);
  const u: V = [1, 1];
  const v: V = [1, 0];
  const result: V = [s * u[0] + t * v[0], s * u[1] + t * v[1]];
  const target: V = [8, 3];
  const turn: V = [s, s];
  const plot = makePlot(Math.min(-1, s - 1, result[0] - 1), Math.max(10, s + 1, result[0] + 1), Math.min(-1, result[1] - 1), Math.max(9, result[1] + 1));

  return (
    <section className="svd-lab vector-lab" aria-labelledby="span-title">
      <div className="svd-lab-head">
        <h3 id="span-title">亲手用两个方向到达 (8,3)</h3>
        <p>机器人只有两个按钮：斜向 (1,1) 和水平 (1,0)。先沿绿色斜步走，再沿橙色横步走。改变两个系数，让蓝色终点落进目标 (8,3) 的红圈。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="两个方向的线性组合与目标点">
            <Markers colors={{ 'span-u': 'var(--green)', 'span-v': 'var(--orange)', 'span-r': 'var(--blue)' }} />
            <Grid plot={plot} step={1} />
            <Arrow plot={plot} from={[0, 0]} to={result} color="var(--blue)" marker="span-r" />
            <Arrow plot={plot} from={[0, 0]} to={turn} color="var(--green)" marker="span-u" />
            <Arrow plot={plot} from={turn} to={result} color="var(--orange)" marker="span-v" />
            <circle cx={plot.x(turn[0])} cy={plot.y(turn[1])} r={3} fill="var(--green)" />
            <circle cx={plot.x(result[0])} cy={plot.y(result[1])} r={4} fill="var(--blue)" />
            <circle cx={plot.x(target[0])} cy={plot.y(target[1])} r={7} fill="none" stroke="var(--red)" strokeWidth="2" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>斜向系数 s <b>{fmt(s)}</b>
              <input type="range" min="-4" max="8" step="0.5" value={s} onChange={(e) => setS(Number(e.target.value))} />
            </label>
            <label>水平系数 t <b>{fmt(t)}</b>
              <input type="range" min="-4" max="8" step="0.5" value={t} onChange={(e) => setT(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => { setS(3); setT(5); }}>到达 (8,3)</button>
            <button type="button" onClick={() => { setS(0); setT(0); }}>回到原点</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>s</dt><dd>{fmt(s)}</dd></div>
            <div><dt>t</dt><dd>{fmt(t)}</dd></div>
            <div><dt>结果</dt><dd>({fmt(result[0])}, {fmt(result[1])})</dd></div>
          </dl>
          <p className="svd-note">一般地，s=b，t=a−b 就能到达 (a,b)。两个不共线的方向可以张成整个平面。</p>
        </div>
      </div>
    </section>
  );
}

export function DependenceLab() {
  const [k, setK] = useState(0);
  const [targetY, setTargetY] = useState(1);
  const [freeT, setFreeT] = useState(0);
  const target: V = [2, targetY];
  const plot = makePlot(-2, 4, -2.5, 4);
  const coincident = k === 1;
  const many = coincident && targetY === 2;
  const hasSolution = !coincident || many;
  const t = coincident ? freeT : (targetY - 2) / (k - 1);
  const s = 2 - t;
  const count = many ? '无穷多组' : hasSolution ? '唯一一组' : '无解';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="dep-title">
      <div className="svd-lab-head">
        <h3 id="dep-title">第二个方向什么时候变得多余？</h3>
        <p>固定 u=(1,1)，改变 v=(1,k) 的高度。先让两支箭头重合，再把目标从 (2,1) 换成 (2,2)。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="两个方向逐渐重合的线性相关示意图">
            <Markers colors={{ 'dep-u': 'var(--green)', 'dep-v': 'var(--orange)' }} />
            <Grid plot={plot} />
            {coincident && <line x1={plot.x(-2)} y1={plot.y(-2)} x2={plot.x(4)} y2={plot.y(4)}
              stroke="var(--muted)" strokeDasharray="5 4" />}
            <Arrow plot={plot} from={[0, 0]} to={[1, 1]} color="var(--green)" marker="dep-u" />
            <Arrow plot={plot} from={[0, 0]} to={[1, k]} color="var(--orange)" marker="dep-v" />
            {many && <>
              <Arrow plot={plot} from={[0, 0]} to={[s, s]} color="var(--green)" marker="dep-u" />
              <Arrow plot={plot} from={[s, s]} to={target} color="var(--orange)" marker="dep-v" />
              <circle cx={plot.x(s)} cy={plot.y(s)} r={4} fill="var(--green)" />
            </>}
            <circle cx={plot.x(2)} cy={plot.y(targetY)} r={7} fill="none" stroke="var(--red)" strokeWidth="2" />
            <text x={plot.x(2) + 10} y={plot.y(targetY) - 8} fill="var(--red)" fontSize={12}>目标 (2,{targetY})</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>目标点
              <select value={targetY} onChange={e => setTargetY(Number(e.target.value))}>
                <option value="1">(2,1)</option><option value="2">(2,2)</option>
              </select>
            </label>
            <label>第二个方向的纵坐标 k <b>{fmt(k)}</b>
              <input type="range" min="-2" max="2" step="0.05" value={k} onChange={(e) => setK(Number(e.target.value))} />
            </label>
            {many && <label>第二步的份数 t <b>{fmt(t)}</b>
              <input type="range" min="-1" max="3" step="0.25" value={freeT} onChange={e => setFreeT(Number(e.target.value))} />
            </label>}
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => setK(1)}>让方向重合</button>
            <button type="button" onClick={() => setK(0)}>恢复水平</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>走法</dt><dd>{count}</dd></div>
            <div><dt>第一步 s</dt><dd>{hasSolution ? fmt(s) : '—'}</dd></div>
            <div><dt>第二步 t</dt><dd>{hasSolution ? fmt(t) : '—'}</dd></div>
            <div><dt>合成终点</dt><dd>{hasSolution ? '(' + fmt(s + t) + ', ' + fmt(s + k * t) + ')' : '目标在线外'}</dd></div>
          </dl>
          <p className="svd-note">
            {many ? '改变第二步的份数，绿色转折点跟着变。只要两步合计为 2，终点就留在红圈。'
              : coincident ? '每一步的横向和纵向位移都相等，合起来无法到达横纵坐标不同的红圈。'
              : targetY === 2 ? '两份第一步就能到达目标。此时两方向仍不共线，这是唯一走法。'
              : '两份系数的和固定为 2。方向越接近重合，越需要沿两支箭头一正一反地抵消，才能留下所需的高度差。'}
          </p>
        </div>
      </div>
    </section>
  );
}
