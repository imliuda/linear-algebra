import { useState } from 'react';

const injections = [
  { label: '只在左侧注入', left: 1, right: 0 },
  { label: '只在右侧注入', left: 0, right: 1 },
  { label: '两侧各注入 1', left: 1, right: 1 },
  { label: '左进 1，右出 1', left: 1, right: -1 },
];

function thirds(n: number) {
  return n % 3 === 0 ? String(n / 3) : String(n).replace('-', '−') + '/3';
}

export function CircuitPair() {
  return <figure className="math-figure">
    <div className="ledger-planes">
      {[true, false].map(grounded => {
        const label = grounded ? '甲 · 两条接地支路接通' : '乙 · 两条接地支路断开';
        return <svg key={label} viewBox="0 0 340 220" width="100%" role="img"
          aria-label={label + '。两节点之间有一只电阻，左右各有一只电阻经开关通向地。'}>
          <g stroke="var(--ink)" strokeWidth="2.2" fill="none" strokeLinejoin="round">
            <path d="M12 66H138 l6 -8 8 16 8 -16 8 16 8 -16 8 16 8 -16 8 8 H328 M43 61L51 66L43 71 M297 61L289 66L297 71"/>
            {[78,262].map(x=><g key={x} transform={'translate('+x+' 66)'}>
              <circle r="4" fill="var(--ink)"/>
              <path d="M0 0 V19 l-6 5 12 7 -12 7 12 7 -12 7 6 5 V71"/>
              <path d={grounded ? 'M0 71 V101' : 'M0 71 l-11 16 M0 94 V101'}/>
              <path d="M-13 101 H13 M-8 107 H8 M-3 113 H3"/>
            </g>)}
          </g>
          <g fill="var(--ink)" fontSize="16" textAnchor="middle">
            <text x="78" y="39">左节点 v₁</text><text x="262" y="39">右节点 v₂</text>
            <text x="22" y="59">i₁</text><text x="318" y="59">i₂</text>
            <text x="170" y="173">地电位 0 V</text><text x="170" y="210">{label}</text>
          </g>
        </svg>;
      })}
    </div>
    <figcaption>黑点是导线相接的节点，折线代表电阻，下方两个接地符号代表同一个零电位。比较两图，只看电阻下方的开关。</figcaption>
  </figure>;
}

export function CircuitBalanceLab() {
  const [setting, setSetting] = useState(0);
  const [grounded, setGrounded] = useState(true);
  const [reference, setReference] = useState(0);
  const { left, right } = injections[setting];
  const floatingSolution = left + right === 0;
  const potentials = grounded
    ? '(' + thirds(2 * left + right) + ', ' + thirds(left + 2 * right) + ')'
    : floatingSolution ? '(1 + t, t)，t 任取实数' : '无稳态解';
  const bridge = grounded ? thirds(left - right) : floatingSolution ? String(left) : '无稳态读数';
  return <section className="svd-lab vector-lab" aria-labelledby="circuit-title">
    <div className="svd-lab-head"><h3 id="circuit-title">电流从哪里来，又从哪里走？</h3>
      <p>每个电阻都是 1 kΩ。接通时，先核对三组电压。断开后，哪一组电流能一进一出？</p></div>
    <div className="svd-lab-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 244" role="img" aria-label={'两节点由电阻相连，接地支路' + (grounded ? '接通' : '断开') + '。左、右注入电流分别为 ' + left + '、' + right + ' 毫安。' + (grounded ? '从左、右节点流向地的电流分别是 ' + thirds(2 * left + right) + '、' + thirds(left + 2 * right) + ' 毫安。' : '')}>
        <g fill="none" stroke="var(--ink)" strokeWidth="2.5">
          <path d="M82 74 H168 l5 -8 8 16 8 -16 8 16 8 -16 8 16 8 -16 7 8 H318"/>
          {[82,318].map(x => <g key={x} transform={'translate(' + x + ' 74)'}>
            <circle r="4" fill="var(--ink)"/><path d="M0 0 V26 l-6 5 12 7 -12 7 12 7 -12 7 6 5 V76"/>
            <path d={grounded ? 'M0 76 V104' : 'M0 76 l-11 16 M0 97 V104'}/>
            <path d="M-13 104 H13 M-8 110 H8 M-3 116 H3"/>
          </g>)}
        </g>
        <g fill="var(--ink)" fontSize="14" textAnchor="middle">
          <text x="82" y="48">左节点 v₁</text><text x="318" y="48">右节点 v₂</text>
          <text x="200" y="44">1 kΩ</text><text x="82" y="22">注入 {left} mA</text><text x="318" y="22">注入 {right} mA</text>
          <text x="200" y="112">{grounded || floatingSolution ? (bridge === '0' ? '中间无电流' : bridge.startsWith('−') ? '← ' + bridge.slice(1) + ' mA' : bridge + ' mA →') : '没有稳态解'}</text>
          <text x="200" y="158">{grounded ? '两支路接通' : '两支路断开'}</text>
          {grounded && [2 * left + right, left + 2 * right].map((n, i) =>
            <text key={i} x={i === 0 ? 82 : 318} y="215" fontWeight="600" fill="var(--green)">{n < 0 ? '↑' : '↓'} {thirds(Math.abs(n))} mA</text>)}
          <text x="200" y="231">地电位 0 V</text>
        </g>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="外部注入电流">{injections.map((v,i) =>
        <button type="button" key={v.label} aria-pressed={i === setting} className={i === setting ? 'active' : ''} onClick={() => setSetting(i)}>{v.label}</button>)}</div>
      <div className="vector-presets"><button type="button" onClick={() => setGrounded(!grounded)}>{grounded ? '断开两条接地支路' : '接通两条接地支路'}</button></div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>节点电压 (V)</dt><dd>{potentials}</dd></div>
        <div><dt>中间电流，向右为正 (mA)</dt><dd>{bridge}</dd></div>
      </dl>
      <p className="svd-note" role="status">{grounded ?
        '图甲。两行相加，流向地的电流合计为 '+(left + right)+' mA。两列各有主元，电压唯一。'
        : floatingSolution ? '图乙。两行相加得到 0 = 0，电位差定为 1 V。试着同时改变两个电位。'
        : '图乙。两行相加得到 0 = '+(left + right)+'。没有接地通路，总注入量无法平衡。'}</p>
      {!grounded && floatingSolution && <>
        <div className="vector-controls">
          <label>把右端电位 t 记作 <b>{reference} V</b>
            <input type="range" min="-3" max="3" step="1" value={reference} onChange={e=>setReference(e.target.valueAsNumber)}/>
          </label>
        </div>
        <p aria-live="polite">左端 {1+reference} V，右端 {reference} V。中间电阻两端相差 {1+reference} − ({reference}) = 1 V，电流仍为 1 mA。</p>
      </>}
    </div></div>
  </section>;
}
