import { useState } from 'react';

const W = 372;
const H = 350;
const PTS: Array<[number, number]> = [
  [-2, -1],
  [-1, -2],
  [1, 2],
  [2, 1],
];

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

export function PcaLab() {
  const [deg, setDeg] = useState(45);
  const rad = (deg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const scale = 49;
  const cx = W / 2;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const projections = PTS.map(([x, y]) => x * ux + y * uy);
  const variance = projections.reduce((s, t) => s + t * t, 0) / (PTS.length - 1);
  const squaredLength = PTS.reduce((sum, [x, y]) => sum + x * x + y * y, 0);
  const totalVariance = squaredLength / (PTS.length - 1);
  const residualSum = PTS.reduce((sum, [x, y], i) => {
    const score = projections[i];
    return sum + (x - score * ux) ** 2 + (y - score * uy) ** 2;
  }, 0);

  return (
    <section className="svd-lab vector-lab" aria-labelledby="pca-lab-title">
      <div className="svd-lab-head">
        <h3 id="pca-lab-title">把点云投影到一条直线上</h3>
        <p>每次巡检的温度、压力格数各减去 3，得到图中的实心圆点。转动直线，看看四条垂线段怎样变化。调到 0° 和 180°，再核对第四次的得分和垂足。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="四个中心化样本沿所选方向投影，虚线段是被舍去的部分">
            <g className="svd-grid">
              {[-3, -2, -1, 1, 2, 3].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(-3)} x2={sx(v)} y2={sy(3)} />
                  <line x1={sx(-3)} y1={sy(v)} x2={sx(3)} y2={sy(v)} />
                </g>
              ))}
              <line className="svd-axis" x1={sx(-3)} y1={sy(0)} x2={sx(3)} y2={sy(0)} />
              <line className="svd-axis" x1={sx(0)} y1={sy(-3)} x2={sx(0)} y2={sy(3)} />
            </g>
            <line x1={sx(-3 * ux)} y1={sy(-3 * uy)} x2={sx(3 * ux)} y2={sy(3 * uy)} stroke="var(--green)" strokeWidth={2.4} />
            {PTS.map(([x, y], i) => {
              const t = projections[i];
              const px = t * ux;
              const py = t * uy;
              return (
                <g key={i}>
                  <line x1={sx(x)} y1={sy(y)} x2={sx(px)} y2={sy(py)} stroke="var(--orange)" strokeDasharray="4 4" strokeWidth={1.4} />
                  <circle cx={sx(x)} cy={sy(y)} r={6} fill="var(--green)" />
                  <rect x={sx(px)-4} y={sy(py)-4} width="8" height="8" fill="var(--paper)" stroke="var(--orange)" strokeWidth={2} />
                </g>
              );
            })}
            <text x={sx(3 * ux) + 6} y={sy(3 * uy) - 6} fill="var(--green)" fontSize={17}>a</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>方向角 <b>{fmt(deg)}°</b>
              <input type="range" min="0" max="180" step="1" value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
            </label>
            <div className="vector-presets">
              {[0, 45, 90, 135, 180].map((a) => (
                <button key={a} type="button" onClick={() => setDeg(a)} aria-pressed={deg === a} className={deg === a ? 'active' : ''}>{a}°</button>
              ))}
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>投影方差</dt><dd>{fmt(variance)}</dd></div>
            <div><dt>占总方差的比例</dt><dd>{fmt(100 * variance / totalVariance)}%</dd></div>
            <div><dt>四条虚线的长度平方和</dt><dd>{fmt(residualSum)}</dd></div>
          </dl>
          <p className="svd-note">
            空心方块是垂足。第四次巡检沿所选方向的得分是 {fmt(projections[3])}，垂足坐标是 ({fmt(projections[3] * ux)}, {fmt(projections[3] * uy)})。
          </p>
        </div>
      </div>
    </section>
  );
}

const firstSD = Math.sqrt(6);
const secondSD = Math.sqrt(2 / 3);
const frames = ['中心化', '换到主轴', '白化'];
const pairs: Array<[number,number]> = [[5, 4], [3, 6], [2, 1], [5, 5], [5, 1], [1, 5], [3, 3]];

export function WhiteningLab() {
  const [frame, setFrame] = useState(0);
  const unit = 39;
  const rx = unit * (frame === 2 ? 1 : firstSD);
  const ry = unit * (frame === 2 ? 1 : secondSD);
  const position = ([x, y]: [number, number]) => {
    if (frame === 0) return { x, y };
    const sum = (x + y) / Math.SQRT2;
    const diff = (x - y) / Math.SQRT2;
    return frame === 1 ? { x: sum, y: diff } : { x: sum / firstSD, y: diff / secondSD };
  };
  const points = [position([2, 2]), position([2, -2])];
  const lengths = points.map(({x, y}) => Math.hypot(x, y));
  const notes = [
    '横轴为温度偏差，纵轴为压力偏差。两条线段等长，A 沿椭圆长轴，B 沿短轴。',
    '横轴为和的方向，纵轴为差的方向。两点各落到一根轴上，离中心仍一样远。',
    '每根轴都改用本方向的标准差作单位。椭圆成了单位圆，B 到中心的距离是 A 的三倍。'
  ];
  return (
    <section className="svd-lab vector-lab" aria-labelledby="whitening-title">
      <div className="svd-lab-head">
        <h3 id="whitening-title">同一对巡检记录的三种坐标</h3>
        <p>实心点是以格数记录的四次巡检减去均值后的结果。椭圆在每根主轴上截出一个标准差。依次切换，观察 A 和 B 到中心的距离。</p>
      </div>
      <div className="vector-presets">
        {frames.map((label, i) => <button key={label} type="button" aria-pressed={frame === i}
          className={frame === i ? 'active' : ''} onClick={() => setFrame(i)}>{label}</button>)}
      </div>
      <div className="svd-lab-grid inspection-grid">
        <div className="svd-plot-wrap">
          <svg role="img" aria-label={notes[frame]} viewBox="-170 -170 340 340">
            <g className="svd-grid">
              {[-3,-2,-1,1,2,3].map(t => <g key={t}>
                <path stroke="var(--line)" d={`M${unit*t} -156 v312 M-156 ${unit*t} h312`} />
              </g>)}
            </g>
            <path className="svd-axis" d="M-156 0 H156 M0 -156 V156" />
            <ellipse className="svd-ellipse" rx={rx} ry={ry} transform={frame === 0 ? 'rotate(-45)' : undefined} />
            {PTS.map(position).map(({x,y},i) => <circle key={i} cx={x*unit} cy={-y*unit} r="5" fill="var(--green)" />)}
            {points.map(({x, y}, i) => (
              <g key={i}>
                <line x2={x*unit} y2={-y*unit} stroke="var(--orange)" strokeWidth="2" strokeDasharray={i ? '5 3' : undefined} />
                <circle cx={x*unit} cy={-y*unit} r="6" stroke="var(--orange)" strokeWidth="3" fill="var(--paper)" />
                <text x={x*unit+10} y={-y*unit-8} fill="currentColor" fontSize="18">{i ? 'B' : 'A'}</text>
              </g>
            ))}
            <rect x="-3" y="-3" width="6" height="6" fill="currentColor" />
            <g fontSize="16" fill="currentColor">
              <text x="130" y="22">{['温度','t₁','z₁'][frame]}</text>
              <text x="-9" y="-145" textAnchor="end">{['压力','t₂','z₂'][frame]}</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel" aria-live="polite">
          <dl className="svd-readout">
            <div><dt>A 到中心</dt><dd>{fmt(lengths[0])}</dd></div>
            <div><dt>B 到中心</dt><dd>{fmt(lengths[1])}</dd></div>
            <div><dt>第一主轴半径</dt><dd>{fmt(rx/unit)}</dd></div>
            <div><dt>第二主轴半径</dt><dd>{fmt(ry/unit)}</dd></div>
          </dl>
          <p className="svd-note">{notes[frame]}</p>
        </div>
      </div>
    </section>
  );
}

export function InspectionLab() {
  const [[a,b], setReading] = useState<[number,number]>(pairs[0]);
  const [sum,diff] = [a + b - 6, a - b];
  const tSquared = sum ** 2 / 12;
  const spe = diff ** 2 / 2;
  const mean = (a + b) / 2;
  const verdict = tSquared > 1
    ? spe > 2 ? '两项均超限' : '仅 T² 超限'
    : spe > 2 ? '仅 SPE 超限' : '两项均未超限';
  const h = Math.sqrt(3);
  const region = [[h,1],[h,-1],[-h,-1],[-h,1]].map(([s,d]) => [3+s+d,3+s-d].join(',')).join(' ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="inspection-title">
      <div className="svd-lab-head">
        <h3 id="inspection-title">沿主轴移动，或离开主轴</h3>
        <p>这里显示记录器发报前的计算。空心圈是原记录，方块是重构点，虚线是残差。斜放的矩形内及边界上的点都通过。</p>
      </div>
      <div className="vector-presets">
        {pairs.map(([x,y]) => <button type="button" key={x+','+y} aria-pressed={x === a && y === b}
          className={x === a && y === b ? 'active' : ''} onClick={() => setReading([x,y])}>({x}, {y})</button>)}
      </div>
      <div className="svd-lab-grid inspection-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 340 340" role="img" aria-label={`读数 (${a}, ${b})，投影 (${mean}, ${mean})，${verdict}`}>
            <g transform="translate(37 300) scale(44 -44)">
              {[0,1,2,3,4,5,6].map(t => <path key={t} d={`M${t} 0 V6 M0 ${t} H6`} stroke="var(--line-strong)" strokeWidth=".018" />)}
              <polygon points={region} fill="var(--green-soft)" fillOpacity=".65" stroke="var(--green)" strokeWidth=".045"/>
              <path d="M0 0 L6 6" stroke="var(--green)" strokeWidth=".04"/>
              {PTS.map(([x,y],i) => <circle key={i} cx={3+x} cy={3+y} r=".11" fill="var(--green)" />)}
              <line x1={mean} y1={mean} x2={a} y2={b} stroke="var(--orange)" strokeDasharray=".1 .07" strokeWidth=".056" />
              <rect x={mean-.09} y={mean-.09} width=".18" height=".18" fill="currentColor" />
              <circle cx={a} cy={b} r=".205" fill="none" stroke="var(--orange)" strokeWidth=".068"/>
            </g>
            <g fill="currentColor" fontSize="15" textAnchor="middle">
              {[0,1,2,3,4,5,6].map(t => <g key={t}>
                <text x={37+44*t} y="325">{t}</text><text x="15" y={305-44*t}>{t}</text>
              </g>)}
              <text x="41" y="18">压力</text>
              <text x="322" y="269" transform="rotate(90 322 269)">温度</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>温度（格） <b>{fmt(a)}</b>
              <input type="range" min="0" max="6" step="0.5" value={a} onChange={e => setReading([Number(e.target.value),b])} />
            </label>
            <label>压力（格） <b>{fmt(b)}</b>
              <input type="range" min="0" max="6" step="0.5" value={b} onChange={e => setReading([a, Number(e.target.value)])} />
            </label>
          </div>
          <div aria-live="polite">
            <dl className="svd-readout">
              <div><dt>得分 t₁</dt><dd>{fmt(sum / Math.SQRT2)}</dd></div>
              <div><dt>得分 t₂</dt><dd>{fmt(diff / Math.SQRT2)}</dd></div>
              <div><dt>T² 上限 1</dt><dd>{fmt(tSquared)}</dd></div>
              <div><dt>SPE 上限 2</dt><dd>{fmt(spe)}</dd></div>
            </dl>
            <p className="svd-note">
              {diff === 0 ? '两项格数相同' : (diff > 0 ? '温度比压力' : '压力比温度') + '多 ' + fmt(Math.abs(diff)) + ' 格'}。
              分别减去各自的历史均值 3 格，温度和压力的偏差为 ({fmt(a - 3)}, {fmt(b - 3)})。
            </p>
            <p className="svd-note">记录器先算出残差 ({fmt(a - mean)}, {fmt(b - mean)})，再发送第一得分，另发一位 {spe > 2 ? 1 : 0}，表示 SPE {spe > 2 ? '超过' : '未超过'} 2。接收端重构为 ({fmt(mean)}, {fmt(mean)})。{spe === 2 && "SPE 正好等于上限，残差这一关通过。"}<strong>{verdict}</strong>，{spe > 2 || tSquared > 1 ? '按演练规则复查。' : '按演练规则通过。'}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
