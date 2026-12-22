import { useState } from 'react';
import { Arrow, Grid, Markers, fmt, makePlot, pair, type V } from './VectorPlane';

const steps: { name: string; tip: V; color: string }[] = [
  {name:'横步', tip:[1,0], color:'var(--green)'},
  {name:'反向横步', tip:[-1,0], color:'var(--red)'},
  {name:'斜步', tip:[1,1], color:'var(--orange)'},
  {name:'竖步', tip:[0,1], color:'var(--blue)'},
];

export function BasisLab() {
  const [chosen, setChosen] = useState([true,false,true,true]);
  const active = steps.filter((_,i) => chosen[i]);
  const [right, left, slant, up] = chosen;
  const directions = Number(right || left) + Number(slant) + Number(up);
  const spans = directions >= 2;
  const unique = active.length === directions && directions <= 2;
  const plot = makePlot(-2.5, 3.5, -1.5, 3);
  // The dotted paths show examples, including two ways to reach the same P.
  const turns: V[] = [];
  if (right || left) {
    if (slant) turns.push([1,0]);
    if (up) turns.push([3,0]);
  } else if (slant && up) turns.push([0,-1]);
  const sentence = !active.length ? '没有选中任何向量，只能留在原点。'
    : right && left ? '横步和反向横步各走一份，回到了原点。在已有记录中加上这两份，终点不变。'
    : directions === 3 ? (right ? '横一步、斜两步，或横三步、竖两步，都能到达目标。'
                            : '斜步一份加反向横步一份，正好是竖步一份。')
    : !spans ? '沿这条直线走，没法到达目标圈。能到的点各有一份记录。'
    : slant && up ? '到达目标圈，斜步必须走 3 份，竖步要退 1 份。横坐标决定斜步。'
    : slant ? '到达目标圈，斜步只能走 2 份，再补'+(right?' 1 份横步。':' −1 份反向横步。')
    : '到达目标圈，竖步必须走 2 份，'+(right?'横步必须走 3 份。':'反向横步必须取 −3 份。');
  const range = spans ? '整个平面' : !active.length ? '只有原点' : slant ? '直线 y = x' : up ? '竖直轴' : '水平轴';
  return <section className="svd-lab vector-lab intro-lab" aria-labelledby="basis-test-title">
    <div className="svd-lab-head">
      <h3 id="basis-test-title">每个点都能找到吗？走法唯一吗？</h3>
      <p>点按按钮增减箭头。浅色标出可达范围，虚线示范怎样走到 (3, 2)。每种步子可取任意实数份。</p>
    </div>
    <div className="vector-presets">
      {steps.map(({name,tip},i) => <button key={name} type="button" aria-pressed={chosen[i]}
        onClick={() => setChosen(chosen.map((on,j) => i === j ? !on : on))}>
        {chosen[i] && <span aria-hidden="true">✓ </span>}{name} {pair(tip)}
      </button>)}
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 520 400" role="img" aria-label={'已选 '+(active.map(s => s.name).join('、') || '零支')+'，能到的范围是'+range}>
          <Markers colors={Object.fromEntries(steps.map((s,i) => ['basis-step-'+i,s.color]))} />
          {spans && <rect width="520" height="400" fill="var(--green-soft)" />}
          <Grid plot={plot} />
          {turns.map(([x,y]) => <g key={x} className="basis-route">
            <polyline points={[[0,0],[x,y],[3,2]].map(([a,b]) => plot.x(a)+','+plot.y(b)).join(' ')}
              fill="none" stroke="var(--muted)" strokeDasharray="6 5" strokeWidth="2.5" />
            <circle cx={plot.x(x)} cy={plot.y(y)} r="4" fill="var(--ink)" />
            <text x={plot.x(x)} y={plot.y(y)+23} textAnchor="middle" fill="var(--ink)" fontSize="17">{pair([x,y])}</text>
          </g>)}
          {!spans && active.length > 0 && <line
            x1={plot.x(up?0:-5)} y1={plot.y(slant || up?-5:0)}
            x2={plot.x(up?0:5)} y2={plot.y(slant || up?5:0)}
            stroke="var(--green)" opacity=".3" strokeWidth="12" />}
          {steps.map((step,i) => chosen[i] && <Arrow key={i} plot={plot} from={[0,0]} to={step.tip}
            color={step.color} marker={'basis-step-'+i} />)}
          <circle cx={plot.x(0)} cy={plot.y(0)} r={active.length ? 4 : 8} fill="var(--green)" />
          <circle cx={plot.x(3)} cy={plot.y(2)} r="10" stroke="var(--red)" strokeWidth="3" fill="none" />
          <text x={plot.x(3)} y={plot.y(2)-18} textAnchor="middle" fill="var(--red)" fontSize="18">(3, 2)</text>
        </svg>
      </div>
      <div className="svd-panel">
        <dl className="svd-readout" aria-live="polite">
          <div><dt>可达范围</dt><dd>{range}</dd></div>
          <div><dt>可达点的记录</dt><dd>{unique ? '唯一' : '无穷多份'}</dd></div>
          <div><dt>能作平面的基吗？</dt><dd>{spans && unique ? '能' : !spans && !unique ? '既缺方向，又有重复' : !spans ? (active.length ? '还缺一个方向' : '还缺两个方向') : '步子有冗余'}</dd></div>
        </dl>
        <p className="svd-note" role="status">{sentence}</p>
      </div>
    </div>
  </section>;
}

type Triple = [number,number,number];
const levels = [-3,-2,-1,0,1,2,3];

export function FreedomLab() {
  const [x,setX] = useState(3);
  const [y,setY] = useState(2);
  const [height,setHeight] = useState<number | null>(6);
  const [angle,setAngle] = useState(15);
  const connected = height === null;
  const z = height ?? x+y;
  const difference = z-x-y;
  const radians = angle * Math.PI/180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const tilt = Math.PI/7;
  // Orthographic projection. The camera can turn without changing the record.
  function project([a,b,c]: Triple): V {
    return [235+28*(a*cos-b*sin), 215+28*((a*sin+b*cos)*Math.sin(tilt)-c*Math.cos(tilt))];
  }
  const point = (a: number, b: number) => project([a,b,a+b]);
  const [px,py] = project([x,y,z]);
  const [qx,qy] = point(x,y);
  const planes = [point(-3,-3),point(-3,3),point(3,3),point(3,-3)].join(' ');
  const axes: {end: Triple; label: string}[] = [
    {end:[5,0,0],label:'x'}, {end:[0,5,0],label:'y'}, {end:[0,0,7],label:'z'},
  ];
  const triple = '('+[x,y,z].map(fmt).join(', ')+')';
  return <section className="svd-lab vector-lab intro-lab" aria-labelledby="free-record-title">
    <div className="svd-lab-head">
      <h3 id="free-record-title">第三栏能单独改变吗？</h3>
      <p>实心点表示当前记录。网格上的点都满足 z = x + y。选“自动合计”，看看实心点移到哪里。</p>
    </div>
    <div className="svd-lab-grid">
      <div>
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 470 430" role="img" aria-label={'当前记录 '+triple+'，'+(z === x+y ? '在平面上' : '已离开平面')}>
            {axes.map(({label,end}) => {
              const [a,b] = project(end);
              const [c,d] = project([-end[0],-end[1],-end[2]]);
              return <g key={label}>
                <line x1={c} y1={d} x2={a} y2={b} stroke="var(--muted)" strokeWidth="1.5" />
                <text x={a+8} y={b-2} fontSize="20" fill="var(--ink)">{label}</text>
              </g>;
            })}
            <polygon points={planes} fill="var(--green)" fillOpacity=".12" stroke="var(--green)" />
            {levels.map(i => <g key={i} fill="none" stroke="var(--green)" opacity=".68" strokeWidth="1.6">
              <polyline points={[point(i,-3),point(i,3)].join(' ')} />
              <polyline points={[point(-3,i),point(3,i)].join(' ')} />
            </g>)}
            <circle cx="235" cy="215" r="4" fill="var(--ink)" />
            {z !== x+y && <>
              <line x1={px} y1={py} x2={qx} y2={qy} stroke="var(--red)" strokeDasharray="5 4" strokeWidth="3" />
              <circle cx={qx} cy={qy} r="7" fill="var(--paper)" stroke="var(--green)" strokeWidth="2"/>
            </>}
            <circle cx={px} cy={py} r="8" fill="var(--blue)" stroke="var(--paper)" strokeWidth="2" />
          </svg>
        </div>
        <div className="vector-controls"><label>转动视角 <b>{angle}°</b>
          <input type="range" min="-180" max="180" step="5" value={angle} onChange={e => setAngle(Number(e.target.value))}/>
        </label></div>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>第一栏 x = <b>{fmt(x)}</b>
            <input type="range" min="-3" max="3" step=".5" value={x} onChange={e => setX(Number(e.target.value))}/>
          </label>
          <label>第二栏 y = <b>{fmt(y)}</b>
            <input type="range" min="-3" max="3" step=".5" value={y} onChange={e => setY(Number(e.target.value))}/>
          </label>
          <label>第三栏 z = <b>{fmt(z)}</b>{connected && '（自动合计）'}
            <input type="range" min="-6" max="6" step=".5" disabled={connected} value={z} onChange={e => setHeight(Number(e.target.value))}/>
          </label>
        </div>
        <div className="vector-presets">
          <button type="button" onClick={() => setHeight(connected ? z : null)}>{connected ? '改为手填' : '自动合计 z = x + y'}</button>
          <button type="button" onClick={() => {setX(3); setY(2); setHeight(6); setAngle(15);}}>回到三次称量</button>
        </div>
        <p role="status" className="svd-note feedback">
          <b>{triple}</b><br/>{connected ? '只要前两栏固定，第三栏就不能变。'
            : difference === 0 ? '实填的合计正好等于前两栏之和，点落在平面上。试着只改一栏。'
            : `按现在的两项应合计 ${fmt(x+y)}，实填 ${fmt(z)}，${difference > 0 ? '多' : '少'} ${fmt(Math.abs(difference))}。虚线把平面上的应填位置（空圈）和实填位置（实心点）连起来。`}
        </p>
      </div>
    </div>
  </section>;
}

const xPos = (x: number) => 46+44*x;
const yPos = (y: number) => 178-44*y;
const gridIndices = Array.from({length:17},(_,i) => i-5);

function PaperView({shift, fixed}: {shift:number; fixed:boolean}) {
  const first = fixed ? 3-2*shift : 3;
  const end = fixed ? 3 : 3+2*shift;
  const tilt = fixed ? shift : 0;
  const name = fixed ? '固定终点，换格纸' : '固定步数，改方向';
  const pt = (x:number,y:number) => xPos(x)+','+yPos(y);
  const label = fixed ? '步数 '+pair([first,2]) : '终点 '+pair([end,2]);
  const id = fixed ? 'stationary' : 'transformed';
  return <figure>
    <figcaption>{name}</figcaption>
    <svg viewBox="0 0 320 232" role="img" aria-label={name+'，拐点 '+pair([first,0])+'，终点 '+pair([end,2])}>
      <Markers colors={{[id]:'var(--blue)'}} />
      {gridIndices.map(i => <g key={i} stroke="var(--line-strong)">
        <line x1={xPos(i-2*tilt)} y1={yPos(-2)} x2={xPos(i+5*tilt)} y2={yPos(5)} />
        <line x1="0" y1={yPos(i)} x2="320" y2={yPos(i)} />
      </g>)}
      <line x1="0" y1={yPos(0)} x2="320" y2={yPos(0)} stroke="var(--muted)" />
      <line x1={xPos(-2*tilt)} y1={yPos(-2)} x2={xPos(5*tilt)} y2={yPos(5)} stroke="var(--muted)" />
      <polyline points={[pt(0,0),pt(first,0)].join(' ')} stroke="var(--green)" strokeWidth="4" />
      <polyline points={[pt(first,0),pt(end,2)].join(' ')} stroke="var(--orange)" strokeWidth="4" />
      <circle cx={xPos(first)} cy={yPos(0)} r="4" fill="var(--green)" />
      <circle cx={xPos(first+shift)} cy={yPos(1)} r="4" fill="var(--orange)" />
      {!fixed && shift !== 0 && <>
        <line x1={xPos(3)} y1={yPos(2)} x2={xPos(end)} y2={yPos(2)}
          stroke="var(--blue)" strokeDasharray="4 4" strokeWidth="2"/>
        <circle cx={xPos(3)} cy={yPos(2)} r="6" stroke="var(--blue)" fill="var(--paper)" strokeWidth="2"/>
        <text x={xPos(3)-(shift>0?7:-7)} y={yPos(2)-14} fontSize="20" textAnchor="middle" fill="var(--ink)">P</text>
      </>}
      <line x1={xPos(0)} y1={yPos(0)} x2={xPos(end)} y2={yPos(2)}
        stroke="var(--blue)" strokeWidth="3.5" markerEnd={'url(#'+id+')'} />
      <circle cx={xPos(0)} cy={yPos(0)} r="4" fill="var(--ink)" />
      <circle cx={xPos(end)} cy={yPos(2)} r="5" fill="var(--blue)" />
      <text x={xPos(end)} y={yPos(2)-14} fontSize="20" textAnchor="middle" fill="var(--blue)">{fixed ? 'P' : shift ? 'Q' : 'P = Q'}</text>
    </svg>
    <strong>{label}</strong>
    <div>{fixed ? '终点 (3, 2)' : '步数 (3, 2)'}</div>
  </figure>;
}

export function CoordinatesLab() {
  const [k,setK] = useState(1);
  return <section className="svd-lab vector-lab intro-lab" aria-labelledby="two-papers-title">
    <div className="svd-lab-head">
      <h3 id="two-papers-title">固定终点和固定步数，有什么区别？</h3>
      <p>左图保留箭头，右图照抄步数。拖动滑块，让右图的 Q 回到原来的 P。此时两边的步数一样吗？</p>
    </div>
    <div className="read-pair">
      <PaperView fixed shift={k} />
      <PaperView fixed={false} shift={k} />
    </div>
    <div className="shared-knob">
      <div className="vector-controls">
        <label>每个竖步的水平偏移 k = <b>{fmt(k)}</b>
          <input type="range" min="-1" max="1" step=".25" value={k} onChange={e => setK(Number(e.target.value))}/>
        </label>
      </div>
      <div className="vector-presets">
        {['向左一格','恢复正方格','向右一格'].map((name,i) =>
          <button key={name} type="button" aria-pressed={k===i-1} onClick={() => setK(i-1)}>{name}</button>)}
      </div>
    </div>
    <p className="svd-note feedback" role="status">{k === 0 ? '两边都是横三步、竖两步。把竖步改成斜步，哪边得先调整横步数？'
      : '两个斜步合计向'+(k>0?'右':'左')+'偏 '+fmt(2*Math.abs(k))+' 格。左图把横步调成 '+fmt(3-2*k)+' 份来抵消，右图的 Q 就比 P 向'+(k>0?'右':'左')+'偏了这么多。'}</p>
  </section>;
}
