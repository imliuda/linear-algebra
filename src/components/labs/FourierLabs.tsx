import { useState } from 'react';

const tau = 2 * Math.PI;
const decimal = (value: number) => String(Number(value.toFixed(4))).replace('-', '−');
const complexPoint = (x: number, y: number) => '(' + decimal(x) + ', ' + decimal(y) + ')';
const samples = [2, 3, 2, 1];

export function FourierSumLab() {
  const [delay, setDelay] = useState(0);
  const [bin, setBin] = useState(1);
  const input = samples.map((_, n) => samples[(n + 4 - delay) % 4]);
  const sums = [[0, 0]];
  input.forEach((value, n) => {
    const phase = -tau * bin * n / 4;
    sums.push([sums[n][0] + value * Math.cos(phase) / 2, sums[n][1] + value * Math.sin(phase) / 2]);
  });
  const [real, imaginary] = sums[4];
  const left = (x: number) => 123 + 54 * x;
  const top = (y: number) => 131 - 54 * y;
  return <section className="svd-lab vector-lab" aria-labelledby="fourier-sum-title">
    <div className="svd-lab-head"><h3 id="fourier-sum-title">四个样本合成一个复坐标</h3>
      <p>每个样本除以 2，再沿所选频率的反方向旋转相应角度。从原点开始首尾相接，空心圆是四项的和。每格为 1。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 390 264" role="img" aria-label={'频点 ' + bin + ' 四项相加得到 ' + complexPoint(real, imaginary)}>
        {[-2,-1,0,1,2,3,4].map(n => <line key={n} x1={left(n)} x2={left(n)} y1="15" y2="246" stroke={n === 0 ? 'var(--ink)' : 'var(--line)'}/>)}
        {[-2,-1,0,1,2].map(n => <line key={n} x1="14" x2="371" y1={top(n)} y2={top(n)} stroke={n === 0 ? 'var(--ink)' : 'var(--line)'}/>)}
        <text x="135" y="20" fontSize="16" fill="var(--ink)">虚部</text><text x="348" y="154" fontSize="16" fill="var(--ink)">实部</text>
        <polyline points={sums.map(([x,y]) => left(x) + ',' + top(y)).join(' ')} stroke="var(--green)" strokeWidth="3" fill="none"/>
        {sums.map(([x,y],i) => <circle key={i} cx={left(x)} cy={top(y)} r="3" fill="var(--green)"/>)}
        <circle cx={left(real)} cy={top(imaginary)} r="7" fill="none" stroke="var(--orange)" strokeWidth="2.5"/>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="测量频率">
        {[0,1,2,3].map(k => <button type="button" key={k} aria-pressed={k===bin} className={k===bin?'active':''} onClick={() => setBin(k)}>k = {k}</button>)}
      </div>
      <div className="vector-controls"><label>循环右移 <b>{delay} 格</b><input type="range" min="0" max="3" step="1" value={delay} onChange={e => setDelay(Number(e.target.value))}/></label></div>
      <dl className="svd-readout signal-values" aria-live="polite">
        <div><dt>四个样本</dt><dd>({input.join(', ')})</dd></div>
        <div><dt>系数 (实部, 虚部)</dt><dd>{complexPoint(real,imaginary)}</dd></div>
        <div><dt>系数的模</dt><dd>{decimal(Math.hypot(real,imaginary))}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">直接求和的 X{['₀','₁','₂','₃'][bin]} 为 {complexPoint(2*real,2*imaginary)}。{bin===0?'平均值为 2。':bin===2?'交替项为零，没有确定的相位。':'合并第 1、3 格得到的振幅为 1。'}</p>
    </div></div>
  </section>;
}

const scenarios = [
  { name: '两个余弦', first: (t: number) => Math.cos(tau*2*t), second: (t: number) => Math.cos(tau*6*t), description: '实线为 2 Hz 余弦，虚线为 6 Hz 余弦。' },
  { name: '两个正弦', first: (t: number) => Math.sin(tau*2*t), second: (t: number) => Math.sin(tau*6*t), description: '实线为 2 Hz 正弦，虚线为 6 Hz 正弦，两者起始相位相同。' },
  { name: '正弦与静音', first: (_t: number) => 0, second: (t: number) => Math.sin(tau*4*t), description: '实线表示始终为零，虚线为 4 Hz 正弦。' },
];

export function AliasingLab() {
  const [scenario, setScenario] = useState(0);
  const [rate, setRate] = useState(8);
  const [showCurves, setShowCurves] = useState(true);
  const { first, second, description } = scenarios[scenario];
  const times = Array.from({length: rate + 1}, (_, n) => n / rate);
  const difference = Math.max(...times.map(t => Math.abs(first(t)-second(t))));
  const mismatch = times.findIndex(t => Math.abs(first(t)-second(t)) > 1e-10);
  const left = (t: number) => 41 + 350*t;
  const top = (v: number) => 108 - 70*v;
  const curve = (fn: (t: number) => number) => Array.from({length: 241}, (_, n) => left(n/240) + ',' + top(fn(n/240))).join(' ');
  return <section className="svd-lab vector-lab" aria-labelledby="aliasing-title">
    <div className="svd-lab-head"><h3 id="aliasing-title">连续曲线与等间隔采样点</h3>
      <p>{description} 实心点和空心圈分别标记两者在相同时刻的采样值，图中包含一秒处的端点。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 418 218" role="img" aria-label={description + ' 采样率 ' + rate + ' Hz，两组样本的最大绝对差为 ' + decimal(difference)}>
        {[-1,0,1].map(v => <g key={v}><line x1={left(0)} x2={left(1)} y1={top(v)} y2={top(v)} stroke="var(--line-strong)"/>
          <text x="30" y={top(v)+4} fontSize="16" textAnchor="end" fill="var(--ink)">{v}</text></g>)}
        <text x="12" y="18" fontSize="16" fill="var(--ink)">读数</text>
        {[0,0.25,0.5,0.75,1].map(t => <text key={t} x={left(t)} y="204" textAnchor="middle" fontSize="16" fill="var(--ink)">{t} s</text>)}
        {showCurves && <g fill="none" strokeWidth="1.8"><polyline points={curve(first)} stroke="var(--green)"/>
          <polyline points={curve(second)} stroke="var(--orange)" strokeDasharray="5 3"/></g>}
        {times.map((t,n) => <g key={n}><circle cx={left(t)} cy={top(first(t))} r="3.2" fill="var(--green)"/>
          <circle cx={left(t)} cy={top(second(t))} r="5.5" stroke="var(--orange)" strokeWidth="2" fill="none"/></g>)}
      </svg></div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="波形">{scenarios.map((s,i) => <button type="button" key={s.name} aria-pressed={i===scenario} className={i===scenario?'active':''} onClick={() => setScenario(i)}>{s.name}</button>)}</div>
      <div className="vector-presets" role="group" aria-label="采样率">{[8,16].map(hz => <button type="button" key={hz} aria-pressed={hz===rate} className={hz===rate?'active':''} onClick={() => setRate(hz)}>{hz} Hz</button>)}</div>
      <label><input type="checkbox" checked={showCurves} onChange={e => setShowCurves(e.target.checked)}/> 显示连续曲线</label>
      <dl className="svd-readout signal-values" aria-live="polite">
        <div><dt>第一个采样间隔后，两条曲线的读数</dt><dd>{complexPoint(first(1/rate),second(1/rate))}</dd></div>
        <div><dt>样本之间的最大绝对差</dt><dd>{decimal(difference)}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">
        {mismatch < 0
          ? '所有采样点都重合。照这个节奏再录一秒，记录也只会重复。改为 16 Hz，检查原来头两个点的正中间。'
          : <>第一次能分清两条曲线是在 {mismatch}/{rate} 秒。两条曲线的读数分别为 {decimal(first(times[mismatch]))} 和 {decimal(second(times[mismatch]))}。
            {scenario===1 && rate===8 && '两支正弦都从零向上起步。如果允许改变初相位，还需另作判断。'}</>}
      </p>
    </div></div>
  </section>;
}
