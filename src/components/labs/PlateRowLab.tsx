import { useState } from 'react';

const size = 3;
const nodes = Array.from({ length: size * size }, (_, i) => ({
  id: i + 1, row: i % size, col: Math.floor(i / size),
}));

export function PlateRowLab() {
  const [selected, setSelected] = useState(5);
  const point = nodes[selected - 1];
  const neighbors = nodes.filter(node => Math.abs(node.row - point.row) + Math.abs(node.col - point.col) === 1);
  const boundaryCount = 4 - neighbors.length;
  const rhs = point.col === 0 ? 80 : 0;
  const equation = '4u' + selected + neighbors.map(node => ' − u' + node.id).join('') + ' = ' + rhs;

  return <section className="svd-lab vector-lab" aria-labelledby="plate-row-title">
    <div className="svd-lab-head"><h3 id="plate-row-title">选一个内点，写出它的温度方程</h3>
      <p>编号从左列开始，每列从上往下数。点击内点，框中标出这一行用到的相邻未知量。</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap" style={{ padding: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto repeat(3, 1fr) auto', gap: '0.35rem', textAlign: 'center', alignItems: 'center' }}>
        <span style={{ gridColumn: '2 / 5' }}>上边 0°</span>
        <span style={{ gridRow: '2 / 5', gridColumn: 1, writingMode: 'vertical-rl' }}>左边 80°</span>
        {nodes.map(node => {
          const neighbor = neighbors.some(other => other.id === node.id);
          return <button type="button" key={node.id} aria-label={'选择内点 ' + node.id} aria-pressed={node.id === selected}
            onClick={() => setSelected(node.id)} style={{ gridColumn: node.col + 2, gridRow: node.row + 2,
              minHeight: '3rem', border: neighbor ? '2px dashed var(--green)' : '1px solid var(--muted)', borderRadius: '0.3rem',
              color: node.id === selected ? 'var(--paper)' : 'var(--ink)', background: node.id === selected ? 'var(--ink)' : 'transparent', cursor: 'pointer' }}>
            {node.id}
          </button>;
        })}
        <span style={{ gridRow: '2 / 5', gridColumn: 5, writingMode: 'vertical-rl' }}>右边 0°</span>
        <span style={{ gridColumn: '2 / 5', gridRow: 5 }}>下边 0°</span>
      </div>
    </div><div className="svd-panel" aria-live="polite">
      <p>内点 {selected} 有 {neighbors.length} 个相邻未知量，另有 {boundaryCount} 个已知边界值。</p>
      <dl className="svd-readout">
        <div><dt>第 {selected} 行方程</dt><dd>{equation}</dd></div>
        <div><dt>本行非零系数</dt><dd>{1 + neighbors.length} 个</dd></div>
      </dl>
    </div></div>
  </section>;
}
