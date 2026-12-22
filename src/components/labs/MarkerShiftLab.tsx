import { useId, useState } from 'react';

type Pair=[number,number];
const fmt=(v:number)=>String(+v.toFixed(5)).replace('-', '−');
const show=([x,y]:Pair)=>'('+fmt(x)+', '+fmt(y)+')';
const modes=['相机系右乘','基座系左乘','右乘时照抄平移列','左乘时漏掉原点偏移'];
const angle=Math.PI/180, c=Math.cos(angle), s=Math.sin(angle);
const a=s/angle,b=2*Math.sin(angle/2)**2/angle;
const right:Pair=[(2*a-b)/(a*a+b*b),(-2*b-a)/(a*a+b*b)];
const left:Pair=[-right[1]+40*angle,right[0]-100*angle];
const inputs:Pair[]=[right,left,[2,-1],[-right[1],right[0]]];
const X=(v:number)=>188+52*v;
const Y=(v:number)=>268-52*v;
const names=['加号标记','光心','减号标记'];

export function MarkerShiftLab(){
  const [mode,change]=useState(0);
  const [d,move]=useState(100);
  const [onTable,place]=useState(false);
  const [limit,tolerance]=useState(0.01);
  const head=useId();
  const [u,v]=inputs[mode];
  const tx=a*u-b*v,ty=b*u+a*v;
  const dx=mode%2===0?-ty:100*(c-1)-40*s+tx;
  const dy=mode%2===0?tx:100*s+40*(c-1)+ty;
  const shifts:Pair[]=[[dx-d*s,dy+d*(c-1)],[dx,dy],[dx+d*s,dy-d*(c-1)]];
  const ends:Pair[]=shifts.map(([x,y],i)=>[100+x,40+(1-i)*d+y]);
  const [plus,,minus]=ends;
  const center:Pair=[(plus[0]+minus[0])/2,(plus[1]+minus[1])/2];
  const error=Math.hypot(center[0]-101,center[1]-42);
  const yaw=d>0 ? Math.atan2(plus[1]-minus[1],plus[0]-minus[0])*180/Math.PI : null;
  const turn = d === 0 ? '两枚标记重合，只能核对光心。' :
    d*s < dx ? '两端都向右。加号因转动向左偏的距离小于光心向右移的距离。' :
    d*s > dx ? '两端分向左右。加号因转动向左偏的距离超过光心向右移的距离。' :
    '加号的两项水平位移恰好抵消。';
  const pass=error<=limit;
  const colors=['var(--orange)','var(--green)','var(--blue)'];
  const hint=[
    '从光心出发，沿机身上的轴边走边转。',
    '绕基座原点转动时，光心已经走过一段弧。这份指令补偿了它的影响。',
    '把平移列当成累计量，程序又按沿途的朝向换算了一次。请看误差数值。',
    '漏了原点偏移，光心多走了一段向左上方的位移。'
  ][mode];
  return <section className="svd-lab vector-lab" aria-labelledby="marker-shift-title">
    <div className="svd-lab-head"><h3 id="marker-shift-title">相机到位了吗？</h3>
      <p>目标是向右移 1 毫米、向前移 2 毫米，再核对杆是否转到 91°。切换指令，比较光心到目标的距离。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <div className="vector-presets" role="group" aria-label="位移的画法" style={{justifyContent:'center',marginBottom:0}}>
          <button type="button" aria-pressed={onTable} className={onTable?'active':''} onClick={()=>place(true)}>从各自位置出发</button>
          <button type="button" aria-pressed={!onTable} className={!onTable?'active':''} onClick={()=>place(false)}>移到同一起点</button>
        </div>
        {onTable ? <svg viewBox="0 0 420 344" role="img" aria-label={names.map((name,i)=>name+'位移 '+show(shifts[i])).join('，')}>
          <defs>{colors.map((color,i)=><marker key={i} id={head+'-'+i} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={color}/></marker>)}</defs>
          <line x1="211" y1={184-0.8*d} x2="211" y2={184+0.8*d} stroke="var(--muted)" strokeWidth="4"/>
          {[0,2,1].map(i=>{
            const y=184+0.8*d*(i-1);
            const [du,dv]=shifts[i];
            return <g key={i}>
              <rect x="207" y={y-4} width="8" height="8" rx="1" fill="var(--ink)"/>
              <line x1="211" y1={y} x2={211+12*du} y2={y-12*dv} stroke={colors[i]} strokeWidth="3" markerEnd={'url(#'+head+'-'+i+')'}/>
              {(d>=35 || i===1) && <text x="152" y={y+5} fontSize="17" fill="var(--ink)" textAnchor="end">{d===0?'三点重合':names[i]}</text>}
            </g>;
          })}
          <text x="210" y="333" textAnchor="middle" fontSize="15" fill="var(--ink)">方块是起点，仅把位移箭头放大 15 倍</text>
        </svg> : <svg viewBox="0 0 420 325" role="img" aria-label={modes[mode]+'，光心位移 '+show([dx,dy])+'，误差 '+fmt(error)+' 毫米'}>
          {[-3,-2,-1,0,1,2,3,4].map(n=><g key={n}>
            <line x1={X(n)} y1="28" x2={X(n)} y2="268" stroke={n===0?'var(--ink)':'var(--line-strong)'}/>
            <text x={X(n)} y="291" fontSize="15" textAnchor="middle" fill="var(--ink)">{fmt(n)}</text>
          </g>)}
          {[0,1,2,3,4].map(n=><g key={n}>
            <line x1="32" y1={Y(n)} x2="396" y2={Y(n)} stroke={n===0?'var(--ink)':'var(--line-strong)'}/>
            <text x="22" y={Y(n)+5} textAnchor="end" fontSize="15" fill="var(--ink)">{n}</text>
          </g>)}
          <text x="180" y="20" fontSize="15" fill="var(--ink)">Δy</text>
          <text x="386" y="313" fontSize="15" fill="var(--ink)">Δx</text>
          <line x1={X(shifts[0][0])} y1={Y(shifts[0][1])} x2={X(shifts[2][0])} y2={Y(shifts[2][1])} stroke="var(--muted)" strokeWidth="1.8"/>
          {[0,2,1].map(i=>{
            const [x,y]=shifts[i];
            const color=colors[i];
            return <g key={i}>
              <line x1={X(0)} y1={Y(0)} x2={X(x)} y2={Y(y)} stroke={color} strokeWidth={i===1?3:2.5} strokeDasharray={i===1?undefined:'5 4'}/>
              <circle cx={X(x)} cy={Y(y)} r="4" fill={color}/>
              {i!==1 && d>=30 && <text x={X(x)} y={Y(y)-12} textAnchor="middle" fontSize="15" fill="var(--ink)">{i===0?'加号':'减号'}</text>}
            </g>;
          })}
          <circle cx={X(1)} cy={Y(2)} r="9" fill="none" strokeWidth="2" stroke="var(--ink)"/>
        </svg>}
        <div className="svd-note" style={{padding:'0 .85rem .9rem',margin:0}} aria-live="polite">
          <div>{onTable ? '加号在杆的上端，减号在下端。读数用毫米，图上不按箭头终点量角。' : '两端的位移用虚线表示，实线取两者的平均。空心圆是光心的目标位移 (1, 2)，单位为毫米。'}</div>
          <div style={{marginTop:'.5rem'}}>加号终点 {show(plus)}　减号终点 {show(minus)}</div>
          <div><strong>中点 {show(center)}</strong>　{yaw===null ? '标记重合，无法验角' : '连线方向 '+fmt(yaw)+'°'}</div>
        </div>
      </div>
      <div className="svd-panel">
        <div className="svd-note" style={{marginTop:0}}>先选一份指令，判定位置是否合格。再改变标记间距，观察两端位移的横坐标。</div>
        <div className="vector-presets" role="group" aria-label="执行的指令">{modes.map((label,i)=>
          <button type="button" key={i} className={mode===i?'active':''} aria-pressed={mode===i} onClick={()=>change(i)}>{label}</button>)}</div>
        <div className="vector-controls"><label>每侧标记到光心 {d} mm<input type="range" min="0" max="150" step="5" value={d} onChange={e=>move(+e.target.value)}/></label></div>
        <div className="svd-note" aria-live="polite">间距 {2*d} mm。{turn}</div>
        <div className="svd-note" style={{marginBottom:'.5rem'}}>程序收到的后三个数（毫米）<br/>({fmt(u)}, {fmt(v)}, 0)</div>
        <dl className="svd-readout" aria-live="polite">
          {shifts.map((p,i)=><div key={i} style={{gridColumn:'1 / -1'}}><dt>{names[i]}位移</dt><dd>{show(p)}</dd></div>)}
          <div style={{gridColumn:'1 / -1'}}><dt>光心到目标的距离（毫米）</dt><dd>{fmt(error)}</dd></div>
        </dl>
        <div className="svd-note">允许的光心位置误差</div>
        <div className="vector-presets" role="group" aria-label="位置误差上限">
          {[0.01,0.05].map(n=><button type="button" key={n} aria-pressed={n===limit} className={n===limit?'active':''} onClick={()=>tolerance(n)}>{n} mm</button>)}
        </div>
        <div aria-live="polite" className="svd-note" style={{marginTop:0}}>
          <strong style={{color:pass?'var(--green)':'var(--ink)'}}>{pass?'位置合格':'位置超差'}</strong>
          {yaw===null?'，朝向缺少证据。':'，偏航为 '+fmt(yaw)+'°。'}{hint}
        </div>
      </div>
    </div>
  </section>;
}
