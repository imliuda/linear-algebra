import { useState } from 'react';

const forms = [
  { name: '甲单', b: 1 },
  { name: '乙单', b: 2 },
  { name: '丙单', b: 2.25 },
];
const fmt = (n: number) => String(Number(n.toFixed(4))).replace('-', '−');
const rad = Math.PI / 180;
const sx = (deg: number) => 294 + (deg / 90) * 75;
const sy = (value: number) => 173 - 26 * value;

export function PrincipalAxesLab() {
  const [form, setForm] = useState(0);
  const [angle, setAngle] = useState(0);
  const {name, b} = forms[form];
  const high = Math.atan2(2*b, 3) / (2*rad);
  const low = high - 90;
  const c = Math.cos(angle*rad);
  const s = Math.sin(angle*rad);
  const score = (theta: number) => 2.5 + 1.5*Math.cos(2*theta*rad) + b*Math.sin(2*theta*rad);
  const q = score(angle);
  const h = 5 - q;
  const cross = 2*(b*(c*c-s*s) - 3*s*c);
  const graph = Array.from({length: 181}, (_, i) => sx(i-90)+','+sy(score(i-90))).join(' ');
  const atAxis = angle === high || angle === low;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="principal-axes-title">
      <div className="svd-lab-head">
        <h3 id="principal-axes-title">转动两根垂直的轴，比较单位位移的得分</h3>
        <p>左图的实线指向 q，虚线指向 h。右图记录 q 随角度改变的得分。新坐标 u、v 分别沿 q、h 取值。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 384 240" role="img" aria-label={name+'，q 方向得分 '+fmt(q)+'，h 方向得分 '+fmt(h)+'，交叉项系数 '+fmt(cross)}>
            <g className="v-grid">
              <path className="v-axis" d="M 14 109 H 178 M 96 27 V 191" fill="none" />
              {[0,1,2,3,4,5].map(n=><line key={n} x1={sx(-90)} x2={sx(90)} y1={sy(n)} y2={sy(n)} className={n===0?'v-axis':''} />)}
              <line x1={sx(0)} x2={sx(0)} y1={sy(5)} y2={sy(0)} />
            </g>
            <g transform="translate(96 109)">
              <circle r="71" fill="none" stroke="var(--muted)" strokeWidth="1.5" />
              <line x2={71*c} y2={-71*s} stroke="var(--green)" strokeWidth="3" />
              <line x2={-71*s} y2={-71*c} stroke="#3265b6" strokeDasharray="6 3" strokeWidth="3" />
              <path d={'M '+11*c+' '+(-11*s)+' l '+(-11*s)+' '+(-11*c)+' l '+(-11*c)+' '+(11*s)} fill="none" stroke="var(--ink)" />
              <circle cx={71*c} cy={-71*s} r="5" fill="var(--green)" />
              <circle cx={-71*s} cy={-71*c} r="4" fill="#3265b6" />
              <g fontSize="17" textAnchor="middle" fill="var(--ink)">
                <text x={86*c} y={-86*s+5}>q</text>
                <text x={-86*s} y={-86*c+5}>h</text>
              </g>
            </g>
            <polyline points={graph} stroke="var(--green)" fill="none" strokeWidth={2.7} />
            <line x1={sx(angle)} x2={sx(angle)} y1={sy(0)} y2={sy(q)} stroke="var(--orange)" strokeDasharray="4 3" strokeWidth={2} />
            <circle cx={sx(angle)} cy={sy(q)} r={5} fill="var(--orange)" />
            <g fill="var(--ink)" fontSize={14} textAnchor="middle">
              {[0,1,2,3,4,5].map(n=><text key={n} x="204" y={sy(n)+5}>{n}</text>)}
              {[-90,0,90].map(n=><text key={n} x={sx(n)} y={201}>{fmt(n)}°</text>)}
              <text x="96" y="227">单位圆</text>
              <text x="294" y="227">q 的得分</text>
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-presets" role="group" aria-label="选择评分规则">
            {forms.map((f,i)=><button type="button" key={f.name} aria-pressed={i===form}
              className={i===form?'active':''} onClick={()=>setForm(i)}>{f.name}</button>)}
          </div>
          <div className="vector-controls">
            <label>q 与横轴的夹角 <b>{fmt(angle)}°</b>
              <input type="range" min="-90" max="90" step="0.1" value={angle}
                onChange={event=>setAngle(Number(event.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {['最低分','水平','最高分'].map((label,i)=>{
              const target=[low,0,high][i];
              return <button type="button" key={label} aria-pressed={angle===target}
                className={angle===target?'active':''} onClick={()=>setAngle(target)}>{label}</button>;
            })}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>q 的得分</dt><dd>{fmt(q)}</dd></div>
            <div><dt>h 的得分</dt><dd>{fmt(h)}</dd></div>
            <div><dt>交叉项 uv 的系数</dt><dd>{fmt(cross)}</dd></div>
            <div><dt>沿 h 的分量 hᵀAq</dt><dd>{fmt(cross/2)}</dd></div>
          </dl>
          <p className="svd-note">{atAxis ? '交叉项恰好消失。沿两根轴的得分分别就是两个特征值。' :
            '两项得分之和保持为 5。试着让交叉项系数接近零，再用极值按钮精确定位。'} 数值显示到小数点后四位。</p>
        </div>
      </div>
    </section>
  );
}
