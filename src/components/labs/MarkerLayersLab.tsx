import { useState } from 'react';

const fmt = (n: number) => String(Number(n.toFixed(2))).replace('-', '−');

function Patch({left,top,delta}: {left: number; top: number; delta: number}) {
  return <g transform={'translate('+left+' '+top+')'}>
    {[1,-1,-1,1].map((s,k)=>{
      const gray = 100 + s*delta;
      const x = k%2*59, y = Math.floor(k/2)*59;
      return <g key={k}>
        <rect x={x} y={y} width="59" height="59" fill={'rgb('+gray+','+gray+','+gray+')'} data-gray={gray}/>
        <text x={x+29.5} y={y+35} textAnchor="middle" fontSize="16" fill={gray>=118?'#000':'#fff'}>{gray}</text>
      </g>;
    })}
  </g>;
}

export function MarkerLayersLab() {
  const [contrast,setContrast] = useState(10);
  const [keepBoth,setKeepBoth] = useState(false);
  const received = keepBoth?contrast:0;
  const energy = (10000+received**2)/(10000+contrast**2);
  return <section className="svd-lab vector-lab" aria-labelledby="marker-layers-title">
    <div className="svd-lab-head">
      <h3 id="marker-layers-title">灰底与标记的亮暗差</h3>
      <p>两种标记的平均灰度都是 100。格子里的数字给出灰度，右列是接收端实际重建的图。改变每格偏离平均值的幅度，再比较两种传法。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 352 323" role="img" aria-label={'原图甲乙的对角线亮度差分别为 '+2*contrast+' 和负 '+2*contrast+'。'+(keepBoth?'两张都完整恢复。':'两张都变成均匀的 100。')}>
          <g fill="var(--ink)" textAnchor="middle" fontSize="15">
            <text x="104" y="26">发送前</text><text x="271" y="26">接收后</text>
            <text x="22" y="107">甲</text><text x="22" y="251">乙</text>
          </g>
          {[1,-1].map((sign,j)=><g key={j}>
            <Patch left={45} top={42+j*144} delta={sign*contrast}/>
            <path d={'M174 '+(101+j*144)+'h26m-7 -7l7 7 -7 7'} stroke="var(--ink)" strokeWidth="1.5" fill="none"/>
            <Patch left={212} top={42+j*144} delta={sign*received}/>
          </g>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="保留的图层">
          {['只留第一项','保留两项'].map((name,i)=><button type="button" key={name} aria-pressed={keepBoth===(i===1)}
            className={keepBoth===(i===1)?'active':''} onClick={()=>setKeepBoth(i===1)}>{name}</button>)}
        </div>
        <div className="vector-controls">
          <label>每格明暗变化 a <b>{contrast}</b>
            <input type="range" min="1" max="80" value={contrast} onChange={e=>setContrast(e.target.valueAsNumber)}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>保留平方能量</dt><dd>{fmt(100*energy)}%</dd></div>
          <div><dt>谱范数误差</dt><dd>{2*(contrast-received)}</dd></div>
          <div><dt>重建读数 D（甲，乙）</dt><dd>({fmt(2*received)}, {fmt(-2*received)})</dd></div>
          <div><dt>按读数符号辨认</dt><dd>{keepBoth?'可区分':'无法区分'}</dd></div>
        </dl>
        <p className="svd-note">第一项的倍率为 200，第二项的倍率为 {2*contrast}。{energy>=0.99?'已达到':'尚未达到'} 99% 的平方能量要求。</p>
      </div>
    </div>
  </section>;
}
