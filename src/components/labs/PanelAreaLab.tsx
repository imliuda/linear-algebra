import { useState } from 'react';

const directions = [
  { label: '只加长 x', dx: 1, dy: 0 },
  { label: '只加长 y', dx: 0, dy: 1 },
  { label: '两者都加长', dx: 1, dy: 1 },
];
const fmt = (value: number) => String(Number(value.toFixed(4)));

function Panel({ left, width, addWidth, addHeight, name }: {
  left: number; width: number; addWidth: number; addHeight: number; name: string;
}) {
  const scale = 47;
  const w = width * scale;
  const h = 2 * scale;
  const dw = addWidth * scale;
  const dh = addHeight * scale;
  return <g transform={`translate(${left}, 26)`}>
    <rect width={w} height={h} fill="var(--paper)" stroke="var(--ink)" />
    <rect x={w} width={dw} height={h} fill="var(--green)" />
    <rect y={h} width={w} height={dh} fill="var(--green)" />
    <rect x={w} y={h} width={dw} height={dh} fill="var(--orange)" />
    <text x={w / 2} y={h / 2} textAnchor="middle" fill="var(--ink)" fontSize="13">{name}</text>
    <text x={w / 2} y="150" textAnchor="middle" fill="var(--ink)" fontSize="13">
      {fmt(width + addWidth)} × {fmt(2 + addHeight)} 米
    </text>
  </g>;
}

export function PanelAreaLab() {
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0.5);
  const [price, setPrice] = useState(1);
  const dx = directions[choice].dx * step;
  const dy = directions[choice].dy * step;
  const square = (2 + dx) ** 2 - 4;
  const rectangle = (2 + dx) * (3 + dy) - 6;
  const actual = square + price * rectangle;
  const linear = 4 * dx + price * (3 * dx + 2 * dy);

  return <section className="svd-lab vector-lab" aria-labelledby="panel-area-title">
    <div className="svd-lab-head"><h3 id="panel-area-title">两块板的新增用料与费用</h3>
      <p>白底轮廓是原板材。沿边增加的长条用绿色表示，两条边都加长时，右下角还会多出一个橙色小方块。</p></div>
    <div className="svd-lab-grid geometry-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 370 195" role="img" aria-label={`方板增加 ${fmt(square)} 平方米，长板增加 ${fmt(rectangle)} 平方米`}>
        <Panel left={16} width={2} addWidth={dx} addHeight={dx} name="方板" />
        <Panel left={174} width={3} addWidth={dy} addHeight={dx} name="长板" />
      </svg>
      <table className="calc-table"><caption>重算用料</caption><thead><tr><th>板材</th><th>增加面积（平方米）</th><th>增加费用（元）</th></tr></thead>
        <tbody><tr><th>方板</th><td>{fmt(square)}</td><td>{fmt(square)}</td></tr>
        <tr><th>长板</th><td>{fmt(rectangle)}</td><td>{fmt(price * rectangle)}</td></tr></tbody>
      </table></div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="尺寸改动">
        {directions.map((d, i) => <button key={d.label} type="button" aria-pressed={choice === i}
          className={choice === i ? 'active' : ''} onClick={() => setChoice(i)}>{d.label}</button>)}
      </div>
      <div className="vector-controls">
        <label>加长量（米）<select value={step} onChange={e => setStep(Number(e.target.value))}>
          {[0.5, 0.1, 0.01].map(t => <option key={t} value={t}>{t}</option>)}</select></label>
        <label>长板每平方米单价（元）<select value={price} onChange={e => setPrice(Number(e.target.value))}>
          <option value="1">1</option><option value="2">2</option></select></label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>沿原边长估出的增费</dt><dd>{fmt(linear)} 元</dd></div>
        <div><dt>实际增费</dt><dd>{fmt(actual)} 元</dd></div>
        <div><dt>边角多用的费用</dt><dd>{fmt(actual - linear)} 元</dd></div>
      </dl></div></div>
  </section>;
}
