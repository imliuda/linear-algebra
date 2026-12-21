import { useId, useState } from 'react';

type XY = [number, number];
const fmt = (v:number) => String(+v.toFixed(3)).replace('-', '−');
const show = ([x,y]:XY) => '('+fmt(x)+', '+fmt(y)+')';
const names = ['基座原点 O','光心 C','机身标记 P','标记点 A'];
const X = (x:number) => 72+89*x;
const Y = (y:number) => 173-89*y;

export function OriginSpeedLab() {
  const [offset,set] = useState(2);
  const [probe,pick] = useState(0);
  const [rate,spin] = useState(1);
  const [degrees,turn] = useState(0);
  const head = useId();
  function reset() {
    set(2);
    pick(0);
    spin(1);
    turn(0);
  }

  const turned = degrees !== 0;
  const angle = degrees*Math.PI/180;
  const s = Math.sin(angle), c = Math.cos(angle);
  const P:XY = [offset-s,c];
  const A:XY = [offset*(1-c),-offset*s];
  const points:XY[] = [[0,0],[offset,0],P,A];
  const [x,y] = points[probe];
  const angular:XY = [-rate*y,rate*x];
  const linear:XY = [0,-rate*offset];
  const speed:XY = [angular[0],angular[1]+linear[1]];
  // Both readings are ground velocities, resolved along different axes.
  const camera:XY = [-s*speed[0]+c*speed[1],-c*speed[0]-s*speed[1]];
  const isApart = turned && offset>0;
  const compare = isApart && (probe===0 || probe===3);
  const location = probe===0 ? '正经过 O 的点' : names[probe];
  const distance = probe===1 ? 0 : probe===2 ? 1 : offset;
  const note = offset===0 && probe!==2
    ? '光心就在十字上，O、C、A 重合。这里没有速度箭头。'
    : [
        isApart ? '十字留在原地。实线箭头表示此刻经过十字的点的速度，虚线箭头跟着标记点 A。'
          : '十字画在桌上，标记点在透明片上。此刻两者重合。试着转过 30°。',
        'C 是转动中心。即使 A 和 P 都在动，C 也留在原地。',
        '从 C 指向 P 是相机的正 x 方向。P 的速度与这条线垂直。',
        isApart ? '实线箭头跟着标记点 A。虚线箭头表示现在经过十字的点的速度。'
          : '此刻 A 正好在 O 处。转过 30°，再看两支箭头的方向。'
      ][probe];

  // Allow room for the velocity vector at A, also at the largest offset in either direction.
  const unit = 26;
  const reach = offset*(89/2+unit*Math.sqrt(3)/2);
  const top = Math.min(0, 173-reach-16);
  const bottom = Math.max(348, 173+reach+42);
  function arrow(index:number, solid:boolean) {
    const [u,w] = points[index];
    const dx = -rate*w, dy = rate*(u-offset);
    if (!dx && !dy) return null;
    return <line x1={X(u)} y1={Y(w)} x2={X(u)+unit*dx} y2={Y(w)-unit*dy}
      stroke={solid?'var(--green)':'var(--muted)'} strokeWidth={solid?3.5:2.6}
      strokeDasharray={solid?undefined:'5 3'} markerEnd={'url(#'+head+(solid?'':'-ref')+')'}/>;
  }

  return <section className="svd-lab vector-lab" aria-labelledby="origin-speed-title">
    <div className="svd-lab-head">
      <h3 id="origin-speed-title">十字留在桌上，标记点跟着相机转</h3>
      <p>透明片固定在相机上。点 A 标在片上，十字 O 画在桌上。俯视时向右为正 x，向前为正 y。按住光心 C 转动相机。实线箭头表示透明片在圆环处相对桌面的速度。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <div className="vector-presets" role="group" aria-label="相机姿态" style={{justifyContent:'center',marginBottom:0}}>
          {[0,30,-30].map(d=><button key={d} type="button" aria-pressed={degrees===d} className={degrees===d?'active':''} onClick={()=>turn(d)}>
            {d===0?'起步':'转过 '+fmt(d)+'°'}
          </button>)}
          <button type="button" onClick={reset}>复位</button>
        </div>
        <svg viewBox={'0 '+top+' 418 '+(bottom-top)} role="img" aria-label={location+' 的桌面速度 '+show(speed)+' 厘米每秒，光心横坐标 '+offset+' 厘米，标记点位于 '+show(A)}>
          <defs>
            <marker id={head} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.3" markerHeight="3.3" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--green)"/></marker>
            <marker id={head+'-ref'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.5" markerHeight="3.5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--muted)"/></marker>
          </defs>
          {[1,2,3].map(n=><path key={n} d={'M'+X(n)+' 36V310'} stroke="var(--line)" strokeDasharray="3 4"/>)}
          <path d="M19 173H392 M72 28V309" fill="none" stroke="var(--line-strong)" strokeWidth="1.5"/>
          <text x="397" y="179" fontSize="16" fill="var(--ink)">x</text>
          <text x="65" y="21" fontSize="16" fill="var(--ink)">y</text>
          {turned && <path d={'M72 173H'+X(offset)+'V84'} stroke="var(--muted)" strokeWidth="1.7" opacity=".65" fill="none" strokeDasharray="5 4"/>}
          {isApart && <path d={'M72 173 A'+89*offset+' '+89*offset+' 0 0 '+(degrees>0?0:1)+' '+X(A[0])+' '+Y(A[1])}
            fill="none" stroke="var(--orange)" strokeWidth="2.5" strokeDasharray="3 4"/>}
          <path d={'M'+X(A[0])+' '+Y(A[1])+' L'+X(offset)+' 173 L'+X(P[0])+' '+Y(P[1])}
            fill="none" stroke="var(--blue)" strokeWidth="2.5"/>
          <path d="M58 173H86 M72 159V187" stroke="var(--ink)" strokeWidth="2.5"/>
          {compare && arrow(probe===0?3:0,false)}
          {arrow(probe,true)}
          <rect x={X(offset)-5} y="168" width="10" height="10" rx="1" fill="var(--ink)"/>
          <circle cx={X(P[0])} cy={Y(P[1])} r="5" fill="var(--blue)"/>
          <circle cx={X(A[0])} cy={Y(A[1])} r="5" fill="var(--orange)"/>
          <g fill="var(--ink)" fontSize="17">
            <text x="51" y={isApart && degrees<0 ? 195 : 161} textAnchor="end">{isApart?'O':'O, A'}</text>
            {isApart && <text x={X(A[0])-17} y={Y(A[1])+5} textAnchor="end">A</text>}
            <text x={X(offset)+15} y="194">C</text>
            <text x={X(P[0])} y={Y(P[1])-20} textAnchor="middle">P</text>
          </g>
          <circle cx={X(x)} cy={Y(y)} r="11" stroke="var(--orange)" strokeWidth="2" fill="none"/>
          <text x="209" y={bottom-13} fontSize="16" textAnchor="middle" fill="var(--ink)">{location} · {distance===0?'此刻静止':'距 C '+distance+' cm，速率 '+distance+' cm/s'}</text>
        </svg>
        <div className="svd-note" style={{padding:'0 .85rem .8rem',margin:0}} aria-live="polite">
          <strong>同一点的对地速度（厘米每秒）</strong><br/>
          桌面轴 {show(speed)}　相机轴 {show(camera)}
          <div>{note}</div>
        </div>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="求速度的位置">{names.map((name,i)=>
          <button type="button" key={i} aria-pressed={probe===i} className={probe===i?'active':''} onClick={()=>pick(i)}>{name}</button>)}</div>
        <div className="vector-controls">
          <label>光心横坐标 {offset} cm<input type="range" min="0" max="3" step="0.5" value={offset} onChange={e=>set(+e.target.value)}/></label>
          <p className="svd-note">拖动滑块就重做一次试验。先在起步时盖住十字的位置重新标出 A，再转到所选角度。机身上的 P 始终离 C 1 厘米。</p>
        </div>
        <div className="vector-presets" role="group" aria-label="此刻的角速度">{[1,-1].map(a=>
          <button type="button" key={a} aria-pressed={a===rate} className={a===rate?'active':''} onClick={()=>spin(a)}>{a===1?'正转':'反转'} 1 rad/s</button>)}</div>
        <p className="svd-note">图上方选相机已经转到的角度。这里选它此刻往哪边转。切换正转和反转，位置不变，速度箭头掉头。</p>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>转动项 ω × p</dt><dd>{show(angular)}</dd></div>
          <div><dt>十字处速度 v<sub>L</sub></dt><dd>{show(linear)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>两项相加，{location} 的桌面速度</dt><dd>{show(speed)}</dd></div>
        </dl>
        <p className="svd-note">图上的细虚线保留起步时的两条相机轴。复位后，C 在十字右方 2 厘米，回到正转起步时刻。</p>
      </div>
    </div>
  </section>;
}
