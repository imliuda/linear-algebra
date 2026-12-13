import { useState } from 'react';

const size = 3;
const rhs = [80, 80, 80, 0, 0, 0, 0, 0, 0];
const dot = (a: number[], b: number[]) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const format = (n: number) => String(Number(n.toFixed(3))).replace('-', '−');

// Number the interior points down each column, as in the chapter-opening diagram.
function applyPlate(v: number[]) {
  return v.map((value, i) => {
    const row = i % size;
    const col = Math.floor(i / size);
    let balance = 4 * value;
    if (row > 0) balance -= v[i - 1];
    if (row < size - 1) balance -= v[i + 1];
    if (col > 0) balance -= v[i - size];
    if (col < size - 1) balance -= v[i + size];
    return balance;
  });
}

function solveSteps() {
  let temperature = rhs.map(() => 0);
  let residual = [...rhs];
  let direction = [...residual];
  const steps = [{ temperature, residual }];
  for (let k = 0; k < rhs.length && dot(residual, residual) > 1e-20; k += 1) {
    const product = applyPlate(direction);
    const squaredNorm = dot(residual, residual);
    const alpha = squaredNorm / dot(direction, product);
    temperature = temperature.map((value, i) => value + alpha * direction[i]);
    const nextResidual = residual.map((value, i) => value - alpha * product[i]);
    const beta = dot(nextResidual, nextResidual) / squaredNorm;
    direction = nextResidual.map((value, i) => value + beta * direction[i]);
    residual = nextResidual;
    const predicted = applyPlate(temperature);
    steps.push({ temperature, residual: rhs.map((value, i) => value - predicted[i]) });
  }
  return steps;
}

const steps = solveSteps();

export function PlateIterationLab() {
  const [k, setK] = useState(0);
  const [showResidual, setShowResidual] = useState(false);
  const { temperature, residual } = steps[k];
  const values = showResidual ? residual : temperature;
  const maxResidual = Math.max(...residual.map(Math.abs));
  return <section className="svd-lab vector-lab" aria-labelledby="plate-iteration-title">
    <div className="svd-lab-head">
      <h3 id="plate-iteration-title">第几步能改动最右列？</h3>
      <p>左边界 80 °C，其余三边 0 °C。九个内点从零开始，按共轭梯度逐步求稳态解。切换读数可查看当前温度或每行还差多少才平衡。</p>
    </div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 302 225" role="img" aria-label={'第 ' + k + ' 步，按列排列的' + (showResidual ? '残差' : '温度估计') + '为 ' + values.map(format).join('，')}>
        <text x="148" y="18" textAnchor="middle" fill="var(--ink)" fontSize="14">{showResidual ? '各行残差 b − Ax' : '各点温度估计（°C）'}</text>
        <text x="17" y="120" fill="var(--ink)" fontSize="13">80°</text>
        <text x="263" y="120" fill="var(--ink)" fontSize="13">0°</text>
        {values.map((value, i) => {
          const x = 48 + Math.floor(i / size) * 67;
          const y = 37 + (i % size) * 55;
          return <g key={i}>
            <rect x={x} y={y} width="65" height="53" rx="3" fill={value < 0 ? 'var(--blue)' : 'var(--orange)'} fillOpacity={Math.min(0.45, Math.abs(value)/110)} stroke="var(--line)"/>
            <text x={x+5} y={y+13} fontSize="10" fill="var(--muted)">{i+1}</text>
            <text x={x+32} y={y+34} textAnchor="middle" fontSize="15" fill="var(--ink)">{format(value)}</text>
          </g>;
        })}
      </svg>
    </div><div className="svd-panel">
      <div className="vector-controls">
        <label>迭代步数 <b>{k}</b><input type="range" min="0" max={steps.length-1} step="1" value={k} onChange={e=>setK(Number(e.target.value))}/></label>
        <label><input type="checkbox" checked={showResidual} onChange={e=>setShowResidual(e.target.checked)}/> 显示各行残差</label>
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>中央点温度估计（°C）</dt><dd>{format(temperature[4])}</dd></div>
        <div><dt>代回方程后最大的绝对残差</dt><dd>{format(maxResidual)}</dd></div>
      </dl>
      <p className="svd-note">步数记录求解器做过几次修正。图中数值保留至多三位小数。</p>
    </div></div>
  </section>;
}
