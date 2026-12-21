import { useState } from 'react';

const plans = [
  { x: 4, y: 2 },
  { x: 2, y: 4 },
];
const resourceBill = (r: number) => 4 * Math.max(0, 2 - r) + 4 * Math.max(0, 3 - r) + 6 * r;
const plotX = (r: number) => 48 + 75 * r;
const plotY = (value: number) => 190 - 10 * (value - 12);

export function ResourceQuoteLab() {
  const [packaging, setPackaging] = useState(1);
  const [planIndex, setPlanIndex] = useState(0);
  const { x, y } = plans[planIndex];
  const p = Math.max(0, 2 - packaging);
  const q = Math.max(0, 3 - packaging);
  const upper = resourceBill(packaging);
  const profit = 2 * x + 3 * y;
  const unused = p*(4-x) + q*(4-y) + packaging*(6-x-y);
  const over = (p+packaging-2)*x + (q+packaging-3)*y;
  const curve = [0, 2, 3, 4].map(r => plotX(r) + ',' + plotY(resourceBill(r))).join(' ');

  return (
    <section className="svd-lab vector-lab" aria-labelledby="resource-quote-title">
      <div className="svd-lab-head">
        <h3 id="resource-quote-title">资源总报价与排程收益</h3>
        <p>两种散茶共用一条包装线。你给每千克包装容量定价。甲、乙两项限额自动取能盖住各自产品利润的最低非负价格。</p>
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 386 233" role="img" aria-label={'资源总报价为 ' + upper + ' 元，所选排班利润为 ' + profit + ' 元'}>
            <text x="12" y="18" fill="var(--ink)" fontSize="15">金额（元）</text>
            {[12, 14, 16, 18, 20, 22, 24].map(v => <g key={v}>
              <line x1={plotX(0)} x2={plotX(4)} y1={plotY(v)} y2={plotY(v)} stroke="var(--line)" />
              <text x="40" y={plotY(v) + 4} textAnchor="end" fill="var(--ink)" fontSize="16">{v}</text>
            </g>)}
            {[0, 1, 2, 3, 4].map(r => <text key={r} x={plotX(r)} y="208" textAnchor="middle" fill="var(--ink)" fontSize="16">{r}</text>)}
            <text x={plotX(4)} y="228" textAnchor="end" fill="var(--ink)" fontSize="15">每千克包装容量的价格（元）</text>
            <line x1={plotX(0)} x2={plotX(4)} y1={plotY(profit)} y2={plotY(profit)} stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 4" />
            <polyline points={curve} fill="none" stroke="var(--green)" strokeWidth="2.5" />
            <circle cx={plotX(packaging)} cy={plotY(upper)} r="5" fill="var(--green)" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>包装价格 r <b>{packaging} 元</b>
              <input type="range" min="0" max="4" step="0.25" value={packaging} onChange={e => setPackaging(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets" role="group" aria-label="选一份可行排班">
            {plans.map((plan, i) => <button key={plan.x} type="button" aria-pressed={i === planIndex}
              className={i === planIndex ? 'active' : ''} onClick={() => setPlanIndex(i)}>
              甲 {plan.x} 份，乙 {plan.y} 份
            </button>)}
          </div>
          <dl className="svd-readout quote-values" aria-live="polite">
            <div><dt>甲限额、乙限额、包装容量的单价</dt><dd>({p}, {q}, {packaging})</dd></div>
            <div><dt>资源总报价（实线）</dt><dd>{upper} 元</dd></div>
            <div><dt>排班利润（虚线）</dt><dd>{profit} 元</dd></div>
            <div><dt>闲置资源总价</dt><dd>{unused} 元</dd></div>
            <div><dt>产品定价超出收益</dt><dd>{over} 元</dd></div>
            <div><dt>上界与利润之差</dt><dd>{upper - profit} 元</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
