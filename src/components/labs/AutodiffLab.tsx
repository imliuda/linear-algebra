import { useState } from 'react';

function fmt(value: number) {
  return Number(value.toFixed(5)).toString().replace('-', '−');
}

const directions = [[1, 0], [0, 1], [1, 2], [1, -2], [1, -1], [-1, 4]];
const pair = (v: number[]) => '(' + v.map(fmt).join(', ') + ')';

export function AutodiffLab() {
  const [singular, setSingular] = useState(false);
  const [direction, setDirection] = useState(2);
  const [step, setStep] = useState(0.1);
  const [x, y] = singular ? [1, 2] : [2, 3];
  const [vx, vy] = directions[direction];
  const h = step * vx;
  const k = step * vy;
  const predicted = [2*x*h + k, y*h + x*k];
  const sizes = [x+h, y+k];
  const areas = [sizes[0]**2 + sizes[1], sizes[0]*sizes[1]];
  const actual = [areas[0] - (x*x + y), areas[1] - x*y];
  // Keep the scale fixed as t changes sign or magnitude. Zoom in along the kernel.
  const zoom = singular && 2*vx + vy === 0;
  const scale = zoom ? 2000 : 110;
  const position = (v: number) => 275 + scale*v;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="ad-lab-title">
      <div className="svd-lab-head"><h3 id="ad-lab-title">两批用料的预测与实际增量</h3>
      <p>尺寸 x、y 以米计。第一批裁边长为 x 的方板和宽 1、长 y 的附板，共用 x² + y 平方米。第二批裁一块 x 乘 y 的长板，用 xy 平方米。把两项尺寸改变 tv，比较用料增量。</p></div>
      <div className="vector-controls">
        <label>起点 <select value={Number(singular)} onChange={e => setSingular(e.target.value === '1')}>
          <option value="0">(2, 3)</option><option value="1">(1, 2)</option>
        </select></label>
        <label>方向 v <select value={direction} onChange={e => setDirection(Number(e.target.value))}>
          {directions.map((v,i) => <option key={i} value={i}>{pair(v)}</option>)}
        </select></label>
        <label>t = {fmt(step)} <input type="range" min="-0.2" max="0.2" step="0.01" value={step} onChange={e => setStep(Number(e.target.value))}/></label>
      </div>
      <div className="vector-presets">
        <button type="button" disabled={step === 0} onClick={() => setStep(t => -t)}>反向走同样远</button>
      </div>
      <p className="svd-note" aria-live="polite">新尺寸 {pair(sizes)} 米，两批用料 {pair(areas)} 平方米。</p>
      <figure className="svd-plot-wrap">
        <svg viewBox="0 0 480 140" data-scale={scale} role="img" aria-label="两批用料的增量，单位平方米。圆圈是一阶预测，竖线是按新尺寸算出的增量。横轴共用同一刻度。">
          {[-3,-2,-1,0,1,2,3].map(i => {
            const v = i*(zoom ? 0.025 : 0.5);
            return <g key={i}>
              <line x1={position(v)} x2={position(v)} y1="14" y2="94" stroke={i === 0 ? 'var(--muted)' : 'var(--line)'} />
              <text x={position(v)} y="112" textAnchor="middle" fill="var(--ink)" fontSize="13">{fmt(v)}</text>
            </g>;
          })}
          {[0,1].map(i => <g key={i} transform={'translate(0,'+(32+i*44)+')'}>
            <text x="6" y="5" fill="var(--ink)" fontSize="14">第{i+1}批</text>
            <line x1="95" x2="455" stroke="var(--line)" />
            <circle cx={position(predicted[i])} cy="0" r="6" fill="none" stroke="var(--green)" strokeWidth="3"/>
            <line x1={position(actual[i])} x2={position(actual[i])} y1="-10" y2="10" stroke="var(--orange)" strokeWidth="2"/>
          </g>)}
        </svg>
        <figcaption>横轴为用料变化（平方米）。空心圆是一阶预测，竖线是实际增量。{zoom && '这里两项预测都为零，横轴已放大。'}</figcaption>
      </figure>
      <table className="calc-table" aria-live="polite"><thead><tr><th>用料（㎡）</th><th>一阶预测</th><th>实际增量</th><th>实际减预测</th></tr></thead>
        <tbody>{actual.map((v,i) => <tr key={i}><th>第{i+1}批</th><td>{fmt(predicted[i])}</td><td>{fmt(v)}</td><td>{fmt(v-predicted[i])}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

export function BranchLab() {
  const [z, setZ] = useState(3);
  const [weight, setWeight] = useState(1);
  const square = weight * 2 * z;
  const linear = 4;
  return <section className="svd-lab vector-lab" aria-labelledby="branch-lab-title">
    <div className="svd-lab-head"><h3 id="branch-lab-title">同一个输入的两份梯度贡献</h3>
    <p>同一个 z 沿两条支路算出 a = z² 和 b = 4z。最后把 a 乘以 u₁，再加上 b，得到 S = u₁a + b。把平方支路的权重调成负数，增大 z 还能提高评分吗？</p></div>
    <div className="vector-controls">
      <label>输入 z = {z} <input type="range" min="-3" max="3" step="0.5" value={z} onChange={e => setZ(Number(e.target.value))}/></label>
      <label>平方支路的权重 <select value={weight} onChange={e => setWeight(Number(e.target.value))}>
        {[-1,0,1].map(v => <option key={v} value={v}>{fmt(v)}</option>)}
      </select></label>
    </div>
    <table className="calc-table" aria-live="polite"><thead><tr><th>路径</th><th>输出</th><th>权重</th><th>斜率</th><th>回传值</th></tr></thead>
      <tbody><tr><th>平方</th><td>{fmt(z*z)}</td><td>{fmt(weight)}</td><td>{fmt(2*z)}</td><td>{fmt(square)}</td></tr>
        <tr><th>线性</th><td>{fmt(4*z)}</td><td>1</td><td>4</td><td>4</td></tr></tbody>
    </table>
    <dl className="svd-readout" aria-live="polite"><div><dt>总评分 S</dt><dd>{fmt(weight*z*z+4*z)}</dd></div>
      <div><dt>评分对 z 的导数</dt><dd>{fmt(square+linear)}</dd></div></dl>
    <p className="svd-note" aria-live="polite">
      {square+linear===0
        ? <>两条路传回 −4 和 4。若漏掉线性支路，就会报出 −4。两条都算上，一阶项为零，走一步 t 后总分{weight>0?'增加':'减少'} t²。</>
        : <>若只沿平方支路往回走，会得到 {fmt(square)}。另一条路还要加上 4。{square<0?'两条路的贡献符号相反，能否让它们恰好抵消？':'试着让两条路传回不同符号的数，再移动输入。'}</>}
    </p>
  </section>;
}
