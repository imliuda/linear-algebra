import { useState } from 'react';
import './ScreenReturn.css';

// Use thirds internally so optimality is an exact integer test, including at 10/3.
const records = [[3, 2, 6], [3, 2, 5], [2, 1, 7]] as const;
const names = ['甲', '乙', '丙'];
const fraction = (n: number, d = 3) => n % d === 0 ? String(n/d) : n % 3 === 0 && d === 9 ? n/3 + '/3' : n + '/' + d;
const pair = (x: number, y: number) => '(' + fraction(x) + ', ' + fraction(y) + ')';
const ticks = Array.from({length: 10}, (_, i) => i);
const left = (value: number) => 48 + 14*value;

export function ScreenReturn() {
  const [record, selectRecord] = useState(0);
  const [[x,y], setPoint] = useState([9,6]);
  const [a,b,c] = records[record];
  const prediction = [x,y,x+y];
  const residual = prediction.map((p,i)=>3*records[record][i]-p);
  const [dx,dy] = [residual[0]+residual[2], residual[1]+residual[2]];
  const cost = residual.reduce((sum,r)=>sum+r*r,0);
  const gap = c-a-b;
  const best = dx===0 && dy===0;

  return <section className="screen-return" id="screen-return" aria-labelledby="screen-lab">
    <h4 id="screen-lab">换一份记录，两个分项都要重调吗？</h4>
    <p>先看甲。两个分项记成了 3 和 2，合计却记成了 6。预测时只能调分项 x、y，第三格自动填入 x + y。滑块每次移动 1/3，换记录时保留 x 和 y。试着让三格的误差平方和最小。</p>
    <div className="records">
      {records.map((r,i)=><button type="button" key={i} onClick={()=>selectRecord(i)} aria-pressed={record===i}>
        {names[i]} · ({r.join(', ')})
      </button>)}
    </div>
    <div className="workbench">
      <div>
        <label>第一项 x = {fraction(x)}
          <input type="range" min="0" max="15" value={x} aria-valuetext={'刻度 '+fraction(x)} onChange={e=>setPoint([e.target.valueAsNumber,y])}/>
        </label>
        <label>第二项 y = {fraction(y)}
          <input type="range" min="0" max="12" value={y} aria-valuetext={'刻度 '+fraction(y)} onChange={e=>setPoint([x,e.target.valueAsNumber])}/>
        </label>
        <button type="button" onClick={()=>setPoint([3*a,3*b])}>照抄前两格</button>
        <button type="button" onClick={()=>setPoint([3*a+gap,3*b+gap])}>沿垂线修正</button>
      </div>
      <figure>
        <svg viewBox="0 -12 482 238" role="img" aria-label={'三格预测值 '+prediction.map(n=>fraction(n)).join('、')+'，原始记录 '+records[record].join('、')}>
          {ticks.map(t=><g key={t}>
            <path d={`M${left(t*3)} 12V184`} stroke="var(--line)"/>
            <text x={left(t*3)} y="207" textAnchor="middle">{t}</text>
          </g>)}
          {prediction.map((p,i)=>{
            const goal=left(records[record][i]*3), here=left(p);
            return <g key={i} transform={`translate(0 ${34+i*64})`}>
              <text x="5" y="5">{['x','y','和'][i]}</text>
              <path d="M48 0H426" stroke="var(--line-strong)"/>
              <path d={`M${goal} 0H${here}`} stroke="var(--orange)" strokeWidth="4"/>
              <circle cx={goal} r="10" fill="var(--paper)" stroke="var(--orange)" strokeWidth="2"/>
              <rect x={here-5} y="-5" width="10" height="10" fill="var(--green)" />
              <text x={here} y="-16" textAnchor="middle">{fraction(p)}</text>
            </g>;
          })}
        </svg>
        <figcaption>空圈是原始记录，实心方块是预测值。</figcaption>
      </figure>
    </div>
    <div role="status">
      <div className="checks">
        <span>误差平方和<b>{fraction(cost,9)}</b></span>
        <span>转置回传的误差<b>{pair(dx,dy)}</b></span>
      </div>
      <p>{best ? cost===0 ? '完全吻合。三格读数都能复现。' :
        '仍有误差，两项回传却都为零。再改任一分项，误差平方和只会更大。' :
        '回传的第一项是第一格与第三格的误差之和，第二项是第二格与第三格的误差之和。试着让它们同时归零。'}</p>
    </div>
  </section>;
}
