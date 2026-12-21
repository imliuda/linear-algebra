import { useState } from 'react';

function fmt(x: number, digits = 3) {
  if (!Number.isFinite(x)) return '∞';
  const v = Math.abs(x) < 1e-12 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

export function CancellationLab() {
  const [digits, setDigits] = useState(6);
  const h = 1e-6;
  // For this fixed h and 4–9 digits, none of the exact results is at a rounding tie.
  const round = (x: number) => Number(x.toPrecision(digits));
  const sum = round(1 + h);
  const root = round(Math.sqrt(sum));
  const denominator = round(root + 1);
  const direct = round(root - 1);
  const stable = round(h / denominator);
  const show = (x: number) => x ? x.toPrecision(digits).replace('e-', 'e−') : '0';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="cancellation-title">
      <div className="svd-lab-head">
        <h3 id="cancellation-title">逐步舍入的十进制计算器</h3>
        <p>固定 h = 0.000001。两个算法共用同一次开方，逐步保留指定的有效数字。</p>
      </div>
      <div className="vector-controls">
        <label>有效数字 <b>{digits} 位</b>
          <input type="range" min="4" max="9" step="1" value={digits} onChange={e => setDigits(Number(e.target.value))} />
        </label>
      </div>
      <div aria-live="polite">
        <dl className="svd-readout cancellation-values">
          <div><dt>① 加上 1</dt><dd>{show(sum)}</dd></div>
          <div><dt>② 开平方</dt><dd>{show(root)}</dd></div>
          <div><dt>直接减去 1</dt><dd>{show(direct)}</dd></div>
          <div><dt>用 h 除以根号与 1 的和</dt><dd>{show(stable)}</dd></div>
        </dl>
        <p className="svd-note">{sum === 1 ? '加法已把增量舍去。' : root === 1 ? '加法保住了增量，开方后它才消失。' : '开方后仍能分辨增量，直接相减也能得到正数。'}
          用原增量作分子时，分母为 {show(denominator)}。数值末尾的 e−7 表示乘以 10 的负七次方。</p>
      </div>
    </section>
  );
}

export function RidgeLab() {
  const [s, setS] = useState(0.001);
  const [noise, setNoise] = useState(0.001);
  const [penaltyRatio, setPenaltyRatio] = useState(1);
  const lambda = penaltyRatio * s * s;
  const directGain = 1 / s;
  const ridgeGain = s / (s * s + lambda);

  const xTrue = [1, 1];
  const y = [xTrue[0], s * xTrue[1] + noise];
  const xDirect = [y[0], directGain * y[1]];
  const xRidge = [y[0] / (1 + lambda), ridgeGain * y[1]];

  const err = (x: number[]) => Math.hypot(x[0] - xTrue[0], x[1] - xTrue[1]);
  const eDirect = err(xDirect);
  const eRidge = err(xRidge);
  const maxErr = Math.max(eDirect, eRidge, 1);
  const bar = (v: number) => Math.min(1, v / maxErr) * 288;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="ridge-lab-title">
      <div className="svd-lab-head">
        <h3 id="ridge-lab-title">直接反演与岭估计</h3>
        <p>模拟测量标准件，已知它向右、向上各移动 1 毫米。第二路把竖直位移乘以 s，再加上噪声。位移、读数和误差都以毫米计。先把噪声从 +0.001 调到 0，再调到 −0.001，比较两种方法离真值有多远。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 320 196" role="img" aria-label={`欧氏误差，直接反演 ${fmt(eDirect, 6)}，岭估计 ${fmt(eRidge, 6)}`}>
            {[eDirect, eRidge].map((error, i) => (
              <g key={i} transform={`translate(16 ${i * 76 + 8})`}>
                <text y="22" fill="currentColor" fontSize="16">{i ? '岭估计' : '直接反演'}</text>
                <text x="288" y="22" fill="currentColor" fontSize="16" textAnchor="end">{fmt(error,6)}</text>
                <rect y="35" width="288" height="21" rx="3" fill="var(--line)" />
                <rect y="35" width={bar(error)} height="21" rx="3" fill={i ? 'var(--green)' : 'var(--orange)'} />
              </g>
            ))}
            <text x="16" y="180" fontSize="15" fill="currentColor">欧氏误差，满格为 {fmt(maxErr, 4)} 毫米</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>竖直探头倍率 s（第二奇异值）<b>{fmt(s)}</b>
              <input type="range" min="0.001" max="0.1" step="0.001" value={s} onChange={(e) => setS(Number(e.target.value))} />
            </label>
            <label>读数噪声（毫米） <b>{fmt(noise)}</b>
              <input type="range" min="-0.01" max="0.01" step="0.001" value={noise} onChange={(e) => setNoise(Number(e.target.value))} />
            </label>
            <label>惩罚强度 λ/s² <b>{fmt(penaltyRatio)}</b>
              <input type="range" min="0" max="4" step="0.25" value={penaltyRatio} onChange={(e) => setPenaltyRatio(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>第二路实测读数</dt><dd>{fmt(y[1])}</dd></div>
            <div><dt>岭参数 λ</dt><dd>{fmt(lambda, 8)}</dd></div>
            <div><dt>直接解</dt><dd>({fmt(xDirect[0], 2)}, {fmt(xDirect[1], 2)})</dd></div>
            <div><dt>岭解</dt><dd>({fmt(xRidge[0], 6)}, {fmt(xRidge[1], 2)})</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">
            竖直探头把位移乘以 {fmt(s)}。还原同一读数时，直接反演乘 {fmt(directGain)}，岭估计乘 {fmt(ridgeGain)}。
            {penaltyRatio === 0 ? '惩罚为零，两种解重合。'
              : penaltyRatio === 1 ? 'λ = s²，第二路反演增益减半，第一路也有轻微收缩。' : '只调惩罚强度，探头读数不变。'}
            {penaltyRatio > 0 && <>竖向偏差由两项相加得到。收缩造成 {fmt(ridgeGain * s - 1, 5)} 毫米，噪声贡献 {fmt(ridgeGain * noise, 5)} 毫米，合计 {fmt(xRidge[1] - 1, 5)} 毫米。</>}
            {Math.abs(noise) > 0.001 && '这次模拟的噪声已超出开头的误差范围（±0.001 毫米）。'}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ConditionLab() {
  const [s, setS] = useState(0.001);
  const [angle, setAngle] = useState(0);
  const radians = angle * Math.PI / 180;
  const dx = 0.001 * Math.cos(radians);
  const dy = 0.001 * Math.sin(radians) / s;
  const gain = Math.hypot(dx, dy) / 0.001;
  const maxGain = 1 / s;
  // At each angle the vertical axis measures length gain, from zero to 1/s.
  const xAt = (degree: number) => 55 + degree * 3.6;
  const yAt = (degree: number) => {
    const a = degree * Math.PI / 180;
    return 172 - 132 * Math.hypot(s * Math.cos(a), Math.sin(a));
  };
  const curve = Array.from({ length: 91 }, (_, degree) => xAt(degree) + ',' + yAt(degree)).join(' ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="condition-lab-title">
      <div className="svd-lab-head">
        <h3 id="condition-lab-title">读数误差的方向与反演增益</h3>
        <p>第一路报告水平位移，第二路报告竖直位移的 s 倍。读数误差的长度固定为 0.001 毫米。试着把误差从第一路转到第二路。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 440 218" role="img" aria-label={'反演绝对误差放大倍数随噪声方向的变化，当前为 ' + fmt(gain) + ' 倍'}>
            <text x="13" y="19" fill="var(--ink)" fontSize="17">位移误差长度 / 读数误差长度</text>
            <path d="M55 40V172H379" fill="none" stroke="var(--line-strong)" />
            <path d="M55 40H379" stroke="var(--line-strong)" strokeDasharray="4 4" />
            <g fill="var(--ink)" fontSize="17">
              <text x="50" y="44" textAnchor="end">{fmt(maxGain, 1)}</text>
              <text x="48" y="175" textAnchor="end">0</text>
              <text x="55" y="198">0° 第一路</text>
              <text x="379" y="198" textAnchor="end">90° 第二路</text>
            </g>
            <polyline points={curve} fill="none" stroke="var(--green)" strokeWidth="2.5" />
            <circle cx={xAt(angle)} cy={yAt(angle)} r="5" fill="var(--orange)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>第二奇异值 s <b>{fmt(s)}</b>
              <input type="range" min="0.001" max="1" step="0.001" value={s} onChange={(e) => setS(Number(e.target.value))} />
            </label>
            <label>噪声方向 <b>{angle}°</b>
              <input type="range" min="0" max="90" step="1" value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {[0.001, 0.01, 0.1, 1].map(v => <button key={v} type="button" aria-pressed={s === v} className={s === v ? 'active' : ''} onClick={() => setS(v)}>s = {v}</button>)}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>条件数</dt><dd>{fmt(maxGain, 1)}</dd></div>
            <div><dt>位移误差（横、竖，毫米）</dt><dd>({fmt(dx, 5)}, {fmt(dy, 5)})</dd></div>
            <div><dt>本次绝对误差放大倍数</dt><dd>{fmt(gain, 2)}</dd></div>
          </dl>
          <p className="svd-note">曲线顶端的刻度是 1/s。本例的最大奇异值恰为 1，所以最大绝对放大倍数与条件数数值相同。</p>
        </div>
      </div>
    </section>
  );
}

export function ProbeBudgetLab() {
  const [angle, setAngle] = useState(22);
  const [three, setThree] = useState(false);
  const [shifted, setShifted] = useState(true);
  const rad = (three ? 45 : angle) * Math.PI / 180;
  const minRate = three ? 1 : Math.SQRT2 * Math.sin(rad / 2);
  const tiltGain = three ? 0.5 : 1 / Math.sin(rad);
  const angleBound = 10 * Math.PI / 1800;
  const base = (0.01 + 0.003) / minRate + 0.002 + 0.0001;
  const general = base + angleBound / minRate;
  const specific = base + angleBound * tiltGain;
  const witness = 0.01 / minRate;
  // Second probe tilted by 0.1°, with opposing readout errors, as constructed in A5.6.7.
  const probeY = (10 * Math.sin(Math.PI / 1800) + 0.013 * (1 + Math.cos(rad)) / Math.SQRT2) / Math.sin(rad);
  const trialY = probeY + (shifted ? 0.002 : 0);
  const verdict = specific <= 0.1 ? '逐路估计可保证达标' :
    witness > 0.1 ? '仅噪声就能构造超限反例' : '上界仍超限，尚不足以判定';
  const probes = three ? [0,rad,Math.PI/2] : [0,rad];
  return (
    <section className="svd-lab vector-lab" aria-labelledby="probe-budget-title">
      <div className="svd-lab-head">
        <h3 id="probe-budget-title">两种角度误差上界</h3>
        <p>仅第二只探头可能装偏。观察夹角从 21° 增至 22° 时，哪一项上界先低于 0.1 mm。</p>
      </div>
      <div className="vector-presets">
        {[2,21,22,26,90].map(a => <button type="button" key={a} aria-pressed={!three && angle===a}
          className={!three && angle===a ? 'active' : ''} onClick={()=>{ setAngle(a); setThree(false); }}>{a}°</button>)}
        <button type="button" className={three ? 'active' : ''} aria-pressed={three} onClick={()=>setThree(true)}>三探头</button>
      </div>
      <div className="svd-lab-grid budget-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 316 252" role="img" aria-label={three ? '水平、斜向和竖直三只探头，斜向有安装误差' : `两探头夹角为 ${angle} 度，第二只可能装偏`}>
            <path d="M31 24V215H282" fill="none" stroke="var(--line-strong)" />
            <path d="M31 39 A176 176 0 0 1 207 215" fill="none" stroke="var(--line-strong)" strokeDasharray="5 4" />
            {probes.map((theta,i) => (
              <path key={i} d="M0 0 H164 M158 -6 L176 0 158 6 Z"
                transform={`translate(31 215) rotate(${-theta*180/Math.PI})`}
                fill={i===1 ? 'var(--orange)' : 'var(--green)'} stroke={i===1 ? 'var(--orange)' : 'var(--green)'}
                strokeDasharray={i===1 ? '7 2' : undefined} strokeWidth="3" />
            ))}
            <g fontSize="16" fill="currentColor">
              <text x="99" y="23">{three ? '三路 · 0°、45°、90°' : `两路 · 0°、${angle}°`}</text>
              <text x="31" y="240">虚线为第二只探头</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>两探头夹角 <b>{three ? '当前为三探头' : angle+'°'}</b>
              <input disabled={three} type="range" min="2" max="90" step="1" value={angle} onChange={e=>setAngle(Number(e.target.value))} />
            </label>
          </div>
          <div aria-live="polite">
            <dl className="svd-readout">
              <div><dt>最小奇异值</dt><dd>{fmt(minRate,5)}</dd></div>
              <div><dt>单计噪声 / mm</dt><dd>{fmt(witness,5)}</dd></div>
              <div><dt>统一上界 / mm</dt><dd>{fmt(general,5)}</dd></div>
              <div><dt>逐路上界 / mm</dt><dd>{fmt(specific,5)}</dd></div>
            </dl>
            <p className="svd-note">只看逐路上界与单计噪声两项，<strong>{verdict}</strong>。第二路的误差增益为 {fmt(tiltGain,4)}，整组最大增益为 {fmt(1/minRate,4)}。</p>
          </div>
          {!three && <>
            <p className="svd-note">试一次名义角反推。第二只探头多转 0.1°，第一路少报、第二路多报 0.013/√2 mm，按节末的位移方向，竖直位置多算 {probeY.toFixed(5)} mm。</p>
            <div className="vector-presets">
              {[false, true].map(b => <button type="button" key={String(b)} aria-pressed={shifted === b}
                className={shifted === b ? 'active' : ''} onClick={() => setShifted(b)}>
                {b ? '基准上偏 0.002 mm' : '基准无偏移'}
              </button>)}
            </div>
            <p className="svd-note" aria-live="polite">本次竖直误差 {probeY.toFixed(5)} + {shifted ? '0.002' : '0'} = {trialY.toFixed(5)} mm。
              {trialY > 0.1 ? '竖直分量就已超限，按名义角度反推不合格。' : '这一个分量没超限。能否保证所有测量的总误差达标，还得看上界。'}
            </p>
          </>}
        </div>
      </div>
    </section>
  );
}
