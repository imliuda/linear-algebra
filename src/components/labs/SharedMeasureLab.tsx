import { useId, useState } from 'react';

const modes = [
  {label:'只改方板',da:1,db:0},
  {label:'只改长板',da:0,db:1},
  {label:'同向联动',da:1,db:1},
  {label:'反向联动',da:1,db:-1},
];
const fmt = (v: number) => String(+v.toFixed(5)).replace('-', '−');

export function SharedMeasureLab() {
  const [mode, select] = useState(2);
  const [t, change] = useState(0.1);
  const {da,db} = modes[mode];
  const a=2+da*t, b=2+db*t;
  const slope=4*da+6*db;
  const actual=a*a+6*b-16;
  const independent=mode<2;
  const arrow=useId();
  return <section className="svd-lab vector-lab" aria-labelledby="shared-measure-title">
    <div className="svd-lab-head"><h3 id="shared-measure-title">尺寸相同，连接方式不同</h3>
      <p>方板边长 a 与长板高度 b 从 2 米起步。长板宽 3 米，单价为方板的两倍。箭头旁标的是起点的局部变化率，虚线表示本次未改的尺寸。</p></div>
    <div className="vector-presets" role="group" aria-label="尺寸之间的关系">{modes.map(({label},i)=>
      <button type="button" key={label} aria-pressed={i===mode} className={i===mode?'active':''} onClick={()=>select(i)}>{label}</button>)}</div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 244" role="img" aria-label={modes[mode].label+'，经方板的价格斜率为 '+fmt(4*da)+'，经长板为 '+fmt(6*db)+'，总斜率为 '+fmt(slope)}>
          <defs><marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--ink)"/></marker></defs>
          {independent?[0,1].map(i=><g key={i}>
            <rect x="15" y={34+i*110} width="67" height="46" rx="7" fill="var(--paper)" stroke="var(--ink)"/>
            <text x="48" y={63+i*110} textAnchor="middle" fontSize="16" fill="var(--ink)">{i===mode?'加 t':'固定'}</text>
          </g>):<g>
            <rect x="15" y="89" width="67" height="46" rx="7" fill="var(--paper)" stroke="var(--ink)"/>
            <text x="48" y="118" textAnchor="middle" fontSize="16" fill="var(--ink)">改动 t</text>
          </g>}
          {[da,db].map((v,i)=>{
            const y=57+i*110;
            const ink=v===0?'var(--muted)':v<0?'var(--orange)':'var(--green)';
            return <g key={i}>
              <path d={'M82 '+(independent?y:112)+' L161 '+y} stroke={ink} strokeWidth="2" strokeDasharray={v?undefined:'4 4'} markerEnd={'url(#'+arrow+')'}/>
              <text x="120" y={independent?y-10:i?163:45} textAnchor="middle" fontSize="16" fill="var(--ink)">{fmt(v)}</text>
              <rect x="163" y={y-23} width="88" height="46" rx="7" fill="var(--paper)" stroke={ink} strokeWidth="2"/>
              <text x="207" y={y+6} textAnchor="middle" fontSize="16" fill="var(--ink)">{i?'高度 b':'边长 a'}</text>
              <path d={'M251 '+y+' L332 112'} stroke={ink} strokeWidth="2" strokeDasharray={v?undefined:'4 4'} markerEnd={'url(#'+arrow+')'}/>
              <text x="294" y={i?163:45} textAnchor="middle" fontSize="16" fill="var(--ink)">{i?6:4}</text>
            </g>;
          })}
          <rect x="334" y="89" width="70" height="46" rx="7" fill="var(--ink)"/>
          <text x="369" y="118" textAnchor="middle" fontSize="16" fill="var(--paper)">总价</text>
          <text x="210" y="225" textAnchor="middle" fontSize="16" fill="var(--ink)">起点斜率　{fmt(4*da)} + ({fmt(6*db)}) = {fmt(slope)} 元/米</text>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls"><label>改动 t = {fmt(t)} 米<input type="range" min="-0.2" max="0.2" step="0.01" value={t} onChange={e=>change(Number(e.target.value))}/></label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>新边长 a（米）</dt><dd>{fmt(a)}</dd></div><div><dt>新高度 b（米）</dt><dd>{fmt(b)}</dd></div>
          <div><dt>一阶增费（元）</dt><dd>{fmt(slope*t)}</dd></div><div><dt>实际增费（元）</dt><dd>{fmt(actual)}</dd></div>
        </dl>
        <p className="svd-note">{mode===3?'加长方板的同时降低长板。两条路径对总价的影响方向相反。':independent?'两个尺寸各有自己的输入。一次只动一个，读到的是相应的偏导。':'同一份改动走了两条路，两份贡献都记在 t 上。'}</p>
      </div>
    </div>
  </section>;
}
