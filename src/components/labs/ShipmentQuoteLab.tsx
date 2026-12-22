import { useState } from 'react';

const upgrades = [
  { label: '两厂各增加 2 标准单位', cost: 1 },
  { label: '共享产线延长 2 小时', cost: 1 },
  { label: '跨接边增加 1 箱', cost: 2 },
  { label: '小车多运行 4 拍', cost: 1 },
];
const quantity = (n: number) => Number(n.toFixed(3)).toString();

export function ShipmentQuoteLab() {
  const [custom, setCustom] = useState(false);
  const [chosen, setChosen] = useState([false, false, false, false]);
  const [arrival, setArrival] = useState(0);
  const departure = Math.max(20, arrival);
  const returnTime = departure + 4;
  const deadline = chosen[3] ? 28 : 24;
  const tickX = (time: number) => 20 + (time - 20) * 40;
  const demandA = custom ? 5 : 6;
  const demandB = custom ? 7 : 6;
  const totalA = (12 * demandA + 6 * demandB) / 9;
  const totalB = (2 * demandA + 16 * demandB) / 9;
  const factoryLimit = chosen[0] ? 14 : 12;
  const rows = [
    { name: '甲厂', unit: '标准单位', need: totalA, limit: factoryLimit },
    { name: '乙厂', unit: '标准单位', need: totalB, limit: factoryLimit },
    { name: '共享产线', unit: '小时', need: (totalA + totalB) / 2, limit: chosen[1] ? 14 : 12 },
    { name: '仓间运输', unit: '箱', need: 6, limit: chosen[2] ? 6 : 5 },
    { name: '小车往返', unit: '拍', need: returnTime, limit: deadline },
  ];
  const missing = rows.filter(row => row.need > row.limit);
  const cost = upgrades.reduce((sum, item, i) => sum + (chosen[i] ? item.cost : 0), 0);
  const delivered = missing.length ? 5 : 6;
  const required = [Math.max(totalA, totalB) > 12, totalA + totalB > 24, true, returnTime > 24];
  const unnecessary = upgrades.filter((_, i) => chosen[i] && !required[i]);
  return <section className="svd-lab vector-lab" aria-labelledby="shipment-quote-title">
    <div className="svd-lab-head"><h3 id="shipment-quote-title">客户换了第六箱，还按原价扩容吗？</h3>
      <p>前五箱各装甲、乙一单位。第六箱扣过日常成本能赚 6 元。换配货后，先检查两厂和共享产线的用量，再选扩容项目。</p></div>
    <div className="vector-presets" role="group" aria-label="第六箱的配货方式">
      {['甲乙各一单位', '只装乙两单位'].map((label,i)=><button type="button" key={label}
        className={custom === Boolean(i) ? 'active' : ''} aria-pressed={custom === Boolean(i)}
        onClick={()=>setCustom(Boolean(i))}>{label}</button>)}
    </div>
    <div className="svd-lab-grid shipment-grid"><div className="svd-plot-wrap" style={{ padding: '0.7rem' }}>
      <table style={{ width: '100%', fontSize: '0.9rem' }}><caption aria-live="polite">六箱共交甲 {demandA} 单位、乙 {demandB} 单位</caption>
        <thead><tr><th>环节</th><th>需求</th><th>上限</th><th>结果</th></tr></thead>
        <tbody>{rows.map(row=><tr key={row.name}><th scope="row">{row.name}（{row.unit}）</th>
          <td>{quantity(row.need)}</td><td>{row.limit}</td><td>{row.need > row.limit ? '不足' : '够用'}</td></tr>)}</tbody>
      </table>
      <label>第六箱到发运仓的时刻（第 {arrival} 拍）
        <input type="range" min="0" max="24" step="1" value={arrival}
          onChange={event => setArrival(Number(event.target.value))} />
      </label>
      <p className="svd-note">时刻 0 前五箱已到齐，每趟四拍，小车送完第五箱最快在时刻 20 回仓。图中末趟去程、返程各两拍。</p>
      <svg viewBox="0 0 360 84" role="img" aria-label={`最后一趟在时刻 ${departure} 发车、${departure + 2} 交货、${returnTime} 回仓，收工时刻为 ${deadline}。`}>
        <line x1="20" y1="49" x2="340" y2="49" stroke="var(--muted)" />
        <rect x={tickX(departure)} y="27" width="80" height="22" fill="var(--green)" />
        <rect x={tickX(departure + 2)} y="27" width="80" height="22" fill="var(--ink)" />
        <text x={tickX(departure + 1)} y="43" textAnchor="middle" fill="var(--paper)" fontSize="13">去程</text>
        <text x={tickX(departure + 3)} y="43" textAnchor="middle" fill="var(--paper)" fontSize="13">返程</text>
        <line x1={tickX(deadline)} x2={tickX(deadline)} y1="17" y2="53" stroke="var(--ink)" strokeDasharray="3 2" />
        <text x={tickX(deadline)} y="14" textAnchor="end" fill="var(--ink)" fontSize="13">收工</text>
        {Array.from({length: 9}, (_, i) => 20 + i).map(time =>
          <text key={time} x={tickX(time)} y="68" textAnchor="middle" fill="var(--ink)" fontSize="13">{time}</text>)}
      </svg>
      <p className="svd-note" aria-live="polite">{arrival > 20 ? '小车要等货 ' + (arrival - 20) + ' 拍。' : '小车不必等货。'}若六箱都能运到发运仓，末车最早在 {departure} 发车、{departure + 2} 交货、{returnTime} 回仓。
        {returnTime > deadline ? '晚了 ' + (returnTime - deadline) + ' 拍，交完还得把返程算进去。' :
          returnTime === deadline ? '回仓刚好赶上期限。' : '回仓时还剩 ' + (deadline - returnTime) + ' 拍。'}
      </p>
      </div><div className="svd-panel">
      <div className="vector-controls">{upgrades.map((item,i)=><label key={item.label}>
        <input type="checkbox" checked={chosen[i]} onChange={e=>setChosen(chosen.map((old,j)=>j === i ? e.target.checked : old))}/>
        {' ' + item.label}（{item.cost} 元）</label>)}</div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>六箱订单仍缺的环节</dt><dd>{missing.map(row=>row.name).join('、') || '全部够用'}</dd></div>
        <div><dt>实际可交</dt><dd>{delivered} 箱</dd></div>
        <div><dt>已选扩容费用</dt><dd>{cost} 元</dd></div>
        <div><dt>与只交原来五箱相比的净增收益</dt><dd>{6 * (delivered - 5) - cost} 元</dd></div>
      </dl>
      <p className="svd-note" aria-live="polite">
        {unnecessary.length
          ? <>试着撤去“{unnecessary[0].label}”。按这张订单，能省 {unnecessary[0].cost} 元，可交箱数不变。</>
          : missing.length
            ? cost > 0
              ? '费用已经计入，仍有环节不够。只有第六箱也能交付，才会多出六元贡献。'
              : '先看表中哪一项不足。只买能提高这一项上限的资源，再核对回仓时刻。'
            : <>六箱能交。逐项撤去已选项目，都会有一行从“够用”变为“不足”。这 {cost} 元已不能再省。</>}
      </p>
    </div></div>
  </section>;
}
