import { useRef, useState, type PointerEvent } from 'react';
import './MathExperiment.css';

type Point = [number, number];
const fmt = (n: number) => String(+n.toFixed(2)).replace('-', '−');
const points = (vs: Point[]) => vs.map(v => v.join(',')).join(' ');
const grid = [0, 1, 2, 3, 4, 5];
const base: Point[] = [[50, 162], [200, 162], [242, 128], [92, 128]];
const level = 145;
const unit = 47;

export function SignedVolumeLab() {
  const [height, setHeight] = useState(2);
  const [shift, setShift] = useState(0);
  const drag = useRef<{id: number; dy: number} | null>(null);
  const dx = 30 * shift;
  const dy = -unit * height;
  const top: Point[] = base.map(([x, y]) => [x + dx, y + dy]);
  const tint = height > 0 ? 'var(--blue)' : height < 0 ? 'var(--orange)' : 'var(--green)';
  const side = height > 0 ? '上方' : height < 0 ? '下方' : '平面内';
  const v = 5 * height;
  const yAt = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    return matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()).y : null;
  };
  function start(e: PointerEvent<SVGSVGElement>) {
    if (!(e.target as Element).closest('.drag-hit')) return;
    const y = yAt(e);
    if (y === null || e.button !== 0 || drag.current) return;
    drag.current = { id: e.pointerId, dy: y - level - dy };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== drag.current?.id) return;
    const y = yAt(e);
    if (y !== null) setHeight(Math.max(-2, Math.min(2, Math.round((level + drag.current.dy - y) / unit * 10) / 10)));
  }

  return <section className="svd-lab math-experiment" aria-labelledby="volume-lab-title">
    <div className="svd-lab-head">
      <h3 id="volume-lab-title">同一个底面，两种体积读数</h3>
      <p>上下拖动图中的圆点，观察高度经过零时的变化。再保持高度不变，水平推移活动面。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot volume-scene">
        <svg viewBox="0 0 360 290" role="img"
          aria-label={'底面积 5，活动面在底面' + side + '，高度 ' + fmt(height) + '，水平偏移 ' + fmt(shift) + '，有向体积 ' + fmt(v)}
          onPointerDown={start} onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null; }}>
          {/* Oblique projection: a 5 by 1 rectangle split into five unit squares. */}
          <g stroke="var(--line)" strokeWidth="1" fill="none">
            {[-1, 0, 1, 2, 3].map(i =>
              <path key={i} d={'M' + (50 + 42 * i / 2 - 36) + ' ' + (162 - 17 * i) + ' h230'}/>)}
            {[-1, ...grid, 6].map(i => <path key={i} d={'M' + (29 + 30*i) + ' 179 l84 -68'}/>)}
          </g>
          {height !== 0 && <g stroke={tint} strokeLinejoin="round" strokeWidth="1.4">
            <polygon points={points([base[3],base[2],top[2],top[3]])} fill={tint} fillOpacity=".04" strokeDasharray="4 4"/>
            <polygon points={points([base[1],base[2],top[2],top[1]])} fill={tint} fillOpacity=".17"/>
            <polygon points={points([base[0],base[1],top[1],top[0]])} fill={tint} fillOpacity=".1"/>
            <path d={'M50 162 l'+dx+' '+dy} strokeWidth="3"/>
          </g>}
          <g stroke="var(--green)" strokeWidth="1.8" strokeLinejoin="round">
            <polygon points={points(base)} fill="var(--green)" fillOpacity=".2"/>
            {grid.slice(1,5).map(i=><path key={i} d={'M'+(50+30*i)+' 162 l42 -34'} opacity=".58"/>)}
          </g>
          <g transform={'translate('+dx+' '+dy+')'} stroke={tint}>
            <polygon points={points(base)} strokeWidth="2.2" strokeLinejoin="round"
              fill={tint} fillOpacity=".19" strokeDasharray={height === 0 ? '5 4' : undefined}/>
            {grid.slice(1,5).map(i=><path key={i} d={'M'+(50+30*i)+' 162 l42 -34'} opacity=".46"/>)}
          </g>
          <g fill="var(--green)">
            <circle cx="50" cy="162" r="3.5"/>
            <text x="146" y={height < 0 ? 29 : 274} textAnchor="middle">固定底面 · 5 个单位方格</text>
          </g>
          <path d="M309 37 V253" stroke="var(--line-strong)" strokeWidth="2"/>
          {[-2,-1,0,1,2].map(z => <g key={z} transform={'translate(309 '+(level-z*unit)+')'}>
            <path d="M-5 0 H6" stroke="var(--muted)"/>
            <text x="13" y="5" fill="var(--muted)">{fmt(z)}</text>
          </g>)}
          <text x="309" y="21" textAnchor="middle" fill="var(--muted)">高度</text>
          <path d="M242 145 H309" stroke="var(--green)" strokeDasharray="4 4"/>
          <path d={'M'+(146+dx)+' '+(level+dy)+' H309'} stroke={tint} strokeDasharray="4 4" strokeWidth="1.6"/>
          <path d={'M309 145 v'+dy} stroke={tint} strokeWidth="4" strokeLinecap="round"/>
          <circle cx="309" cy={level+dy} r="5" fill={tint}/>
          <g className="drag-hit" transform={'translate('+(146+dx)+' '+(level+dy)+')'}>
            <circle r="26" fill="transparent"/>
            <circle r="13" fill="var(--paper)" stroke={tint} strokeWidth="2"/>
            <path d="M-4 -3 L0 -7 L4 -3 M-4 3 L0 7 L4 3" fill="none" stroke={tint} strokeWidth="2" strokeLinecap="round"/>
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        <label>有向高度 h <b>{fmt(height)}</b>
          <input type="range" min="-2" max="2" step=".1" value={height} onChange={e=>setHeight(+e.target.value)}/>
        </label>
        <div className="experiment-options">
          {[2,0,-1].map(h=><button type="button" key={h} aria-pressed={height===h}
            onClick={()=>setHeight(h)}>h = {fmt(h)}</button>)}
        </div>
        <label>水平偏移 <b>{fmt(shift)}</b>
          <input type="range" min="-1" max="2" step=".1" value={shift} onChange={e=>setShift(+e.target.value)}/>
        </label>
        <div className="experiment-values" role="status">
          <div>有向体积 <b style={{color:tint}}>5 × {height < 0 ? '('+fmt(height)+')' : fmt(height)} = {fmt(v)}</b></div>
          <div>普通体积 <b>5 × {fmt(Math.abs(height))} = {fmt(Math.abs(v))}</b></div>
        </div>
        <button type="button" className="experiment-reset" onClick={()=>{setHeight(2);setShift(0)}}>恢复直柱</button>
      </div>
    </div>
    <p className="experiment-observation">{height === 0 ? '所有的边都在底面所在的平面内。无论水平推多远，体积都为零。' :
        height < 0 ? '活动面在底面下方，有向体积为负。普通体积只反映占据空间的大小。' :
        shift === 0 ? '活动面在底面上方，两种体积的读数相同。' :
        '侧棱已经倾斜。两面间的垂直距离没有变，两种体积也都不变。'}</p>
  </section>;
}


export function CutHeightLab() {
  const [h, setH] = useState(0);
  const vx = (x: number) => 47 + 52*x;
  const vz = (z: number) => 222 - 52*z;
  const vp = 2-h;
  const vq = -1-h;
  const t = vp / 3;
  const ratio = ['0', '1/3', '2/3', '1'][vp];
  const plane = h === 0 ? 'z = x' : h < 0 ? 'z = x − 1' : 'z = x + ' + h;
  return <section className="svd-lab math-experiment" aria-labelledby="cut-height-title">
    <div className="svd-lab-head">
      <h3 id="cut-height-title">只挪动切面，切口往哪边走？</h3>
      <p>沿 y 轴看，图上只标 x 和 z。虚线量竖直高差，空圈标出切口。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 350 258" role="img" aria-label={'切面 ' + plane + '，由 P 出发沿棱走全长的 ' + ratio + ' 到达切口。'}>
          <path d="M47 12V222H319" fill="none" stroke="var(--muted)" strokeWidth="1.3"/>
          <g stroke="var(--line-strong)">
            {[1,2,3,4].map(i => <g key={i}>
              <line x1={vx(i)} y1="219" x2={vx(i)} y2="225"/>
              <line x1="44" y1={vz(i)} x2="50" y2={vz(i)}/>
            </g>)}
          </g>
          <line x1={vx(Math.max(0, -h))} y1={vz(Math.max(0, h))} x2={vx(4-h)} y2={vz(4)} stroke="var(--green)" strokeWidth={2.4} />
          <g stroke="var(--orange)" strokeDasharray="5 3" strokeWidth={2}>
            <line x1={vx(1)} y1={vz(3)} x2={vx(1)} y2={vz(1+h)} />
            <line x1={vx(2)} y1={vz(1)} x2={vx(2)} y2={vz(2+h)} />
          </g>
          <line x1={vx(1)} y1={vz(3)} x2={vx(2)} y2={vz(1)} stroke="var(--blue)" strokeWidth={3} />
          <circle cx={vx(1)} cy={vz(3)} r="4" fill="var(--blue)" />
          <circle cx={vx(2)} cy={vz(1)} r="4" fill="var(--blue)" />
          <circle cx={vx(1+t)} cy={vz(3-2*t)} r="8" stroke="var(--green)" strokeWidth={2.5} fill="none"/>
          <g fill="currentColor" fontSize="15">
            <text x="27" y="22">z</text><text x="326" y="227">x</text><text x="26" y="240">O</text>
            <text x="55" y="45">P (1, 3)</text><text x="163" y="188">Q (2, 1)</text>
            <text x="238" y="118" fill="var(--green)">{plane}</text>
            {vp !== 0 && <text x="68" y={vz((4+h)/2)+4} fill="var(--orange)">+{vp}</text>}
            {vq !== 0 && <text x="163" y={vz((3+h)/2)+5} fill="var(--orange)">{fmt(vq)}</text>}
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        <div className="experiment-options">
          {['原位','升高 1 格','升高 2 格','降低 1 格'].map((label,i) => {
            const next = i===3 ? -1 : i;
            return <button type="button" key={label} aria-pressed={h===next} onClick={() => setH(next)}>{label}</button>;
          })}
        </div>
        <div className="experiment-values" role="status">
          <div>切面上的起点<b>(0, 0, {fmt(h)})</b></div>
          <div>两端的读数<b>({vp}, {fmt(vq)})</b></div>
          <div>从 P 出发的比例<b>{ratio}</b></div>
        </div>
      </div>
    </div>
    <p className="experiment-observation">{h===0 ? 'P 在切面上方，Q 在下方。想想先抬高切面一格，两段高差哪一段会缩短。'
      : h===1 ? '两端的读数都减了 1。现在 P 离切面近，切口也更靠近 P。'
      : '读数为零的一端 ' + (h===2 ? 'P' : 'Q') + ' 就在切面上。另一端还有一段距离。'}</p>
  </section>;
}

export function TriangleOrderLab() {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState(0);
  const clicks: Point[] = [[1,1],[2,1],[1.5,2],[3,4],[3,-1]];
  const [x,y] = clicks[index];
  // Keep fifths until the final drawing so exact fractions survive the round trip.
  const s = 3*x-y;
  const t = 2*y-x;
  const a = mode === 0 ? s : t;
  const b = mode === 0 ? t : s;
  const u = mode === 2 ? b : a;
  const v = mode === 2 ? a : b;
  const rx = 2*u+v;
  const ry = u+3*v;
  const mismatch = rx !== 5*x || ry !== 5*y;
  const chosen = a >= 0 && b >= 0 && a+b <= 5;
  const fifths = (n: number) => (n%5 === 0 || !Number.isInteger(n)) ? fmt(n/5) : fmt(n) + '/5';
  const px = (x: number) => 58+40*x;
  const py = (y: number) => 226-40*y;
  return <section className="svd-lab math-experiment" aria-labelledby="triangle-order-title">
    <div className="svd-lab-head">
      <h3 id="triangle-order-title">把点击位置画回去</h3>
      <p>实点是点击位置，空圈是按两栏坐标重画的位置。选定一个点，再交换两栏里的数。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 275 288" role="img" aria-label={'点击 (' + x + ', ' + y + ')，重画在 (' + fifths(rx) + ', ' + fifths(ry) + ')'}>
          <g stroke="var(--line)" strokeWidth="1">
            {[-1,0,1,2,3,4,5].map(i => <g key={i}>
              <line x1={px(i)} y1="15" x2={px(i)} y2="273" />
              <line x1="15" y1={py(i)} x2="261" y2={py(i)} />
            </g>)}
          </g>
          <path d="M58 12V273 M15 226H262" fill="none" stroke="var(--line-strong)" strokeWidth="1.5"/>
          <path d="M58 226L138 186L98 106Z" stroke="var(--green)" fill="var(--green)" fillOpacity=".12" strokeWidth="2.2"/>
          <g fill="currentColor" fontSize="15">
            <text x="37" y="245">O</text><text x="154" y="182">U (2, 1)</text><text x="114" y="103">V (1, 3)</text>
            <text x="248" y="217">x</text><text x="37" y="27">y</text>
          </g>
          {mismatch && <line x1={px(x)} y1={py(y)} x2={px(rx/5)} y2={py(ry/5)} stroke="var(--orange)" strokeDasharray="4 3" strokeWidth={2} />}
          <circle cx={px(x)} cy={py(y)} r={4.7} fill="var(--blue)" />
          <circle cx={px(rx/5)} cy={py(ry/5)} r={9} fill="none" stroke="var(--orange)" strokeWidth={2.6} />
        </svg>
      </div>
      <div className="experiment-controls">
        <div className="experiment-options" role="group" aria-label="选择点击位置">
          {['(1, 1)','顶点 U','UV 中点','(3, 4)','(3, −1)'].map((label,i) =>
            <button type="button" key={label} aria-pressed={index===i} onClick={() => setIndex(i)}>{label}</button>)}
        </div>
        <div className="experiment-options" role="group" aria-label="选择坐标和边的次序">
          {['原次序','只换两项数','连边一起换'].map((label,i) =>
            <button type="button" key={label} aria-pressed={mode===i} onClick={() => setMode(i)}>{label}</button>)}
        </div>
        <div className="experiment-values" role="status">
          <div>{mode === 2 ? '沿 v、u' : '沿 u、v'}<b>({fifths(a)}, {fifths(b)})</b></div>
          <div>选中判断<b>{chosen ? '选中' : '未选中'}</b></div>
          <div>画回位置<b>({fifths(rx)}, {fifths(ry)})</b></div>
        </div>
      </div>
    </div>
    <p className="experiment-observation">{mismatch ? '两项的和不变，是否都非负也不变，判断照旧。可点画错了。试把两条边也一起交换。'
      : s === t ? '两项相等，交换也看不出来。换一个离开中线的点试试。'
      : mode === 2 ? '两栏连同各自对应的边一起交换，点又画回了原处。'
      : '实点与空圈重合。若只把两项数交换，选中结果和画回位置各会怎样？'}</p>
  </section>;
}

export function AreaRatioLab() {
  const [t,setT] = useState(-1);
  const [keepV,setKeepV] = useState(true);
  const origin: Point = [62,230];
  const u: Point = [114,204], v: Point = [88,152];
  const b: Point = [166 + 26*t,178 - 78*t];
  const fixed = keepV ? v : u;
  const fourth: Point = [b[0]+fixed[0]-origin[0], b[1]+fixed[1]-origin[1]];
  // In screen coordinates the moving endpoint is (166,178) + t (26,−78).
  function moveTarget(e: PointerEvent<SVGSVGElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const tNext = ((p.x-166) - 3*(p.y-178)) / 260;
    setT(Math.max(-1, Math.min(1, Math.round(tNext*10)/10)));
  }
  const d1 = 3*(4+t)-(2+3*t);
  const d2 = 2*(2+3*t)-(4+t);
  const tint = keepV ? 'var(--green)' : 'var(--orange)';
  const result = keepV ? d1 : d2;
  return <section className="svd-lab math-experiment" aria-labelledby="area-ratio-title">
    <div className="svd-lab-head">
      <h3 id="area-ratio-title">沿着 v 移动目标</h3>
      <p>固定 s = 2，沿虚线拖动 b = 2u + tv 的终点，或调整滑块。切换保留的那一列，比较两个平行四边形的有向面积。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 304 288" role="img"
          onPointerDown={e=>{
            if (e.button!==0 || !(e.target as Element).closest('.drag-hit')) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            moveTarget(e);
          }}
          onPointerMove={moveTarget}
          aria-label={'目标坐标 ('+fmt(4+t)+', '+fmt(2+3*t)+')，'+(keepV?'D(b,v)':'D(u,b)')+' 等于 '+fmt(result)}>
          <g stroke="var(--line)">
            {Array.from({length:10},(_,i)=><path key={i} d={'M'+(36+26*i)+' 15 V276'}/>)}
            {Array.from({length:10},(_,i)=><path key={i} d={'M18 '+(22+26*i)+' H286'}/>)}
          </g>
          <path d="M62 15 V276 M18 230 H286" stroke="var(--line-strong)" strokeWidth="1.6"/>
          <path d="M133 277 L220 16" stroke="var(--muted)" strokeDasharray="5 4" fill="none"/>
          <polygon points={points(keepV ? [origin,b,fourth,v] : [origin,u,fourth,b])} fill={tint} fillOpacity=".15" stroke={tint} strokeWidth="1.8"/>
          {([[u,'u','var(--orange)'],[v,'v','var(--green)'],[b,'b','var(--blue)']] as [Point,string,string][]).map(([p,label,color])=>{
            const theta = Math.atan2(p[1]-origin[1],p[0]-origin[0]) * 180/Math.PI;
            return <g key={label} fill={color}>
              <line x1={origin[0]} y1={origin[1]} x2={p[0]} y2={p[1]} stroke={color} strokeWidth="3"/>
              <path transform={'translate('+p.join(' ')+') rotate('+theta+')'} d="M1 0 L-10 -5 L-10 5 Z"/>
              <text x={p[0]+(label==='v'?-17:label==='b'?12:-2)} y={p[1]+(label==='u'?21:4)} fontSize="19" fontWeight="600">{label}</text>
            </g>;
          })}
          <circle cx={b[0]} cy={b[1]} r="5.5" stroke="var(--paper)" strokeWidth="1.6" fill="var(--blue)"/>
          <circle className="drag-hit" cx={b[0]} cy={b[1]} r="25" fill="transparent"/>
          <circle cx="62" cy="230" r="3.4" fill="var(--ink)"/>
          <text x="41" y="250" fill="var(--muted)">O</text>
        </svg>
      </div>
      <div className="experiment-controls">
        <div className="experiment-options">
          <button type="button" aria-pressed={keepV} onClick={()=>setKeepV(true)}>保留 v</button>
          <button type="button" aria-pressed={!keepV} onClick={()=>setKeepV(false)}>保留 u</button>
        </div>
        <label>沿 v 的系数 t <b>{fmt(t)}</b>
          <input type="range" step=".1" min="-1" max="1" value={t} onChange={e=>setT(+e.target.value)}/>
        </label>
        <div className="experiment-options">
          {[-1,0,1].map(x=><button key={x} type="button" aria-pressed={t===x} onClick={()=>setT(x)}>t = {fmt(x)}</button>)}
        </div>
        <div className="experiment-values" role="status">
          <div>目标 b <b>({fmt(4+t)}, {fmt(2+3*t)})</b></div>
          <div>{keepV?'D(b, v)':'D(u, b)'} <b style={{color:tint}}>{fmt(result)}</b></div>
          <div>除以 D(u, v) = 5 <b>{keepV?'s':'t'} = {fmt(result/5)}</b></div>
        </div>
      </div>
    </div>
    <p className="experiment-observation">{keepV ? '取 v 为底，沿虚线移动 b 不改变高。保留 v 就把 tv 那一项消掉了，所以读到的一直是 u 的系数 2。' :
      t===0 ? 'b = 2u，两条边共线。读到的是 v 的系数 0。切换到“保留 v”，还能读出另一个系数。' :
      '以 u 为第一条边，b 在它的'+(t<0?'顺时针一侧，面积带负号。':'逆时针一侧，面积带正号。')+'保留 u 消掉了 2u，留下的是 v 的系数 '+fmt(result/5)+'。'}</p>
  </section>;
}

const readings = [[1,2,3],[2,4,6],[0,1,1]];
const pairs = [[0,1],[0,2],[1,2]];
const variables = ['x','y','z'];

// Use one scale for all three views of a face, including the edge-on view.
function ProjectedFace({entries, extent, compare}: {entries: number[]; extent: number; compare: boolean}) {
  const [a,b,c,d] = entries;
  const scale = 120 / extent;
  const p = (x: number,y: number): Point => [18+x*scale,138-y*scale];
  const corners = [p(0,0),p(a,c),p(a+b,c+d),p(b,d)];
  const [mx,my] = p(b/2,d/2);
  const [ox,oy] = corners[0];
  return <svg viewBox="0 0 164 156" aria-hidden="true">
    <g stroke="var(--line-strong)" strokeWidth=".8" fill="none">
      {Array.from({length:extent},(_,k)=>{
        const offset=(k+1)*scale;
        return <path key={k} d={'M'+(ox+offset)+' 18v120M18 '+(oy-offset)+'h120'}/>;
      })}
    </g>
    <path d="M18 6V138H152 M14 12L18 6L22 12 M146 134L152 138L146 142"
      fill="none" stroke="var(--muted)" strokeWidth="1.4"/>
    <polygon points={points(corners)} fill="currentColor" fillOpacity=".14"
      stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round"/>
    {corners.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={3.3}
      fill={compare && i === 1 ? 'var(--blue)' : 'currentColor'}/>)}
    {compare && <circle cx={mx} cy={my} r={5.5} fill="none" stroke="var(--orange)" strokeWidth={2}/>}
  </svg>;
}

export function MinorLab() {
  const [rowPair, setRowPair] = useState(1);
  const [colPair, setColPair] = useState(0);
  const rows = pairs[rowPair], cols = pairs[colPair];
  const views = pairs.map(pair => {
    const entries = pair.flatMap(i => cols.map(j => readings[i][j]));
    const [a,b,c,d] = entries;
    return {entries, signedArea:a*d-b*c};
  });
  const {entries:[a,b,c,d], signedArea:det} = views[rowPair];
  const extent = Math.max(...readings.map(row=>row[cols[0]]+row[cols[1]]));
  const inputs = cols.map(j => variables[j]).join('、');
  const fixed = variables.find((_, j) => !cols.includes(j));
  const meters = rows.map(i => i+1).join('、');
  return <section className="svd-lab math-experiment" aria-labelledby="minor-lab-title">
    <div className="svd-lab-head">
      <h3 id="minor-lab-title">成绩单上哪两栏能分清两类题？</h3>
      <p>x、y、z 依次是答对的基础题、挑战题、组合题数。成绩单按积分、积分折分、奖章数排列。选两类题，让题数在 0 到 1 之间连续变化，另一类固定为零。看单位方格投到哪两栏上还围得出面积。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 340 218" role="img" aria-label={'取第 '+meters+' 行和 '+inputs+' 两列。子矩阵的两行分别为 '+a+'、'+b+' 和 '+c+'、'+d+'。'}>
          <g fill="var(--muted)" textAnchor="middle">
            {variables.map((name,j) => <text key={name} x={72+40*j} y="36" fontStyle="italic">{name}</text>)}
            {readings.map((_,i) => <text key={i} x="25" y={73+43*i}>栏 {i+1}</text>)}
          </g>
          <g fill="none" stroke="var(--ink)" strokeWidth="1.6">
            <path d="M56 47H48V174H56 M168 47H176V174H168"/>
            <path d="M235 67V153 M318 67V153"/>
            <path d="M190 110H220 M213 104L220 110L213 116"/>
          </g>
          {readings.map((row,i) => row.map((value,j) => {
            const kept = rows.includes(i) && cols.includes(j);
            return <g key={3*i+j} transform={'translate('+(72+40*j)+' '+(67+43*i)+')'}>
              {kept && <rect x="-17" y="-17" width="34" height="34" rx="4" fill="var(--ui-soft)" stroke="var(--green)"/>}
              <text y="7" textAnchor="middle" fill={kept ? 'var(--green)' : 'var(--muted)'}
                style={{fontSize:20, fontWeight:kept ? 700 : 400}}>{value}</text>
            </g>;
          }))}
          <g fill="var(--ink)" textAnchor="middle">
            {[a,b,c,d].map((value,k) => <text key={k} x={257+39*(k%2)} y={96+43*Math.floor(k/2)}
              style={{fontSize:20}}>{value}</text>)}
            <text x="112" y="202">原矩阵</text>
            <text x="277" y="202">二阶子式</text>
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        哪两个输入可以改变？
        <div className="experiment-options" role="group" aria-label="保留的列">
          {pairs.map(([i,j],k) => <button key={k} type="button" aria-pressed={colPair===k}
            onClick={()=>setColPair(k)}>{variables[i]}、{variables[j]}</button>)}
        </div>
        <div className="experiment-values" role="status" aria-atomic="true">
          <div><span>令 {fixed} = 0</span><b>{a} × {d} − {b} × {c} = {fmt(det)}</b></div>
          {det === 0 ? '积分折分总是积分的两倍。投影只剩一条线段，无法唯一确定 '+inputs+'。'
            : '第 '+meters+' 栏能唯一确定 '+inputs+'。投影面积为 '+Math.abs(det)+'。'+(det<0?'负号表示定向反转。':'')}
          {colPair===0 && <div><span>蓝点 (1, 0) 的像</span><b>({a}, {c})</b></div>}
          {colPair===0 && <div><span>空圈 (0, 1/2) 的像</span><b>({b/2}, {d/2})</b></div>}
        </div>
        <button type="button" className="experiment-reset" onClick={()=>{setRowPair(1);setColPair(0)}}>恢复初始选择</button>
      </div>
    </div>
    <div className="minor-views" role="group" aria-label="保留的行">
      {pairs.map(([i,j],k) => <button key={k} type="button" aria-pressed={rowPair===k}
        onClick={()=>setRowPair(k)}>
        栏 {i+1}、{j+1}
        <ProjectedFace entries={views[k].entries} extent={extent} compare={colPair===0}/>
        <span>子式 {fmt(views[k].signedArea)}</span>
      </button>)}
    </div>
    <p className="experiment-observation">三幅图的刻度相同。靠前的一栏作横坐标，另一栏作纵坐标。四个实心点是方格四个顶点的投影。
      {colPair===0 && '蓝点标出 (1, 0) 的像，空圈标出 (0, 1/2) 的像。哪幅图里蓝点正好落在圈心？'}</p>
  </section>;
}

export function FaceShearLab() {
  const [t, setT] = useState(0);
  const u = readings.map(row=>row[0]);
  const v = readings.map(row=>row[1]-t*row[0]);
  const length = 92, height = length / Math.sqrt(5);
  const top = 39, bottom = top + height;
  const left = 42, shift = (2-t)*length;
  const face = (dx:number) => points([[left,bottom],[left+length,bottom],
    [left+length+dx,top],[left+dx,top]]);
  return <section className="svd-lab math-experiment" aria-labelledby="face-shear-title">
    <div className="svd-lab-head">
      <h3 id="face-shear-title">把斜边推到与底边垂直</h3>
      <p>正对着平行四边形看。底边固定，顶边向左平移。虚线框标出底边上的长方形。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 344 122" role="img" aria-label={'底长为根号五，高为一。顶边向右错开底边长度的 '+fmt(2-t)+' 倍。'}>
          <path d={'M36 '+top+'H328 M36 '+bottom+'H328'} stroke="var(--line-strong)" strokeWidth="1.2"/>
          <polygon points={face(0)} stroke="var(--muted)" strokeWidth="1.5" fill="none" strokeDasharray="4 3"/>
          <polygon points={face(shift)} fill="var(--green)" fillOpacity=".14" stroke="var(--green)" strokeWidth="2" strokeLinejoin="round"/>
          <path d={'M29 '+top+'h-7m3.5 0V'+bottom+'m-3.5 0h7'} stroke="var(--ink)" fill="none"/>
          <g fill="var(--ink)" textAnchor="middle">
            <text x="12" y="65">1</text>
            <text x={left+length/2} y="105">底长 √5</text>
            <text x={left+shift+length/2} y="26">{t===2?'正好对齐':'顶边'}</text>
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        <label>减去几份底边 <b>{fmt(t)}</b>
          <input type="range" min="0" max="2" step="0.1" value={t} onChange={e=>setT(+e.target.value)}/>
        </label>
        <div className="experiment-options">
          {[0,1,2].map((value,i)=><button key={value} type="button" aria-pressed={t===value}
            onClick={()=>setT(value)}>{['原图','减一份','减两份'][i]}</button>)}
        </div>
        <div className="experiment-values" role="status" aria-atomic="true">
          <div>第二条边 <b>({v.map(fmt).join(', ')})</b></div>
          <div>面积 <b>√5 × 1 = √5</b></div>
        </div>
      </div>
    </div>
    <div className="minor-views">
      {pairs.map(([i,j]) => <div key={i+'-'+j}>
        栏 {i+1}、{j+1}
        <ProjectedFace entries={[u[i],v[i],u[j],v[j]]} extent={6} compare={false}/>
        <span>面积 {fmt(Math.abs(u[i]*v[j]-v[i]*u[j]))}</span>
      </div>)}
    </div>
  </section>;
}

const matrix = [[2,1,3],[1,3,2],[4,2,1]];
const choices = ['123','132','213','231','312','321'];

export function PermutationLab() {
  const [rows, setRows] = useState([3,1,2]);
  const [sameColumns, setSameColumns] = useState(false);
  const entries = sameColumns ? matrix.map(([a, , c])=>[a,a,c]) : matrix;
  const indices = rows.join('');
  const repeats = new Set(rows).size < 3;
  const inversions: string[] = [];
  rows.forEach((row,i)=>rows.slice(i+1).forEach(next=>{
    if (row>next) inversions.push(row+' > '+next);
  }));
  const sign = inversions.length % 2 ? -1 : 1;
  const values = rows.map((row,j)=>entries[row-1][j]);
  const product = values.reduce((a,b)=>a*b,1);
  const ink = repeats ? 'var(--muted)' : sign < 0 ? 'var(--orange)' : 'var(--blue)';
  return <section className="svd-lab math-experiment" aria-labelledby="permutation-lab-title">
    <div className="svd-lab-head">
      <h3 id="permutation-lab-title">从每列选一个数</h3>
      <p>点选矩阵里的数。按列从左到右读出行号，看看哪些选法会消失，哪些要带负号。</p>
    </div>
    <div className="experiment-grid det-permutation">
      <div className="pick-matrix">
        <div className="pick-grid">
          <span/>
          {[1,2,3].map(j=><span key={j}>列 {j}</span>)}
          {entries.map((row,i)=>[
            <span key={i+'-h'}>行 {i+1}</span>,
            ...row.map((value,j)=><button key={i+'-'+j} type="button"
              aria-label={'第'+(j+1)+'列选第'+(i+1)+'行，数值'+value}
              aria-pressed={rows[j]===i+1}
              onClick={()=>setRows(rows.map((r,c)=>c===j?i+1:r))}>{value}</button>)
          ])}
        </div>
      </div>
      <div className="pick-result" role="status">
        <svg viewBox="0 0 260 138" role="img" aria-label={'各列所选的行号为 '+indices}>
          <g fontSize="15" textAnchor="middle">
            {[0,1,2].map(i=><g key={i}>
              <text x={36+i*94} y="20" fill="var(--muted)">列 {i+1}</text>
              <text x={[36,160,224][i]} y="130" fill="var(--ink)">行 {i+1}</text>
            </g>)}
            {rows.map((r,i)=><g key={i}>
              <line x1={36+i*94} x2={[36,160,224][r-1]} y1="33" y2="104"
                stroke={['var(--blue)','var(--green)','var(--orange)'][i]} strokeWidth="2.6" />
              <circle cx={36+i*94} cy="33" r="4" fill={['var(--blue)','var(--green)','var(--orange)'][i]}/>
              <circle cx={[36,160,224][r-1]} cy="104" r="4" fill="var(--ink)"/>
            </g>)}
          </g>
        </svg>
        <div className="pick-value" style={{color:ink}}>{indices}　{repeats ? '重复行' : inversions.length+' 对逆序'}</div>
        <b>{repeats ? '这一项为 0' : (sign<0?'−':'+')+values.join(' × ')+' = '+(sign<0?'−':'+')+product}</b>
      </div>
    </div>
    <div className="experiment-options">
      {choices.map(c=><button key={c} type="button" aria-pressed={indices===c}
        onClick={()=>setRows(c.split('').map(Number))}>{c}</button>)}
      <button type="button" aria-pressed={indices==='311'} onClick={()=>setRows([3,1,1])}>试选 311</button>
      <button type="button" aria-pressed={sameColumns} onClick={()=>setSameColumns(!sameColumns)}>前两列相同</button>
      {sameColumns && <button type="button" disabled={repeats} onClick={()=>setRows([rows[1],rows[0],rows[2]])}>交换前两列选中的行</button>}
    </div>
    <p className="experiment-observation">{repeats ?
      '有两列选了同一行。数字相乘得到 '+product+'，但对应的标准基向量有重复，交替性使这一项变为零。' :
      (inversions.length ? '连线的每个交点对应一对逆序。这里有 '+inversions.join('、')+'。' : '连线没有相交，所选的行号从小到大排列。') +
      (sign<0 ? '逆序数是奇数，乘积前取负号。' : '逆序数是偶数，乘积前取正号。')}</p>
    {sameColumns && !repeats && <p className="experiment-observation" aria-live="polite">
      前两列一样，{indices} 和 {[rows[1],rows[0],rows[2]].join('')} 选到同样的三个数，
      一项给出 {sign*product}，另一项给出 {-sign*product}。两项相加为零。
    </p>}
  </section>;
}
