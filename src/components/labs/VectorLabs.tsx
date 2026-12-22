import { useState } from 'react';
import { type V, W, H, Arrow, Grid, Markers, fmt, makePlot, pair } from './VectorPlane';

export function ArrowOriginLab() {
  const [shiftArrow, setShiftArrow] = useState(false);
  const [covered, setCovered] = useState(false);
  const [origin, setOrigin] = useState<V>([0,0]);
  const shiftOrigin = origin[0] === 1;
  const start: V = shiftArrow ? [-1, 0] : [2, 1];
  const end: V = [start[0] + 3, start[1] + 2];
  const atTail = start[0] === origin[0] && start[1] === origin[1];
  // Equal horizontal and vertical scales keep each cell square.
  const plot = makePlot(-3, 7, -2, -2 + 10 * (H - 54) / (W - 54));
  function difference(point: V, base: V) {
    return '(' + fmt(point[0] - base[0]) + ', ' + fmt(point[1] - base[1]) + ')';
  }
  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="origin-title">
      <div className="svd-lab-head"><h3 id="origin-title">挪动箭头，还是挪动原点？</h3>
        <p>按“移动原点”看两个端点的读数。再按“复原”，改按“平移箭头”。哪一行始终没变？</p></div>
      <div className="svd-lab-grid"><div className="svd-plot-wrap">
        <svg viewBox="0 0 520 400" role="img" aria-label={(covered ? '已遮住 P 的读数' : '相对原点，P 在 ' + difference(start, origin)) + '，Q 在 ' + difference(end, origin)}>
          <Markers colors={{ 'origin-arrow': 'var(--blue)' }} />
          <Grid plot={plot} origin={origin} />
          <Arrow plot={plot} from={start} to={end} marker="origin-arrow" color="var(--blue)" label="Q" />
          <circle cx={plot.x(start[0])} cy={plot.y(start[1])} r="4" fill="var(--blue)" />
          <text x={plot.x(start[0])-16} y={plot.y(start[1])-7} fill="var(--blue)">P</text>
          <circle cx={plot.x(origin[0])} cy={plot.y(origin[1])} r="4" fill="var(--ink)" />
          <text x={plot.x(origin[0])+5} y={plot.y(origin[1])+20} fill="var(--ink)">O</text>
        </svg>
      </div><div className="svd-panel">
        <div className="vector-presets">
          <button type="button" aria-pressed={shiftOrigin} onClick={() => setOrigin(shiftOrigin ? [0,0] : [1,-1])}>移动原点</button>
          <button type="button" onClick={() => setOrigin(start)}>原点放到 P</button>
          <button type="button" aria-pressed={shiftArrow} onClick={() => setShiftArrow(!shiftArrow)}>平移箭头</button>
          <button type="button" onClick={() => setCovered(!covered)}>{covered?'揭开起点读数':'遮住起点读数'}</button>
          <button type="button" onClick={() => { setOrigin([0,0]); setShiftArrow(false); setCovered(false); }}>复原</button>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>P 相对 O 的坐标</dt><dd>{covered?'已遮住':difference(start, origin)}</dd></div>
          <div><dt>Q 相对 O 的坐标</dt><dd>{difference(end, origin)}</dd></div>
          <div><dt>位移 Q − P</dt><dd>{covered?'先猜一猜':difference(end, start)}</dd></div>
        </dl>
        <p className="svd-note" role="status">{atTail ? '现在 P 就在原点。读出 Q 的位置，也就读出了位移。' : covered ?
          '只抄下 Q 的读数。假如从 O 出发，和从 P 出发，走出的位移相同吗？试着把原点放到 P。'
          : '只用 Q 的两栏分别减去 P 的两栏。原点的改动会留下来吗？'}</p>
      </div></div>
    </section>
  );
}

const targets: V[] = [[2,2], [-.5,-.5], [3,2]];

export function ScaleLab() {
  const [k, setK] = useState(1);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const goal = targets[index];
  const point: V = [k,k];
  const hit = goal[0] === k && goal[1] === k;
  const plot = makePlot(-3.5, 4.5, -3.5, 4.5);
  const message = hit ? '碰到了！两栏都等于 ' + fmt(k) + '。换一个目标再试试。'
    : !touched ? '拖动滑块，让箭尖落在目标圈的圆心。' : goal[0] !== goal[1]
      ? k===goal[0] ? '横坐标对了，箭尖高了一格。往回走一步能同时对准两栏吗？'
        : k===goal[1] ? '高度刚好，横向还少一格。能让横向多走一格又不改变高度吗？'
        : '试着先对准横坐标，再对准纵坐标。两次需要的倍数一样吗？'
      : k === 0 ? '现在停在原点。要去另一边，可以让倍数变成负数。' : '两栏一起变，看看还差多少。';
  return <section className="svd-lab vector-lab intro-lab" aria-labelledby="scale-title">
    <div className="svd-lab-head">
      <h3 id="scale-title">同一支箭头，三个目标</h3>
      <p>拖动滑块，观察箭尖沿虚线移动时，横坐标和纵坐标怎样变化。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 520 400" role="img" aria-label={'目标 '+pair(goal)+'，箭尖 '+pair(point)}>
          <Markers colors={{'scale-u':'var(--green)'}} />
          <Grid plot={plot} />
          <line x1={plot.x(-3.5)} y1={plot.y(-3.5)} x2={plot.x(4.5)} y2={plot.y(4.5)}
            stroke="var(--green)" strokeWidth="2" strokeDasharray="6 5" opacity=".65" />
          <Arrow plot={plot} from={[0,0]} to={point} marker="scale-u" color="var(--green)" />
          <circle cx={plot.x(0)} cy={plot.y(0)} r="4" fill="var(--ink)" />
          <circle cx={plot.x(k)} cy={plot.y(k)} r="5" fill="var(--green)" />
          <circle cx={plot.x(goal[0])} cy={plot.y(goal[1])} r="11" fill="none" stroke="var(--red)" strokeWidth="3" />
          <text x={plot.x(goal[0])+16} y={plot.y(goal[1])+6} fontSize="19" fill="var(--red)">{pair(goal)}</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets">{targets.map((p,i) =>
          <button type="button" key={i} aria-pressed={index===i} onClick={() => { setIndex(i); setTouched(false); }}>{pair(p)}</button>
        )}</div>
        <div className="vector-controls"><label>倍数 k = <b>{fmt(k)}</b>
          <input type="range" min="-3" max="4" step=".25" value={k} onChange={e => {setK(Number(e.target.value)); setTouched(true);}}/>
        </label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>向右</dt><dd>{fmt(k)}</dd></div>
          <div><dt>向上</dt><dd>{fmt(k)}</dd></div>
        </dl>
        <p className="svd-note feedback" role="status">{message}</p>
      </div>
    </div>
  </section>;
}

function stepLabel(multiple: number, vector: string) {
  return (multiple === 1 ? '' : multiple === -1 ? '−' : fmt(multiple)) + vector;
}

export function VectorAdditionLab() {
  const [aMul, setAMul] = useState(1);
  const [bMul, setBMul] = useState(1);
  const [reverse, setReverse] = useState(false);
  const a: V = [2, 1];
  const b: V = [-1, 2];
  const av: V = [a[0] * aMul, a[1] * aMul];
  const bv: V = [b[0] * bMul, b[1] * bMul];
  const sum: V = [av[0] + bv[0], av[1] + bv[1]];
  const turn = reverse ? bv : av;
  const other = reverse ? av : bv;
  const aStep = stepLabel(aMul, 'a');
  const bStep = stepLabel(bMul, 'b');
  const first = reverse ? bStep : aStep;
  const second = reverse ? aStep : bStep;
  const difference = aMul === 1 && bMul === -1;
  const comparison = difference ? '另画出原来的 b。蓝色虚箭头从 b 的尖端指向 a 的尖端，位移也是 '+pair(sum)+'。'
    : aMul === 0 || bMul === 0 ? '倍数为零的那一段没有位移。'
    : sum[1] === 0 ? '竖直方向的 '+fmt(av[1])+' 和 '+fmt(bv[1])+' 恰好抵消。只把 a 的倍数减半，还能水平走吗？'
    : sum[0] === 0 ? '水平方向的 '+fmt(av[0])+' 和 '+fmt(bv[0])+' 恰好抵消。两项同时减半，终点仍在纵轴上吗？'
    : '交换先后，比较终点有没有移动。';
  const plot = makePlot(-7, 7, -7, 7);

  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="va-title">
      <div className="svd-lab-head">
        <h3 id="va-title">两次移动怎样合成？</h3>
        <p>给 a 和 b 各选一个倍数。实线画出两段路和合位移，灰色虚线表示交换顺序后的走法。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'拐点为 '+pair(turn)+'，交换后的拐点为 '+pair(other)+'，合位移是 '+pair(sum)+(difference ? '。'+comparison : '')}>
            <Markers colors={{ 'va-a': 'var(--green)', 'va-b': 'var(--orange)', 'va-r': 'var(--blue)' }} />
            <Grid plot={plot} />
            <polyline points={[[0,0],other,sum].map(([x,y]) => plot.x(x)+','+plot.y(y)).join(' ')}
              fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="7 5" />
            <Arrow plot={plot} from={[0, 0]} to={turn} color={reverse ? 'var(--orange)' : 'var(--green)'} marker={reverse ? 'va-b' : 'va-a'} />
            <Arrow plot={plot} from={turn} to={sum} color={reverse ? 'var(--green)' : 'var(--orange)'} marker={reverse ? 'va-a' : 'va-b'} />
            <Arrow plot={plot} from={[0, 0]} to={sum} color="var(--blue)" marker="va-r" />
            <circle cx={plot.x(sum[0])} cy={plot.y(sum[1])} r={4} fill="var(--blue)" />
            {difference && <>
              <Arrow plot={plot} from={[0,0]} to={b} color="var(--orange)" marker="va-b" />
              <line x1={plot.x(b[0])} y1={plot.y(b[1])} x2={plot.x(a[0])} y2={plot.y(a[1])}
                stroke="var(--blue)" strokeWidth={3} strokeDasharray="6 4" markerEnd="url(#va-r)" />
              <text x={plot.x(b[0])-15} y={plot.y(b[1])-7} fill="var(--orange)" fontSize={19}>b</text>
              <text x={plot.x(bv[0])-12} y={plot.y(bv[1])+21} fill="var(--orange)" fontSize={19}>−b</text>
              <text x={plot.x(a[0])+8} y={plot.y(a[1])-7} fill="var(--green)" fontSize={19}>a</text>
              <text x={plot.x(sum[0])+10} y={plot.y(sum[1])+7} fill="var(--blue)" fontSize={19}>a − b</text>
            </>}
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
            <button type="button" aria-pressed={reverse} onClick={() => setReverse(!reverse)}>交换先后</button>
            <button type="button" onClick={() => { setAMul(1); setBMul(1); setReverse(false); }}>回到初值</button>
            <button type="button" onClick={() => { setAMul(1); setBMul(-1); setReverse(false); }}>反向一步</button>
            <button type="button" onClick={() => { setAMul(2); setBMul(-1); setReverse(false); }}>两份 a 减一份 b</button>
            <button type="button" onClick={() => { setAMul(1); setBMul(2); setReverse(false); }}>一份 a 加两份 b</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>第一段</dt><dd>{pair(turn)}</dd></div>
            <div><dt>第二段</dt><dd>{pair(other)}</dd></div>
            <div><dt>合位移</dt><dd>({fmt(sum[0])}, {fmt(sum[1])})</dd></div>
          </dl>
          <p className="svd-note" role="status">{!aMul && !bMul ? '两个倍数都是零，两段都停在原点。' :
            `先走 ${first}，再走 ${second}。拐点在 ${pair(turn)}。${comparison}`}</p>
        </div>
      </div>
    </section>
  );
}

const spanGoals: V[] = [[8,3], [0,1], [2.5,3]];

export function SpanLab() {
  const [s, setS] = useState(3);
  const [t, setT] = useState(8);
  const u: V = [1, 1];
  const v: V = [1, 0];
  const result: V = [s * u[0] + t * v[0], s * u[1] + t * v[1]];
  const [index, setIndex] = useState(0);
  const [guides, setGuides] = useState(false);
  const target = spanGoals[index];
  const heightOK = result[1] === target[1];
  const hit = heightOK && result[0] === target[0];
  const turn: V = [s, s];
  const plot = makePlot(Math.min(-1, s - 1, result[0] - 1), Math.max(10, s + 1, result[0] + 1), Math.min(-1, result[1] - 1), Math.max(9, result[1] + 1));

  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="span-title">
      <div className="svd-lab-head">
        <h3 id="span-title">用斜步和横步走到目标圈</h3>
        <p>先走斜步，再走横步，把终点送到目标圈的圆心。滑块每次走半格，画面会自动缩放。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'目标 '+pair(target)+'，先到 '+pair(turn)+'，再到 '+pair(result)}>
            <Markers colors={{ 'span-u': 'var(--green)', 'span-v': 'var(--orange)', 'span-r': 'var(--blue)' }} />
            <Grid plot={plot} step={1} />
            {guides && <g strokeWidth="2" strokeDasharray="6 4">
              <line x1={plot.x(plot.ymin)} y1={plot.y(plot.ymin)} x2={plot.x(plot.ymax)} y2={plot.y(plot.ymax)} stroke="var(--green)" />
              <line x1={plot.x(plot.xmin)} y1={plot.y(target[1])} x2={plot.x(plot.xmax)} y2={plot.y(target[1])} stroke="var(--orange)" />
              <text x={plot.x(target[1])} y={plot.y(target[1])-12} textAnchor="middle" fontSize="18" fill="var(--ink)">拐点</text>
            </g>}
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
            {spanGoals.map((p,i) => <button key={i} type="button" aria-pressed={index === i}
              onClick={() => { setIndex(i); setS(0); setT(0); setGuides(false); }}>{pair(p)}</button>)}
            <button type="button" onClick={() => { setS(0); setT(0); }}>回到原点</button>
            <button type="button" aria-pressed={guides} onClick={() => setGuides(!guides)}>辅助线找拐点</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>目标</dt><dd>{pair(target)}</dd></div>
            <div><dt>当前终点</dt><dd>{pair(result)}</dd></div>
          </dl>
          {guides && <p className="svd-note">从原点沿斜虚线出发，从目标沿水平虚线往回找。两线的交点就是拐弯处。</p>}
          <p className="svd-note feedback" role="status">{hit
              ? '到达！用 '+fmt(s)+' 份斜步和 '+fmt(t)+' 份横步。换一个目标圈，试试这套办法还管不管用。'
              : index === 0 && s === 3 && t === 8 ? '高度合适，横向多了三格。保住已有的高度，只动一个滑块。'
              : heightOK ? '高度对了。现在只改变水平方向，还差几格？'
              : result[0] === target[0] ? '横坐标对了。继续调高度，看看横坐标能不能保持不变。'
              : '先试一组数，再看终点与目标在哪个方向还有差距。'}</p>
        </div>
      </div>
    </section>
  );
}

export function DependenceLab() {
  const [k, setK] = useState(0);
  const [goal, setGoal] = useState('1');
  const targetX = goal === 'both' ? 2.05 : 2;
  const targetY = goal === 'both' ? 1.05 : Number(goal);
  const [freeT, setFreeT] = useState(0);
  const target: V = [targetX, targetY];
  const [zoom, setZoom] = useState(false);
  const coincident = k === 1;
  const many = coincident && targetY === 2;
  const hasSolution = !coincident || many;
  const t = coincident ? freeT : (targetX - targetY) / (1 - k);
  const s = targetX - t;
  const outside = hasSolution && (s < -2 || s > 4);
  const close = zoom && outside;
  const low = outside && !close ? Math.min(-2.5,s-1) : -2.5;
  const high = outside && !close ? Math.max(4,s+1) : 4;
  const plot = makePlot(low,high,low,high);
  const count = many ? '无穷多组' : hasSolution ? '唯一一组' : '无解';
  return (
    <section className="svd-lab vector-lab intro-lab" aria-labelledby="dep-title">
      <div className="svd-lab-head">
        <h3 id="dep-title">第二个方向什么时候变得多余？</h3>
        <p>固定 u=(1,1)，改变 v=(1,k) 的高度。先沿 u 走，再沿 v 走。虚线箭头表示各自的一份，实线表示实际走法。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={hasSolution ? '先到 '+pair([s,s])+'，再到 '+pair(target) : '目标在直线之外'}>
            <Markers colors={{ 'dep-u': 'var(--green)', 'dep-v': 'var(--orange)' }} />
            <Grid plot={plot} step={outside && !close ? 2 : 1} />
            {coincident && <line x1={plot.x(-2)} y1={plot.y(-2)} x2={plot.x(4)} y2={plot.y(4)}
              stroke="var(--muted)" strokeDasharray="5 4" />}
            <g opacity=".8" strokeDasharray="5 4">
              <Arrow plot={plot} from={[0, 0]} to={[1, 1]} color="var(--green)" marker="dep-u" />
              <Arrow plot={plot} from={[0, 0]} to={[1, k]} color="var(--orange)" marker="dep-v" />
            </g>
            {hasSolution && <>
              <Arrow plot={plot} from={[0, 0]} to={[s, s]} color="var(--green)" marker="dep-u" />
              <Arrow plot={plot} from={[s, s]} to={target} color="var(--orange)" marker="dep-v" />
              <circle cx={plot.x(s)} cy={plot.y(s)} r={4} fill="var(--green)" />
            </>}
            <circle cx={plot.x(targetX)} cy={plot.y(targetY)} r={7} fill="none" stroke="var(--red)" strokeWidth="2" />
            <text x={Math.min(plot.x(targetX),W-87)} y={plot.y(targetY) - 12} textAnchor="middle" fill="var(--red)" fontSize={17}>目标 ({targetX},{targetY})</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>目标点
              <select value={goal} onChange={e => {setGoal(e.target.value); setZoom(false);}}>
                <option value="1">(2,1)</option>
                <option value="1.05">(2,1.05)</option>
                <option value="both">(2.05,1.05)</option>
                <option value="2">(2,2)</option>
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
            <button type="button" onClick={() => { setK(.95); setZoom(false); }}>k = 0.95</button>
            <button type="button" onClick={() => { setK(1); setZoom(false); }}>让方向重合</button>
            <button type="button" onClick={() => { setK(0); setZoom(false); }}>恢复水平</button>
            {outside && <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? '看完整走法' : '放大终点附近'}</button>}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>走法</dt><dd>{count}</dd></div>
            <div><dt>第一步 s</dt><dd>{hasSolution ? fmt(s) : '—'}</dd></div>
            <div><dt>第二步 t</dt><dd>{hasSolution ? fmt(t) : '—'}</dd></div>
            <div><dt>合成终点</dt><dd>{hasSolution ? '(' + fmt(s + t) + ', ' + fmt(s + k * t) + ')' : '目标在线外'}</dd></div>
          </dl>
          <p className="svd-note" role="status">
            {outside && (close ? '现在只看终点附近，转折点在图外。' : '图已缩小。两段路在 '+pair([s,s])+' 转弯，网格间距为 2。')}
            {many ? '改变第二步的份数，标出转折处的实心点跟着变。只要两步合计为 2，终点就留在目标圈。'
              : coincident ? '每一步的横向和纵向位移都相等，合起来无法到达横纵坐标不同的目标圈。'
              : targetY === 2 ? '两份第一步就能到达目标。此时两方向仍不共线，这是唯一走法。'
              : goal === 'both' ? '从 (2,1) 向右、向上各加 0.05，只要多走 0.05 份 u。横纵坐标之差仍是 1，t 没变。'
              : goal === '1.05' ? '只把 (2,1) 的高度加 0.05，横纵坐标之差降到 0.95。' + (k===.95 ? '每份 v 贡献 0.05，正好少用一整份。' : '用 0.95 除以 1 − k，就得到了 t。')
              : k === .95 ? '步数到了 −18 和 20，方向仍然不同。两步的系数都唯一，不能改成一份更短的记录。'
              : '两份系数的和固定为 2。方向越接近重合，越需要沿两支箭头一正一反地抵消，才能留下所需的高度差。'}
          </p>
        </div>
      </div>
    </section>
  );
}
