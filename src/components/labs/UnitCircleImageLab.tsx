import { useState } from 'react';

const settings = ['原变换', '输出转 90°', '只保留水平输出'] as const;
type Setting = (typeof settings)[number];
const display = (value: number) => String(Number(value.toFixed(3))).replace('-', '−');
const pair = (x: number, y: number) => '(' + display(x) + ', ' + display(y) + ')';

export function UnitCircleImageLab({ paperRadius }: { paperRadius?: number } = {}) {
  const [degrees, setDegrees] = useState(0);
  const [setting, setSetting] = useState<Setting>('原变换');
  const angle = degrees * Math.PI / 180;
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  const a = 2 * (x + y);
  const b = x - y;
  const rotated = setting === '输出转 90°';
  const collapsed = setting === '只保留水平输出';
  const outputX = rotated ? -b : a;
  const outputY = rotated ? a : collapsed ? 0 : b;
  const length = Math.hypot(outputX, outputY);
  const margin = paperRadius === undefined ? null : paperRadius - length;
  const scale = 30;
  const major = 2 * Math.SQRT2 * scale;
  const minor = Math.SQRT2 * scale;

  return <section className="svd-lab vector-lab" aria-labelledby="unit-image-title">
    <div className="svd-lab-head">
      <h3 id="unit-image-title">哪支单位箭头能碰到最远处？</h3>
      <p>两图每格等长。原变换把向右一步画到 (2, 1)，向上一步画到 (2, −1)。转动左图的单位箭头，在右图追踪它的终点。{paperRadius === undefined
        ? '再保持输入不动，试着转动输出，或只读它的水平分量。'
        : '右图虚线圆是半径为 ' + display(paperRadius) + ' 的纸边，实线画出箭头终点的轨迹。'}</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 440 234" role="img" aria-label={'输入方向 ' + degrees + ' 度，' + setting + '，输出 ' + pair(outputX, outputY)}>
        {[{cx:110, input:true}, {cx:330, input:false}].map(({cx, input}) => {
          const dx = scale * (input ? x : outputX);
          const dy = -scale * (input ? y : outputY);
          const color = input ? 'var(--green)' : 'var(--orange)';
          return <g key={cx}>
            <text x={cx} y="18" textAnchor="middle" fontSize="14" fill="var(--ink)">{input ? '单位输入' : '全部输出与当前输出'}</text>
            {[-3,-2,-1,0,1,2,3].map(t => <g key={t} stroke={t === 0 ? 'var(--muted)' : 'var(--line)'} strokeWidth={t === 0 ? 1.2 : 0.7}>
              <line x1={cx+t*scale} x2={cx+t*scale} y1="35" y2="215" />
              <line x1={cx-90} x2={cx+90} y1={125+t*scale} y2={125+t*scale} />
            </g>)}
            {!input && paperRadius !== undefined && <circle cx={cx} cy="125" r={paperRadius*scale}
              fill="var(--blue)" fillOpacity="0.05" stroke="var(--blue)" strokeWidth="1.9" strokeDasharray="6 4" />}
            {input ? <circle cx={cx} cy="125" r={scale} fill="none" stroke={color} strokeWidth="2" /> :
              collapsed ? <line x1={cx-major} x2={cx+major} y1="125" y2="125" stroke={color} strokeWidth="3" /> :
              <ellipse cx={cx} cy="125" rx={rotated ? minor : major} ry={rotated ? major : minor} fill="none" stroke={color} strokeWidth="2" />}
            <line x1={cx} y1="125" x2={cx+dx} y2={125+dy} stroke="var(--ink)" strokeWidth="2.4" />
            <circle cx={cx+dx} cy={125+dy} r="4.5" fill="var(--ink)" />
            <text x={cx+scale} y="230" textAnchor="middle" fill="var(--muted)" fontSize="12">1</text>
            <text x={cx} y="230" textAnchor="middle" fill="var(--muted)" fontSize="12">0</text>
          </g>;
        })}
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls"><label>输入方向 <b>{degrees}°</b>
        <input type="range" min="-180" max="180" step="1" value={degrees} onChange={e => setDegrees(Number(e.target.value))} />
      </label></div>
      {margin !== null && <div className="vector-presets" role="group" aria-label="选择输入方向">
        {[0, 90, 45, -45].map(angle => <button key={angle} type="button" aria-pressed={degrees === angle}
          className={degrees === angle ? 'active' : ''} onClick={() => setDegrees(angle)}>{display(angle)}°</button>)}
      </div>}
      <div className="vector-presets" role="group" aria-label="输出方式">
        {settings.map(option => <button type="button" key={option} aria-pressed={setting === option} className={setting === option ? 'active' : ''} onClick={() => setSetting(option)}>{option}</button>)}
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>单位输入</dt><dd>{pair(x, y)}</dd></div>
        <div><dt>输出</dt><dd>{pair(outputX, outputY)}</dd></div>
        <div><dt>输出长度</dt><dd>{display(length)}</dd></div>
      </dl>
      {margin !== null && <p className="svd-note" role="status">
        {Math.abs(margin) < 0.0005 ? '箭头终点几乎正好在纸边上。' :
          margin < 0 ? '箭头终点超出纸边 ' + display(-margin) + ' 格。' : '箭头终点离纸边还差 ' + display(margin) + ' 格。'}
      </p>}
    </div></div>
  </section>;
}
