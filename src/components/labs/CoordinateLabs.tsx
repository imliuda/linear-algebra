import { useState } from 'react';

type V = [number, number];
const W = 500;
const H = 410;
const XMIN = -1;
const XMAX = 9;
const YMIN = -1;
const YMAX = 7;
const sx = (W - 50) / (XMAX - XMIN);
const sy = (H - 50) / (YMAX - YMIN);
const px = (x: number) => 25 + (x - XMIN) * sx;
const py = (y: number) => H - 25 - (y - YMIN) * sy;

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

function Grid() {
  const lines = [];
  for (let x = 0; x <= 9; x += 1) lines.push(<line key={`x${x}`} x1={px(x)} y1={py(YMIN)} x2={px(x)} y2={py(YMAX)} />);
  for (let y = 0; y <= 7; y += 1) lines.push(<line key={`y${y}`} x1={px(XMIN)} y1={py(y)} x2={px(XMAX)} y2={py(y)} />);
  return (
    <g className="v-grid">
      {lines}
      <line className="v-axis" x1={px(XMIN)} y1={py(0)} x2={px(XMAX)} y2={py(0)} />
      <line className="v-axis" x1={px(0)} y1={py(YMIN)} x2={px(0)} y2={py(YMAX)} />
    </g>
  );
}

function Arrow({ from, to, color, marker }: { from: V; to: V; color: string; marker: string }) {
  return <line x1={px(from[0])} y1={py(from[1])} x2={px(to[0])} y2={py(to[1])} stroke={color} strokeWidth={2.6} markerEnd={`url(#${marker})`} />;
}

const slant = { name: 'b₁', vector: [1, 1], count: 3, color: 'var(--green)' };
const horizontal = { name: 'b₂', vector: [1, 0], count: 5, color: 'var(--orange)' };
const BASES = [
  { label: '斜基', first: slant, second: horizontal },
  { label: '标准基',
    first: { name: 'e₁', vector: [1, 0], count: 8, color: 'var(--green)' },
    second: { name: 'e₂', vector: [0, 1], count: 3, color: 'var(--orange)' } },
  { label: '交换斜基顺序', first: horizontal, second: slant },
];

export function PhotoOffsetLab() {
  const [i, setI] = useState(0);
  const inputs: V[] = [[6, 2], [7, 2], [6, 3], [0, 0]];
  const [a, b] = inputs[i];
  const x = a + b;
  const y = a - b;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="photo-offset-title">
      <div className="svd-lab-head">
        <h3 id="photo-offset-title">只看改动，能分清两个读图程序吗？</h3>
        <p>原记录为 (6, 2)。甲画成 (8, 4)，乙画成 (9, 5)。方格下标出当前亮度。</p>
      </div>
      <div className="vector-presets">
        {['原记录', '第一栏加 1', '第二栏加 1', '送入 (0, 0)'].map((label, j) =>
          <button type="button" key={label} className={i===j ? 'active' : ''} aria-pressed={i===j} onClick={() => setI(j)}>{label}</button>)}
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 320 124" role="img" aria-label={'甲的亮度为 ' + x + ' 和 ' + y + '，乙为 ' + (x+1) + ' 和 ' + (y+1)}>
            {['甲','乙'].map((title, j) => (
              <g key={title} transform={'translate(' + (160*j) + ' 0)'} textAnchor="middle" fill="currentColor" fontSize="15">
                <text x="80" y="18">{title}</text>
                {[x+j, y+j].map((level, c) => {
                  const gray = Math.round(255 * level/12);
                  return <g key={c}>
                    <rect x={20+60*c} y="29" width="60" height="60" fill={'rgb(' + [gray,gray,gray].join(',') + ')'} />
                    <text x={50+60*c} y="111">{level}</text>
                  </g>;
                })}
              </g>
            ))}
          </svg>
        </div>
        <div className="svd-panel">
          <dl className="svd-readout">
            <div><dt>本次送入</dt><dd>({a}, {b})</dd></div>
            <div><dt>甲画出</dt><dd>({x}, {y})</dd></div>
            <div><dt>乙画出</dt><dd>({x+1}, {y+1})</dd></div>
          </dl>
          <p role="status" className="svd-note">{i === 0 ? '比较两次试画各自相对原图的变化。' : i === 3
            ? '甲得到全黑，乙还留有 (1, 1)。单靠两次改动拼不出这层底色。'
            : '和各自的原图相比，两个程序都改变了 (' + fmt(x-8) + ', ' + fmt(y-4) + ')。'}</p>
        </div>
      </div>
    </section>
  );
}

export function PixelMixLab({ unequal = false }: { unequal?: boolean }) {
  const [left, setLeft] = useState(unequal ? 10 : 8);
  const [right, setRight] = useState(4);
  const [round, setRound] = useState(1);
  const [rightWeight, setRightWeight] = useState(1);
  const mean = (left + right) / 2;
  const initialSum = left + rightWeight * right;
  const reference = unequal ? initialSum / (1 + rightWeight) : mean;
  const readings: V[] = [[left, right]];
  for (let i = 1; i <= round; i += 1) {
    const [a, b] = readings[i - 1];
    readings.push([unequal ? (a + b) / 2 : (3 * a + b) / 4, (a + 3 * b) / 4]);
  }
  const current = readings[round];
  const x = (step: number) => 42 + 49 * step;
  const y = (level: number) => 204 - 14 * level;

  return (
    <section className="svd-lab vector-lab" aria-labelledby={unequal ? 'pixel-weight-title' : 'pixel-mix-title'}>
      <div className="svd-lab-head">
        {unequal ? <>
          <h3 id="pixel-weight-title">左格算一份，右格算几份？</h3>
          <p>左格取两格的平均，右格仍只取左格的四分之一、保留自己的四分之三。调节右格的份数，让混合前后的合计相等。再换一对初值检验。</p>
        </> : <>
          <h3 id="pixel-mix-title">把混合多做几轮</h3>
          <p>先保留两格的初值，只调轮数。再把右格调得比左格亮，预测平均值和半差各会怎样。</p>
        </>}
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 370 246" role="img" aria-label={`横轴为混合轮数，纵轴为亮度。实点为左格，空圈为右格。虚线为${unequal ? '按所选份数计算的初始平均值' : '初始平均值'}。`}>
            {[0, 3, 6, 9, 12].map(level => <g key={level}>
              <line className="v-grid" x1={x(0)} x2={x(6)} y1={y(level)} y2={y(level)} stroke="var(--line)" />
              <text x={x(0) - 8} y={y(level) + 4} textAnchor="end" fontSize={12} fill="currentColor">{level}</text>
            </g>)}
            <text x={x(0)} y={20} fontSize={13} fill="currentColor">亮度</text>
            <text x={x(6)} y={240} textAnchor="end" fontSize={13} fill="currentColor">轮数</text>
            {[0,1,2,3,4,5,6].map(i => <text key={i} x={x(i)} y={222} textAnchor="middle" fontSize={12} fill="currentColor">{i}</text>)}
            <line x1={x(0)} x2={x(6)} y1={y(reference)} y2={y(reference)} stroke="var(--muted)" strokeDasharray="5 3" />
            {(['var(--blue)', 'var(--orange)'] as const).map((color, j) => (
              <g key={color} stroke={color} fill="none">
                <polyline points={readings.map((pair, i) => [x(i),y(pair[j])].join(',')).join(' ')} strokeWidth={2} />
                {readings.map((pair, i) => <circle key={i} cx={x(i)} cy={y(pair[j])}
                  r={j === 0 ? 3 : 5} fill={j === 0 ? color : 'none'} strokeWidth={2} />)}
              </g>
            ))}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>左格初值 <b>{left}</b><input type="range" min="0" max="12" step="1" value={left} onChange={e => setLeft(Number(e.target.value))} /></label>
            <label>右格初值 <b>{right}</b><input type="range" min="0" max="12" step="1" value={right} onChange={e => setRight(Number(e.target.value))} /></label>
            <label>混合轮数 <b>{round}</b><input type="range" min="0" max="6" step="1" value={round} onChange={e => setRound(Number(e.target.value))} /></label>
            {unequal && <label>合计时右格算几份 <b>{rightWeight}</b><input type="range" min="0" max="3" step="1" value={rightWeight} onChange={e => setRightWeight(Number(e.target.value))} /></label>}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>左格（实点）、右格（空圈）</dt><dd>({current.join(', ')})</dd></div>
            {unequal ? <>
              <div><dt>初始合计</dt><dd>{initialSum}</dd></div>
              <div><dt>第 {round} 轮合计</dt><dd>{current[0] + rightWeight * current[1]}</dd></div>
            </> : <>
              <div><dt>平均（虚线）</dt><dd>{mean}</dd></div>
              <div><dt>半差（左减右后除以二）</dt><dd>{(current[0] - current[1]) / 2}</dd></div>
            </>}
          </dl>
          {unequal && <p className="svd-note" aria-live="polite">
            {round === 0 ? '还没混合，任何份数都能让两次合计相同。把轮数调到 1 再比较。'
              : left === right ? '两格一样亮，每轮都保持原样。任何份数都能通过这次检验，试着只改一个初值。'
              : rightWeight === 2 ? '两次合计相同。换一对初值后，还能用这个份数吗？'
              : '两次合计不同。只调右格的份数，看看合计能否相同。'}
            虚线标出初始合计除以总份数所得的平均值。份数不影响混合规则。
          </p>}
          {unequal && <details>
            <summary>换成两桶水，只比较第一轮</summary>
            <p className="svd-note" role="status">
              初值都是 ({left}, {right})。若左桶倒出一半、右桶倒出原有的四分之一互换，得到 ({left/2+right/4}, {left/2+3*right/4})，共 {left+right} 升。
              照片取样得到 ({(left+right)/2}, {(left+3*right)/4})，两格直接相加得 {(3*left+5*right)/4}。
              {left===right ? '这次总和碰巧一样，调动一格再试。' : '试把两格初值调成相等，观察两边的总和和各自的分配。'}
            </p>
          </details>}
          {!unequal && <p className="svd-note" aria-live="polite">用平均值和半差核对读数。两者相加得到左格 {current[0]}，相减得到右格 {current[1]}。{left===right?'原来的半差就是零，左右从一开始就一样亮。':round>0?'从第 0 轮算起，半差已经连续减半 '+round+' 次。':'先记下原来的半差，再多走一轮。'}</p>}
        </div>
      </div>
    </section>
  );
}

export function CoordinateBasisLab({ measure = false }: { measure?: boolean }) {
  const [i, setI] = useState(0);
  const choices = measure ? [
    { label: '斜步在前', first: slant, second: horizontal },
    { label: '只换坐标', first: { ...slant, count: 5 }, second: { ...horizontal, count: 3 } },
    { label: '连表头一起换', first: horizontal, second: slant },
  ] : BASES;
  const title = measure ? 'gram-order-title' : 'coord-title';
  const { first, second } = choices[i];
  const corner: V = [first.count * first.vector[0], first.count * first.vector[1]];
  const v: V = [corner[0] + second.count * second.vector[0], corner[1] + second.count * second.vector[1]];
  const isSlant = (step: typeof first) => step.name === slant.name;
  const label = (step: typeof first) => measure ? (isSlant(step) ? '斜步' : '横步') : step.name;
  const term = (step: typeof first) => measure
    ? (isSlant(step) ? '斜走 ' : '横走 ') + step.count + ' 步'
    : step.count + step.name;
  const firstTerm = term(first);
  const secondTerm = term(second);
  const secondHorizontal = second.vector[1] === 0;
  const target = '(' + v.join(', ') + ')';

  return (
    <section className="svd-lab vector-lab" aria-labelledby={title}>
      <div className="svd-lab-head">
        <h3 id={title}>{measure ? '只把两个步数对调，量的还是同一段吗？' : '同一段位移，三组有序基下的坐标'}</h3>
        {measure ? <p>斜步向右、向上各走一格，横步只向右走一格。先把 (3, 5) 改成 (5, 3)，再调换两列的表头，看看哪一次回到原来的终点。</p> :
          <p>按基向量的排列次序走两段，终点都是 (8, 3)。斜基的两种排法里，斜步都叫 b₁，横步都叫 b₂。交换顺序后，哪一段仍走了三步？</p>}
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`先走 ${firstTerm} 到 (${corner.join(', ')})，再走 ${secondTerm} 到 ${target}`}>
            <defs>
              <marker id="coord-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={first.color} /></marker>
              <marker id="coord-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={second.color} /></marker>
              <marker id="coord-v" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--blue)" /></marker>
            </defs>
            <Grid />
            <Arrow from={[0, 0]} to={v} color="var(--blue)" marker="coord-v" />
            <Arrow from={[0, 0]} to={corner} color={first.color} marker="coord-a" />
            <Arrow from={corner} to={v} color={second.color} marker="coord-b" />
            <text x={px(corner[0] / 2)} y={py(corner[1] / 2) + (isSlant(first) ? -22 : 25)}
              textAnchor="middle" fill={first.color} fontSize={19}>{firstTerm}</text>
            <text x={px((corner[0] + v[0]) / 2) + (secondHorizontal ? 0 : 13)}
              y={py((corner[1] + v[1]) / 2) + (secondHorizontal ? -12 : 10)}
              textAnchor={secondHorizontal ? 'middle' : 'start'} fill={second.color} fontSize={19}>{secondTerm}</text>
            <text x={px(8) + 7} y={py(v[1]) - 7} fill="var(--blue)" fontSize={16} fontWeight={600}>{target}</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets">
            {choices.map((b, j) => (
              <button key={b.label} type="button" className={i === j ? 'active' : ''} aria-pressed={i === j} onClick={() => setI(j)}>{b.label}</button>
            ))}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>{label(first)}</dt><dd>({first.vector.join(', ')})</dd></div>
            <div><dt>{label(second)}</dt><dd>({second.vector.join(', ')})</dd></div>
            <div><dt>坐标</dt><dd>({first.count}, {second.count})</dd></div>
            {measure && <>
              <div><dt>终点</dt><dd>{target}</dd></div>
              <div><dt>长度平方</dt><dd>8² + {v[1]}² = {64 + v[1] ** 2}</dd></div>
              <div><dt>内积表 G</dt><dd>
                <span className="svd-matrix" style={{width:'fit-content',margin:0}}>
                  <span>{isSlant(first) ? 2 : 1}　1<br/>1　{isSlant(second) ? 2 : 1}</span>
                </span>
              </dd></div>
            </>}
          </dl>
          {measure ? <p role="status" className="svd-note">{[
            '斜步在前，长度平方是 2 × 3² + 2 × 3 × 5 + 5² = 73。',
            '表头仍是斜、横，斜走五步就到了第五行。2 × 5² + 2 × 5 × 3 + 3² = 89。',
            '斜步移到第二列，它的平方项也跟着换位。5² + 2 × 5 × 3 + 2 × 3² = 73。',
          ][i]}</p> : <p className="svd-note">{firstTerm} + {secondTerm} = {target}</p>}
        </div>
      </div>
    </section>
  );
}

export function FrameRotationLab() {
  const [turnVector, setTurnVector] = useState(false);
  const [turnAxes, setTurnAxes] = useState(false);
  const [x, y] = turnVector ? [-1, 2] : [2, 1];
  const [s, t] = turnAxes ? [y, -x] : [x, y];
  const first: V = turnAxes ? [0, 1] : [1, 0];
  const second: V = turnAxes ? [-1, 0] : [0, 1];
  const pair = (a: number, b: number) => '(' + fmt(a) + ', ' + fmt(b) + ')';
  const grid = [-3,-2,-1,0,1,2,3];
  const X = (n: number) => 200+49*n;
  const Y = (n: number) => 200-49*n;
  const elbow = [X(first[0]*s), Y(first[1]*s)];
  const dx = X(x), dy = Y(y);
  const dir = (a: number, b: number) => Math.atan2(-b,a)*180/Math.PI;

  return <section className="svd-lab vector-lab" aria-labelledby="frame-rotation-title">
    <div className="svd-lab-head">
      <h3 id="frame-rotation-title">分别转动向量与坐标轴</h3>
      <p>地面上的东、北方向固定。选择要逆时针转 90° 的对象，再按一次即可还原。两项可以同时选中。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 400 400" role="img" aria-label={'位移的东、北分量为 '+pair(x,y)+'，沿当前两轴的分量为 '+pair(s,t)}>
          {grid.map(n=><g key={n} stroke={n===0?'var(--line-strong)':'var(--line)'}>
            <line x1={X(n)} x2={X(n)} y1="43" y2="357"/>
            <line x1="43" x2="357" y1={Y(n)} y2={Y(n)}/>
          </g>)}
          <g fontSize={17} fill="var(--muted)" textAnchor="middle">
            <text x="200" y="26">北</text><text x="200" y="389">南</text>
            <text x="19" y="206">西</text><text x="381" y="206">东</text>
            <text x="184" y="221">O</text>
          </g>
          {[first,second].map(([a,b],i) => {
            const color = i ? 'var(--orange)' : 'var(--green)';
            return <g key={i} fill={color}>
              <g transform={'translate(200 200) rotate('+dir(a,b)+')'}>
                <path d="M-155 0H150" stroke={color} strokeWidth="2"/>
                <path d="M158 0L145 -6V6Z"/>
              </g>
              <text x={X(2.7*a)-b*16} y={Y(2.7*b)-a*17+5} fontSize="21" fontWeight="600" textAnchor="middle">{i ? 'b₂' : 'b₁'}</text>
            </g>;
          })}
          <path d={'M200 200L'+elbow.join(' ')} stroke="var(--green)" strokeWidth="5" strokeDasharray="7 4" />
          <path d={'M'+elbow.join(' ')+'L'+dx+' '+dy} stroke="var(--orange)" strokeWidth="4" strokeDasharray="7 4"/>
          <circle cx={elbow[0]} cy={elbow[1]} r={4} fill="var(--ink)"/>
          <line x1="200" y1="200" x2={dx} y2={dy} stroke="var(--blue)" strokeWidth="4"/>
          <path d="M0 0L-16 -7V7Z" fill="var(--blue)" transform={'translate('+dx+' '+dy+') rotate('+dir(x,y)+')'} />
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets">
          <button type="button" aria-pressed={turnVector} className={turnVector ? 'active' : ''} onClick={()=>setTurnVector(!turnVector)}>转箭头</button>
          <button type="button" aria-pressed={turnAxes} className={turnAxes ? 'active' : ''} onClick={()=>setTurnAxes(!turnAxes)}>转坐标轴</button>
          <button type="button" onClick={()=>{setTurnVector(false); setTurnAxes(false);}}>复原</button>
        </div>
        <div role="status">
          <dl className="svd-readout">
            <div><dt>按东、北读</dt><dd>{pair(x,y)}</dd></div>
            <div><dt>按 b₁、b₂ 读</dt><dd>{pair(s,t)}</dd></div>
          </dl>
          <p className="svd-note">{turnAxes ? '第一轴向北，第二轴向西。' : '第一轴向东，第二轴向北。'}
            {turnVector && turnAxes ? '箭头和坐标轴一起旋转，箭头相对这两根轴的坐标保持原样。'
              : turnVector ? '只转箭头，两种读法都记录了新的位移。'
              : turnAxes ? '箭头在地面上没动。沿向西的第二轴取负两份，就向东走了两格。'
              : '从原点出发的粗箭头表示位移。先沿第一轴走两格，再沿第二轴走一格。'}</p>
        </div>
      </div>
    </div>
  </section>;
}

export function InvertibilityLab() {
  const [k, setK] = useState(1);
  const [y, setY] = useState(2);
  const output: V = [4, k * y];

  return (
    <section className="svd-lab vector-lab" aria-labelledby="inv-title">
      <div className="svd-lab-head">
        <h3 id="inv-title">纵向信息还能恢复吗？</h3>
          <p>横坐标固定为 4，纵坐标变成原来的 k 倍。分别在 k = 0.05 和 k = 0 时改变输入高度，看看输出能否区分两次输入。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>纵向倍率 k <b>{fmt(k)}</b>
            <input type="range" min="0" max="1.5" step="0.05" value={k} onChange={(e) => setK(Number(e.target.value))} />
          </label>
          <label>输入 y <b>{fmt(y)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={y} onChange={(e) => setY(Number(e.target.value))} />
          </label>
          <button type="button" className="lab-reset" onClick={() => { setK(1); setY(2); }}>恢复初值</button>
        </div>
        <div>
          <table className="calc-table">
            <tbody>
              <tr><td>输入</td><td>(4, {fmt(y)})</td></tr>
              <tr><td>输出</td><td>(4, {fmt(output[1])})</td></tr>
              <tr><td>从输出恢复高度</td><td>{k === 0 ? "无法恢复" : "纵坐标除以 k"}</td></tr>
              <tr className={k < 1e-9 ? 'bad' : 'ok'}><td>可逆？</td><td>{k < 1e-9 ? '否，信息丢失' : '是'}</td></tr>
            </tbody>
          </table>
          <p className="svd-note">{k < 1e-9 ? 'k=0 时，所有 y 都被送到 0；只凭输出无法恢复原来的 y。' : 'k>0 时，除以 k 就能恢复 y；但 k 很小时，误差会被放大。'}</p>
        </div>
      </div>
    </section>
  );
}

const A = [[1, 2], [3, 4]];
const basisOptions = [
  { label: '标准基', matrix: [[1, 0], [0, 1]] },
  { label: '交换两轴', matrix: [[0, 1], [1, 0]] },
  { label: '斜基', matrix: [[1, 1], [0, 1]] },
];

function applyMatrix(m: number[][], x: V): V {
  return [m[0][0] * x[0] + m[0][1] * x[1], m[1][0] * x[0] + m[1][1] * x[1]];
}

function mul(m: number[][], n: number[][]) {
  return m.map((row, i) => n[0].map((_, j) => row[0] * n[0][j] + row[1] * n[1][j]));
}
function inv2(m: number[][]) {
  const d = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]];
}

export function ChangeBasisLab() {
  const [inputIndex, setInputIndex] = useState(0);
  const [outputIndex, setOutputIndex] = useState(0);
  const P = basisOptions[inputIndex].matrix;
  const Q = basisOptions[outputIndex].matrix;
  const Ap = mul(mul(inv2(Q), A), P);
  const x: V = [2, 1];
  const xp = applyMatrix(inv2(P), x);
  const yp = applyMatrix(Ap, xp);
  const y = applyMatrix(Q, yp);

  const table = (m: number[][], label: string) => (
    <div className="mini-matrix">
      <b>{label}</b>
      <table className="cell-table"><tbody>{m.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{fmt(v)}</td>)}</tr>)}</tbody></table>
    </div>
  );

  return (
    <section className="svd-lab vector-lab" aria-labelledby="change-title">
      <div className="svd-lab-head">
        <h3 id="change-title">输入、输出分别换基，矩阵会怎么变？</h3>
        <p>固定原图上坐标为 (2,1) 的点。分别换输入基和输出基，看看两边的坐标怎样改变，再用标准基读出重画后的位置。</p>
      </div>
      <div className="calc-grid">
        <div>
          <div className="cell-matrices">
            {table(A, 'A')}
            {table(P, 'P（输入）')}
            {table(Q, 'Q（输出）')}
            {table(Ap, 'A′=Q⁻¹AP')}
          </div>
          <div className="vector-controls">
            <label htmlFor="change-input-basis">输入基</label>
            <select id="change-input-basis" value={inputIndex} onChange={(event) => setInputIndex(Number(event.target.value))}>
              {basisOptions.map((option, index) => <option key={option.label} value={index}>{option.label}</option>)}
            </select>
            <label htmlFor="change-output-basis">输出基</label>
            <select id="change-output-basis" value={outputIndex} onChange={(event) => setOutputIndex(Number(event.target.value))}>
              {basisOptions.map((option, index) => <option key={option.label} value={index}>{option.label}</option>)}
            </select>
          </div>
        </div>
        <div className="svd-panel">
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入的新坐标 x′</dt><dd>({fmt(xp[0])}, {fmt(xp[1])})</dd></div>
            <div><dt>输出的新坐标 y′ = A′x′</dt><dd>({fmt(yp[0])}, {fmt(yp[1])})</dd></div>
            <div><dt>还原到标准坐标 Qy′</dt><dd>({fmt(y[0])}, {fmt(y[1])})</dd></div>
          </dl>
          <p className="svd-note">斜基的两步分别为 (1,0) 和 (1,1)。用输出单上的两个数当步数走一遍，终点应与标准坐标下的 A(2,1) 重合。</p>
        </div>
      </div>
    </section>
  );
}

export function OneSidedInverseLab() {
  const [u, setU] = useState(3);
  const [v, setV] = useState(6);
  const [rule, setRule] = useState('first');
  const c = rule === 'first' ? u : v / 2;
  const consistent = v === 2 * u;
  const pair = (x: number, y: number) => '(' + fmt(x) + ', ' + fmt(y) + ')';
  const xPixel = (x: number) => 78 + 12.5 * x;
  const yPixel = (y: number) => 225 - 12.5 * y;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="inverse-record-title">
      <div className="svd-lab-head">
        <h3 id="inverse-record-title">两种读法会把笔尖放在同一点吗？</h3>
        <p>每格代表 1 毫米。空圈标出抄下的坐标，实点是按所选规则在直线上找到的点。先试 (3, 6)，再把纵坐标改成 8。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg role="img" aria-label={'抄录点 ' + pair(u,v) + '，直线上的点 ' + pair(c,2*c)} viewBox="0 0 226 293">
            <g className="v-grid">
              {Array.from({length: 11}, (_, i) => i-2).map(t => <g key={t}>
                <line x1={xPixel(t)} x2={xPixel(t)} y1={yPixel(-4)} y2={yPixel(16)} />
                <line x1={xPixel(-2)} x2={xPixel(8)} y1={yPixel(2*t)} y2={yPixel(2*t)} />
                {t < 8 && <line x1={xPixel(-2)} x2={xPixel(8)} y1={yPixel(2*t+1)} y2={yPixel(2*t+1)} />}
              </g>)}
              <line className="v-axis" x1={xPixel(-2)} x2={xPixel(8)} y1={yPixel(0)} y2={yPixel(0)} />
              <line className="v-axis" x1={xPixel(0)} x2={xPixel(0)} y1={yPixel(-4)} y2={yPixel(16)} />
            </g>
            <line x1={xPixel(-2)} y1={yPixel(-4)} x2={xPixel(8)} y2={yPixel(16)} stroke="var(--green)" strokeWidth="2" />
            <text x={xPixel(8)-2} y={yPixel(16)-6} textAnchor="end" fill="var(--green)">v = 2u</text>
            <text x={xPixel(8)} y={yPixel(0)+16} textAnchor="end" fill="var(--ink)">u</text>
            <text x={xPixel(0)-7} y={yPixel(16)} textAnchor="end" fill="var(--ink)">v</text>
            <text x={xPixel(4)} y={yPixel(0)+15} textAnchor="middle" fill="var(--muted)">4</text>
            <text x={xPixel(0)-5} y={yPixel(8)+4} textAnchor="end" fill="var(--muted)">8</text>
            <text x={xPixel(0)-5} y={yPixel(0)+15} textAnchor="end" fill="var(--muted)">0</text>
            <line x1={xPixel(u)} y1={yPixel(v)} x2={xPixel(c)} y2={yPixel(2*c)}
              stroke="var(--orange)" strokeDasharray="4 3" />
            <circle cx={xPixel(c)} cy={yPixel(2*c)} r="4.5" fill="var(--green)" />
            <circle cx={xPixel(u)} cy={yPixel(v)} r="7" fill="none" stroke="var(--orange)" strokeWidth="2" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>横坐标 u（毫米） <b>{fmt(u)}</b>
              <input type="range" min="-2" max="8" step="0.25" value={u} onChange={e=>setU(Number(e.target.value))} />
            </label>
            <label>纵坐标 v（毫米） <b>{fmt(v)}</b>
              <input type="range" min="-4" max="16" step="0.5" value={v} onChange={e=>setV(Number(e.target.value))} />
            </label>
            <label>还原规则
              <select value={rule} onChange={e=>setRule(e.target.value)}>
                <option value="first">取第一项</option><option value="second">取第二项的一半</option>
              </select>
            </label>
          </div>
          <div className="vector-presets" role="group" aria-label="比较两份尺边记录">
            <button type="button" onClick={()=>{setU(3); setV(6);}}>尺边的 (3, 6)</button>
            <button type="button" onClick={()=>{setU(3); setV(8);}}>线外的 (3, 8)</button>
            <button type="button" onClick={()=>{setU(c); setV(2*c);}}>用笔尖位置重抄一遍</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>收到的记录</dt><dd>{pair(u,v)}</dd></div>
            <div><dt>还原的横坐标 z</dt><dd>{fmt(c)}</dd></div>
            <div><dt>笔尖位置 D(z)</dt><dd>{pair(c,2*c)}</dd></div>
            <div><dt>两项能否同时复现</dt><dd>{consistent ? '可以' : '不能'}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">{consistent
            ? '这份记录就在尺边，两种还原规则都能找回同一个横坐标。'
            : <>两种规则分别得到横坐标 {fmt(u)} 和 {fmt(v/2)}。当前笔尖离抄录点 {fmt(Math.hypot(u-c,v-2*c))} 毫米。重抄时会保留{rule==='first' ? '横坐标' : '纵坐标'}。先猜一猜另一项会变成多少，再重抄。</>}</p>
        </div>
      </div>
    </section>
  );
}
