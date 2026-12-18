import { useId, useState } from 'react';
import './MathExperiment.css';
import './RulerMotionLab.css';

const modes = [
  { label: '平移和转动', shift: 1, degrees: 30 },
  { label: '只平移', shift: 1, degrees: 0 },
  { label: '只转动', shift: 0, degrees: 30 },
];
const cm = (value: number) => {
  const dx = +value.toFixed(2);
  return dx === 0 ? '左右没动' : (dx > 0 ? '向右 ' : '向左 ') + Math.abs(dx) + ' cm';
};
const scale = 23;
const origin = 184;
const half = 6;
const ticks = Array.from({length: half * 20 + 1}, (_, i) => i);

export function RulerMotionLab() {
  const [shift, setShift] = useState(1);
  const [degrees, setDegrees] = useState(30);
  const [reveal, setReveal] = useState(false);
  const grid = useId();
  const angle = degrees * Math.PI / 180;
  const spread = half * Math.sin(angle);
  const rise = scale * half * Math.cos(angle);
  const top = shift - spread;
  const bottom = shift + spread;
  const midX = origin + shift * scale;
  const endX = (dx:number) => origin + dx * scale;
  const description = '上端' + cm(top) + '，下端' + cm(bottom) + (reveal ? '，中点' + cm(shift) : '');
  function preset(i: number) {
    setShift(modes[i].shift);
    setDegrees(modes[i].degrees);
  }
  return <section className="svd-lab math-experiment use-plot-colors ruler-motion" aria-labelledby="ruler-motion-title">
    <div className="svd-lab-head">
      <h3 id="ruler-motion-title">直尺两端的移动</h3>
      <p>从上方看，虚线是尺子原来的位置。每格 1 厘米，只数左右方向的格子。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 368 368" role="img" aria-label={description}>
          <defs>
            <pattern id={grid} width={scale} height={scale} patternUnits="userSpaceOnUse">
              <path d="M23 0H0V23" stroke="var(--line)" strokeWidth="1.4" fill="none"/>
            </pattern>
          </defs>
          <rect x="1" y="1" width="366" height="366" fill={'url(#'+grid+')'} rx="10"/>
          <rect x="169" y="46" width="30" height="276" rx="2" fill="var(--muted)" fillOpacity=".07"
            stroke="var(--muted)" strokeDasharray="5 4" strokeWidth="1.4"/>
          <path d="M184 23V345" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="3 4"/>
          <g transform={'translate('+midX+' 184) rotate('+(-degrees)+')'}>
            <rect x="-15" y="-138" width="30" height="276" rx="2.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5"/>
            <rect x="-14" y="-137" width="28" height="274" fill="var(--blue)" opacity=".1"/>
            {ticks.map(i=><path key={i} d={'M-14 '+(i*scale/10-138)+'h'+(i%10===0?10:i%5===0?7:4)}
              stroke="var(--ink)" opacity={i%10===0?1:.6} strokeWidth={i%10===0?1.3:.8}/>)}
            <path d="M9 -127V127" stroke="var(--blue)" strokeWidth="3" opacity=".48"/>
          </g>
          {[top,bottom].map((dx,i)=>{
            const x=endX(dx), y=i===0?origin-rise:origin+rise;
            const rail=i===0?30:338;
            const color=i===0?'var(--orange)':'var(--blue)';
            const head=Math.sign(dx)*Math.min(6,Math.abs(dx)*12);
            return <g key={i}>
              <path d={'M'+x+' '+y+'V'+rail} fill="none" stroke={color} strokeDasharray="3 3" strokeWidth="1.3"/>
              <path d={'M184 '+(rail-5)+'v10m0 -5H'+x} stroke={color} strokeWidth="2" fill="none"/>
              {Math.abs(dx)>.05 && <path d={'M'+(x-head)+' '+(rail-4)+'l'+head+' 4 '+(-head)+' 4'} stroke={color} strokeWidth="2" fill="none"/>}
              {i===0 ? <circle cx={x} cy={y} r="6.5" fill={color} stroke="var(--paper)" strokeWidth="1.5"/> :
                <rect x={x-6} y={y-6} width="12" height="12" rx="1" fill={color} stroke="var(--paper)" strokeWidth="1.5"/>}
              <text x="184" y={i===0?19:360} textAnchor="middle" fontSize="16" fill="var(--ink)" paintOrder="stroke"
                stroke="var(--bg)" strokeWidth="4">{i===0?'上端':'下端'} · {cm(dx)}</text>
            </g>;
          })}
          {reveal && <g>
            <circle cx="184" cy="184" r="5" fill="var(--paper)" stroke="var(--green)" strokeWidth="2"/>
            <path d={'M184 184H'+midX} stroke="var(--green)" strokeWidth="3"/>
            <circle cx={midX} cy="184" r="6.5" fill="var(--green)" stroke="var(--paper)" strokeWidth="1.5"/>
            <path d={'M'+midX+' 184H'+(midX+32)} stroke="var(--green)" strokeWidth="1.5"/>
            <text x={midX+36} y="190" fill="var(--ink)" stroke="var(--bg)" paintOrder="stroke" strokeWidth="5">中点</text>
          </g>}
        </svg>
      </div>
      <div className="experiment-controls">
        <div className="experiment-options" role="group" aria-label="比较直尺的三种移动">
          {modes.map(({label,shift:x,degrees:a},i)=><button key={label} type="button"
            aria-pressed={x===shift && a===degrees} onClick={()=>preset(i)}>{label}</button>)}
        </div>
        <div className="experiment-values" role="status" aria-atomic="true">
          <div>上端<b data-top>{cm(top)}</b></div>
          <div>下端<b data-bottom>{cm(bottom)}</b></div>
          <div>中点{reveal ? <b data-middle>{cm(shift)}</b> : <span>向左、向右，还是没动？</span>}</div>
        </div>
        <button type="button" className="ruler-reveal" aria-expanded={reveal}
          onClick={()=>setReveal(!reveal)}>{reveal?'隐藏中点':'标出中点'}</button>
        {reveal && <div className="ruler-adjust">
          <label>中点平移 <b>{cm(shift)}</b>
            <input type="range" min="-2" max="2" step=".5" aria-label="中点平移" aria-valuetext={cm(shift)}
              value={shift} onChange={e=>setShift(e.currentTarget.valueAsNumber)} />
          </label>
          <label>绕中点转动 <b>{degrees===0?'不转':(degrees>0?'逆时针 ':'顺时针 ')+Math.abs(degrees)+'°'}</b>
            <input type="range" min="-45" max="45" step="5" aria-label="绕中点转动的角度" value={degrees}
              onChange={e=>setDegrees(e.currentTarget.valueAsNumber)} />
          </label>
        </div>}
      </div>
    </div>
  </section>;
}
