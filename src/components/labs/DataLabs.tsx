import { useState } from 'react';

function fmt(x: number, digits = 2) {
  const v = Math.abs(x) < 1e-12 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 440;
const H = 260;
const SV = [5, 2, 1, 0.2];

export function LowRankLab() {
  const [k, setK] = useState(2);
  const total = SV.reduce((s, v) => s + v * v, 0);
  const kept = SV.slice(0, k).reduce((s, v) => s + v * v, 0);
  const frob = Math.sqrt(SV.slice(k).reduce((s, v) => s + v * v, 0));
  const spectral = k < SV.length ? SV[k] : 0;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="lowrank-lab-title">
      <div className="svd-lab-head">
        <h3 id="lowrank-lab-title">截断项数与两种误差</h3>
        <p>7 × 24 矩阵的非零奇异值为 5、2、1、0.2。改变 k，比较保留能量、弗罗贝尼乌斯误差和谱范数误差。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="奇异值与截断选择">
            <line x1={40} y1={H - 35} x2={W - 15} y2={H - 35} stroke="var(--line)" />
            {SV.map((v, i) => {
              const h = (v / 5) * 160;
              const x = 65 + i * 90;
              return (
                <g key={i}>
                  <rect x={x} y={H - 35 - h} width={52} height={h} rx={4} fill={i < k ? 'var(--green)' : 'var(--muted)'} opacity={i < k ? 0.85 : 0.35} />
                  <text x={x + 26} y={H - 13} textAnchor="middle" fontSize={18} fill="var(--ink)">σ{i + 1}</text>
                  <text x={x + 26} y={H - 45 - h} textAnchor="middle" fontSize={17} fill="var(--muted)">{fmt(v, 1)}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>保留项数 k <b>{k}</b>
              <input type="range" min="0" max="4" step="1" value={k} onChange={(e) => setK(Number(e.target.value))} />
            </label>
            <div className="vector-presets" role="group" aria-label="保留项数">
              {[0, 1, 2, 3, 4].map((v) => (
                <button key={v} type="button" aria-pressed={k === v} className={k === v ? 'active' : ''} onClick={() => setK(v)}>{v}</button>
              ))}
            </div>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>保留平方能量</dt><dd>{fmt((kept / total) * 100, 1)}%</dd></div>
            <div><dt>弗罗贝尼乌斯误差</dt><dd>{fmt(frob)}</dd></div>
            <div><dt>谱范数误差</dt><dd>{fmt(spectral)}</dd></div>
            <div><dt>存储（7×24）</dt><dd>{k === 0 ? 0 : k * 32} 个数</dd></div>
          </dl>
          <p className="svd-note">{k===4 ? "已恢复全部非零方向，两种误差都为零。" : "丢掉的最大奇异值是 "+fmt(spectral)+"。所有丢掉项的平方和为 "+fmt(frob*frob)+"。"} 每项存 7 + 24 + 1 个数。</p>
        </div>
      </div>
    </section>
  );
}
