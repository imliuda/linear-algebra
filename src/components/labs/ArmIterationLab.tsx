import { useState } from 'react';

type Point=[number,number];
const fmt=(x:number)=>String(+x.toFixed(5)).replace('-', '−');
const show=([a,b]:Point)=>'('+fmt(a)+', '+fmt(b)+')';
const X=(x:number)=>204+80*x;
const Y=(y:number)=>184-80*y;
const tip=([a,b]:Point):Point=>[Math.cos(a)+Math.cos(a+b),Math.sin(a)+Math.sin(a+b)];
const err=([x,y]:Point)=>Math.hypot(1-x,1-y);

function solve(backtrack:boolean){
  let q:Point=[0.1,0.2];
  const rows=[];
  for(let k=0;k<=6;k++){
    const [a,b]=q;
    const p=tip(q),[x,y]=p;
    const error=err(p);
    const row={q,p,error,fraction:0};
    rows.push(row);
    if(k===6)break;
    // The determinant is sin(b) for unit links. Both traces stay nonsingular.
    const da=((1-x)*Math.cos(a+b)+(1-y)*Math.sin(a+b))/Math.sin(b);
    const db=(-y*(1-y)-x*(1-x))/Math.sin(b);
    const candidate=(h:number):Point=>[a+h*da,b+h*db];
    let h=1;
    while(backtrack && h>1/1024 && err(tip(candidate(h)))>=error)h/=2;
    if(backtrack && err(tip(candidate(h)))>=error)break;
    row.fraction=h;
    q=candidate(h);
  }
  return rows;
}
const traces=[solve(false),solve(true)];

export function ArmIterationLab(){
  const [mode,set]=useState(0);
  const [index,move]=useState(1);
  const rows=traces[mode];
  const k=Math.min(index,rows.length-1);
  const {q,p,error}=rows[k];
  const prior=k?rows[k-1]:null;
  const position=([a,b]:Point)=>X(a)+','+Y(b);
  return <section className="svd-lab vector-lab" aria-labelledby="arm-iteration-title">
    <div className="svd-lab-head"><h3 id="arm-iteration-title">相同初值下的两次求解</h3>
      <p>两杆各长一格，目标是 (1, 1)。空心圆标出目标，实心点是当前指尖，虚线连接历次算出的落点。中间的连线只表示迭代次序。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 408 376" role="img" aria-label={'第 '+k+' 次更新后，指尖在 '+show(p)+'，误差 '+error.toPrecision(4)}>
          <circle cx={X(0)} cy={Y(0)} r="160" stroke="var(--line-strong)" strokeWidth="1.5" fill="none"/>
          <path d="M24 184H384 M204 12V356" stroke="var(--muted)" strokeWidth="1.3"/>
          <text x="388" y="189" fontSize="16" fill="var(--ink)">x</text>
          <text x="186" y="19" fontSize="16" fill="var(--ink)">y</text>
          <polyline points={rows.slice(0,k+1).map(r=>position(r.p)).join(' ')} stroke="var(--blue)" strokeDasharray="5 5" fill="none" strokeWidth="2"/>
          {rows.slice(0,k).map((r,i)=><circle key={i} cx={X(r.p[0])} cy={Y(r.p[1])} r="4" fill="var(--blue)"/>)}
          <polyline points={[position([0,0]),position([Math.cos(q[0]),Math.sin(q[0])]),position(p)].join(' ')} stroke="var(--green)" strokeWidth="5" strokeLinejoin="round" fill="none"/>
          <circle cx={X(1)} cy={Y(1)} r="10" fill="none" stroke="var(--orange)" strokeWidth="2.7"/>
          <circle cx={X(0)} cy={Y(0)} r="5" fill="var(--ink)"/>
          <circle cx={X(p[0])} cy={Y(p[1])} r="5" fill="var(--green)"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="选步规则">{['每步走满','误差不降就减半'].map((name,i)=>
          <button type="button" key={name} aria-pressed={mode===i} className={mode===i?'active':''} onClick={()=>set(i)}>{name}</button>)}</div>
        <div className="vector-controls"><label>完成的更新次数 {k}<input type="range" min="0" max={rows.length-1} value={k} onChange={e=>move(+e.target.value)}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div style={{gridColumn:'1 / -1'}}><dt>关节角（弧度，保留整圈）</dt><dd>{show(q)}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>当前指尖</dt><dd>{show(p)}</dd></div>
          <div><dt>上一步的比例</dt><dd>{prior?prior.fraction:'起点'}</dd></div>
          <div><dt>误差长度</dt><dd>{error<1e-5?error.toExponential(2):fmt(error)}</dd></div>
        </dl>
        <p className="svd-note">{!k?'两种算法都从 (0.1, 0.2) 弧度出发。':k===6?'对照两种算法，看看肘部各停在哪一边。':prior && error>prior.error?'走满这一步，指尖反而离目标更远。':'代回正运动学，这一步比上一步更接近目标。'}</p>
      </div>
    </div>
  </section>;
}
