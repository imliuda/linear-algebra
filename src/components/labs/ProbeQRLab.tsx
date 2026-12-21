import { useState } from 'react';

const matrix = [[1, -0.5, -1], [1, 1.5, 0], [1, -0.5, 1], [1, 1.5, 2]];
const modes = ['原始四行', '第一轮', '第二轮'];
const fmt = (x: number) => String(Number(x.toFixed(3))).replace('-', '−');

function rotate(rows: number[][], i: number, j: number) {
  const a = rows[i], b = rows[j];
  rows[i] = a.map((value,k)=>(value+b[k])*Math.SQRT1_2);
  rows[j] = a.map((value,k)=>(b[k]-value)*Math.SQRT1_2);
}

export function ProbeQRLab() {
  const [stage, setStage] = useState(0);
  const [offset, setOffset] = useState(2);
  const rows = matrix.map((row,i) => [...row, i+1+[1,-1,-1,1][i]*offset/2]);
  if (stage >= 1) {
    rotate(rows,0,1);
    rotate(rows,2,3);
  }
  if (stage >= 2) {
    rotate(rows,0,2);
    rotate(rows,1,3);
  }
  const residual = rows.map(([a,,c,b])=>b-(2*a+c));
  const final = stage === 2;
  const notes = [
    '先让第 1、2 行配成一对，第 3、4 行配成另一对。每一对的首项都相同。',
    '再把第 1、3 行配对，第 2、4 行配对。比较第 2、4 行的三个系数，预测做差后还会留下什么。',
    '末行左边全是零。改变 t，观察哪些读数坐标跟着变动。最后一项保留了偏差的符号。',
  ];
  return <section className="svd-lab vector-lab" aria-labelledby="probe-qr-title">
    <div className="svd-lab-head">
      <h3 id="probe-qr-title">把平板的四个高度分成两对</h3>
      <p>原表右侧是四处高度（毫米）。每一对行同时取和与差，再各除以 √2。竖线右边是一起变换的读数，最右列是用同一个估计 (2, 0, 1) 计算的残差。显示值取到小数点后三位。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 420 274" role="img"
          aria-label={modes[stage]+'，依次为三个系数、读数与残差。'+rows.map((row,i)=>[...row,residual[i]].map(fmt).join('，')).join('。')}>
          <g textAnchor="middle" fontSize="16" fill="var(--ink)">
            {['第一列','第二列','第三列','读数','残差'].map((s,k)=>
              <text key={s} x={48+81*k} y="30">{s}</text>)}
            {rows.map((row,i)=>{
              const y = 70+48*i;
              const highlight = final && i===3;
              return <g key={i}>
                <rect x="9" y={y-23} width="402" height="40" rx="4"
                  fill={highlight?'var(--orange)':'var(--green)'} opacity={highlight?0.18:0.07}/>
                {[...row,residual[i]].map((value,k)=>
                  <text key={k} x={48+81*k} y={y+3} fontWeight={highlight||k===3?650:400}>{fmt(value)}</text>)}
              </g>;
            })}
            <path d="M250 39 V235 M331 39 V235" stroke="var(--muted)" strokeWidth="1.3" />
            <text x="210" y="260">{['原始系数与读数','已组合第 1、2 行与第 3、4 行','前三行回代，第四行核对'][stage]}</text>
          </g>
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="正交消元步骤">
          {modes.map((s,i)=><button key={s} type="button" className={i===stage?'active':''}
            aria-pressed={i===stage} onClick={()=>setStage(i)}>{s}</button>)}
        </div>
        <div className="vector-controls">
          <label>法向偏移 t <b>{fmt(offset)}</b>
            <input type="range" min="-3" max="3" step="0.5" value={offset}
              onChange={e=>setOffset(e.target.valueAsNumber)}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>当前四项读数</dt><dd>({rows.map(row=>fmt(row[3])).join(', ')})</dd></div>
          <div><dt>残差的四个分量</dt><dd>({residual.map(fmt).join(', ')})</dd></div>
          <div><dt>残差长度</dt><dd>{fmt(Math.hypot(...residual))}</dd></div>
        </dl>
        <p className="svd-note">{notes[stage]}</p>
        {final && <p className="svd-note" role="status">
          {offset === 0 ? '四只探头都恰好符合拟合平面。' :
            '第一只探头在平面上的预测值是 1 毫米，实测'+fmt(1+offset/2)+' 毫米，'+
            (offset>0?'高':'低')+'了 '+fmt(Math.abs(offset)/2)+' 毫米。把 t 改成相反数，比较偏差方向和残差长度。'}
        </p>}
      </div>
    </div>
  </section>;
}
