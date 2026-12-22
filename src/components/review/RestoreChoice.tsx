import { useState } from 'react';

// The mean is known exactly. All possible half-differences give the same observed 0.2.
const candidates = [2, 1, 0];
const pair = (d: number) => '(' + (6 + d) + ', ' + (6 - d) + ')';
const error = (guess: number, real: number) => Math.abs(guess - real);

export function RestoreSheet() {
  return <template data-offline="restore-lab">
    <div>
      <p>先圈定交出的亮度，再填表。把每一格与原图相差的亮度记在对应的空格里。两格误差的绝对值相同，只记一次。</p>
      <table>
        <thead><tr><th>可能的原图</th>{candidates.map(g => <th key={g}>交 {pair(g)}</th>)}</tr></thead>
        <tbody>{[0, 1, 2, 4].map(d => <tr key={d}><td>{pair(d)}</td>{candidates.map(g => <td key={g}>______</td>)}</tr>)}</tbody>
      </table>
    </div>
  </template>;
}

export default function RestoreChoice() {
  const [guess, choose] = useState<number | null>(null);
  const [real, setReal] = useState(0);
  const delta = (2 - real) / 10;
  const best = Math.min(...candidates.map(g => error(g, real)));
  const winners = candidates.filter(g => error(g, real) === best);
  return <section className="rv-lab rv-restore" aria-labelledby="restore-lab">
    <h4 id="restore-lab">同一份记录，三张交稿</h4>
    <div className="rv-buttons" role="group" aria-label="选择交出的亮度">
      {candidates.map(g => <button type="button" key={g} aria-pressed={guess === g}
        onClick={() => choose(g)}>{pair(g)}</button>)}
    </div>
    {guess === null ? <p>先选一张，再找一张可能的原图，让你的选择尽量吃亏。</p> :
      <>
        <label className="rv-range">试一张可能的原图 <b>{pair(real)}</b>
          <input type="range" min="0" max="4" step="0.25" value={real} aria-valuetext={pair(real)}
            onChange={e => setReal(e.target.valueAsNumber)}/>
        </label>
        <p className="rv-caption">真实半差 {real}，缩小后为 {Number((real / 10).toFixed(3))}。第二栏{delta === 0 ? '恰好准确' : (delta > 0 ? '多报 ' : '少报 ') + Math.abs(delta)}，仍记作 0.2。</p>
        <svg viewBox="0 0 336 151" role="img" aria-label={'每格亮度的绝对误差。' +
          candidates.map(g => pair(g) + ' 误差 ' + error(g, real)).join('，')}>
          {candidates.map((g,i) => {
            const e = error(g, real);
            return <g key={g} transform={'translate(0 ' + (29 + 42 * i) + ')'}>
              <text x="0" y="5" fontSize="14">{g === guess ? '✓ ' : ''}{pair(g)}</text>
              <path d="M78 0H277" stroke="var(--line-strong)" />
              <rect x="78" y="-7" width={e * 49.75} height="14" fill={g === guess ? 'var(--green)' : 'var(--muted)'}/>
              <text x="332" y="5" textAnchor="end" fontSize="15">{e}</text>
            </g>;
          })}
          <text x="78" y="146" fontSize="13">每格亮度的绝对误差</text>
        </svg>
        <p className="rv-readout" role="status">你交的 {pair(guess)} 每格差 {error(guess, real)}。
          {winners.length > 1 ? winners.map(pair).join(' 和 ') + ' 并列最接近。' : '这次最接近的是 ' + pair(winners[0]) + '。'}</p>
      </>}
  </section>;
}
