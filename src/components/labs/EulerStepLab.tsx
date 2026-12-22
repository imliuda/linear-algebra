import { useState } from 'react';

const steps = [0, 1, 2, 3, 4];
const display = (n: number) => (Math.abs(n) > 0 && Math.abs(n) < 0.001 ? n.toExponential(2) : String(Number(n.toFixed(5)))).replace(/^-/, '−');

export function EulerStepLab() {
  const [h, setH] = useState(0.75);
  const [step, setStep] = useState(1);
  const forward = (k: number) => (1-2*h)**k;
  const backward = (k: number) => (1+2*h)**(-k);
  const exact = (k: number) => Math.exp(-2*k*h);
  const levels = h>1 ? [-4,-2,0,2,4,6] : [-1,-0.5,0,0.5,1];
  const top = levels[levels.length-1];
  const x = (k:number)=>50+k*75;
  const y = (v:number)=>34+180*(top-v)/(top-levels[0]);
  const path = (fn:(k:number)=>number, count:number) => Array.from({length:count+1},(_,i)=> {
    const k=4*i/count;
    return x(k)+','+y(fn(k));
  }).join(' ');
  const summary = h<0.5 ? '前向欧拉保持正值，但比精确解衰减得快。' :
    h===0.5 ? '前向欧拉一步归零，真实值仍为正。' :
    h<1 ? '前向欧拉的大小逐步减小，符号却在交替。' :
    h===1 ? '前向欧拉在 1 和 −1 之间往返，大小不变。' : '前向欧拉逐步放大，真实值却一直减小。';

  return <section className="svd-lab vector-lab" aria-labelledby="euler-step-title">
    <div className="svd-lab-head">
      <h3 id="euler-step-title">同一衰减过程的三种读数</h3>
      <p>实线是精确解，虚线连圆点是前向欧拉，点线连方块是后向欧拉。横轴是时间，四步走完的总时长随步长变化。</p>
    </div>
    <div className="vector-presets" role="group" aria-label="步长（秒）">
      {[0.25,0.5,0.75,1,1.25].map(t=><button type="button" key={t} aria-pressed={h===t} className={h===t?'active':''} onClick={()=>setH(t)}>{t} 秒</button>)}
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 382 264" role="img" aria-label={'步长 '+h+' 秒，第 '+step+' 步。'+summary}>
          <text x="13" y="19" fontSize="16" fill="currentColor">读数</text>
          {levels.map(v=><g key={v}>
            <text x="43" y={y(v)+5} textAnchor="end" fontSize="15" fill="currentColor">{display(v)}</text>
            <line x1={x(0)} x2={x(4)} y1={y(v)} y2={y(v)} stroke={v===0?'var(--muted)':'var(--line-strong)'}/>
          </g>)}
          {steps.map(k=><text key={k} x={x(k)} y="236" textAnchor="middle" fontSize="16" fill="currentColor">{k*h}</text>)}
          <text x="366" y="256" fontSize="16" textAnchor="end" fill="currentColor">时间（秒）</text>
          <line x1={x(step)} x2={x(step)} y1="25" y2="216" stroke="var(--muted)" />
          <polyline points={path(exact,128)} stroke="var(--green)" fill="none" strokeWidth="3"/>
          <polyline points={path(forward,4)} stroke="var(--orange)" fill="none" strokeWidth="2" strokeDasharray="7 4"/>
          <polyline points={path(backward,4)} stroke="var(--blue)" fill="none" strokeWidth="2.5" strokeDasharray="2 4"/>
          {steps.map(k=><g key={k}>
            <rect x={x(k)-4} y={y(backward(k))-4} width="8" height="8" fill="var(--blue)"/>
            <circle cx={x(k)} cy={y(forward(k))} r="4" fill="var(--orange)"/>
          </g>)}
          <circle cx={x(step)} cy={y(exact(step))} r="6" fill="none" stroke="var(--green)" strokeWidth="2"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls">
          <label>观察步数 <b>{step}</b>
            <input type="range" min="0" max="4" step="1" value={step} onChange={e=>setStep(Number(e.target.value))}/>
          </label>
        </div>
        <div className="vector-presets" role="group" aria-label="比较同一个时刻的读数">
          {[1,3].map(k=><button key={k} type="button" aria-pressed={step===k && step*h===0.75}
            className={step===k && step*h===0.75?'active':''} onClick={()=>{setH(0.75/k); setStep(k);}}>
            {k===1?'一步':'三步'}到 0.75 秒
          </button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>时刻（秒）</dt><dd>{step*h}</dd></div>
          <div><dt>精确解</dt><dd>{display(exact(step))}</dd></div>
          <div><dt>前向欧拉</dt><dd>{display(forward(step))}</dd></div>
          <div><dt>后向欧拉</dt><dd>{display(backward(step))}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">
          前向倍率 {display(1-2*h)}，后向倍率 {display(backward(1))}。{summary}
          {step*h===0.75 && (step===1
            ? '改用三步到同一时刻，前向欧拉还会算出负值吗？'
            : '三步用时仍为 0.75 秒。精确值不变，前向欧拉却从 −0.5 变为 0.125。')}
        </p>
      </div>
    </div>
  </section>;
}

export function WaterAlarmLab() {
  const [parts, setParts] = useState(1);
  const a = Math.LN2 / parts;
  const exact = (t: number) => 16 * Math.LN2 * t * 2 ** (-t);
  const levels = [0];
  let upper = 16;
  for (let j = 0; j < 3 * parts; j++) {
    levels.push((1 - a) * levels[j] + a * upper);
    upper *= 1 - a;
  }
  const peak = Math.max(...levels);
  const peakTime = levels.indexOf(peak) / parts;
  const alarm = peak > 7;
  const x = (t: number) => 38 + t * 104;
  const y = (v: number) => 219 - v * 15;
  const points = levels.map((v, j) => x(j / parts) + ',' + y(v));
  const curve = Array.from({ length: 121 }, (_, j) => x(j / 40) + ',' + y(exact(j / 40)));
  return <section className="svd-lab vector-lab" aria-labelledby="water-alarm-title">
    <div className="svd-lab-head">
      <h3 id="water-alarm-title">下箱的七升警报</h3>
      <p>起初上箱 16 升、下箱空着，阀门常开，不补水。实线是下箱的实际水量，圆点是前向欧拉法的估计。改变每分钟的步数，先看第一分钟末，再找最高的圆点。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 382 266" role="img" aria-label={'每分钟算 ' + parts + ' 步，最高估计 ' + peak.toFixed(2) + ' 升，' + (alarm ? '误报' : '未报警')}>
          <text x="8" y="19" fill="currentColor" fontSize="15">下箱水量（升）</text>
          {[0, 4, 7, 10, 12].map(v => <g key={v}>
            <line x1={x(0)} x2={x(3)} y1={y(v)} y2={y(v)} stroke={v === 7 ? 'currentColor' : 'var(--line-strong)'} strokeDasharray={v === 7 ? '10 4' : undefined}/>
            <text x="30" y={y(v) + 5} textAnchor="end" fill="currentColor" fontSize="15">{v}</text>
          </g>)}
          <text x={x(3)} y={y(7) - 7} textAnchor="end" fontSize="15" fill="currentColor">警戒线</text>
          {[0, 1, 2, 3].map(t => <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={y(0)} y2={y(12)} stroke={t === 1 ? 'var(--muted)' : 'var(--line-strong)'}/>
            <text x={x(t)} y="238" textAnchor="middle" fontSize="15" fill="currentColor">{t}</text>
          </g>)}
          <text x={x(3)} y="258" textAnchor="end" fontSize="15" fill="currentColor">时间（分）</text>
          <polyline points={curve.join(' ')} fill="none" stroke="var(--green)" strokeWidth="3"/>
          <polyline points={points.join(' ')} fill="none" stroke="var(--orange)" strokeDasharray="4 4" strokeWidth="1.5"/>
          {levels.map((v, j) => <circle key={j} cx={x(j / parts)} cy={y(v)} r={v === peak ? 5 : 3} fill="var(--orange)"/>)}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="每分钟计算步数">
          {[1, 2, 4, 8].map(m => <button key={m} type="button" aria-pressed={parts === m} className={parts === m ? 'active' : ''} onClick={() => setParts(m)}>每分 {m} 步</button>)}
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>一分末精确值</dt><dd>{exact(1).toFixed(2)} 升</dd></div>
          <div><dt>一分末估计值</dt><dd>{levels[parts].toFixed(2)} 升</dd></div>
          <div><dt>三分钟内最高估计</dt><dd>{peak.toFixed(2)} 升</dd></div>
          <div><dt>程序判断</dt><dd>{alarm ? '报警' : '未报警'}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">
          最高的圆点在第 {peakTime} 分钟。{alarm ? '程序误报了。连续曲线最高只有 5.89 升。再把步长减半试试。' :
          '这一回判断对了。最高的圆点仍高于连续曲线的峰值 5.89 升。'}
        </p>
      </div>
    </div>
  </section>;
}
