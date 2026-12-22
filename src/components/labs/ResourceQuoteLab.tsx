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
          <p className="svd-note" aria-live="polite">
            {q > 0 && <>一份乙能赚 3 元，包装只计 {packaging} 元，乙限额每份还要计 {q} 元。</>}
            {profit === upper
              ? '每种产品都算足了价，十六元又确实赚得到。两条线在这里相遇，两边都已最优。'
              : packaging === 2
                ? '报价已经最低，虚线仍低两元。保留这个包装价格，试试把两份甲换成两份乙。'
                : planIndex === 1
                  ? '这份排程已经赚到十六元。固定虚线，试着把报价降到它的高度。'
                  : '先别改排程。沿实线找最低点，看看只靠改报价能否让两条线相遇。'}
          </p>
        </div>
      </div>
    </section>
  );
}

export function PackagingLimitLab() {
  const [capacity, change] = useState(6);
  const y = Math.min(4, capacity);
  const x = Math.min(4, capacity - y);
  const quote = 4 + 2 * capacity;
  const profit = 2 * x + 3 * y;
  const X = (h: number) => 34 + 31 * h;
  const Y = (v: number) => 221 - v * 8;
  return <section className="svd-lab vector-lab" aria-labelledby="packaging-limit-title">
    <div className="svd-lab-head">
      <h3 id="packaging-limit-title">包装线还能按每份两元计价吗？</h3>
      <p>甲、乙各限四份。虚线按旧单价算总报价，实线按实际能赚到的最高利润画出。把容量调到两条线刚要分开的地方。</p>
    </div>
    <div className="svd-lab-grid geometry-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 376 265" role="img" aria-label={'包装容量 ' + capacity + ' 份，旧报价比最高收益高 ' + (quote - profit) + ' 元'}>
          <text x="8" y="17" fontSize="15" fill="currentColor">金额（元）</text>
          {[0,4,8,12,16,20,24].map(v => <g key={v}>
            <line x1={X(0)} x2={X(10)} y1={Y(v)} y2={Y(v)} stroke="var(--line-strong)"/>
            <text x="27" y={Y(v)+5} textAnchor="end" fontSize="14" fill="currentColor">{v}</text>
          </g>)}
          {[0,2,4,6,8,10].map(h => <text key={h} x={X(h)} y="240" textAnchor="middle" fill="currentColor" fontSize="14">{h}</text>)}
          <text x={X(10)} y="258" textAnchor="end" fontSize="15" fill="currentColor">包装容量（份）</text>
          <polyline points={[[0, 0], [4, 12], [8, 20], [10, 20]].map(([h, v]) => X(h) + ',' + Y(v)).join(' ')} stroke="var(--green)" strokeWidth="4" fill="none"/>
          <line x1={X(0)} y1={Y(4)} x2={X(10)} y2={Y(24)} stroke="var(--orange)" strokeWidth="2" strokeDasharray="6 4"/>
          <line x1={X(capacity)} y1={Y(0)} x2={X(capacity)} y2={Y(quote)} stroke="var(--muted)"/>
          <circle cx={X(capacity)} cy={Y(profit)} r="5" fill="var(--green)"/>
          <circle cx={X(capacity)} cy={Y(quote)} r="8" stroke="var(--orange)" strokeWidth="2" fill="none"/>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-controls"><label>包装总量 <b>{capacity} 份</b>
          <input type="range" min="0" max="10" step="0.5" value={capacity} onChange={e => change(Number(e.target.value))}/>
        </label></div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>最优产量（甲，乙）</dt><dd>({x}, {y})</dd></div>
          <div><dt>旧报价</dt><dd>{quote} 元</dd></div>
          <div><dt>最高收益</dt><dd>{profit} 元</dd></div>
          <div><dt>还差</dt><dd>{quote - profit} 元</dd></div>
        </dl>
        <p className="svd-note" aria-live="polite">{capacity < 4 ? '即使只做收益更高的乙，也还剩 ' + (4 - y) + ' 份乙的限额，每份按旧价算了一元。' :
          capacity > 8 ? '两种茶都做到上限，闲置的 ' + (capacity - 8) + ' 份包装每份仍按两元计了价。' :
          '先给乙四份包装，余下的给甲。乙的限额和包装容量刚好都用完了。'}</p>
      </div>
    </div>
  </section>;
}
