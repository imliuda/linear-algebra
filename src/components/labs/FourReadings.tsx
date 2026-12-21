import { basePath } from '@/scripts/site';
import { useState } from 'react';
import '@/styles/inquiry.css';

export function FourReadings() {
  const [base, setBase] = useState(3);
  const [swing, setSwing] = useState(1);
  const [changed, setChanged] = useState(false);
  const observed = [4, 8, changed ? 5 : 4, 0];
  const model = [base, base+swing, base, base-swing];
  const negative = model.findIndex(n => n < 0);
  const errors = observed.map((n,i) => n-model[i]);
  const loss = errors.reduce((sum,n) => sum+n*n, 0);
  const exact = loss === 0;
  const best = errors[0]+errors[1]+errors[2]+errors[3] === 0 && errors[1] === errors[3];

  return <section className="inquiry" id="four-readings" aria-labelledby="day-title">
    <h3 id="day-title">用两个数还原四段租车次数</h3>
    <p>从零时起，把一天分成四段，每段 6 小时。圆圈表示每段实际租车的总次数，方块表示预测值。四段先各填底数 a，第二段加 b，第四段减 b。调节底数 a 和起伏 b，能让四个方块都落在圆圈中心吗？</p>
    <div className="choices">
      <button type="button" aria-pressed={!changed} onClick={() => setChanged(false)}>原来的四段</button>
      <button type="button" aria-pressed={changed} onClick={() => setChanged(true)}>第三段多一次</button>
    </div>
    <svg viewBox="0 0 360 201" width="450" role="img" aria-label={'记录 ' + observed.join('、') + '，预测 ' + model.join('、')}>
      <line x1="8" x2="352" y1="144" y2="144" stroke="var(--line-strong)" />
      {model.map((value,i) => {
        const x = 48 + 88*i;
        const y = 144 - 12*value;
        const goal = 144 - 12*observed[i];
        return <g key={i}>
          <line x1={x} x2={x} y1={goal} y2={y} stroke="var(--red)" strokeWidth="2" strokeDasharray="3 2"/>
          <circle cx={x} cy={goal} r="9" fill="none" stroke="var(--blue)" strokeWidth="2"/>
          <rect x={x-4} y={y-4} width="8" height="8" fill={value < 0 ? 'var(--red)' : 'var(--green)'}/>
          <text x={x} y="194" fontSize="13" textAnchor="middle" fill="var(--ink)">{i*6}–{(i+1)*6} 时</text>
        </g>;
      })}
    </svg>
    <p>记录为 ({observed.join(', ')})，预测为 ({model.join(', ')})。</p>
    <label>底数 a = {base}<input type="range" min="2" max="6" step=".25" value={base} onChange={e => setBase(Number(e.target.value))}/></label>
    <label>起伏 b = {swing}<input type="range" min="-4" max="4" step=".25" value={swing} onChange={e => setSwing(Number(e.target.value))}/></label>
    <p className="result" role="status">平方误差之和为 {loss}。{negative >= 0 ?
      `${negative === 1 ? '第二段' : '第四段'}能租出 −${-model[negative]} 次吗？公式允许负值，用来排班时要让四段都非负。这恰好要求 a ≥ |b|。试着把 b 往 0 调。` :
      exact ? '四段都对上了。只改第三段，试试能否再做到。' :
      best ? '已经最近了。哪怕再抬高一点来照顾第三段，也会让其余三段付出更大的代价。' :
      changed ? '第一段和第三段总是一起动。能把误差分摊得更好吗？' : '先看第一段（0–6 时）。调哪个数能改变它？'}</p>
    <details>
      <summary>第三段多一次，为什么两个数就不够用了？</summary>
      <p>预测值是 (a, a+b, a, a−b)。第一段和第三段总相等，可改过的记录要求第一段是 4，第三段是 5。即使允许 a、b 取任意实数，也满足不了这两个条件。</p>
      <p>不能完全对齐时，试试让四项偏差加起来为零，同时让第二段和第四段的偏差相等。两种调整都失去了改进的余地。<a href={basePath + '/book/core/09/exercises/#exercise-9.13'}>用投影证明这一次确实最近</a>。</p>
    </details>
  </section>;
}
