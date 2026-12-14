import { useState } from 'react';

function fmt(x: number, digits = 2) {
  if (!Number.isFinite(x)) return '∞';
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(digits)).toString().replace('-', '−');
}

const W = 420;
const H = 320;

export function ProbeAngleLab() {
  const [deg, setDeg] = useState(90);
  const [error1, setError1] = useState(0);
  const [error2, setError2] = useState(0.01);
  const parallel = deg === 0 || deg === 180;
  const angle = deg * Math.PI / 180;
  const cosine = deg === 90 ? 0 : Math.cos(angle);
  const sine = parallel ? 0 : Math.sin(angle);
  const first = 1 + error1;
  const second = cosine + 2 * sine + error2;
  const verticalError = parallel ? null : (error2 - cosine * error1) / sine;
  const horizontal = parallel ? (first + cosine * second) / 2 : first;
  const residual = parallel ? Math.abs(second - cosine * first) / Math.SQRT2 : 0;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="probe-lab-title">
      <div className="svd-lab-head">
        <h3 id="probe-lab-title">两份读数都能复现，位移就量准了吗？</h3>
        <p>用一段已知位移做校验，向右 1 mm，向上 2 mm。先让第二只探头多报 0.01 mm，再转动它，比较倒推的位移。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 400 225" role="img" aria-label={'两只探头的单位方向，从同一原点出发，第二只与向右方向成 ' + deg + ' 度'}>
            <path d="M60 162 A140 140 0 0 1 340 162" fill="none" stroke="var(--line-strong)" strokeDasharray="3 5" />
            <path d="M28 162H374 M200 188V14" fill="none" stroke="var(--line-strong)" />
            <g transform="translate(200 162)" fill="var(--green)" stroke="var(--green)">
              <path d="M0 0H138" strokeWidth="5" /><path d="m140 0 -12 -7 v14z" />
            </g>
            <g transform={'translate(200 162) rotate(' + -deg + ')'} fill="var(--orange)" stroke="var(--orange)">
              <path d="M0 0H138" strokeWidth="2.5" strokeDasharray="6 3" /><path d="m140 0 -9 -4 v8z" />
            </g>
            <circle cx="200" cy="162" r="4" fill="var(--ink)" />
            <text x="34" y="207" fontSize="14" fill="var(--green)">实线 · 第一只（水平）</text>
            <text x="215" y="207" fontSize="14" fill="var(--orange)">虚线 · 第二只（{deg}°）</text>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>两只探头的夹角 <b>{deg}°</b>
              <input type="range" min="0" max="180" step="1" value={deg} onChange={e => setDeg(Number(e.target.value))} />
            </label>
          </div>
          {[error1, error2].map((value, i) => <div key={i}>
            <span>{i === 0 ? '第一只' : '第二只'}的读数偏差（mm）</span>
            <div className="vector-presets" role="group" aria-label={i === 0 ? '第一只的读数偏差' : '第二只的读数偏差'}>
              {[-0.01, 0, 0.01].map(error => <button type="button" key={error} aria-pressed={value === error}
                className={value === error ? 'active' : ''} onClick={() => (i === 0 ? setError1 : setError2)(error)}>
                {error > 0 ? '+' : ''}{fmt(error)}
              </button>)}
            </div>
          </div>)}
          <dl className="svd-readout" aria-live="polite">
            <div><dt>两只探头的读数（mm）</dt><dd>({fmt(first, 4)}, {fmt(second, 4)})</dd></div>
            <div><dt>倒推位移（mm）</dt><dd>({fmt(horizontal, 4)}, {verticalError === null ? '任意' : fmt(2 + verticalError, 4)})</dd></div>
            <div><dt>竖直估计误差（mm）</dt><dd>{verticalError === null ? '无法确定' : fmt(verticalError, 4)}</dd></div>
            <div><dt>最小残差长度（mm）</dt><dd>{fmt(residual, 4)}</dd></div>
          </dl>
          <p className="svd-note">{parallel
            ? '两只都只看得到水平方向。保持当前水平估计，任意改变竖直位移，预测读数都一样。'
            : '将倒推位移代回两个读数方程都能吻合。用已知的 2 mm 作对照，才能看见竖直估计偏了多少。'}</p>
        </div>
      </div>
    </section>
  );
}

function human(n: number) {
  if (n >= 1e12) return `${fmt(n / 1e12, 1)} TB`;
  if (n >= 1e9) return `${fmt(n / 1e9, 1)} GB`;
  if (n >= 1e6) return `${fmt(n / 1e6, 1)} MB`;
  if (n >= 1e3) return `${fmt(n / 1e3, 1)} KB`;
  return `${Math.round(n)} B`;
}

export function SparseStorageLab({ allowPlate = false }: { allowPlate?: boolean }) {
  const [plate, setPlate] = useState(false);
  const sizes = plate ? [3, 4, 10, 30, 100, 300, 1000] : [3, 10, 100, 1000, 10000, 100000, 1000000];
  const [index, setIndex] = useState(0);
  const size = sizes[index];
  const n = plate ? size*size : size;
  const dense = n * n;
  const sparse = plate ? 5*n - 4*size : 3*n - 2;
  const denseBytes = dense * 8;
  const sparseBytes = sparse * 12 + (n + 1) * 4;
  const bar = (v: number) => Math.min(1, Math.log10(Math.max(1, v)) / 14) * 230;

  return (
    <section className="svd-lab vector-lab" aria-labelledby="sparse-lab-title">
      <div className="svd-lab-head">
        <h3 id="sparse-lab-title">非零项与索引的存储量</h3>
        <p>{plate ? "方板的每个内点连接四个邻居。" : "一维杆的每个内点连接两个邻居。"}每个数值用 8 字节，每个列号或行指针用 4 字节。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="稠密与稀疏存储量的对数柱状图">
            <line x1={90} y1={30} x2={90} y2={H - 40} stroke="var(--line)" />
            <line x1={90} y1={H - 40} x2={W - 20} y2={H - 40} stroke="var(--line)" />
            <rect x={110} y={H - 40 - bar(denseBytes)} width={90} height={bar(denseBytes)} rx={4} fill="var(--orange)" opacity={0.8} />
            <text x={155} y={H - 15} textAnchor="middle" fontSize={17} fill="var(--ink)">稠密数组</text>
            <text x={155} y={H - 52 - bar(denseBytes)} textAnchor="middle" fontSize={17} fill="var(--muted)">{human(denseBytes)}</text>
            <rect x={250} y={H - 40 - bar(sparseBytes)} width={90} height={bar(sparseBytes)} rx={4} fill="var(--green)" opacity={0.85} />
            <text x={295} y={H - 15} textAnchor="middle" fontSize={17} fill="var(--ink)">CSR 三个数组</text>
            <text x={295} y={H - 52 - bar(sparseBytes)} textAnchor="middle" fontSize={17} fill="var(--muted)">{human(sparseBytes)}</text>
          </svg>
        </div>
        <div className="svd-panel">
          {allowPlate && <div className="vector-presets" role="group" aria-label="测点排列">
            {['一维杆', '方板'].map((name, i) => <button key={name} type="button"
              className={plate === (i === 1) ? 'active' : ''} aria-pressed={plate === (i === 1)}
              onClick={() => setPlate(i === 1)}>{name}</button>)}
          </div>}
          <div className="vector-controls">
            <label>内点数 n <b>{plate ? size+' × '+size+' = '+n : n}</b>
              <input type="range" min="0" max={sizes.length - 1} step="1" value={index} aria-valuetext={n + ' 个内点'} onChange={e => setIndex(Number(e.target.value))} />
            </label>
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>非零项</dt><dd>{sparse}</dd></div>
            <div><dt>稠密存储</dt><dd>{human(denseBytes)}</dd></div>
            <div><dt>CSR 存储</dt><dd>{human(sparseBytes)}</dd></div>
            <div><dt>字节比（稠密 / CSR）</dt><dd>{fmt(denseBytes / sparseBytes, 2)}</dd></div>
          </dl>
          <p className="svd-note">柱高按字节数取常用对数。CSR 存 {sparse} 个数值、同样多个列号和 {n + 1} 个行指针。比值大于 1 表示 CSR 更省。</p>
        </div>
      </div>
    </section>
  );
}
