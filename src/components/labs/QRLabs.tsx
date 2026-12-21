import { useState } from 'react';
import './QRLabs.css';

function fmt(n: number) {
  return String(Number(n.toFixed(3))).replace('-', '−');
}

export function QRBasisLab() {
  const [multiple, setMultiple] = useState(0.5);
  const x0 = 66;
  const y0 = 215;
  const scale = 140;
  const top = y0 - scale;
  const end = x0 + Math.SQRT2 * scale;
  const foot = x0 + multiple * Math.SQRT2 * scale;
  const along = 1 - multiple;
  const remaining = '(' + fmt(along) + ', ' + fmt(along) + ', 1)';
  return (
    <section className="svd-lab qr-lab" aria-labelledby="qr-basis-title">
      <div className="svd-lab-head">
        <h3 id="qr-basis-title">在原平面内拆开第二列</h3>
        <p>温差增加 1 度，只有山顶两项加 1，得到 a₁。山脚温度增加 1 度，温差不变，三项都加 1，得到斜边 a₂。沿 a₁ 移动圆点，让余下的一段与 a₁ 垂直。</p>
      </div>
      <div className="svd-lab-grid">
        <div className="svd-plot-wrap">
          <svg viewBox="0 0 392 285" role="img" aria-label={'沿第一列走 ' + fmt(multiple) + ' 倍，再加上 ' + remaining + '。'}>
            <path d={'M 20 ' + y0 + ' H 370 M '+x0+' 30 V 244'} stroke="var(--line-strong)" fill="none" />
            <path d={'M '+end+' '+y0+' V '+top+' H '+x0} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="5 5" fill="none" />
            <path d={'M '+x0+' '+y0+' L '+foot+' '+y0+' L '+end+' '+top+' Z'} fill="var(--green)" opacity={0.09} />
            <line x1={x0} y1={y0} x2={end} y2={y0} stroke="var(--green)" strokeWidth={2} />
            <line x1={x0} y1={y0} x2={foot} y2={y0} stroke="var(--green)" strokeWidth={5} />
            <line x1={x0} y1={y0} x2={end} y2={top} stroke="#3265b6" strokeWidth={3} />
            <line x1={foot} y1={y0} x2={end} y2={top} stroke="var(--orange)" strokeWidth={4}
              strokeDasharray={multiple === 0 ? '7 6' : undefined} />
            {multiple === 1 && <path d={'M '+(end-17)+' '+y0+' v -17 h 17'} stroke="var(--ink)" strokeWidth={1.5} fill="none" />}
            <circle cx={end} cy={y0} r={7} fill="var(--paper)" stroke="var(--green)" strokeWidth={2} />
            <circle cx={foot} cy={y0} r={5} fill="var(--green)" />
            <circle cx={end} cy={top} r={5} fill="#3265b6" />
            <g fill="var(--ink)" fontSize={16} textAnchor="middle">
              <text x={x0-12} y={y0+22}>O</text>
              <text x={end} y={top-16}>a₂</text>
              <text x={end} y={y0+26}>a₁</text>
              <text x={x0-11} y={top+5} textAnchor="end">1</text>
              <text x={(x0+end)/2} y={y0+38}>√2</text>
              {multiple === 1 && <text x={end+17} y={top+72} textAnchor="start">q₂</text>}
            </g>
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>扣去 a₁ 的倍数 λ <b>{fmt(multiple)}</b>
              <input type="range" min="0" max="1.5" step="0.125" value={multiple} onChange={e => setMultiple(Number(e.target.value))} />
            </label>
          </div>
          <div className="vector-presets">
            {[0, 0.5, 1, 1.5].map(v => <button type="button" key={v} aria-pressed={v===multiple}
              className={v===multiple ? 'active' : ''} onClick={()=>setMultiple(v)}>λ = {v}</button>)}
          </div>
          <dl className="svd-readout" aria-live="polite">
            <div><dt>余下的向量 a₂ − λa₁</dt><dd>{remaining}</dd></div>
            <div><dt>它与 a₁ 的内积</dt><dd>{fmt(2 * along)}</dd></div>
          </dl>
          <p className="svd-note">{along === 0
            ? '两段正交。余下的向量长 1，可以直接取作 q₂。'
            : along > 0 ? '还留有沿 a₁ 正方向的分量，圆点可以再往右移。' : '减得太多了。余下的向量里出现了沿 a₁ 反方向的分量。'}</p>
        </div>
      </div>
    </section>
  );
}

type Point = [number, number];
const root = Math.SQRT2;
const vertices: Point[] = [[0,0],[1,0],[1,1],[0,1]];
const choices: [string, Point][] = [
  ['第一列', [1,0]], ['第二列', [0,1]], ['对角顶点', [1,1]], ['中心', [0.5,0.5]],
];
const labels = ['输入 x', '经 R 得到 Rx', '经 Q 得到 Ax'];
const radical = (n: number) => n === 0 ? '0' : n === 1 ? '√2' : fmt(n) + '√2';

function SquareStage({stage, point, tilt}: {stage: number; point: Point; tilt: boolean}) {
  const [s,t] = point;
  const angled = stage === 2 && tilt;
  const az = angled ? Math.PI/5 : 0;
  const el = angled ? Math.PI/7 : 0;
  // Orthographic camera in the orthonormal frame (q1, q2, plane normal).
  function view(u: number, v: number, w = 0): Point {
    const x = Math.cos(az)*u - Math.sin(az)*w;
    const y = Math.cos(el)*v - Math.sin(el)*(Math.sin(az)*u + Math.cos(az)*w);
    return [(stage === 0 ? 92 : angled ? 38 : 24) + 72*x, (angled ? 104 : 137) - 72*y];
  }
  function map([x,y]: Point) {
    return stage === 0 ? view(x,y) : view(root*(x+y), y);
  }
  const [px,py] = map(point);
  const path = (a: Point, b: Point) => 'M '+a.join(' ')+' L '+b.join(' ');
  const tuple = stage === 0 ? '('+s+', '+t+')' : stage === 1
    ? '(' + radical(s+t) + ', '+t+')' : '(' + (s+t) + ', ' + (s+t) + ', ' + t + ')';
  const length2 = stage === 0 ? s*s+t*t : 2*(s+t)**2+t*t;
  return (
    <div className="qr-stage">
      <strong>{labels[stage]}</strong>
      <svg viewBox="0 0 256 206" role="img" aria-label={labels[stage] + '，标记点为 ' + tuple}>
        {angled ? <g fill="var(--muted)" fontSize={13} textAnchor="middle">
          {([[1/root,0,1/root],[1/root,0,-1/root],[0,1,0]] as const).map(([u,v,w],j)=>{
            const [x,y] = view(1.1*u,1.1*v,1.1*w);
            return <g key={j}>
              <path d={path(view(0,0),[x,y])} stroke="var(--muted)" strokeDasharray="4 3"/>
              <text x={x + (j===0 ? -5 : 5)} y={y + (j===0 ? 15 : -7)}>{['x₁','x₂','x₃'][j]}</text>
            </g>;
          })}
        </g> : <g stroke="var(--line-strong)" strokeWidth={1}>
          <path d={path(view(-0.18,0),view(stage===0 ? 1.45 : 3,0))} />
          <path d={path(view(0,-0.2),view(0,1.6))} />
        </g>}
        <polygon points={vertices.map(v=>map(v).join(',')).join(' ')} fill="var(--green)" fillOpacity={0.12}
          stroke="var(--green)" strokeWidth={1.7}/>
        <g stroke="var(--green)" strokeWidth={1} opacity={0.48}>
          {[0.25,0.5,0.75].map(h=><g key={h}>
            <path d={path(map([0,h]),map([1,h]))} />
            <path d={path(map([h,0]),map([h,1]))} />
          </g>)}
        </g>
        <path d={path(map([0,0]),map([1,0]))} stroke="var(--green)" strokeWidth={3.5} />
        <path d={path(map([0,0]),map([0,1]))} stroke="#3265b6" strokeWidth={3.5} />
        <path d={path(map([0,0]),[px,py])} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
        <circle cx={px} cy={py} r={5.5} fill="var(--orange)" stroke="var(--paper)" strokeWidth={1.5} />
        <g fontSize={14} fill="var(--ink)" textAnchor="middle">
          <text x={map([1,0])[0]} y={map([1,0])[1]+22}>{['e₁','Re₁','a₁'][stage]}</text>
          <text x={map([0,1])[0]} y={map([0,1])[1]-13}>{['e₂','Re₂','a₂'][stage]}</text>
        </g>
      </svg>
      <div className="qr-tuple">{tuple}</div>
      <span>长度平方 {fmt(length2)}　面积 {stage===0 ? '1' : '√2'}</span>
    </div>
  );
}

export function QRMapLab() {
  const [choice, setChoice] = useState(1);
  const [tilt, setTilt] = useState(false);
  return (
    <section className="svd-lab qr-lab" aria-labelledby="qr-map-title">
      <div className="svd-lab-head">
        <h3 id="qr-map-title">追踪单位方格上的一个点</h3>
        <p>输入点的两个坐标是温差和山脚温度，输出依次是山顶两支温度计、山脚一支温度计的预测。虚线从原点连到选中的点，面积对应整块方格。</p>
      </div>
      <div className="vector-presets" role="group" aria-label="选取输入点">
        {choices.map(([name],i)=><button key={name} type="button" aria-pressed={i===choice}
          className={i===choice ? 'active' : ''} onClick={()=>setChoice(i)}>{name}</button>)}
      </div>
      <div className="qr-stages" aria-live="polite">
        {labels.map((name,stage)=><SquareStage key={name} stage={stage} point={choices[choice][1]} tilt={tilt}/>)}
      </div>
      <div className="vector-presets" role="group" aria-label="观察输出平面的视角">
        {['正对平面','斜看平面'].map((name,i)=><button key={name} type="button" aria-pressed={tilt===Boolean(i)}
          className={tilt===Boolean(i) ? 'active' : ''} onClick={()=>setTilt(Boolean(i))}>{name}</button>)}
      </div>
      <p className="svd-note">{tilt ? '右图只换了观察角度。三根虚线标出空间坐标轴，平面内的真实长度和面积没有变化。'
        : '中图的两个坐标在右图中沿 q₁ 和 q₂ 还原。正对平面看，两个平行四边形完全重合。'}</p>
    </section>
  );
}
