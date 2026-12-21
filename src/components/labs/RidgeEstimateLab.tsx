import { useState } from 'react';

const fmt = (value: number, digits = 3) => String(Number(value.toFixed(digits))).replace('-', '−');
const px = (value: number) => 166 + 73*value;
const factors = [0.1,0.25,1,4,9];

export function RidgeEstimateLab() {
  const [truth, setTruth] = useState(1);
  const [steps, setSteps] = useState(0);
  const [index, setIndex] = useState(2);
  const factor = factors[index];
  const retention = 1/(1+factor);
  const noise = steps/10000;
  const reading = truth*0.001 + noise;
  const methods = [
    {name:'普通反演', keep:1},
    {name:'截断', keep:0},
    {name:'岭估计', keep:retention},
  ];
  const estimate = (keep: number) => keep * (truth + steps/10);
  return (
    <section className="svd-lab vector-lab" aria-labelledby="ridge-estimate-title">
      <div className="svd-lab-head">
        <h3 id="ridge-estimate-title">从缩图估计原高度</h3>
        <p>图上各数均以毫米为单位。竖虚线标出原高度。每行线段表示读数偏差从 −0.001 到 0.001 时的估计范围，空圈标出读数准确时的结果，实心点是当前估计。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 420 258" role="img" aria-label={'真值 '+truth+'。'+methods.map(m=>m.name+' '+fmt(estimate(m.keep))).join('，')}>
            <g className="v-grid">
              {[-1,0,1,2,3].map(n=><line key={n} x1={px(n)} x2={px(n)} y1={37} y2={220}/>)}
            </g>
            <line x1={px(truth)} x2={px(truth)} y1={30} y2={220} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
            <g fill="var(--ink)" fontSize={16} textAnchor="middle">
              <text x={px(truth)} y="22">真值 {truth}</text>
              {[-1,0,1,2,3].map(n=><text key={n} x={px(n)} y="241">{fmt(n)}</text>)}
            </g>
            {methods.map(({name,keep},j)=>{
              const cy=61+65*j;
              const low=px(keep*(truth-1)), high=px(keep*(truth+1));
              return <g key={name}>
                <text x={12} y={cy+5} fontSize={16} fill="var(--ink)">{name}</text>
                <path d={'M'+low+' '+cy+' H'+high+' M'+low+' '+(cy-7)+' v14 M'+high+' '+(cy-7)+' v14'}
                  fill="none" stroke="var(--green)" strokeWidth={3} />
                <circle cx={px(keep*truth)} cy={cy} r={9} fill="var(--bg)" stroke="var(--green)" strokeWidth={2} />
                <circle cx={px(estimate(keep))} cy={cy} r={5.5} fill="var(--orange)" />
              </g>;
            })}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="测试图的真值">
            {[0,1,2].map(n=><button type="button" key={n} aria-pressed={n===truth} className={n===truth?'active':''}
              onClick={()=>setTruth(n)}>真值 {n}</button>)}
          </div>
          <div className="vector-controls">
            <label>读数偏差 <b>{fmt(noise,4)}</b>
              <input type="range" min="-10" max="10" step="1" value={steps} aria-valuetext={fmt(noise,4)} onChange={e=>setSteps(e.target.valueAsNumber)} />
            </label>
            <label>岭参数 λ <b>{factor} × 10⁻⁶</b>
              <input type="range" min="0" max={factors.length-1} step="1" value={index}
                aria-valuetext={factor+' 乘以十的负六次方'} onChange={e=>setIndex(e.target.valueAsNumber)} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>当前读数</dt><dd>{fmt(reading,4)}</dd></div>
            {methods.map(({name,keep})=><div key={name}><dt>{name}</dt><dd>{fmt(estimate(keep))}</dd></div>)}
          </dl>
          <p className="svd-note">这一档岭估计保留原反演结果的 {fmt(100*retention,1)}%。无噪声时与真值之差为 {fmt((retention-1)*truth)}，当前噪声造成的改变量为 {fmt(retention*steps/10)}。</p>
        </div>
      </div>
    </section>
  );
}
