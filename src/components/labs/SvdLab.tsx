import { useMemo, useState } from 'react';

type Matrix = [[number, number], [number, number]];

const PRESETS: Array<{ label: string; matrix: Matrix }> = [
  { label: '书中矩阵', matrix: [[2, 2], [1, -1]] },
  { label: '旋转 + 缩放', matrix: [[1.5, -0.8], [0.8, 1.5]] },
  { label: '竖直翻转', matrix: [[1, 0], [0, -1]] },
  { label: '秩 1', matrix: [[1, 1], [1, 1]] },
  { label: '零矩阵', matrix: [[0, 0], [0, 0]] },
];

const W = 500;
const H = 500;
const RANGE = 4.6;
const SCALE = (W / 2 - 26) / RANGE;

const px = (x: number) => W / 2 + x * SCALE;
const py = (y: number) => H / 2 - y * SCALE;

function fmt(x: number, digits = 3) {
  if (!Number.isFinite(x)) return '∞';
  if (x !== 0 && Math.abs(x) < 10 ** -digits) return x.toExponential(2).replace('-', '−');
  const v = x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

function svd2(A: Matrix) {
  const [[a, b], [c, d]] = A;
  const size = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
  if (size === 0) return { s1: 0, s2: 0, theta: 0 };
  const aa = a / size, bb = b / size, cc = c / size, dd = d / size;
  const p = aa * aa + cc * cc;
  const q = aa * bb + cc * dd;
  const r = bb * bb + dd * dd;
  const largest = Math.sqrt((p + r + Math.hypot(p - r, 2 * q)) / 2);
  // The product of the two singular values is |det A|.
  const determinant = aa * dd - bb * cc;
  const roundoff = Number.EPSILON * (Math.abs(aa * dd) + Math.abs(bb * cc));
  const smallest = Math.abs(determinant) <= roundoff ? 0 : Math.abs(determinant) / largest;
  return { s1: size * largest, s2: size * smallest, theta: 0.5 * Math.atan2(2 * q, p - r) };
}

function ellipsePath(A: Matrix) {
  const pts: string[] = [];
  for (let i = 0; i <= 160; i += 1) {
    const t = (i / 160) * Math.PI * 2;
    const x = Math.cos(t);
    const y = Math.sin(t);
    const X = A[0][0] * x + A[0][1] * y;
    const Y = A[1][0] * x + A[1][1] * y;
    pts.push(`${px(X).toFixed(2)},${py(Y).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

export default function SvdLab() {
  const [A, setA] = useState<Matrix>([[2, 2], [1, -1]]);
  const { s1, s2, theta } = useMemo(() => svd2(A), [A]);
  const path = useMemo(() => ellipsePath(A), [A]);
  const v1 = [Math.cos(theta), Math.sin(theta)];
  const v2 = [-Math.sin(theta), Math.cos(theta)];
  const av1 = [A[0][0] * v1[0] + A[0][1] * v1[1], A[1][0] * v1[0] + A[1][1] * v1[1]];
  const av2 = [A[0][0] * v2[0] + A[0][1] * v2[1], A[1][0] * v2[0] + A[1][1] * v2[1]];
  const rank = Number(s1 > 0) + Number(s2 > 0);
  const cond = s2 > 0 ? s1 / s2 : Infinity;

  // Keep the uncommitted token separate from the last valid matrix.
  const [draft, setDraft] = useState<{ index: number; value: string } | null>(null);
  const [message, setMessage] = useState('');
  function parse(value: string) {
    const token = value.trim().replace('−', '-');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(token)) return null;
    const n = Number(token);
    return Number.isFinite(n) && Math.abs(n) <= 3 ? n : null;
  }

  const update = (i: 0 | 1, j: 0 | 1, value: string) => {
    setDraft({ index: 2 * i + j, value });
    setMessage('');
    const n = parse(value);
    if (n === null) return;
    setA((old) => {
      const next: Matrix = [[old[0][0], old[0][1]], [old[1][0], old[1][1]]];
      next[i][j] = n;
      return next;
    });
  };

  return (
    <section className="svd-lab" aria-labelledby="svd-lab-title">
      <div className="svd-lab-head">
        <h3 id="svd-lab-title">单位圆的像：奇异值就是椭圆的两条半轴</h3>
        <p>
          改变矩阵 A 的四个元素。虚线是输入平面里的单位圆，实线是它的像；圆上的两个小点标出选取的单位输入 v₁、v₂，同色箭头是
          A 作用在右奇异向量上的结果，长度分别等于 σ₁、σ₂。
        </p>
      </div>

      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'单位圆的像为' + (rank === 0 ? '原点' : rank === 1 ? '线段' : '椭圆')}>
            <defs>
              <marker id="arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--green)" />
              </marker>
              <marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--orange)" />
              </marker>
            </defs>
            <g className="svd-grid">
              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => (
                <g key={n}>
                  <line x1={px(n)} y1={py(-RANGE)} x2={px(n)} y2={py(RANGE)} />
                  <line x1={px(-RANGE)} y1={py(n)} x2={px(RANGE)} y2={py(n)} />
                </g>
              ))}
            </g>
            <line className="svd-axis" x1={px(-RANGE)} y1={py(0)} x2={px(RANGE)} y2={py(0)} />
            <line className="svd-axis" x1={px(0)} y1={py(-RANGE)} x2={px(0)} y2={py(RANGE)} />
            <text className="svd-axis-label" x={px(RANGE) - 4} y={py(0) - 8} textAnchor="end">x</text>
            <text className="svd-axis-label" x={px(0) + 8} y={py(RANGE) + 14}>y</text>

            <circle className="svd-unit" cx={px(0)} cy={py(0)} r={SCALE} />
            <path className="svd-ellipse" d={path} />

            {[{ v: v1, image: av1, color: 'green', label: 'v₁', length: s1 },
              { v: v2, image: av2, color: 'orange', label: 'v₂', length: s2 }].map(({ v, image, color, label, length }) => (
              <g key={label}>
                {length > 0 && <line className={`svd-vector ${color}`} x1={px(0)} y1={py(0)} x2={px(image[0])} y2={py(image[1])} markerEnd={`url(#arrow-${color})`} />}
                <circle cx={px(v[0])} cy={py(v[1])} r="4" fill={`var(--${color})`} />
                <text className={`svd-vector-label ${color}`} x={px(v[0]) + 6} y={py(v[1]) - 6}>{label}</text>
              </g>
            ))}
            {rank < 2 && <circle cx={px(0)} cy={py(0)} r="4" fill="currentColor" />}
          </svg>
        </div>

        <div className="svd-panel">
          <div className="svd-matrix" role="group" aria-label="矩阵 A 的四个元素">
            <div className="svd-cells">
              {[0, 1].map((i) => (
                <div className="svd-row" key={i}>
                  {[0, 1].map((j) => (
                    <label key={j} className="svd-cell">
                      <span>a{['₁₁', '₁₂', '₂₁', '₂₂'][i * 2 + j]}</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={draft?.index === 2 * i + j ? draft.value : String(A[i][j])}
                        onBlur={e => {
                          if (parse(e.target.value) === null) {
                            setMessage('请输入 −3 到 3 之间的数。已恢复上一个有效值。');
                          }
                          setDraft(null);
                        }}
                        onChange={(e) => update(i as 0 | 1, j as 0 | 1, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div role="status">{message || (draft && parse(draft.value) === null ? '待输入完整数值，图中保留上次的结果。' : '')}</div>
          <div className="svd-presets" aria-label="预设矩阵">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" onClick={() => { setMessage(''); setDraft(null); setA(p.matrix); }}>{p.label}</button>
            ))}
          </div>

          <dl className="svd-readout" aria-live="polite">
            <div><dt>σ₁</dt><dd>{fmt(s1)}</dd></div>
            <div><dt>σ₂</dt><dd>{fmt(s2)}</dd></div>
            <div><dt>秩</dt><dd>{rank}</dd></div>
            <div><dt>条件数 κ₂</dt><dd>{fmt(cond)}</dd></div>
          </dl>

          <p className="svd-note">
            {rank === 0 ? '两个倍率都是零，单位圆上的每个点都落到原点。'
              : rank === 1 ? '第二个输入方向消失了。输出只剩线段，只凭输出无法恢复沿核的分量。'
              : Math.abs(s1 - s2) <= s1 * 1e-12 ? '各方向的伸缩倍率相同。图中选取了一对正交输入方向，换另一对也可以。'
              : '找出圆上的两个输入点，再看同色输出。较短的半轴对应反推时较大的绝对误差放大倍数 1/σ₂。'}
          </p>
        </div>
      </div>
    </section>
  );
}
