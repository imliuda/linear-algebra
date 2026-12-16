import { add, apply, scale, type analyze, type Matrix, type Vec } from '../labs/planeMatrix';
import type { ReactNode } from 'react';

export type Analysis = ReturnType<typeof analyze>;
export function fmt(x: number) {
  if (!Number.isFinite(x)) return '∞';
  if (Math.abs(x)<1e-10) return '0';
  return (Math.abs(x)<.001 ? x.toExponential(2) : Number(x.toFixed(4)).toString()).replaceAll('-', '−');
}
export const pair = (x: Vec) => '('+x.map(fmt).join(', ')+')';

export function Array2({value, name}: {value: Matrix; name: string}) {
  return <span className="rv-factor"><span>{name}</span>
    <span className="rv-array">{value.flat().map((v,i)=><span key={i}>{fmt(v)}</span>)}</span>
  </span>;
}
export function Formula({children}: {children: ReactNode}) {
  return <div className="rv-formula">{children}</div>;
}

const color = (name: string) => 'var(--'+name+')';
export function MatrixView({M,view,target,projected}: {M:Analysis;view:string;target:Vec;projected:Vec}) {
  const {A,rank,svd,spectrum}=M;
  const c1=apply(A,[1,0]), c2=apply(A,[0,1]);
  const area=view==='面积与体积', eigen=view==='特征方向';
  const solve=view==='方程组'||view==='投影与逼近';
  const circle=view==='奇异值'||view==='误差与稳定性';
  const radius=Math.max(4,...A.map(([a,b])=>Math.abs(a)+Math.abs(b)),solve?Math.hypot(...target):0);
  const s=137/radius;
  const xy=([x,y]:Vec): Vec=>[156+s*x,156-s*y];
  const path=(p:Vec[])=>'M'+p.map(v=>xy(v).join(' ')).join('L');
  const e: Vec=[1,0],f: Vec=[0,1],o: Vec=[0,0];
  const grid=Array.from({length:2*Math.floor(radius)+1},(_,i)=>i-Math.floor(radius));
  const radial=(v:Vec,stroke:string,dashed=false)=><path d={path([scale(v,-1),v])} stroke={color(stroke)} strokeWidth={dashed?1.6:2.2} strokeDasharray={dashed?'5 4':undefined}/>;
  function arrow(v:Vec,stroke:string) {
    const [x,y]=xy(v);
    const theta=Math.atan2(y-156,x-156)*180/Math.PI;
    return <g stroke={color(stroke)} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
      <line x1="156" y1="156" x2={x} y2={y}/>
      {s*Math.hypot(...v)>8 && <path transform={'translate('+x+' '+y+')rotate('+theta+')'} d="M-7 -3L0 0L-7 3" fill="none"/>}
    </g>;
  }
  function mark(v:Vec,c:string,hollow=false) {
    const [x,y]=xy(v);
    return <circle cx={x} cy={y} r={hollow?6.5:3.5} stroke={color(c)} strokeWidth="2" fill={hollow?'none':color(c)}/>;
  }
  return <figure className="rv-plot">
    <svg viewBox="0 0 312 312" role="img" aria-label={view+'，两列分别为 '+pair(c1)+' 和 '+pair(c2)+'，秩为 '+rank}>
      {grid.map(t=><g key={t} stroke={t?'var(--line)':'var(--line-strong)'} strokeWidth={t?1:1.7}>
        <path d={path([[-radius,t],[radius,t]])}/>
        <path d={path([[t,-radius],[t,radius]])}/>
      </g>)}
      <g fill="var(--muted)" fontSize="12">
        <text x="301" y="151">x</text><text x="161" y="14">y</text>
        <text x={156+s} y="172" textAnchor="middle">1</text><text x="149" y={159-s} textAnchor="end">1</text>
      </g>
      {solve ? <>
        {rank===2 && <rect x="19" y="19" width="274" height="274" fill="var(--green)" opacity=".08"/>}
        {rank===1 && radial(scale(svd.u1,radius),'green')}
        {rank===0 && mark(o,'green',true)}
        <path d={path([projected,target])} strokeDasharray="4 3" stroke="var(--red)" strokeWidth="2"/>
        {mark(projected,'green')}{mark(target,'red',true)}
      </> : <>
        {!circle && <>
          <path d={path([o,e,[1,1],f])+'Z'} stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="1.5" fill="none"/>
          <path d={path([o,c1,add(c1,c2),c2])+'Z'} stroke="var(--green)" strokeWidth="1.7" fill="var(--green)" fillOpacity=".17"/>
        </>}
        {!area && <>
          <circle cx="156" cy="156" r={s} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 3"/>
          {rank===2 ? <ellipse cx="156" cy="156" rx={s*svd.s1} ry={s*svd.s2} transform={'rotate('+(-Math.atan2(svd.u1[1],svd.u1[0])*180/Math.PI)+' 156 156)'} fill="var(--blue)" fillOpacity=".07" stroke="var(--blue)" strokeWidth="2"/>
            : rank===1 ? radial(scale(svd.u1,svd.s1),'blue') : mark(o,'blue',true)}
        </>}
        {eigen && spectrum.vectors.map((v,i)=><g key={i}>
          {radial(scale(v,radius),i?'green':'blue',true)}
          {arrow(apply(A,v),i?'green':'blue')}
        </g>)}
        {circle && <>
          {radial(svd.v1,'blue',true)}{radial(svd.v2,'green',true)}
          {arrow(scale(svd.u1,svd.s1),'blue')}{arrow(scale(svd.u2,svd.s2),'green')}
        </>}
        {!circle&&!eigen && <>{arrow(c1,'blue')}{arrow(c2,'green')}</>}
      </>}
      <circle cx="156" cy="156" r="2.8" fill="var(--ink)"/>
    </svg>
    <figcaption>{solve?'绿色为可达范围，红圈为目标，绿点为最近输出。':eigen?'彩色虚线标出实特征方向，箭头是单位输入的像。':
      circle?'灰圈是单位圆。蓝、绿虚线为输入轴，实箭头为对应的像。':
      area?'虚线是单位方格。蓝、绿箭头依次为两列。':'灰虚线是原图，实线是像。蓝、绿箭头依次为两列。'}</figcaption>
  </figure>;
}
