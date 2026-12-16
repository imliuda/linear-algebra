import { useState } from 'react';

const fmt = (v: number) => Number(v.toFixed(3)).toString().replace('-', '−');
const triple = (x: number[]) => '('+x.map(fmt).join(', ')+')';
const rt = Math.sqrt(3);

function Plane({side, svd, reversed}: {side: 'in' | 'out'; svd: boolean; reversed: boolean}) {
  const input = side==='in';
  const labels = input ? ['行空间','核'] : ['列空间','左零空间'];
  const normal = input || !reversed ? '(1, 1, 1)' : '(1, 1, −1)';
  return <div className="rv-plane">
    <b>{input?'输入 · 地点高度':'输出 · 三段高差'}</b>
    <svg viewBox="0 0 270 202" role="img" aria-label={labels[0]+'是二维平面，垂直的直线是'+labels[1]+'，方向为'+normal}>
      <path d="M132 110V189" stroke="var(--red)" strokeWidth="2" strokeDasharray="5 4"/>
      <path d="M15 127 119 62 255 92 151 157Z" fill="var(--green-soft)" stroke="var(--green)" strokeWidth="1.6"/>
      <path d="M83 142 187 77M67 94.5 203 124.5" stroke="var(--green)" strokeOpacity=".6" strokeWidth="1.4"/>
      <path d="M132 110V21l-4 9m4-9 4 9" stroke="var(--red)" strokeWidth="2.2" fill="none"/>
      <path d="M132 96l13 3v14" stroke="var(--red)" fill="none"/>
      <text x="143" y="38" fill="var(--red)">{svd?(input?'v₃':'u₃'):labels[1]}</text>
      {svd ? <>
        <path d="M132 110 193 72m-11 1 11-1-6 9" stroke="var(--blue)" strokeWidth="2.6" fill="none"/>
        <path d="M132 110 215 128m-7-7 7 7-10 3" stroke="var(--green)" strokeWidth="2.6" fill="none"/>
        <text x="201" y="73" fill="var(--blue)">{input?'v₁':'u₁'}</text>
        <text x="220" y="135" fill="var(--green)">{input?'v₂':'u₂'}</text>
      </> : <text x="118" y="128" textAnchor="end" fontWeight="bold">{labels[0]}</text>}
      <circle cx="132" cy="110" r="3.8" fill="var(--ink)"/>
      <text x="136" y="189" textAnchor="middle" fontSize="15">{'法向 '+normal}</text>
    </svg>
    <p>{input?'平面内的高度均值为零':reversed?'平面方程 p₁ + p₂ − p₃ = 0':'平面方程 p₁ + p₂ + p₃ = 0'}</p>
  </div>;
}

export default function SpacesLab() {
  const [svd, setSvd] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [k, setK] = useState(0);
  const sign = reversed ? -1 : 1;
  const x = a/Math.sqrt(2), y=b/Math.sqrt(6), z=k/rt;
  const h=[x+y+z,-x+y+z,-2*y+z];
  const p=[-2*x,x-3*y,sign*(x+3*y)];
  return <section className="rv-lab" data-review="spaces" aria-label="两端的四个基本空间">
    <h3>一端装高度，一端装读数</h3>
    <div className="rv-buttons">
      <button type="button" aria-pressed={!svd} onClick={()=>setSvd(false)}>四个空间</button>
      <button type="button" aria-pressed={svd} onClick={()=>setSvd(true)}>打开 SVD 视图</button>
      <button type="button" aria-pressed={reversed} onClick={()=>setReversed(!reversed)}>反转末段</button>
    </div>
    <div className="rv-planes">
      <Plane side="in" svd={svd} reversed={reversed}/>
      <div className="rv-planes-arrow"><b>{svd?'× √3':'A'}</b><span aria-hidden="true">⟶</span>平面映到平面</div>
      <Plane side="out" svd={svd} reversed={reversed}/>
    </div>
    {svd ? <>
      <p>按图中的正交单位轴读坐标。逐一改变三项，哪一个滑块只改变左边？</p>
      {([['v₁',a,setA,'u₁'],['v₂',b,setB,'u₂'],['v₃',k,setK,'']] as const).map(([v,c,set,u])=>
        <label key={v} className="rv-channel">
          <span>{v}　{fmt(c)}</span>
          <input type="range" min="-2" max="2" step=".1" value={c} onChange={e=>set(e.target.valueAsNumber)} aria-label={v+' 的系数'}/>
          <b>{u?u+'　'+fmt(c*rt):'零向量'}</b>
        </label>)}
      <div className="rv-readout" role="status">高度 h ≈ {triple(h)}<br/>高差 Ah ≈ {triple(p)}</div>
      <p className="rv-caption">第三个输入方向被送到零。输出端的 u₃ 与所有可能的读数垂直，没有输入能单独产生它。</p>
    </> : <div className="rv-readout" role="status">{reversed?
      '末段改为 A → C，第三个读数反号。右侧的法向量变了，左侧仍然是三点一起抬高的方向。':
      '末段从 C 回到 A。左边的 (1, 1, 1) 改动三个高度，右边的 (1, 1, 1) 给三段高差加权。试试反转末段。'}</div>}
    <p className="rv-caption">两幅图分别按各自的轴绘制。平面各有两个独立方向，垂线各有一个。</p>
  </section>;
}
