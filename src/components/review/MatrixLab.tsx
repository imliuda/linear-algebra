import { useState } from 'react';
import { analyze, solve, transpose, type Matrix, type Vec } from '../labs/planeMatrix';
import { fmt, pair, MatrixView, type Analysis } from './MatrixView';
import MatrixFactors from './MatrixFactors';

const family = (t:number):Matrix=>[[2,t],[t,2]];
const presets: [string, Matrix][] = [
  ['t = 1', family(1)], ['接近压平',family(1.99)], ['压平',family(2)], ['翻面',family(3)],
  ['剪切',[[1,1],[0,1]]], ['旋转',[[0,-1],[1,0]]], ['零矩阵',[[0,0],[0,0]]],
];
const views=['几何变换','方程组','面积与体积','特征方向','奇异值','投影与逼近','误差与稳定性'];
const targets: Vec[]=[[3,2],[3,3],[0,0]];
const describe=(rank:number)=>['整张纸都落到原点。','平面压成了一条直线。','两列独立，整张平面都能到达。'][rank];

function Explanation({M,view,target,answer}:{M:Analysis;view:string;target:Vec;answer:ReturnType<typeof solve>}) {
  const {A,det,rank,svd:{s1,s2,u2,v2},spectrum,cond}=M;
  const {reachable,x,projected,residual}=answer;
  switch (view) {
    case '方程组':
      return <p>目标 b = {pair(target)}。{!reachable?'它在像之外，方程无解。切到“投影与逼近”找出最近的一点。':rank===2?
        '唯一的输入约为 '+pair(x)+'。':'有无穷多解。最短的解约为 '+pair(x)+(rank?'，沿 '+pair(v2)+' 的方向加任意倍都行。':'，其余所有输入也都给出零。')}</p>;
    case '面积与体积':
      return <p>方格面积变成原来的 {fmt(Math.abs(det))} 倍。{!rank||!det?'有向面积为零，定向不再有定义。':det<0?'两列的定向翻转。':'定向保持。'}在三维里，让高度再乘 2，体积就变成原来的 {fmt(2*Math.abs(det))} 倍。</p>;
    case '特征方向':
      if(!spectrum.vectors.length) return <p>两个特征值为 {fmt((A[0][0]+A[1][1])/2)} ± {fmt(spectrum.imag)}i。没有实特征方向。实平面里仍能量长度，切到奇异值试试。</p>;
      if(spectrum.vectors.length===1) return <p>重根 {fmt(spectrum.values[0])} 只给出一条特征直线，方向约为 {pair(spectrum.vectors[0])}。单靠这条线不足以展开平面。</p>;
      if(spectrum.values[0]===spectrum.values[1])return <p>所有非零向量都是特征向量，倍率为 {fmt(spectrum.values[0])}。图中只选了两支。</p>;
      return <p>沿 {pair(spectrum.vectors[0])} 的倍率为 {fmt(spectrum.values[0])}，沿 {pair(spectrum.vectors[1])} 的倍率为 {fmt(spectrum.values[1])}。负号表示反向，倍率为零时箭头缩到原点。</p>;
    case '奇异值':
      return <p>单位圆的像{rank===2?(Math.abs(s1-s2)<1e-10?'仍是圆，半径为 '+fmt(s1):'是椭圆，半轴长约为 '+fmt(s1)+' 和 '+fmt(s2)):rank?'是长度为 '+fmt(2*s1)+' 的线段。沿 '+pair(v2)+' 输入会落到零':'只剩原点'}。这里量一次作用的伸缩，允许输出改变方向。</p>;
    case '投影与逼近':
      return <p>最接近 b 的可达点约为 {pair(projected)}，残差约为 {pair(residual)}。{reachable?'目标本来就在像中。':'残差与两列都正交。'}产生这一点的最短输入约为 {pair(x)}。</p>;
    case '误差与稳定性':
      return <p>{rank===2?<>沿短轴方向 {pair(u2)} 把读数挪动 0.01，反推的输入会沿 {pair(v2)} 移动约 <b>{fmt(.01/s2)}</b>。这里除以最小奇异值。相对误差的最坏放大倍数为 {fmt(cond)}。</>:
        rank===1?<>沿 {pair(v2)} 的输入分量已无法恢复。只在行空间里反推时，误差的最大放大倍数为 {fmt(1/s1)}。</>:'所有输入都产生同一个输出。再精细地测量也分不开原来的点。'}</p>;
    default:
      return <p>横步落在 {pair(transpose(A)[0])}，竖步落在 {pair(transpose(A)[1])}。{describe(rank)}试着把两列调到同一直线上，盯住方格和圆一起看。</p>;
  }
}

const valid = (s:string) => s.trim()!=='' && Number.isFinite(Number(s)) && Math.abs(Number(s))<=4 && Math.abs(Number(s)*100-Math.round(Number(s)*100))<1e-8;

export default function MatrixLab() {
  const [A,setA]=useState<Matrix>(family(1));
  const [cells,setCells]=useState(A.flat().map(String));
  const [view,setView]=useState(views[0]);
  const [target,setTarget]=useState<Vec>(targets[0]);
  const M=analyze(A);
  const answer=solve(M,target);
  const t=A[0][1];
  const isFamily=A[0][0]===2 && A[1][1]===2 && t===A[1][0] && Math.abs(t)<=3;
  const ok=cells.every(valid);
  function replace(next:Matrix) {
    setA(next);
    setCells(next.flat().map(String));
  }
  function change(index:number,value:string) {
    const draft=cells.map((v,i)=>i===index?value:v);
    setCells(draft);
    if(draft.every(valid)) {
      const [a,b,c,d]=draft.map(v=>Math.round(100*Number(v))/100);
      setA([[a,b],[c,d]]);
    }
  }
  return <section className="rv-lab rv-machine" aria-label="二阶矩阵实验室" data-review="matrix">
    <div className="rv-top"><h3>一张矩阵，七种观察</h3>
      <button type="button" onClick={()=>{replace(family(1));setTarget(targets[0]);setView(views[0])}}>回到起始图</button>
    </div>
    <div className="rv-buttons" role="group" aria-label="矩阵示例">
      {presets.map(([name,m])=><button key={name} type="button" aria-pressed={ok && A.flat().every((v,i)=>v===m.flat()[i])} onClick={()=>replace(m)}>{name}</button>)}
    </div>
    <div className="rv-split rv-editor">
      <MatrixView M={M} view={view} target={target} projected={answer.projected}/>
      <div>
        <div className="rv-live-matrix">
          <b>A =</b>
          <div className="rv-array">
            {cells.map((value,i)=><input key={i} type="number" min="-4" max="4" step=".01"
              aria-label={'矩阵第'+(1+Math.floor(i/2))+'行第'+(i%2+1)+'列'} value={value}
              aria-invalid={!valid(value)} onChange={e=>change(i,e.target.value)}/>)}
          </div>
        </div>
        <p className="rv-caption">四格均可改，范围 −4 到 4，最多两位小数。</p>
        {!ok && <p role="alert" className="rv-error">请修正标出的数。图与计算暂用上次有效的矩阵。</p>}
        {isFamily && ok ? <label className="rv-range">两个非对角元 <b>t = {fmt(t)}</b>
          <input aria-label="同时改变两个非对角元" type="range" min="-3" max="3" step=".01" value={t} onChange={e=>replace(family(e.target.valueAsNumber))}/>
        </label> : <button type="button" onClick={()=>replace(family(1))}>恢复对称矩阵的滑块</button>}
        <dl className="rv-dials">
          {[['行列式',fmt(M.det)],['秩',M.rank],['最大奇异值',fmt(M.svd.s1)],['最小奇异值',fmt(M.svd.s2)],['逆的 2 范数',M.rank===2?fmt(1/M.svd.s2):'无逆'],['条件数 κ₂',fmt(M.cond)]].map(([term,v])=>
            <div key={term}><dt>{term}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </div>
    <p className="rv-readout" role="status">{describe(M.rank)} {answer.reachable?(M.rank===2?'唯一解':'无穷多解'):'无解'}，目标 b = {pair(target)}。{M.rank===2?'沿最弱方向，读数偏 0.01，输入最多偏约 '+fmt(.01/M.svd.s2)+'。':'无法唯一反推，条件数按奇异矩阵记作 ∞。'}</p>
    <div className="rv-buttons rv-lenses" role="group" aria-label="观察角度">
      {views.map(v=><button type="button" key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}
    </div>
    {(view==='方程组'||view==='投影与逼近') && <div className="rv-buttons" role="group" aria-label="右端向量">
      <span>目标 b</span>{targets.map(v=><button type="button" key={pair(v)} aria-pressed={target===v} onClick={()=>setTarget(v)}>{pair(v)}</button>)}
    </div>}
    <div className="rv-explain" data-view={view}><Explanation M={M} answer={answer} target={target} view={view}/></div>
    <MatrixFactors M={M}/>
  </section>;
}
