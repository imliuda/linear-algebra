import { useState } from 'react';

const groups = ['三只全用', '水平＋竖直', '水平＋斜向', '斜向＋竖直'] as const;
type Group = (typeof groups)[number];
const fmt = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');
const pixel = (x: number) => 38 + (x - 1.6) * 76;

export function SortingBoundaryLab({ handover = false }: { handover?: boolean }) {
  const [group, setGroup] = useState<Group>('三只全用');
  const [shift, setShift] = useState(0);
  const [multiple, setMultiple] = useState(2);
  const [offsets, setOffsets] = useState(false);
  // Store the slider in hundredths of a millimetre so every marked setting is reachable.
  const h = shift / 100;
  const horizontal = handover ? 5 : 4 + h + (offsets ? 0.1 : 0);
  const vertical = handover ? 2.2 : 2 + (offsets ? 0.1 : 0);
  const diagonalSum = handover ? 7 : 6 + h - (offsets ? 0.2 : 0);
  const diagonal = diagonalSum / Math.SQRT2;
  const mismatch = (horizontal + vertical - diagonalSum) / 2;
  const all = group === '三只全用';
  let x = horizontal;
  let y = vertical;
  let sx = 0.1;
  if (all) {
    x -= mismatch / 2;
    y -= mismatch / 2;
    sx = 0.1 * Math.sqrt(3 / 4);
  } else if (group === '斜向＋竖直') {
    x = diagonalSum - vertical;
    sx = 0.1 * Math.sqrt(3);
  } else if (group === '水平＋斜向') {
    y = diagonalSum - horizontal;
  }
  const distance = Math.min(Math.abs(x - 3), Math.abs(x - 5));
  const threshold = multiple * sx;
  const repeat = distance <= threshold + 1e-12;
  const decision = repeat ? '先复测' : x < 3 ? '进左箱' : x >= 5 ? '进右箱' : '进中箱';

  return <section className="svd-lab vector-lab" aria-labelledby="sort-boundary-title">
    <div className="svd-lab-head">
      <h3 id="sort-boundary-title">拆掉一只探头，这件零件还能直接分箱吗？</h3>
      {handover ? <p>待分箱的零件没有独立定位记录。保持三路读数不动，从“三只全用”切到“水平＋竖直”。看残差和离界距离各变成了多少。哪一个决定是否复测？</p>
        : <p>从 (4, 2) mm 出发，把标准件水平移动 h。选择下方的四个位置或拖动滑块。三路都按新位置生成读数，切换探头时保留这些读数。每路的噪声标准差仍为 0.1 mm。</p>}
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 440 192" role="img" aria-label={'水平估计 ' + fmt(x) + ' 毫米，左右各取 ' + multiple + ' 倍标准差，按规则' + decision}>
        {[{lo:1.6, hi:3, label:'左箱'}, {lo:3, hi:5, label:'中箱'}, {lo:5, hi:6.4, label:'右箱'}].map(({lo,hi,label}) =>
          <text key={label} x={pixel((lo + hi) / 2)} y="34" textAnchor="middle" fill="var(--ink)" fontSize="15">{label}</text>)}
        {[3,5].map(edge => <line key={edge} x1={pixel(edge)} x2={pixel(edge)} y1="44" y2="128" stroke="var(--orange)" strokeWidth="2" strokeDasharray="4 4"/>)}
        <line x1={pixel(1.6)} x2={pixel(6.4)} y1="128" y2="128" stroke="var(--muted)"/>
        {[2,3,4,5,6].map(t => <g key={t}><line x1={pixel(t)} x2={pixel(t)} y1="125" y2="133" stroke="var(--muted)"/>
          <text x={pixel(t)} y="150" textAnchor="middle" fill="var(--ink)" fontSize="13">{t}</text></g>)}
        <line x1={pixel(x-threshold)} x2={pixel(x+threshold)} y1="87" y2="87" stroke="var(--green)" strokeWidth="4"/>
        {[-1,1].map(sign => <line key={sign} x1={pixel(x+sign*threshold)} x2={pixel(x+sign*threshold)} y1="79" y2="95" stroke="var(--green)" strokeWidth="2"/>)}
        <circle cx={pixel(x)} cy="87" r="5" fill="var(--ink)"/>
        <text x="220" y="177" textAnchor="middle" fill="var(--ink)" fontSize="13">水平位移（mm） · 线段从估计值向两侧各伸出 {multiple}sₓ</text>
      </svg>
    </div><div className="svd-panel">
      {!handover && <><div className="vector-presets" role="group" aria-label="标准件的水平位置">
        {[0,72,82,100].map((value,i)=><button type="button" key={value} aria-pressed={shift===value}
          className={shift===value?'active':''} onClick={()=>setShift(value)}>
          {['甲','乙','丙','丁'][i]} {(4+value/100).toFixed(2)} mm
        </button>)}
      </div>
      <div className="vector-controls">
        <label>水平移动 h（mm） <b>{fmt(h)}</b>
          <input type="range" min="-150" max="150" step="1" value={shift} aria-valuetext={fmt(h)+' 毫米'} onChange={e => setShift(Number(e.target.value))}/>
        </label>
        <label><input type="checkbox" checked={offsets} onChange={e => setOffsets(e.target.checked)}/> 叠加读数偏差</label>
      </div></>}
      <div className="vector-presets" role="group" aria-label="用于估计的探头">
        {groups.map(g => <button type="button" key={g} aria-pressed={g === group} className={g === group ? 'active' : ''} onClick={()=>setGroup(g)}>{g}</button>)}
      </div>
      {!handover && <div>
        <p>复测范围取几个标准差？原规定为 2 倍。</p>
        <div className="vector-presets" role="group" aria-label="复测阈值取标准差的倍数">
          {[1, 2, 3].map(k => <button key={k} type="button" aria-pressed={k === multiple}
            className={k === multiple ? 'active' : ''} onClick={() => setMultiple(k)}>{k} 倍</button>)}
        </div>
      </div>}
      <dl className="svd-readout" aria-live="polite">
        <div><dt>台架三路读数（mm）</dt><dd>({fmt(horizontal)}, {fmt(diagonal)}, {fmt(vertical)})</dd></div>
        <div><dt>所选探头估计的位移（mm）</dt><dd>({fmt(x)}, {fmt(y)})</dd></div>
        <div><dt>距最近边界（mm）</dt><dd>{fmt(distance)}</dd></div>
        <div><dt>复测阈值 {multiple}sₓ（mm）</dt><dd>{fmt(threshold)}</dd></div>
        <div><dt>所选读数的残差长度（mm）</dt><dd>{all ? fmt(Math.abs(mismatch)) : '0（两路恰好求解）'}</dd></div>
        <div><dt>{multiple === 2 ? '按工位规则' : '按试行规则'}</dt><dd>{decision}</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">
        {repeat ? '线段碰到或越过了分界线，按约定要复测。' : '线段完全落在一个箱子的范围内，可以分箱。'}
        {multiple !== 2 && ' 改变复测范围不会改变位置估计，也不会提高仪器精度。'}
        {!all && ' 两路恰好解出两个未知数，残差为零不能证明位置更准。'}
        {handover && all && ' 还有第三路可供核对，能看出三路没有完全对上。'}
      </p>
    </div></div>
  </section>;
}
