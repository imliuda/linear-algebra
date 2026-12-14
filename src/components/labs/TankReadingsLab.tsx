import { useState } from 'react';

const lastStep = 8;
const alarm = 7;
const xAt = (step: number) => 39 + 40 * step;
const yAt = (litres: number) => 180 - 9 * litres;
const display = (litres: number) => Number(litres.toFixed(4));

export function TankReadingsLab() {
  const [afterTransfer, setAfterTransfer] = useState(false);
  const [step, setStep] = useState(0);
  const upper = [16];
  const lower = [0];
  for (let k = 0; k < step; k++) {
    const transfer = upper[k] / 2;
    upper.push(upper[k] - transfer);
    lower.push(afterTransfer ? (lower[k] + transfer) / 2 : lower[k] / 2 + transfer);
  }

  const points = (amounts: number[]) => amounts.map((amount, k) => xAt(k) + ',' + yAt(amount)).join(' ');
  return (
    <section className="svd-lab vector-lab" aria-labelledby="tank-readings-title">
      <div className="svd-lab-head">
        <h3 id="tank-readings-title">两只水箱的轮末读数与报警</h3>
        <p>实线是上箱，虚线是下箱。每轮结束时读表，下箱超过 7 升就报警。先预测前两次读数，再移动滑块。</p>
      </div>
      <div className="svd-lab-grid geometry-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 394 224" role="img" aria-label={'第 ' + step + ' 轮结束，上箱 ' + display(upper[step]) + ' 升，下箱 ' + display(lower[step]) + ' 升'}>
            <text x="12" y="17" fontSize="15" fill="var(--ink)">水量（升）</text>
            {[0, 4, 8, 12, 16].map(value => <g key={value}>
              <line x1={xAt(0)} x2={xAt(lastStep)} y1={yAt(value)} y2={yAt(value)} stroke="var(--line)" />
              <text x="32" y={yAt(value) + 4} textAnchor="end" fontSize="16" fill="var(--ink)">{value}</text>
            </g>)}
            {[0, 2, 4, 6, 8].map(k => <text key={k} x={xAt(k)} y="200" textAnchor="middle" fontSize="16" fill="var(--ink)">{k}</text>)}
            <text x={xAt(lastStep)} y="220" textAnchor="end" fontSize="15" fill="var(--ink)">已过轮数</text>
            <line x1={xAt(0)} x2={xAt(lastStep)} y1={yAt(alarm)} y2={yAt(alarm)} stroke="var(--muted)" strokeDasharray="2 4" />
            <text x={xAt(lastStep)} y={yAt(alarm) - 4} textAnchor="end" fontSize="16" fill="var(--muted)">报警线 7 升</text>
            <polyline points={points(upper)} fill="none" stroke="var(--green)" strokeWidth="2.5" />
            <polyline points={points(lower)} fill="none" stroke="var(--orange)" strokeWidth="2.5" strokeDasharray="6 4" />
            <circle cx={xAt(step)} cy={yAt(upper[step])} r="5" fill="var(--green)" />
            <circle cx={xAt(step)} cy={yAt(lower[step])} r="3.5" fill="var(--paper)" stroke="var(--orange)" strokeWidth="2" />
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="下箱排水顺序">
            <button type="button" aria-pressed={!afterTransfer} className={!afterTransfer ? 'active' : ''} onClick={() => setAfterTransfer(false)}>先排一半，再收水</button>
            <button type="button" aria-pressed={afterTransfer} className={afterTransfer ? 'active' : ''} onClick={() => setAfterTransfer(true)}>先收水，再排一半</button>
          </div>
          <div className="vector-controls">
            <label>已过轮数 <b>{step}</b>
              <input type="range" min="0" max={lastStep} step="1" value={step} onChange={e => setStep(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>上箱（升）</dt><dd>{display(upper[step])}</dd></div>
            <div><dt>下箱（升）</dt><dd>{display(lower[step])}</dd></div>
            <div><dt>下箱历次读表的最高值（升）</dt><dd>{display(Math.max(...lower))}</dd></div>
            <div><dt>本轮读表是否报警</dt><dd>{lower[step] > alarm ? '是' : '否'}</dd></div>
          </dl>
          <p className="svd-note" aria-live="polite">截至本轮，共报警 {lower.filter(n => n > alarm).length} 次。已排出 {display(16-upper[step]-lower[step])} 升。</p>
        </div>
      </div>
    </section>
  );
}
