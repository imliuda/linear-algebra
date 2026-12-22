import { useState } from 'react';

const matrices = [
  {name:'半分钟方案', a:-1, b:2, c:2, d:-2},
  {name:'换一张矩阵', a:1, b:2, c:3, d:4},
];
const norms = ['1','2','∞'] as const;
type Norm = (typeof norms)[number];
const fmt = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');
const pair = (a: number,b: number) => '(' + fmt(a) + ', ' + fmt(b) + ')';
const rad = Math.PI/180;

export function InducedNormLab() {
  const [index, setIndex] = useState(0);
  const [p, setP] = useState<Norm>('∞');
  const [degrees, setDegrees] = useState(45);
  const {a,b,c,d} = matrices[index];
  const norm = (x:number,y:number) => p==='1' ? Math.abs(x)+Math.abs(y) :
    p==='2' ? Math.hypot(x,y) : Math.max(Math.abs(x),Math.abs(y));
  const unit = (angle:number) => {
    const x = Math.cos(angle*rad), y = Math.sin(angle*rad);
    const length = norm(x,y);
    return [x/length,y/length];
  };
  const apply = (x:number,y:number) => [a*x+b*y,c*x+d*y];
  const peak = p==='1' ? 90 : p==='∞' ? (c*d<0 ? -45 : 45) :
    Math.atan2(2*(a*b+c*d),a*a+c*c-b*b-d*d)/(2*rad);
  const [vx,vy] = unit(peak);
  const [mx,my] = apply(vx,vy);
  const bound = norm(mx,my);
  const [x,y] = unit(degrees);
  const [u,v] = apply(x,y);
  const size = norm(u,v);
  const outline = p === '∞'
    ? [[1,1],[-1,1],[-1,-1],[1,-1],[1,1]]
    : p === '1'
      ? [[1,0],[0,1],[-1,0],[0,-1],[1,0]]
      : Array.from({length:181},(_,i)=>unit(2*i));
  const path = (cx:number, factor:number, map=false) => outline.map(([s,t])=>{
    const [h,k] = map ? apply(s,t) : [s,t];
    return (cx+factor*h)+','+(117-factor*k);
  }).join(' ');
  const scale = 76/bound;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="induced-norm-title">
      <div className="svd-lab-head">
        <h3 id="induced-norm-title">把一整圈允许的误差送进矩阵</h3>
        <p>左图是单位球的边界，右图实线是它的像。虚线是恰好能包住全部输出的同类球。两图刻度不同，试着让右边的圆点碰到虚线。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 400 240" role="img" aria-label={p+' 范数，输入 '+pair(x,y)+'，输出 '+pair(u,v)+'，当前放大倍数 '+fmt(size)}>
            <g className="v-grid">
              {[100,300].map(cx=><g key={cx}>
                <line className="v-axis" x1={cx-92} x2={cx+92} y1="117" y2="117"/>
                <line className="v-axis" x1={cx} x2={cx} y1="26" y2="208"/>
              </g>)}
            </g>
            <g fill="var(--ink)" fontSize={15} textAnchor="middle">
              <text x={100} y="19">输入边界</text>
              <text x={300} y="19">输出与上界</text>
              <text x={100} y="229">输入范数 1</text>
              <text x={300} y="229">上界 {fmt(bound)}</text>
            </g>
            <polyline points={path(100,76)} fill="var(--green)" fillOpacity="0.06" stroke="var(--green)" strokeWidth="2"/>
            <polyline points={path(300,76)} fill="none" stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="2" />
            <polyline points={path(300,scale,true)} fill="var(--green)" fillOpacity="0.09" stroke="var(--green)" strokeWidth="2.3" />
            <line x1={100} x2={100+76*x} y1={117} y2={117-76*y} stroke="var(--orange)" strokeWidth="2.5" />
            <line x1={300} x2={300+scale*u} y1={117} y2={117-scale*v} stroke="var(--orange)" strokeWidth="2.5" />
            <circle cx={100+76*x} cy={117-76*y} r={5} fill="var(--orange)" />
            <circle cx={300+scale*u} cy={117-scale*v} r={5} fill="var(--orange)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div role="group" aria-label="矩阵选择" className="vector-presets">
            {matrices.map(({name},j)=><button type="button" key={name} aria-pressed={index===j}
              className={index===j?'active':''} onClick={()=>setIndex(j)}>{name}</button>)}
          </div>
          <p className="svd-note">矩阵的两行是 [{fmt(a)}　{fmt(b)}] 和 [{fmt(c)}　{fmt(d)}]。</p>
          <div className="vector-presets" role="group" aria-label="选择范数">
            {norms.map(n=><button type="button" key={n} aria-pressed={p===n} className={p===n?'active':''}
              onClick={()=>setP(n)}>{n} 范数</button>)}
          </div>
          <div className="vector-controls">
            <label>误差方向 <b>{fmt(degrees)}°</b>
              <input type="range" min="-180" max="180" step="1" value={degrees} onChange={e=>setDegrees(e.target.valueAsNumber)} />
            </label>
          </div>
          <div className="vector-presets">
            <button type="button" onClick={()=>setDegrees(45)}>同向等量</button>
            <button type="button" onClick={()=>setDegrees(-45)}>反向等量</button>
            <button type="button" onClick={()=>setDegrees(peak)}>取到最大值</button>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>输入误差</dt><dd>{pair(x,y)}</dd></div>
            <div><dt>输出误差</dt><dd>{pair(u,v)}</dd></div>
            <div><dt>当前放大倍数</dt><dd>{fmt(size)}</dd></div>
            <div><dt>矩阵 {p} 范数</dt><dd>{fmt(bound)}</dd></div>
          </dl>
          <p className="svd-note">{Math.abs(size-bound)<1e-10 ? '圆点已到达上界。' : '当前方向还留有余量。'} 切换范数时保持方向，把输入按新的范数调到 1。</p>
          {index === 0 && <p aria-live="polite">
            {p === '∞' ? '每次水量读数最多偏一份。比较两台泵流量偏差的绝对值，取其中较大的一个。' :
             p === '1' ? '两次水量偏差的绝对值之和为一份。把两台泵的流量偏差也各取绝对值再相加。' :
             '这次用两项误差的平方和开方来量长度。'}
            {' '}按一份 0.01 升折算，当前是 {Number((size/100).toFixed(5))} 升/分钟。
          </p>}
        </div>
      </div>
    </section>
  );
}
