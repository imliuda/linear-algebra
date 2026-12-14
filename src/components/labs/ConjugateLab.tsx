import { useState } from 'react';

type Pair = [number, number];
const times = ([a,b]:Pair,[c,d]:Pair):Pair=>[a*c-b*d,a*d+b*c];
const label = ([a,b]:Pair) => {
  if (!b) return String(a || 0).replace('-', '−');
  return (b<0?'−':'')+(Math.abs(b)===1?'':Math.abs(b))+'i';
};

export function ConjugateLab() {
  const [useConjugate,setUseConjugate]=useState(false);
  const [choice,choose]=useState(0);
  const inputs:Pair[][]=[[[1,0],[0,1]],[[1,0],[0,-1]],[[0,1],[-1,0]]];
  const [first,second]=inputs[choice];
  const product=times([0,useConjugate?-1:1],second);
  const sum:Pair=[first[0]+product[0],first[1]+product[1]];
  const coordinate:Pair=[sum[0]/2,sum[1]/2];
  const plotted=[first,product,sum];
  const names=['第一项','第二项','两项之和'];
  return <section className="svd-lab vector-lab" aria-labelledby="conjugate-title">
    <div className="svd-lab-head">
      <h3 id="conjugate-title">同一支模板的两种乘法</h3>
      <p>固定模板 u = (1, i)。正右方代表 1，正上方代表 i。前两支箭头画出逐项相乘的结果，第三幅画出它们的和。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 396 179" role="img" aria-label={plotted.map((v,i)=>names[i]+label(v)).join('，')}>
          {plotted.map(([a,b],i)=>{
            const color=i===2?'var(--orange)':'var(--green)';
            const degrees=Math.atan2(-b,a)*180/Math.PI;
            const size=26*Math.hypot(a,b);
            return <g key={i} transform={'translate('+(66+132*i)+' 85)'}>
              <circle r="26" fill="none" stroke="var(--line-strong)" strokeDasharray="3 3"/>
              <path d="M-57 0 H57 M0 -57 V57" fill="none" stroke="var(--line-strong)"/>
              {size ? <g transform={'rotate('+degrees+')'}>
                <line x1="0" y1="0" x2={size-6} y2="0" stroke={color} strokeWidth="3"/>
                <path d="M0 0 L-10 -5 V5 Z" fill={color} transform={'translate('+size+' 0)'}/>
              </g> : <circle r="4" fill={color}/>}
              <text x="0" y="-63" fontSize="16" fill="currentColor" textAnchor="middle">{names[i]}</text>
              <text x="0" y="81" fontSize="20" fill="currentColor" textAnchor="middle">{label(plotted[i])}</text>
            </g>;
          })}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="待测向量">
          {['x = u','x = (1, −i)','x = iu'].map((name,i)=><button key={name} type="button" aria-pressed={choice===i}
            className={choice===i?'active':''} onClick={()=>choose(i)}>{name}</button>)}
        </div>
        <div className="vector-presets" role="group" aria-label="模板的处理">
          {[false,true].map(v=><button key={String(v)} type="button" className={v===useConjugate?'active':''}
            aria-pressed={v===useConjugate} onClick={()=>setUseConjugate(v)}>{v?'模板取共轭':'直接相乘'}</button>)}
        </div>
        <div aria-live="polite">
          <dl className="svd-readout">
            <div><dt>两项之和</dt><dd>{label(sum)}</dd></div>
            <div><dt>再除以 2</dt><dd>{label(coordinate)}</dd></div>
          </dl>
          <p className="svd-note">第二项为 {useConjugate?'(−i)':'i'} × ({label(second)}) = {label(product)}。
            {useConjugate?'此时除以 2，得到 x 沿 u 的投影系数。':'直接相乘的结果不能用来判断 x 与 u 是否正交。'}</p>
        </div>
      </div>
    </div>
  </section>;
}
