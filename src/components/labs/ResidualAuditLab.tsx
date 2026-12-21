import { useState } from 'react';

const readings=[2,3.2,5.1,7.9];
const dot=(v:number[],w:number[])=>v.reduce((sum,x,i)=>sum+x*w[i],0);
const fmt=(v:number,n=5)=>String(+v.toFixed(n)).replace('-', '−');

function fit(count: 3 | 4, data=readings) {
  let a=2,b=0.4;
  const rows=[];
  for(let k=0;k<=3;k++){
    const model=data.map((_,t)=>a*Math.exp(b*t));
    const errors=model.map((p,t)=>p-data[t]);
    const residual=errors.slice(0,count);
    const loss=dot(residual,residual)/2;
    rows.push({a,b,errors,loss,last:a*Math.exp(3*b)});
    if(k===3)break;
    const u=residual.map((_,t)=>Math.exp(b*t));
    const v=u.map((x,t)=>a*t*x);
    const parallel=dot(u,v)/dot(u,u);
    const perp=v.map((x,t)=>x-parallel*u[t]);
    const db=-dot(perp,residual)/dot(perp,perp);
    const da=-dot(u,residual)/dot(u,u)-parallel*db;
    a+=da;
    b+=db;
  }
  return rows;
}
const all=fit(4),partial=fit(3);

export function ResidualAuditLab() {
  const [hide,choose]=useState(true);
  const [revealed,reveal]=useState(false);
  const [iteration,change]=useState(3);
  const {a,b,errors,loss,last}=(hide?partial:all)[iteration];
  const limit=[1.4,0.4,0.3,0.3][iteration];
  const y=(v:number)=>144-104*v/limit;
  return <section className="svd-lab vector-lab" aria-labelledby="residual-audit-title">
    <div className="svd-lab-head"><h3 id="residual-audit-title">四行拟合与留出末行的对照</h3>
      <p>第 0 到 2 分钟，边长依次为 2、3.2、5.1 厘米。用这三帧估计起始边长 a 和每分钟的倍数 q，先写下第 3 分钟的预报，再揭晓实测值。柱子表示预测减实测，同一轮共用纵轴刻度。</p></div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 312" role="img" aria-label={(hide?'前三行拟合':'四行拟合')+'，已公布的残差（厘米）为 '+errors.slice(0,revealed?4:3).map(e=>fmt(e)).join('、')}>
          {[-limit,0,limit].map(t=><g key={t}>
            <line x1="54" x2="408" y1={y(t)} y2={y(t)} stroke={t===0?'var(--ink)':'var(--line-strong)'}/>
            <text x="47" y={y(t)+5} textAnchor="end" fill="var(--ink)" fontSize="15">{fmt(t)}</text>
          </g>)}
          <text x="16" y="19" fill="var(--ink)" fontSize="15">残差（厘米）</text>
          {errors.slice(0,revealed?4:3).map((v,t)=><g key={t}>
            <rect x={74+88*t} y={Math.min(y(v),144)} width="42" height={Math.abs(y(v)-144)}
              fill={hide&&t===3?'var(--orange)':'var(--green)'}/>
            <text x={95+88*t} y={y(v)+(v<0?18:-8)} fontSize="14" textAnchor="middle" fill="var(--ink)">{fmt(v,4)}</text>
            <text x={95+88*t} y="285" fontSize="15" textAnchor="middle" fill="var(--ink)">{t} 分钟</text>
            <text x={95+88*t} y="305" textAnchor="middle" fontSize="13" fill="var(--ink)">{hide && t===3 ? '检验' : '拟合'}</text>
          </g>)}
        </svg>
        <p className="svd-note" aria-live="polite">{!revealed?'检验标准是提前一分钟报出的边长误差不超过 0.1 厘米。':hide
          ? <>第 3 分钟实测 7.9 厘米。预报偏差的绝对值为 {fmt(Math.abs(errors[3]),4)} 厘米，{Math.abs(errors[3])<=0.1?'这次达标':'超出 0.1 厘米的限度'}。</>
          : iteration===0 ? '还没更新参数，两种算法都从同一条曲线出发。' :
            <>四个时刻都参与确定参数，末帧偏差只说明曲线贴得多近。若也更新 {iteration} 次，但不让模型先看末帧，它会报出 {partial[iteration].last.toFixed(5)} 厘米。</>}</p>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="参与拟合的读数">{['四行都用','只用前三行'].map((label,i)=>
          <button type="button" key={label} aria-pressed={hide===Boolean(i)} className={hide===Boolean(i)?'active':''} onClick={()=>{choose(Boolean(i)); if(i===0)reveal(true)}}>{label}</button>)}</div>
        <div className="vector-controls"><label>完成的更新次数 {iteration}
          <input type="range" min="0" max="3" step="1" value={iteration} onChange={e=>change(Number(e.target.value))}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>起始边长 a（厘米）</dt><dd>{fmt(a,6)}</dd></div>
          <div><dt>对数增长率 b</dt><dd>{fmt(b,6)}</dd></div>
          <div><dt>{hide?'末帧预报':'末帧拟合值'}（厘米）</dt><dd>{last.toFixed(5)}</dd></div>
          <div><dt>末帧残差（厘米）</dt><dd>{revealed?fmt(errors[3]):'待检验'}</dd></div>
          <div style={{gridColumn:'1 / -1'}}><dt>{hide?'前三行':'全部四行'}的半平方损失</dt><dd>{fmt(loss,8)}</dd></div>
        </dl>
        {hide && <div className="vector-presets"><button type="button" onClick={()=>reveal(!revealed)}>{revealed?'盖住末帧':'揭晓末帧'}</button></div>}
        <p className="svd-note" aria-live="polite">两次都从 a = 2、b = 0.4 出发。当前每分钟的倍数 q = e<sup>b</sup> ≈ {Math.exp(b).toFixed(5)}。</p>
      </div>
    </div>
  </section>;
}

const firstFrames = [2.2, 3.5, 5.4];
const future = 8.5;
const straight = (firstFrames[0] + firstFrames[1] + firstFrames[2]) / 3 + firstFrames[2] - firstFrames[0];
const estimates = fit(3, firstFrames);

export function BlindForecastLab() {
  const [method, choose] = useState<'line' | 'exp' | null>(null);
  const [iterations, setIterations] = useState(3);
  const [submitted, submit] = useState(false);
  const prediction = method === 'line' ? straight : estimates[iterations].last;
  const error = Math.abs(prediction - future);
  return <section className="svd-lab vector-lab" aria-labelledby="blind-forecast-title">
    <div className="svd-lab-head"><h3 id="blind-forecast-title">先交预报，再看第四帧</h3>
      <p>前 3 帧每隔一分钟拍一次，边长为 {firstFrames.join('、')} 厘米。试选一种增长规律，预报下一分钟的边长。提交后保留这次选择。</p>
    </div>
    <div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="增长规律">
        <button type="button" disabled={submitted} aria-pressed={method === 'line'} className={method === 'line' ? 'active' : ''} onClick={() => choose('line')}>每分钟增加相同长度</button>
        <button type="button" disabled={submitted} aria-pressed={method === 'exp'} className={method === 'exp' ? 'active' : ''} onClick={() => choose('exp')}>每分钟乘同一个倍数</button>
      </div>
      {method === 'exp' && <div className="vector-presets" role="group" aria-label="指数模型的更新次数">
        {[1, 2, 3].map(k => <button key={k} type="button" disabled={submitted} aria-pressed={iterations === k}
          className={iterations === k ? 'active' : ''} onClick={() => setIterations(k)}>更新 {k} 次</button>)}
      </div>}
      {method && <p className="svd-note">{method === 'line' ?
        '拟合直线经过第 1 分钟、三帧边长平均值这一点。斜率为 (5.4 − 2.2) / 2 = 1.6 厘米每分钟，再向前推两分钟。' :
        '从 a = 2、b = 0.4 出发，更新 ' + iterations + ' 次，得到 a ≈ ' + fmt(estimates[iterations].a) + '，q ≈ ' + fmt(Math.exp(estimates[iterations].b)) + '。'}</p>}
      <dl className="svd-readout" aria-live="polite">
        <div><dt>第 3 分钟预报</dt><dd>{method ? prediction.toFixed(5) + ' 厘米' : '待选模型'}</dd></div>
        <div><dt>第 3 分钟实测</dt><dd>{submitted ? future + ' 厘米' : '未揭晓'}</dd></div>
      </dl>
      <div className="vector-presets"><button type="button" disabled={!method || submitted} onClick={() => submit(true)}>
        {submitted ? '预报已交' : '提交预报并揭晓'}
      </button></div>
      <p className="svd-note" aria-live="polite">{submitted ?
        '绝对误差 ' + fmt(error) + ' 厘米，' + (error <= 0.1 ? '本次达标。' : '超过了 0.1 厘米的限度。') + '再改方法，需要另一帧来检验。' :
        '只用上面的三项测量。按下提交后，就用这份预报检验。'}</p>
    </div>
  </section>;
}
