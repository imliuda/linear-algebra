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
    <p>每份记录都是两袋米分开称、再一起称的三次读数，单位为千克。滑块调节两袋各自的估计质量 x、y，第三格自动填入 x + y。每小格是 1/3 千克。先给甲找出误差平方和最小的填法，再换丙。滑块会留在原处。</p>
    <div className="records">
      {records.map((r,i)=><button type="button" key={i} onClick={()=>selectRecord(i)} aria-pressed={record===i}>
        {names[i]} · ({r.join(', ')})
      </button>)}
    </div>
    <div className="workbench">
      <div>
        <label>第一袋 x = {fraction(x)}
          <input type="range" min="0" max="15" value={x} aria-valuetext={'刻度 '+fraction(x)} onChange={e=>setPoint([e.target.valueAsNumber,y])}/>
        </label>
        <label>第二袋 y = {fraction(y)}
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
        <figcaption>记录{names[record]}的三个空圈标出实测值 {records[record].join('、')}。方块标出预测值 {prediction.map(n=>fraction(n)).join('、')}，末项始终等于前两项之和。</figcaption>
      </figure>
    </div>
    <div role="status">
      <p>记录{names[record]}的合计减去两袋读数，{c} − {a} − {b} = {gap} 千克。</p>
      <div className="checks">
        <span>误差平方和（千克²）<b>{fraction(cost,9)}</b></span>
        <span>转置回传的误差（千克）<b>{pair(dx,dy)}</b></span>
      </div>
      <p>实测减去预测，三格残差依次是 {residual.map(n=>fraction(n).replace('-', '−')).join('、')} 千克。
        {best ? cost===0 ? '三格都吻合，回传自然是零。' :
          '前两格各自的残差都恰好抵消了合计的残差。回传的两个零说明已经到了垂足，三次称重仍有出入。' :
          '把第一格的残差加上合计的残差，就得到第一个回传值。第二格也这样算。试着让两项都归零。'}</p>
      {record===2 && <p>{best
        ? '甲和丙共用这三个方块。丙的每格残差都是甲的 4 倍，平方和从 1/3 增到 16/3。切回甲，再点“照抄前两格”，看看方块怎样移动。'
        : '先点“沿垂线修正”，再切换甲、丙。观察空圈和方块各有什么变化。'}</p>}
    </div>
  </section>;
}
