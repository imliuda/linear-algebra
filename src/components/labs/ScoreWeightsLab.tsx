import { useState } from 'react';
import './intro-labs.css';

export function ScoreWeightsLab() {
  const [points, setPoints] = useState(2);
  const [medal, setMedal] = useState(3);
  const challenge = 2 * points + medal;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="weights-title">
      <div className="svd-lab-head">
        <h3 id="weights-title">补回一道题，总分要加多少？</h3>
        <p>基础题记一个积分。挑战题记两个积分和一枚奖章。试让奖章不计分，再让积分也不计分。</p>
      </div>
      <div className="calc-grid">
        <div className="vector-controls">
          <label>每个积分值 <b>{points} 分</b>
            <input type="range" min="0" max="5" step="1" value={points} onChange={e=>setPoints(e.target.valueAsNumber)} />
          </label>
          <label>每枚奖章值 <b>{medal} 分</b>
            <input type="range" min="0" max="5" step="1" value={medal} onChange={e=>setMedal(e.target.valueAsNumber)} />
          </label>
          <button type="button" className="lab-reset" onClick={()=>{setPoints(2);setMedal(3);}}>恢复初值</button>
        </div>
        <div>
          <table className="calc-table">
            <thead><tr><th scope="col">补回</th><th scope="col">积分折分</th><th scope="col">奖章折分</th><th scope="col">共加</th></tr></thead>
            <tbody>
              <tr><th scope="row">基础题</th><td>1 × {points}</td><td>0 × {medal}</td><td>{points}</td></tr>
              <tr><th scope="row">挑战题</th><td>2 × {points}</td><td>1 × {medal}</td><td>{challenge}</td></tr>
            </tbody>
          </table>
          <p className="svd-note" role="status">两栏的权重 ({points}, {medal}) 换算成每题的分值 ({points}, {challenge})。
            {!challenge ? '两栏都不计分，答对多少题都得零分。' : !medal ? '奖章不计分，挑战题的两个积分仍然算数。' :
              !points ? '只有奖章计分，基础题不发奖章。' : '只改奖章分值，哪一种题的得分不受影响？'}
          </p>
          <details>
            <summary>复核一张卷子</summary>
            <p>补回三道基础题，撤掉一道挑战题。积分增加 3 − 2 = 1，奖章少一枚。</p>
            <div aria-live="polite">
              <p>按积分和奖章算，改动为 1 × {points} − 1 × {medal} = {points-medal} 分。</p>
              <p>按题目算，改动为 3 × {points} − 1 × {challenge} = {3*points-challenge} 分。</p>
              <p>{points===medal ? '一个积分正好抵一枚奖章。' : points<medal ? '多得的积分抵不过少掉的奖章。' : '多得的积分抵过少掉的奖章还有余。'}</p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
