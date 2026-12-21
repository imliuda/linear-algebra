import { useState } from 'react';
import './intro-labs.css';

type V = [number, number];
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
  for (let v = Math.ceil(p.xmin); v <= p.xmax; v += 1) {
    lines.push(<line key={`x${v}`} x1={p.x(v)} y1={p.y(p.ymin)} x2={p.x(v)} y2={p.y(p.ymax)} />);
  }
  for (let v = Math.ceil(p.ymin); v <= p.ymax; v += 1) {
    lines.push(<line key={`y${v}`} x1={p.x(p.xmin)} y1={p.y(v)} x2={p.x(p.xmax)} y2={p.y(v)} />);
  }
  return (
    <g className="v-grid">
      {lines}
      <line className="v-axis" x1={p.x(p.xmin)} y1={p.y(0)} x2={p.x(p.xmax)} y2={p.y(0)} />
      <line className="v-axis" x1={p.x(0)} y1={p.y(p.ymin)} x2={p.x(0)} y2={p.y(p.ymax)} />
    </g>
  );
}

function Dot({ p, v, color, label }: { p: ReturnType<typeof makePlot>; v: V; color: string; label?: string }) {
  return (
    <g>
      <circle cx={p.x(v[0])} cy={p.y(v[1])} r={5} fill={color} />
      {label && <text x={p.x(v[0]) + 8} y={p.y(v[1]) - 8} fill={color} fontSize={12} fontWeight={600}>{label}</text>}
    </g>
  );
}

export function LinearityLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const linear = (x: number) => 2 * x;
  const square = (x: number) => x * x;
  const squareAgrees = square(a + b) === square(a) + square(b);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="linear-title">
      <div className="svd-lab-head">
        <h3 id="linear-title">加法规则的反例</h3>
        <p>比较 f(x)=2x 和 g(x)=x²：先加再变换，与先变换再加，是否一致？</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>输入 a <b>{fmt(a)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={a} onChange={(e) => setA(Number(e.target.value))} />
          </label>
          <label>输入 b <b>{fmt(b)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={b} onChange={(e) => setB(Number(e.target.value))} />
          </label>
          <button type="button" className="lab-reset" onClick={() => { setA(1); setB(2); }}>恢复初值</button>
        </div>
        <table className="calc-table">
          <thead><tr><th></th><th>f(x)=2x</th><th>g(x)=x²</th></tr></thead>
          <tbody>
            <tr><td>先加：h(a+b)</td><td>{fmt(linear(a + b))}</td><td>{fmt(square(a + b))}</td></tr>
            <tr><td>先变换：h(a)+h(b)</td><td>{fmt(linear(a) + linear(b))}</td><td>{fmt(square(a) + square(b))}</td></tr>
            <tr><td>本次是否相等</td><td className="ok">是</td><td className={squareAgrees ? 'ok' : 'bad'}>{squareAgrees ? '是' : '否'}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="svd-note" aria-live="polite">{squareAgrees
        ? '这一次平方函数的两种算法恰好相等。试着把两个输入都调成非零数。'
        : '平方函数的两种算法给出了不同的数。这一对输入就是加法规则的反例。'}</p>
    </section>
  );
}

export function QuotientLab() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(1);
  const point = (a:number) => 110 + a*22;
  const height = (b:number) => 128 - b*22;
  const grid = Array.from({length:9},(_,i)=>i-4);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="quot-title">
      <div className="svd-lab-head">
        <h3 id="quot-title">移动输入，输出会跟着怎样动？</h3>
        <p>每次只把横坐标抄到右图，高度一律写 0。试着只改变左图的高度。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 464 270" role="img" aria-label={'输入 ('+fmt(x)+', '+fmt(y)+')，输出 ('+fmt(x)+', 0)。左图整条竖线映到右图同一个点。'}>
            {[false,true].map(output=><g key={Number(output)} transform={output?'translate(244 0)':undefined}>
              <text x="110" y="23" textAnchor="middle" fontSize="20" fill="var(--ink)">{output?'输出':'输入'}</text>
              <g stroke="var(--line)" fill="none" strokeWidth="1.3">
                {grid.map(i=><path key={i} d={'M22 '+height(i)+'H198M'+point(i)+' 40V216'} stroke={i===0?'var(--muted)':undefined}/>)}
              </g>
              {output
                ? <path d="M22 128H198" stroke="var(--green)" strokeWidth="4" strokeOpacity=".65"/>
                : <path d={'M'+point(x)+' 40V216'} stroke="var(--orange)" strokeWidth="3" strokeDasharray="6 4"/>}
              <circle cx={point(x)} cy={height(output?0:y)} r="7.5" stroke="var(--paper)" strokeWidth="2" fill={output?'var(--green)':'var(--blue)'}/>
              <text x="110" y="250" textAnchor="middle" fontSize="20" fill="var(--ink)">
                {output?'T(P)':'P'} = ({fmt(x)}, {fmt(output?0:y)})
              </text>
            </g>)}
            <path d="M214 128H250M240 120L250 128L240 136" strokeWidth="2.8" stroke="var(--ink)" fill="none"/>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>横坐标 x <b>{fmt(x)}</b>
              <input type="range" min="-4" max="4" step="0.25" value={x} onChange={(e) => setX(Number(e.target.value))} />
            </label>
            <label>高度 y <b>{fmt(y)}</b>
              <input type="range" min="-4" max="4" step="0.25" value={y} onChange={(e) => setY(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => setX(0)}>让输出落在原点</button>
            <button type="button" onClick={() => setX(-2)}>换到另一条竖线</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输出</dt><dd>({fmt(x)}, 0)</dd></div>
            <div><dt>有相同输出的输入</dt><dd>竖线 x={fmt(x)}</dd></div>
          </dl>
          <p className="svd-note">{x===0?'左图虚线上的每个点都映到右图原点。整条虚线就是核。':'左图沿虚线上下移动，右图的点留在原处。拖动横坐标，右图的点只能沿横轴走。'}</p>
        </div>
      </div>
    </section>
  );
}

// The edge from A to C has two possible images. Preserve O, A and B as
// landmarks until the reader selects C. Extra points can lie outside the square.
function CornerDiagram({ x, y, u, v }: { x: number; y: number; u: number; v: number }) {
  const corner = x === 1 && y === 1;
  const outside = y < 0 || x > 1;
  const other = v + x * y;
  const pair = (a: number, b: number) => `(${fmt(a)}, ${fmt(b)})`;
  const panels = [false, true].map(redrawn => {
    const a = redrawn ? u : x;
    const b = redrawn ? v : y;
    const c = redrawn ? other : y;
    const top = Math.max(redrawn ? 4 : 1, b, c);
    const bottom = Math.min(0, b, c);
    const width = Math.max(redrawn ? 4 : 1, a);
    const scale = (redrawn ? 160 : 116) / Math.max(width, top - bottom);
    const point = (i: number, j: number): V => [
      (redrawn ? 322 : 102) + (i - width / 2) * scale,
      134 + ((top + bottom) / 2 - j) * scale,
    ];
    const O = point(0, 0);
    const A = redrawn ? point(2, 1) : point(1, 0);
    const B = redrawn ? point(1, 2) : point(0, 1);
    const C = point(a, b);
    const D = point(a, c);
    return <g key={String(redrawn)}>
      <text x={redrawn ? 322 : 102} y="29" textAnchor="middle">{redrawn ? '重画后' : '原图'}</text>
      <g className="v-grid">
        {Array.from({length: width + 1}, (_, i) =>
          <line key={'x'+i} x1={point(i,0)[0]} x2={point(i,0)[0]} y1={point(0,bottom)[1]} y2={point(0,top)[1]} />)}
        {Array.from({length: top-bottom+1}, (_, i) =>
          <line key={'y'+i} x1={O[0]} x2={point(width,0)[0]} y1={point(0,bottom+i)[1]} y2={point(0,bottom+i)[1]} />)}
      </g>
      <g fill="none" stroke="var(--ink)" strokeWidth="2">
        <polyline points={[A,O,B].join(' ')} />
        {!redrawn && <polyline points={[A,point(1,1),B].join(' ')} />}
        {redrawn && corner && <>
          <polyline points={[A,C,B].join(' ')} stroke="var(--blue)" strokeWidth="2.6" />
          <polyline points={[A,D,B].join(' ')} stroke="var(--orange)" strokeWidth="2.6" strokeDasharray="6 4" />
        </>}
        {outside && <>
          <line x1={O[0]} y1={O[1]} x2={C[0]} y2={C[1]} stroke="var(--blue)" />
          {redrawn && <line x1={O[0]} y1={O[1]} x2={D[0]} y2={D[1]} stroke="var(--orange)" strokeDasharray="6 4" />}
        </>}
      </g>
      {[O,A,B].map(([cx,cy],i) => <circle key={i} cx={cx} cy={cy} r="3.4" />)}
      <text x={O[0]-6} y={O[1]+14} textAnchor="end">O</text>
      {!outside && <>
        <text x={A[0]+10} y={A[1]+14}>{redrawn ? 'A′' : 'A'}</text>
        <text x={B[0]-10} y={B[1]-6} textAnchor="end">{redrawn ? 'B′' : 'B'}</text>
        {!redrawn && <text x={point(1,1)[0]+9} y={point(1,1)[1]-5}>C</text>}
        {redrawn && !corner && <text x={point(3,3)[0]} y={point(3,3)[1]} textAnchor="middle">C′ ?</text>}
      </>}
      <circle cx={C[0]} cy={C[1]} r="5" fill="var(--blue)" />
      {redrawn && <circle cx={D[0]} cy={D[1]} r="9" stroke="var(--orange)" strokeWidth="2.5" fill="none" />}
    </g>;
  });
  return <svg viewBox="0 0 430 246" role="img" fill="var(--ink)" fontSize="20"
    aria-label={`左图是原来的正方形。选中 ${pair(x,y)}，右图实心点是甲图的 ${pair(u,v)}，空心圈是乙图的 ${pair(u,other)}。`}>
    {panels}
    <path d="M186 132h27m-8-7 8 7-8 7" stroke="var(--muted)" strokeWidth="1.8" fill="none" />
  </svg>;
}

export function CornerTrialLab() {
  const [[x, y], setInput] = useState<V>([1, 0]);
  const horizontal = 2 * x + y;
  const height = x + 2 * y;
  const secondHeight = height + x * y;
  const inputs: V[] = [[1, 0], [0, 1], [1, 1], [1, -1], [3, 1]];
  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="corner-trial-title">
      <div className="svd-lab-head">
        <h3 id="corner-trial-title">第四个角 C 画在哪里？</h3>
        <p>在原图中选一个点。右图把两种画法叠在一起，实心点表示甲图的落点，空心圈表示乙图的落点。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <CornerDiagram x={x} y={y} u={horizontal} v={height} />
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="选取原图中的点">
            {inputs.map(([a, b]) => (
              <button key={`${a},${b}`} type="button" aria-pressed={a === x && b === y}
                className={a === x && b === y ? 'active' : ''} onClick={() => setInput([a,b])}>
                ({fmt(a)}, {fmt(b)})
              </button>
            ))}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>甲图 · 实心点</dt><dd>({fmt(horizontal)}, {fmt(height)})</dd></div>
            <div><dt>乙图 · 空心圈</dt><dd>({fmt(horizontal)}, {fmt(secondHeight)})</dd></div>
          </dl>
          <p className="svd-note feedback" role="status">{height === secondHeight
            ? '两种画法在这个点上相同。选 (1, 1)，看看第四个角。'
            : x === 1 && y === 1 ? '从 A′ 出发，甲图向右一格、向上两格，乙图向右一格、向上三格。哪一步和从 O 到 B′ 一样？'
            : `乙图的点比甲图的点${secondHeight > height ? '高' : '低'} ${Math.abs(x*y)} 格。`}</p>
        </div>
      </div>
    </section>
  );
}

export function ColumnMoveLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [thirds, setThirds] = useState(false);
  const [up, setUp] = useState(false);
  const d = thirds ? 3 : 1;
  const x = 2 * a + b;
  const y = a + 2 * b;
  const coord = (n: number) => n % d ? fmt(n) + '/3' : fmt(n / d);
  const kept = up ? x : y;
  const moved = up ? y : x;
  const end: V = [x/d, y/d];
  const goal: V = up ? [0, 1] : [1, 0];
  const r = Math.max(3, Math.abs(2*a/d), ...end.map(Math.abs)) + .5;
  const p = makePlot(-r, r, -r, r);
  const axis = up ? '横坐标' : '高度';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="column-move-title">
      <div className="svd-lab-head">
        <h3 id="column-move-title">让新图只沿一条轴走</h3>
        <p>从原点出发，第一段沿 (2,1) 走，第二段沿 (1,2) 走。让终点落到空圈里。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 500 380" role="img" aria-label={'新图上两段位移合到 (' + coord(x) + ', ' + coord(y) + ')，目标 (' + goal.join(', ') + ')'}>
            <Grid p={p} />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(2*a/d)} y2={p.y(a/d)} stroke="var(--blue)" strokeWidth={3} />
            <line x1={p.x(2*a/d)} y1={p.y(a/d)} x2={p.x(x/d)} y2={p.y(y/d)} stroke="var(--orange)" strokeWidth={3} />
            <Dot p={p} v={[0,0]} color="var(--muted)" />
            <Dot p={p} v={end} color="var(--ink)" />
            <circle cx={p.x(goal[0])} cy={p.y(goal[1])} r={10} fill="none" stroke="var(--red)" strokeWidth={2} />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets">
            <button type="button" aria-pressed={!up} className={up ? '' : 'active'} onClick={() => setUp(false)}>向右一格</button>
            <button type="button" aria-pressed={up} className={up ? 'active' : ''} onClick={() => setUp(true)}>向上一格</button>
          </div>
          <div className="vector-controls">
            <label>第一列份数 <b>{coord(a)}</b>
              <input type="range" min="-3" max="3" step="1" aria-valuetext={coord(a)} value={a} onChange={e => setA(Number(e.target.value))} />
            </label>
            <label>第二列份数 <b>{coord(b)}</b>
              <input type="range" min="-3" max="3" step="1" aria-valuetext={coord(b)} value={b} onChange={e => setB(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => setThirds(!thirds)}>{thirds ? '一起乘回 3' : '一起除以 3'}</button>
          </div>
          <dl className="svd-readout">
            <div><dt>原图走法</dt><dd>({coord(a)}, {coord(b)})</dd></div>
            <div><dt>新图位移</dt><dd>({coord(x)}, {coord(y)})</dd></div>
          </dl>
          <p className="svd-note" role="status">{kept !== 0
            ? axis + '还没回到零。' + (up ? '第一列横向走 2，第二列走 1。' : '第一列升高 1，第二列升高 2。') + '试试倒着走其中一段。'
            : moved === 0 ? '这样仍在原点。要让两段都走起来。'
            : moved < 0 ? axis + '不变了，但方向反了。把两段的步数都改成相反数。'
            : moved === d ? '恰好一格！两段一起缩放，' + axis + '始终为零。'
            : '方向对了，走了 ' + coord(moved) + ' 格。试试把两段一起缩短。'}</p>
        </div>
      </div>
    </section>
  );
}

export function ColumnsLab() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const [sum, setSum] = useState(false);
  const c1 = sum ? [1, 0, 1] : [1, 0, 2];
  const c2 = sum ? [0, 1, 1] : [2, 1, -1];
  const out = [x * c1[0] + y * c2[0], x * c1[1] + y * c2[1], x * c1[2] + y * c2[2]];

  return (
    <section className="svd-lab vector-lab" aria-labelledby="cols-title">
      <div className="svd-lab-head">
        <h3 id="cols-title">看矩阵的列如何生成输出</h3>
        <p>{sum ? '两项和合计分别是 x、y、x + y。能拼出 (3, 2, 6) 吗？' : '三栏分别是 x + 2y、y、2x − y。把 x 减少 1，哪一栏会保持不动？'}</p>
      </div>
      <div className="vector-presets" role="group" aria-label="三栏记录的规则">
        {['方格纸记录','分项合计表'].map((name,i)=><button key={name} type="button" aria-pressed={sum===!!i}
          className={sum===!!i?'active':''} onClick={()=>{setSum(!!i);setX(3);setY(2);}}>{name}</button>)}
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>x <b>{fmt(x)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={x} onChange={(e) => setX(Number(e.target.value))} />
          </label>
          <label>y <b>{fmt(y)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={y} onChange={(e) => setY(Number(e.target.value))} />
          </label>
          <button type="button" className="lab-reset" onClick={() => { setX(3); setY(2); }}>恢复初值</button>
        </div>
        <div>
          <table className="calc-table">
            <thead><tr><th></th><th>第 1 分量</th><th>第 2 分量</th><th>第 3 分量</th></tr></thead>
            <tbody>
              <tr><td>x·c₁</td><td>{fmt(x * c1[0])}</td><td>{fmt(x * c1[1])}</td><td>{fmt(x * c1[2])}</td></tr>
              <tr><td>y·c₂</td><td>{fmt(y * c2[0])}</td><td>{fmt(y * c2[1])}</td><td>{fmt(y * c2[2])}</td></tr>
              <tr className="sum"><td>输出</td><td>{fmt(out[0])}</td><td>{fmt(out[1])}</td><td>{fmt(out[2])}</td></tr>
            </tbody>
          </table>
          <p className="svd-note">两列是 c₁ = ({c1.map(fmt).join(', ')})ᵀ 和 c₂ = ({c2.map(fmt).join(', ')})ᵀ。表中把两份贡献横着写，逐栏相加。</p>
          <p className="svd-note" role="status">{sum ?
            (x===3 && y===2 ? '前两栏对上了。要让合计再多 1，至少得改动一个分项。' : out[2]===6 ? '合计到了 6。再看看哪一项偏离了目标。' : '先把前两栏调到 3 和 2，再看合计还能不能单独调。')
            : '用前两栏复算第三栏。2 × ('+fmt(out[0])+') − 5 × ('+fmt(out[1])+') = '+fmt(out[2])+'。'}</p>
        </div>
      </div>
    </section>
  );
}

export function ComposeLab() {
  const [x, setX] = useState(1);
  const [y, setY] = useState(2);
  const [transformFirst, setTransformFirst] = useState(false);
  const [shear, setShear] = useState(false);
  const action = shear ? '剪切' : '旋转';
  const input: V = [x, y];
  const stretch = (v: V): V => [2 * v[0], v[1]];
  const transform = (v: V): V => shear ? [v[0] + v[1], v[1]] : [-v[1], v[0]];
  const mid = transformFirst ? transform(input) : stretch(input);
  const out = transformFirst ? stretch(mid) : transform(mid);
  const extent = shear ? Math.max(3, Math.abs(y)+1, 2*Math.abs(x)+1, 2*Math.abs(x+y)+1, Math.abs(2*x+y)+1) : 7;
  const p = makePlot(-extent, extent, -extent, extent);
  const separated = (v: V, w: V) => Math.abs(p.x(v[0]) - p.x(w[0])) > 26 || Math.abs(p.y(v[1]) - p.y(w[1])) > 14;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="compose-title">
      <div className="svd-lab-head">
        <h3 id="compose-title">交换拉伸和{action}的顺序</h3>
        <p>{shear ? '剪切把 (x,y) 送到 (x+y,y)。试试横步和竖步，在哪一步能看出工序的先后？' : '同一个输入，先拉伸再旋转，和先旋转再拉伸，通常到不了同一个点。'}</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'拉伸和' + action + '不同顺序的结果'}>
            <Grid p={p} />
            <Dot p={p} v={input} color="var(--muted)" label={separated(input,mid) && separated(input,out) ? '输入' : undefined} />
            <Dot p={p} v={mid} color="var(--orange)" label={separated(mid,out) ? '中间' : undefined} />
            <Dot p={p} v={out} color="var(--blue)" label="最终" />
            <line x1={p.x(0)} y1={p.y(0)} x2={p.x(out[0])} y2={p.y(out[1])} stroke="var(--blue)" strokeWidth={2} markerEnd="url(#compose-arrow)" />
            <defs>
              <marker id="compose-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--blue)" />
              </marker>
            </defs>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>x <b>{fmt(x)}</b>
              <input type="range" min="-3" max="3" step="0.25" value={x} onChange={(e) => setX(Number(e.target.value))} />
            </label>
            <label>y <b>{fmt(y)}</b>
              <input type="range" min="-3" max="3" step="0.25" value={y} onChange={(e) => setY(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={() => { setShear(!shear); setX(1); setY(shear ? 2 : 0); setTransformFirst(false); }}>{shear ? '改用旋转' : '改用剪切'}</button>
            {shear && <>
              <button type="button" onClick={() => { setX(1); setY(0); }}>试横步</button>
              <button type="button" onClick={() => { setX(0); setY(1); }}>试竖步</button>
            </>}
          </div>
          <div className="vector-presets">
            <button type="button" aria-pressed={!transformFirst} className={!transformFirst ? 'active' : ''} onClick={() => setTransformFirst(false)}>先拉伸再{action}</button>
            <button type="button" aria-pressed={transformFirst} className={transformFirst ? 'active' : ''} onClick={() => setTransformFirst(true)}>先{action}再拉伸</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入</dt><dd>({fmt(x)}, {fmt(y)})</dd></div>
            <div><dt>中间</dt><dd>({fmt(mid[0])}, {fmt(mid[1])})</dd></div>
            <div><dt>最终</dt><dd>({fmt(out[0])}, {fmt(out[1])})</dd></div>
          </dl>
          <p className="svd-note">{x === 0 && y === 0
            ? '两种顺序都把原点留在原处。换一支非零箭头，再比较终点。'
            : shear && y === 0 ? '横轴上的点没有高度，剪切不动它。换一支离开横轴的箭头。'
            : shear ? '剪切使横坐标增加 ' + fmt(y) + '。如果先剪切，这个增量还会被拉伸一倍。换个次序验证一下。'
            : '保留这支输入箭头，切换两个按钮，对照两次的中间位置和终点。'}</p>
        </div>
      </div>
    </section>
  );
}

const A = [[1, 2], [3, 4]];
const B = [[2, -1], [1, 3]];
const C = A.map((row) => B[0].map((_, j) => row[0] * B[0][j] + row[1] * B[1][j]));

export function CellLab() {
  const [row, setRow] = useState(0);
  const [col, setCol] = useState(0);
  const aRow = A[row];
  const bCol = [B[0][col], B[1][col]];
  const value = aRow[0] * bCol[0] + aRow[1] * bCol[1];

  const matrix = (m: number[][], hiRow: number, hiCol: number) => (
    <table className="cell-table">
      <tbody>
        {m.map((r, i) => (
          <tr key={i}>
            {r.map((v, j) => (
              <td key={j} className={(hiRow === -1 || i === hiRow) && (hiCol === -1 || j === hiCol) ? 'hi' : ''}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <section className="svd-lab vector-lab" aria-labelledby="cell-title">
      <div className="svd-lab-head">
        <h3 id="cell-title">选一个格子，追踪它的来源</h3>
        <p>结果矩阵的第 i 行、第 j 列，是 A 的第 i 行与 B 的第 j 列对应相乘再相加。</p>
      </div>
      <div className="cell-lab">
        <div className="cell-matrices">
          <div><b>A</b>{matrix(A, row, -1)}</div>
          <div><b>B</b>{matrix(B, -1, col)}</div>
          <div><b>C=AB</b>{matrix(C, row, col)}</div>
        </div>
        <div className="svd-panel">
          <div className="vector-presets">
            {[0, 1].map((i) => [0, 1].map((j) => (
              <button key={`${i}${j}`} type="button" aria-label={`C${i + 1}${j + 1}`} aria-pressed={row === i && col === j} className={row === i && col === j ? 'active' : ''} onClick={() => { setRow(i); setCol(j); }}>
                C<sub>{i + 1}{j + 1}</sub>
              </button>
            )))}
          </div>
          <div className="cell-calc" aria-live="polite">
            <div>A 第 {row + 1} 行 [{fmt(aRow[0])}　{fmt(aRow[1])}]</div>
            <div>B 第 {col + 1} 列 ({fmt(bCol[0])}, {fmt(bCol[1])})ᵀ</div>
            <div className="cell-result">C<sub>{row + 1}{col + 1}</sub> = {fmt(aRow[0])}×{fmt(bCol[0])} + {fmt(aRow[1])}×{fmt(bCol[1])} = {fmt(value)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DualLab() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(2);
  const p = makePlot(-4, 4, -4, 4);
  const phi1 = y;
  const phi2 = x - y;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="dual-title">
      <div className="svd-lab-head">
        <h3 id="dual-title">在斜基下，哪两把尺能直接读出坐标？</h3>
        <p>固定 b₁=(1,1)、b₂=(1,0)。两个读数函数 φ₁(x,y)=y、φ₂(x,y)=x−y 正好读出这组基下的两个系数。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="对偶基的两个读数函数">
            <Grid p={p} />
            <line x1={p.x(-4)} y1={p.y(y)} x2={p.x(4)} y2={p.y(y)} stroke="var(--green)" strokeWidth={2} strokeDasharray="5 4" />
            <line x1={p.x(-4)} y1={p.y(-4 - (x - y))} x2={p.x(4)} y2={p.y(4 - (x - y))} stroke="var(--orange)" strokeWidth={2} strokeDasharray="5 4" />
            <Dot p={p} v={[x, y]} color="var(--blue)" label={`P=(${fmt(x)},${fmt(y)})`} />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>横坐标 x <b>{fmt(x)}</b>
              <input type="range" min="-4" max="4" step="0.25" value={x} onChange={(e) => setX(Number(e.target.value))} />
            </label>
            <label>纵坐标 y <b>{fmt(y)}</b>
              <input type="range" min="-4" max="4" step="0.25" value={y} onChange={(e) => setY(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>φ₁=y</dt><dd>{fmt(phi1)}</dd></div>
            <div><dt>φ₂=x−y</dt><dd>{fmt(phi2)}</dd></div>
          </dl>
          <p className="svd-note">水平线是 φ₁ 的等值线，斜线是 φ₂ 的等值线。两条线交于 P，读数唯一。</p>
        </div>
      </div>
    </section>
  );
}
