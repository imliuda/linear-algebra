import { useState } from 'react';

const format = (x: number) => String(Number(x.toFixed(4))).replace('-', '−');

export function EigenMergeLab() {
  const [slope, setSlope] = useState(0.6);
  const [scalar, setScalar] = useState(false);
  const s = scalar ? 0 : slope;
  const count = scalar ? '整个平面' : s === 0 ? '仅横轴' : '两条直线';
  const roots = s === 0 ? '2（二重根）' : format(2+s) + '，' + format(2-s);
  const presets = [
    { label: '分开', value: 0.6 }, { label: '几乎重合', value: 0.01 },
    { label: '重合为横轴', value: 0 }, { label: '换成 2I', value: null },
  ];
  const rows = '[2　' + (scalar ? 0 : 1) + '] 和 [' + format(s*s) + '　2]';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="eigen-merge-title">
      <div className="svd-lab-head">
        <h3 id="eigen-merge-title">重根处的两种情形</h3>
        <p>改变斜率 s，矩阵左下角随之变成 s²。实线和虚线标出两根特征轴。最后换成 2I，比较同一个二重根能留下哪些方向。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 360 300" role="img" aria-label={'两行分别为 ' + rows + '，特征方向覆盖' + count}>
            <g transform="translate(180 150)">
              <circle r="118" fill={scalar ? 'var(--green)' : 'none'} fillOpacity=".08" stroke="var(--muted)" strokeDasharray="3 5" />
              <path d="M -160 0 H 160 M 0 -139 V 139" fill="none" stroke="var(--line-strong)" />
              {scalar ? Array.from({length: 18}, (_, j) => (
                <line key={j} transform={'rotate(' + j*10 + ')'} x1="-118" x2="118" stroke="var(--green)" strokeWidth={1.6} />
              )) : (
                <>
                  <line x1={-129} y1={129*s} x2={129} y2={-129*s} stroke="var(--green)" strokeWidth={3} />
                  {s > 0 && <line x1={-129} y1={-129*s} x2={129} y2={129*s} stroke="#3265b6" strokeWidth={3} strokeDasharray="8 5" />}
                  <circle cx={118} cy={-118*s} r={5} fill="var(--green)" />
                  {s > 0 && <circle cx={118} cy={118*s} r={5} fill="#3265b6" />}
                </>
              )}
              <circle r={3} fill="var(--ink)" />
              <g fill="var(--ink)" fontSize={16} textAnchor="middle" paintOrder="stroke" stroke="var(--bg)" strokeWidth={4}>
                {scalar ? <text y={-129}>任意方向都可作特征方向</text> : s === 0
                  ? <text y={-19}>只有水平方向</text>
                  : <>
                      <text x={112} y={-118*s-14}>(1, {format(s)})</text>
                      <text x={112} y={118*s+25}>(1, {format(-s)})</text>
                    </>}
              </g>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>斜率参数 s <b>{scalar ? '移动滑块返回原矩阵族' : format(s)}</b>
              <input type="range" min="0" max="1" step="0.01" value={s}
                onChange={event => { setScalar(false); setSlope(Number(event.target.value)); }} />
            </label>
          </div>
          <div className="vector-presets">
            {presets.map(({label, value}) => {
              const active = value === (scalar ? null : s);
              return <button key={label} type="button" className={active ? 'active' : ''} aria-pressed={active}
                onClick={()=>{ setScalar(value === null); setSlope(value ?? 0); }}>{label}</button>;
            })}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>矩阵的两行</dt><dd>{rows}</dd></div>
            <div><dt>特征值</dt><dd>{roots}</dd></div>
            <div><dt>特征向量与原点</dt><dd>{count}</dd></div>
            <div><dt>(A − 2I)e₂</dt><dd>{scalar ? '(0, 0)' : '(1, 0)'}</dd></div>
            <div><dt>再作用一次 (A − 2I)</dt><dd>(0, {format(s*s)})</dd></div>
          </dl>
          <p className="svd-note">{scalar ? '右上角的 1 也去掉了。要使 (A − 2I)v = 0，输入 v 的两个坐标都可以任取。'
            : s === 0 ? '两根轴合为一根。减去 2I 后，方程还要求 y = 0。'
            : '两列 (1, s)、(1, −s) 组成的行列式为 ' + format(-2*s) + '，仍能构成一组基。'}</p>
        </div>
      </div>
    </section>
  );
}
