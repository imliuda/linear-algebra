import { useState } from 'react';

export function ProjectionTestLab() {
  const [[x, y], setPoint] = useState([1, 0]);
  const r = y === 0 ? '0' : y > 0 ? '−1' : '1';
  return (
    <section className="svd-lab vector-lab" aria-labelledby="projection-test-title">
      <div className="svd-lab-head">
        <h3 id="projection-test-title">验一个落点，还是验整张表？</h3>
        <p>规定按普通距离投到横轴。给两张表同一个点，看落点和残差。残差的第一项就是它和横轴单位向量的点积。</p>
      </div>
      <div className="vector-presets">
        {[[1,0],[2,0],[0,1],[1,-1]].map(([a,b]) =>
          <button type="button" key={a + ',' + b} className={a===x && b===y ? 'active' : ''}
            aria-pressed={a===x && b===y} onClick={()=>setPoint([a,b])}>({a}, {b})</button>
        )}
      </div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>P(x, y) = (x, 0)</dt><dd>落点 ({x}, 0)，残差 (0, {y})</dd></div>
        <div><dt>S(x, y) = (x + y, 0)</dt><dd>落点 ({x+y}, 0)，残差 ({r}, {y})</dd></div>
      </dl>
      <p className="svd-note" role="status">{y===0
        ? x===1 ? '两张表都通过。再挑一个横轴上的点，能分清它们吗？' : '横轴上的点只让你看到第一列。换到 (0, 1)，才能单独查第二列。'
        : '两次都落在横轴上。S 的残差还含有水平分量 ' + r + '，把落点沿横轴挪这么多，就能把距离平方从 2 降到 1。'}</p>
    </section>
  );
}
