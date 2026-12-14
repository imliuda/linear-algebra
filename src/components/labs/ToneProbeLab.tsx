import { useState } from 'react';

const phases = Array.from({ length: 8 }, (_, n) => 2 * Math.PI * n / 8);
const settings = ['两个音都开', '只开低音', '只开高音'];
const fmt = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');
const views = ['麦克风读数', '乘余弦刻度', '乘正弦刻度'] as const;
const px = (n: number) => 40 + 46 * n;
const py = (v: number) => 115 - 52 * v;

export function ToneProbeLab() {
  const [delay, setDelay] = useState(0);
  const [source, setSource] = useState(0);
  const [view, setView] = useState<(typeof views)[number]>('麦克风读数');
  const values = phases.map(t => (source === 2 ? 0 : Math.cos(t - phases[delay])) +
    (source === 1 ? 0 : 0.5 * Math.cos(3 * t)));
  const cosine = values.reduce((sum, value, n) => sum + value * Math.cos(phases[n]), 0) / 4;
  const sine = values.reduce((sum, value, n) => sum + value * Math.sin(phases[n]), 0) / 4;
  const plotted = values.map((value, n) => {
    if (view === '乘余弦刻度') return value * Math.cos(phases[n]);
    if (view === '乘正弦刻度') return value * Math.sin(phases[n]);
    return value;
  });
  return <section className="svd-lab vector-lab" aria-labelledby="tone-probe-title">
    <div className="svd-lab-head"><h3 id="tone-probe-title">八个样本中的余弦和正弦读数</h3>
      <p>八个点覆盖低音的一周期，高音在同一段时间内转三圈。试着把低音推迟两格，再关掉低音，比较两次测量。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 235" role="img" aria-label={view + '，八个值为 ' + plotted.map(fmt).join('，')}>
        {[-1,0,1].map(v => <g key={v}><line x1="38" x2="374" y1={py(v)} y2={py(v)} stroke={v === 0 ? 'var(--ink)' : 'var(--line)'}/>
          <text x="29" y={py(v)+4} textAnchor="end" fill="var(--ink)" fontSize="16">{v}</text></g>)}
        {plotted.map((v, n) => <g key={n}>
          <line x1={px(n)} x2={px(n)} y1={py(0)} y2={py(v)} stroke="var(--green)" strokeWidth="3"/>
          <circle cx={px(n)} cy={py(v)} r="4" fill="var(--green)"/>
          <text x={px(n)} y="215" textAnchor="middle" fill="var(--ink)" fontSize="16">{n}</text>
        </g>)}
        <text x="10" y="19" fontSize="16" fill="var(--ink)">{view}</text>
      </svg>
      <div className="vector-presets" role="group" aria-label="图上显示的八项">
        {views.map(label => <button type="button" key={label} aria-pressed={view === label}
          className={view === label ? 'active' : ''} onClick={()=>setView(label)}>{label}</button>)}
      </div>
      {view !== '麦克风读数' && <p className="svd-note">八项之和 {fmt(plotted.reduce((a,b)=>a+b,0))}，除以 4 得到这把尺的读数。</p>}
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="声源">
        {settings.map((label, i) => <button type="button" key={label} aria-pressed={i === source}
          className={i === source ? 'active' : ''} onClick={() => setSource(i)}>{label}</button>)}
      </div>
      <div className="vector-controls"><label>低音推迟的采样格数 <b>{delay}</b><input type="range" min="0" max="7" step="1" value={delay}
        disabled={source === 2} onChange={e=>setDelay(Number(e.target.value))}/></label></div>
      <dl className="svd-readout tone-values" aria-live="polite">
        <div><dt>余弦尺读数</dt><dd>{fmt(cosine)}</dd></div>
        <div><dt>正弦尺读数</dt><dd>{fmt(sine)}</dd></div>
        <div><dt>两把尺合出的低音振幅</dt><dd>{fmt(Math.hypot(cosine, sine))}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">{source===2?'两项读数同时为零，低音振幅为零。':
        '低音的波峰在第 '+delay+' 格。两项读数的平方和为 '+fmt(cosine*cosine+sine*sine)+'，取平方根得到振幅。'}</p>
    </div></div>
  </section>;
}
