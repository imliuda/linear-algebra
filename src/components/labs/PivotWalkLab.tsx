import { useState } from 'react';

const variables = ['x', 'y', 's₁', 's₂', 's₃'];
// Each row stores a constant followed by coefficients of x, y and the three slacks.
type Dictionary = { basis: number[]; rows: number[][]; objective: number[] };
function startingDictionary(capacity: number): Dictionary {
  return {
    basis: [2, 3, 4],
    rows: [[4,-1,0,0,0,0], [4,0,-1,0,0,0], [capacity,-1,-1,0,0,0]],
    objective: [0,2,3,0,0,0],
  };
}
function pivot(current: Dictionary, entering: number, row: number): Dictionary {
  const exiting = current.basis[row];
  const source = current.rows[row];
  const coefficient = source[1 + entering];
  const replacement = source.map(v => -v / coefficient);
  replacement[1 + entering] = 0;
  replacement[1 + exiting] = 1 / coefficient;

  function substitute(original: number[]) {
    const factor = original[1 + entering];
    return original.map((v,i) => i === 1 + entering ? 0 : v + factor * replacement[i]);
  }
  return {
    basis: current.basis.map((v,i) => i === row ? entering : v),
    rows: current.rows.map((v,i) => i === row ? replacement : substitute(v)),
    objective: substitute(current.objective),
  };
}
function expression(row: number[]) {
  let result = String(row[0]);
  variables.forEach((symbol,j) => {
    const coeff = row[j+1];
    if (coeff) result += (coeff < 0 ? ' − ' : ' + ') + (Math.abs(coeff) === 1 ? '' : Math.abs(coeff)) + symbol;
  });
  return result;
}

export function PivotWalkLab() {
  const [capacity, setCapacity] = useState(6);
  const [history, setHistory] = useState<Dictionary[]>([startingDictionary(6)]);
  const [entering, setEntering] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const current = history[history.length-1];
  const nonbasic = variables.map((_,j) => j).filter(j => !current.basis.includes(j));
  const choices = nonbasic.filter(j => current.objective[j+1] > 0);
  const values = variables.map((_,j) => {
    const i = current.basis.indexOf(j);
    return i === -1 ? 0 : current.rows[i][0];
  });
  const bounds = current.rows.map(row => {
    if (entering === null || row[entering+1] >= 0) return Infinity;
    return row[0] / -row[entering+1];
  });
  const limit = Math.min(...bounds);

  function restart(next: number) {
    setCapacity(next);
    setHistory([startingDictionary(next)]);
    setEntering(null);
    setFeedback('');
  }
  function chooseLeaving(i: number) {
    if (entering === null) return;
    const name = variables[current.basis[i]];
    if (!Number.isFinite(bounds[i])) {
      setFeedback(name + ' 不随这一步减少，它没有给出步长上限。');
      return;
    }
    if (bounds[i] > limit) {
      const first = bounds.indexOf(limit);
      const violated = current.rows[first];
      const nextValue = violated[0] + violated[entering+1] * bounds[i];
      setFeedback('若走 ' + bounds[i] + ' 步，' + variables[current.basis[first]] + ' 会变为 ' + nextValue + '，违反非负约束。');
      return;
    }
    setHistory([...history, pivot(current, entering, i)]);
    setFeedback(variables[entering] + ' 进入，' + name + ' 离开。步长 ' + limit + '，收益增加 ' + (limit * current.objective[1+entering]) + '。');
    setEntering(null);
  }

  return <section className="svd-lab vector-lab" aria-labelledby="pivot-walk-title">
    <div className="svd-lab-head"><h3 id="pivot-walk-title">单纯形法的换基与步长</h3>
      <p>两种散茶各限 4 千克，包装上限是两种合计的千克数。先选一个约化成本为正的变量，再看哪个基变量最先降到零。每次选完，把两个非基变量设为零就能读出新排班。</p></div>
    <div className="svd-lab-grid pivot-grid"><div>
      <div className="vector-presets" role="group" aria-label="包装线容量">
        {[6,4].map(n => <button key={n} type="button" aria-pressed={capacity===n} className={capacity===n?'active':''} onClick={()=>restart(n)}>包装上限 {n}</button>)}
      </div>
      <table className="calc-table"><thead><tr><th>当前等式</th><th>{entering === null ? '步长上限' : '增加 ' + variables[entering] + ' 的上限'}</th></tr></thead>
        <tbody>{current.rows.map((row,i)=><tr key={current.basis[i]}><th scope="row">{variables[current.basis[i]]} = {expression(row)}</th>
          <td>{entering === null ? '—' : Number.isFinite(bounds[i]) ? row[0] + ' / ' + -row[entering+1] + ' = ' + bounds[i] : '不限制'}</td></tr>)}</tbody></table>
      <p>z = {expression(current.objective)}</p>
      {capacity === 6 && entering === 2 && values[0] === 4 && values[1] === 2 &&
        <p>甲少装一份，包装容量留给乙。甲少赚 2 元，乙多赚 3 元。乙只剩两份可装。</p>}
      {entering !== null && <p className="pivot-step" aria-live="polite">
        {variables[entering]} 每增加 1，净收益增加 {current.objective[1+entering]} 元。{limit===0 ?
          '有一项已为零，再减就会变负。这次只能换基，不能移动。' :
          '最多增加 '+limit+'，可多赚 '+limit*current.objective[1+entering]+' 元。'}
      </p>}
      <dl className="svd-readout" aria-live="polite">
        <div><dt>排班 (x, y)</dt><dd>({values[0]}, {values[1]})</dd></div>
        <div><dt>收益</dt><dd>{current.objective[0]}</dd></div>
        <div><dt>基变量</dt><dd>{current.basis.map(j=>variables[j]).join('、')}</dd></div>
        <div><dt>非基变量</dt><dd>{nonbasic.map(j=>variables[j]).join('、')}</dd></div>
      </dl>
      <p>包装每份按 2 元、乙的限额每份再按 1 元计，总报价 {capacity * 2 + 4} 元。
        {current.objective[0] === capacity * 2 + 4
          ? '当前收益已达到这份上界。'
          : '当前排程还差 ' + (capacity * 2 + 4 - current.objective[0]) + ' 元。'}
      </p>
      </div><div className="svd-panel">
      {choices.length > 0 ? <>
        <p>选择进基变量</p><div className="vector-presets">{choices.map(j=><button key={j} type="button" aria-pressed={entering===j} onClick={()=>{setEntering(j);setFeedback('');}}>{variables[j]} 进入</button>)}</div>
        {entering !== null && <><p>选择离基变量</p><div className="vector-presets">{current.basis.map((j,i)=><button key={j} type="button" onClick={()=>chooseLeaving(i)}>{variables[j]} 离开</button>)}</div></>}
      </> : <p>目标等式里每个非基变量的系数都不大于零。把它们取零，这份排班已经达到上界。</p>}
      <p className="svd-note" aria-live="polite">{feedback}</p>
      <div className="vector-presets">
        <button type="button" disabled={history.length===1} onClick={()=>{setHistory(history.slice(0,-1));setEntering(null);setFeedback('');}}>退回一步</button>
        <button type="button" onClick={()=>restart(capacity)}>重新排班</button>
      </div>
    </div></div>
  </section>;
}
