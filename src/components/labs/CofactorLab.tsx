import { useState } from 'react';
import './CofactorLab.css';

const matrix = [[2, 1, 3], [0, 0, 4], [1, 2, 1]];

function term(i: number, j: number) {
  const [a, b, c, d] = matrix.filter((_, row) => row !== i)
    .flatMap(row => row.filter((_, column) => column !== j));
  const minor = a * d - b * c;
  const sign = (i + j) % 2 === 0 ? 1 : -1;
  const cofactor = sign * minor;
  return { a, b, c, d, minor, cofactor, value: matrix[i][j] * cofactor };
}

const fmt = (n: number) => String(n).replace('-', '−');
const factor = (n: number) => n < 0 ? '(' + fmt(n) + ')' : fmt(n);

export function CofactorLab() {
  const [[i, j], choose] = useState([1, 2]);
  const [byRow, setByRow] = useState(true);
  const {a, b, c, d, minor, cofactor, value} = term(i, j);
  const terms = matrix.map((_, k) => byRow ? term(i, k).value : term(k, j).value);
  const sum = terms.reduce((s, n) => s + n, 0);

  return (
    <section className="svd-lab cofactor-lab" aria-labelledby="cofactor-title">
      <div className="svd-lab-head">
        <h3 id="cofactor-title">沿不同的行或列展开</h3>
        <p>选一个数。划掉它所在行和列的其余数字，按原顺序读出留下的四个数。</p>
      </div>
      <div className="cofactor-body">
        <div>
          <div className="cofactor-grid" role="group" aria-label="选择矩阵中的元素">
            {matrix.map((row, r) => row.map((entry, col) => {
              const selected = r === i && col === j;
              return <button type="button" key={3 * r + col} aria-pressed={selected}
                aria-label={'第 ' + (r + 1) + ' 行第 ' + (col + 1) + ' 列，值为 ' + entry}
                className={selected ? 'selected' : (r === i || col === j) ? 'removed' : 'kept'}
                onClick={() => choose([r, col])}>{entry}</button>;
            }))}
          </div>
          <div className="vector-presets" role="group" aria-label="展开方式">
            {[true, false].map(row => <button type="button" key={String(row)} aria-pressed={byRow === row}
              className={byRow === row ? 'active' : ''} onClick={() => setByRow(row)}>
              {row ? '沿所在行' : '沿所在列'}
            </button>)}
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <dl className="svd-readout">
            <div><dt>余子式 M<sub>{i+1}{j+1}</sub></dt><dd>{a} × {d} − {b} × {c} = {fmt(minor)}</dd></div>
            <div><dt>代数余子式 C<sub>{i+1}{j+1}</sub></dt>
              <dd>(−1)<sup>{i+1} + {j+1}</sup> × {factor(minor)} = {fmt(cofactor)}</dd></div>
            <div><dt>选中项的贡献</dt><dd>{matrix[i][j]} × {factor(cofactor)} = {fmt(value)}</dd></div>
          </dl>
          <div className="cofactor-result">
            沿第 {byRow ? (i+1) + ' 行' : (j+1) + ' 列'}展开
            <div>{terms.map((n,k) => <span key={k}>{k === 0 ? '' : ' + '}
              <span className={k === (byRow ? j : i) ? 'current-term' : ''}>{k === 0 ? fmt(n) : factor(n)}</span>
            </span>)} = {fmt(sum)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
