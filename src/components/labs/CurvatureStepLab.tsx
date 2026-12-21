import { useState } from 'react';

const fmt = (v: number) => String(+v.toFixed(6)).replace('-', '−');
const steps = [0.05, 0.08, 0.10, 0.12];
const left = (k: number) => 50 + 79*k;
const top = (v: number) => 172 - 34*v;

export function CurvatureStepLab() {
  const [eta,choose] = useState<number | null>(0.08);
  const stepX = eta ?? 1/2;
  const stepY = eta ?? 1/20;
  const [k,change] = useState(2);
  const x=[1], y=[1];
  for (let j=0; j<4; j++) {
    x.push(x[j]-stepX*2*x[j]);
    y.push(y[j]-stepY*20*y[j]);
  }
  const first=1-2*stepX, second=1-20*stepY;
  return <section className="svd-lab vector-lab" aria-labelledby="curvature-step-title">
    <div className="svd-lab-head"><h3 id="curvature-step-title">两根轴要用同一个步长吗</h3>
      <p>从 (1, 1) 出发，对 x² + 10y² 试四个共同步长，再对照牛顿步。实线圆点为 x，虚线方块为 y。每一步都按当前点重新计算梯度。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 410 360" role="img" aria-label={'第 '+k+' 步的 x 为 '+fmt(x[k])+'，y 为 '+fmt(y[k])}>
          {[-4,-2,0,2,4].map(level=><g key={level}>
            <line x1="38" x2="385" y1={top(level)} y2={top(level)} stroke={level===0?'var(--ink)':'var(--line-strong)'}/>
            <text x="30" y={top(level)+5} fontSize="15" textAnchor="end" fill="var(--ink)">{fmt(level)}</text>
          </g>)}
          <text x="22" y="20" fill="var(--ink)" fontSize="15">坐标值</text>
          <text x="391" y="351" textAnchor="end" fill="var(--ink)" fontSize="15">步数</text>
          <path d={'M'+left(k)+' 31v282'} stroke="var(--muted)" strokeDasharray="4 3"/>
          {x.map((_,i)=><text x={left(i)} key={i} y="331" fontSize="15" fill="var(--ink)" textAnchor="middle">{i}</text>)}
          {[x,y].map((values,i)=>{
            const color=i?'var(--orange)':'var(--green)';
            return <g key={i}><polyline points={values.map((n,j)=>left(j)+','+top(n)).join(' ')}
              stroke={color} fill="none" strokeWidth="2.5" strokeDasharray={i?'7 4':undefined}/>
              {values.map((n,j)=>i?<rect key={j} x={left(j)-6} y={top(n)-6} width="12" height="12" fill="none" stroke={color} strokeWidth="2"/>:
                <circle key={j} cx={left(j)} cy={top(n)} r="4" fill={color}/>)}
            </g>;
          })}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="共同步长或分轴走牛顿步">{steps.map(t=>
          <button type="button" key={t} className={eta===t?'active':''} aria-pressed={eta===t} onClick={()=>choose(t)}>{t.toFixed(2)}</button>)}
          <button type="button" className={eta===null?'active':''} aria-pressed={eta===null} onClick={()=>choose(null)}>分轴走牛顿步</button>
        </div>
        <div className="vector-controls">
          <label>读第 {k} 步<input type="range" min="0" max="4" step="1" value={k} onChange={e=>change(Number(e.target.value))}/></label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>x 每步乘</dt><dd>{fmt(first)}</dd></div>
          <div><dt>y 每步乘</dt><dd>{fmt(second)}</dd></div>
          <div><dt>当前 x</dt><dd>{fmt(x[k])}</dd></div>
          <div><dt>当前 y</dt><dd>{fmt(y[k])}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>当前函数值</dt><dd>{fmt(x[k]**2+10*y[k]**2)}</dd></div>
        </dl>
        <p className="svd-note">{eta===null?'x 用 1/2，y 用 1/20。两个倍率都是零，从第一步起，圆点和方块重合在零线上。':second===0?'y 第一步就归零了，x 却还剩 0.9。试试让 x 单独用 1/2。':second===-1?'y 每步变号，离零的距离不变。':second<-1?'y 每步变号，离零越来越远。':'y 每步都越过零，同时离零更近。'}</p>
      </div>
    </div>
  </section>;
}
