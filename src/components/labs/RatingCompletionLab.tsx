import { useState } from 'react';

const fmt = (n: number) => String(Number(n.toFixed(3))).replace('-', '−');
const stages = ['两条评分', '补看左下格', '核对留出评分'];

export function RatingCompletionLab() {
  const [stage,setStage] = useState(0);
  const [x,setX] = useState(2);
  const y = 4/x;
  const training = stage===0?0:(y-2)**2;
  const predicted = [4,x,y,1];
  const actual = [4,3,2,1];
  return <section className="svd-lab vector-lab" aria-labelledby="rating-completion-title">
    <div className="svd-lab-head">
      <h3 id="rating-completion-title">同样的已知评分，多种补全</h3>
      <p>固定对角两格，令右上格为 x，左下格自动取 4/x。标着“已知”的格子用于训练，虚线框内的评分未知，标着“留出”的格子只用于核对。分数显示到小数点后三位。</p>
    </div>
    <div className="svd-lab-grid">
      <div className="svd-plot-wrap">
        <svg viewBox="0 0 358 265" role="img" aria-label={'候选评分按行依次为 '+predicted.map(fmt).join('、')+'。'+stages[stage]}>
          <g textAnchor="middle" fill="var(--ink)" fontSize="15">
            <text x="132" y="32">课程一</text><text x="265" y="32">课程二</text>
            <text x="37" y="96">甲</text><text x="37" y="194">乙</text>
          </g>
          {predicted.map((v,i)=>{
            const known = i===0 || i===3 || (i===2 && stage>0);
            const test = i===1 && stage===2;
            const color = known?'var(--green)':test?'var(--orange)':'var(--muted)';
            return <g key={i} transform={'translate('+(70+133*(i%2))+' '+(49+98*Math.floor(i/2))+')'}>
              <rect width="124" height="87" rx="7" fill={color} fillOpacity={known||test?0.09:0}
                stroke={color} strokeWidth="1.8" strokeDasharray={known||test?undefined:'5 4'}/>
              <g fill="var(--ink)" textAnchor="middle">
                <text x="62" y="29" fontSize="14">{known?'已知 '+actual[i]:test?'留出 '+actual[i]:'未知'}</text>
                <text x="62" y="62" fontSize="17" fontWeight="600" data-rating={i}>预测 {fmt(v)}</text>
              </g>
            </g>;
          })}
        </svg>
      </div>
      <div className="svd-panel">
        <div className="vector-presets" role="group" aria-label="评分揭示次序">
          {stages.map((s,i)=><button type="button" key={s} className={i===stage?'active':''}
            aria-pressed={i===stage} onClick={()=>setStage(i)}>{s}</button>)}
        </div>
        <div className="vector-controls">
          <label>候选右上评分 x <b>{fmt(x)}</b>
            <input type="range" min="1" max="4" step="0.25" value={x} onChange={e=>setX(e.target.valueAsNumber)}/>
          </label>
        </div>
        <dl className="svd-readout" aria-live="polite">
          <div><dt>左下格预测</dt><dd>{fmt(y)}</dd></div>
          <div><dt>训练格平方误差和</dt><dd>{fmt(training)}</dd></div>
          <div><dt>右上格绝对误差</dt><dd>{stage===2?fmt(Math.abs(x-3)):'待核对'}</dd></div>
          <div><dt>完全符合训练记录</dt><dd>{training===0?'是':'否'}</dd></div>
        </dl>
        <p className="svd-note">{stage===0?'改变 x 时，对角线上的评分保持不变，每张候选表的秩都是一。':stage===1?'只用三条训练记录挑一个能完全拟合的 x，再核对留出评分。':'右上格的真实评分为 3。看过这一格后再调整 x，就不能用它独立检验新选择了。'}</p>
      </div>
    </div>
  </section>;
}
