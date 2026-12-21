import { useState } from 'react';

// One denominator for every page. Keep all comparisons exact even when
// subtracting two very close distributions at the end of the iteration.
const abs = (n: bigint) => n < 0n ? -n : n;
const ratio = (a: bigint, b: bigint) => Number(a) / Number(b);
function iterate(pages: number, percent: number, steps: number) {
  const n = BigInt(pages);
  const a = BigInt(percent);
  const common = pages === 4 ? 4n : 6n;
  const scale = common * 100n;
  let den = n;
  let r: bigint[] = Array(pages).fill(1n);
  let delta = 0n;
  for (let k = 0; k < steps; ++k) {
    const [x,y,z,w] = r;
    const links = pages === 4
      ? [2n*z+w, 2n*x+w, 2n*x+4n*y+w, 2n*z+w]
      : [6n*z, 3n*x, 3n*x+6n*y];
    const jump = (100n-a) * (common/n) * den;
    const next = links.map(v=>a*v+jump);
    delta = next.reduce((sum,v,i)=>sum+abs(v-scale*r[i]),0n);
    den *= scale;
    r = next;
  }
  const gap = r[2]-r[0] < r[0]-r[1] ? r[2]-r[0] : r[0]-r[1];
  const error = a*delta, factor = 100n-a;
  // A single component can be off by at most half of the L1 bound.
  const sixPlaces = r.every(v=>{
    const nearest = (v*2000000n+den)/(2n*den);
    const distance = abs(1000000n*v-nearest*den);
    return 2n*distance*factor+1000000n*error < den*factor;
  });
  return {
    scores:r.map(v=>ratio(v,den)), gap:ratio(gap,den), delta:ratio(delta,den),
    error:ratio(error,den*factor), ranked:gap*factor>error,
    sixPlaces, smallChange:delta*100000000n<den
  };
}

const number = (n: number) => (n!==0 && Math.abs(n)<0.0001?n.toExponential(3):n.toFixed(5)).replace(/^-/, '−');

export function PageRankLab() {
  const [pages, setPages] = useState(4);
  const [percent, setPercent] = useState(85);
  const [step, setStep] = useState(6);
  const {scores,gap,delta,error,ranked,smallChange,sixPlaces} = iterate(pages,percent,step);
  const verdict = ranked ? (pages===4?'已确认 3 > 1 = 4 > 2':'已确认 3 > 1 > 2') : '当前界还不足以确认名次';
  return <section className="svd-lab vector-lab" aria-labelledby="page-rank-title">
    <div className="svd-lab-head">
      <h3 id="page-rank-title">从访问份额到可以确认的名次</h3>
      <p>从均匀分布出发。比较页 3 减页 1、页 1 减页 2 两个分差，取较小者与总误差上界比较。四页图中页 1 与页 4 的并列由矩阵保证。</p>
    </div>
    <div className="vector-presets" role="group" aria-label="链接结构">
      {[4,3].map(n=><button key={n} type="button" aria-pressed={n===pages} className={n===pages?'active':''}
        onClick={()=>setPages(n)}>{n===4?'四页图':'三页图'}</button>)}
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox={'0 0 360 '+(65+pages*49)} role="img" aria-label={'第 '+step+' 步，'+scores.map((s,i)=>'页 '+(i+1)+' 占 '+s.toFixed(6)).join('，')}>
          <text x="16" y="25" fontSize="17" fill="currentColor">第 {step} 步的访问份额</text>
          {scores.map((score,i)=><g key={i} transform={'translate(0 '+(39+i*49)+')'}>
            <text x="14" y="22" fill="currentColor" fontSize="16">页 {i+1}</text>
            <rect x="60" y="6" width="185" height="19" rx="3" fill="var(--line)"/>
            <rect x="60" y="6" width={370*score} height="19" rx="3" fill="var(--green)"/>
            <text x="344" y="22" textAnchor="end" fontSize="17" fill="currentColor">{score.toFixed(6)}</text>
          </g>)}
          <text x="60" y={49+pages*49} fontSize="15" fill="currentColor">0</text>
          <text x="245" y={49+pages*49} fontSize="15" textAnchor="end" fill="currentColor">0.5</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="沿链接规则走的概率">
          {[50,85,99].map(a=><button type="button" key={a} aria-pressed={percent===a} className={percent===a?'active':''}
            onClick={()=>setPercent(a)}>α = {(a/100).toFixed(2)}</button>)}
        </div>
        <div className="vector-controls">
          <label>迭代步数 <b>{step}</b>
            <input type="range" min="1" max="40" step="1" value={step} onChange={e=>setStep(Number(e.target.value))}/>
          </label>
        </div>
        <div aria-live="polite">
          <dl className="svd-readout">
            <div><dt>较小的分差</dt><dd>{number(gap)}</dd></div>
            <div><dt>总误差上界</dt><dd>{number(error)}</dd></div>
            <div><dt>相邻步之差</dt><dd>{number(delta)}</dd></div>
            <div><dt>相邻差小于 10⁻⁸</dt><dd>{smallChange?'是':'否'}</dd></div>
          </dl>
          <p className="svd-note">{verdict}。{sixPlaces?'六位小数已能确定。':'六位小数还需核对。'}判断使用未舍入的数值。<br />
          {!ranked ? '先核对顺序。较小分差须超过总误差上界，才够把两组先后都定下来。' : !sixPlaces ? '可以先公布名次。仍有分数的误差区间跨过了六位小数的舍入边界。' : '这一步可以同时公布名次和各页的六位小数。相邻差规则另行判断。'}</p>
        </div>
      </div>
    </div>
  </section>;
}
