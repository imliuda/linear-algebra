import { useMemo, useState } from 'react';

const modes = [
  { name:'实录 1 秒', count:1000, size:1000 },
  { name:'1 秒补到 4000 点', count:1000, size:4000 },
  { name:'实录 2 秒', count:2000, size:2000 }
];
const start = 46;
const end = 55;
const perHz = 32;
const tau = 2*Math.PI;
const px = (hz:number)=>49+(hz-start)*36;
const py = (level:number)=>212-level*166;

// Evaluate the finite sum on a single grid containing every displayed DFT bin.
// The actual record, including its window, stays unchanged when padding.
function localSpectrum(count: number, hann: boolean, cosine: boolean) {
  let weight = 0;
  const wave = cosine ? Math.cos : Math.sin;
  const values = Array.from({length:count},(_,n)=>{
    const w=hann?0.5-0.5*Math.cos(tau*n/(count-1)):1;
    weight+=w;
    return w*wave(tau*50.5*n/1000);
  });
  const curve = Array.from({length:(end-start)*perHz+1},(_,i)=>{
    const hz=start+i/perHz;
    let re=0,im=0;
    for(let n=0;n<count;n++){
      const theta=tau*n*hz/1000;
      re+=values[n]*Math.cos(theta);
      im-=values[n]*Math.sin(theta);
    }
    return {hz,level:2*Math.hypot(re,im)/weight};
  });
  return {curve,weight};
}

export function WindowSpectrumLab() {
  const [mode,setMode]=useState(0);
  const [hann,setHann]=useState(false);
  const [cosine,setCosine]=useState(false);
  const [hz,inspect]=useState(50);
  const {count,size}=modes[mode];
  const {curve,weight}=useMemo(()=>localSpectrum(count,hann,cosine),[count,hann,cosine]);
  const spacing=1000/size;
  const bins=curve.filter((_,i)=>i%(perHz*spacing)===0);
  const current=curve[(hz-start)*perHz];
  const bin=hz/spacing;
  const readout=current.level.toFixed(4);
  return <section className="svd-lab vector-lab" aria-labelledby="window-spectrum-title">
    <div className="svd-lab-head">
      <h3 id="window-spectrum-title">50.5 Hz 信号的峰形与格点</h3>
      <p>每秒采 1000 点。细线按更密的频率计算同一段记录的幅度，圆点是所选变换的格点，空心圈标出正在核对的一格。读数都按实际窗权重之和换算。</p>
    </div>
    <div className="vector-presets" role="group" aria-label="记录与补零方式">
      {modes.map((m,i)=><button type="button" key={m.name} className={i===mode?'active':''} aria-pressed={mode===i}
        onClick={()=>{setMode(i);inspect(i===0?50:50.5);}}>{m.name}</button>)}
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 400 266" role="img" aria-label={modes[mode].name+'，'+(cosine?'余弦起步':'正弦起步')+'，'+(hann?'汉恩窗':'矩形窗')+'，'+hz+' Hz 的单边读数为 '+readout}>
          <text x="13" y="21" fontSize="16" fill="currentColor">单边读数</text>
          {[0,0.25,0.5,0.75,1].map(v=><g key={v}>
            <line x1={px(start)} x2={px(end)} y1={py(v)} y2={py(v)} stroke="var(--line-strong)"/>
            <text x="42" y={py(v)+5} fontSize="15" textAnchor="end" fill="currentColor">{v}</text>
          </g>)}
          {[46,48,50,51,53,55].map(f=><text key={f} x={px(f)} y="235" fontSize="16" fill="currentColor" textAnchor="middle">{f}</text>)}
          <text x="382" y="257" fontSize="16" fill="currentColor" textAnchor="end">频率（Hz）</text>
          <path d={'M'+px(50.5)+' 33 V212'} stroke="var(--muted)" strokeDasharray="4 3"/>
          <polyline fill="none" stroke="var(--green)" strokeWidth="2" points={curve.map(v=>px(v.hz)+','+py(v.level)).join(' ')}/>
          {bins.map(pt=><circle key={pt.hz} cx={px(pt.hz)} cy={py(pt.level)} r="3.4" fill="var(--ink)"/>)}
          <circle cx={px(hz)} cy={py(current.level)} r="7" fill="none" stroke="var(--orange)" strokeWidth="2.5"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="观察窗">
          {[false,true].map(useHann=><button type="button" key={String(useHann)} className={hann===useHann?'active':''}
            aria-pressed={hann===useHann} onClick={()=>setHann(useHann)}>{useHann?'汉恩窗':'矩形窗'}</button>)}
        </div>
        <div className="vector-presets" role="group" aria-label="信号起点">
          {[false,true].map(useCosine=><button type="button" key={String(useCosine)} className={cosine===useCosine?'active':''}
            aria-pressed={cosine===useCosine} onClick={()=>setCosine(useCosine)}>{useCosine?'余弦起步':'正弦起步'}</button>)}
        </div>
        <div className="vector-controls">
          <label>核对频率 <b>{hz} Hz</b>
            <input type="range" min={start} max={end} step={spacing} value={hz} aria-valuetext={hz+' Hz'} onChange={e=>inspect(Number(e.target.value))}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>格距（Hz）</dt><dd>{spacing}</dd></div>
          <div><dt>频率编号 k</dt><dd>{bin}</dd></div>
          <div><dt>窗权重之和</dt><dd>{Number(weight.toFixed(1))}</dd></div>
          <div><dt>单边读数</dt><dd>{readout}</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">
          按余弦写，输入波的初相位为 {cosine?'0，首个样本是 1':'−π/2，首个样本是 0'}。
          {mode===0 && <>50、51 Hz 两格分别读到 {curve[(50-start)*perHz].level.toFixed(4)} 和 {curve[(51-start)*perHz].level.toFixed(4)}。</>}
        </p>
        <p className="svd-note">实测 {count} 点，变换 {size} 点。{mode===1?'新增的零不参与振幅的分母。':mode===2?'两秒覆盖了 101 个完整周期。':'50.5 Hz 落在第 50 格和第 51 格之间。'}</p>
        <p className="svd-note" aria-live="polite">
          {hann ? '汉恩窗会把峰顶附近的隆起展宽。' : '用矩形窗比较峰顶旁边的同一处。'}
          不管空心圈停在哪里，50 Hz 都读到 {curve[(50-start)*perHz].level.toFixed(4)}。
          {!hann && (mode===2 ? '多录一秒，两种转动的相位差累积成一整圈，在这里抵消。' : '把同一秒的记录补零，50 Hz 处的读数保持不变。')}
        </p>

      </div>
    </div>
  </section>;
}
