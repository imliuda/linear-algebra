import { basePath } from '@/scripts/site';
import { useState, type PointerEvent } from 'react';

const green = 'var(--green)';
const orange = 'var(--orange)';
const blue = 'var(--blue)';
const ticks = [0, 1, 2, 3, 4, 5];
const px = (n: number) => 39 + n * 41;
const py = (n: number) => 241 - n * 41;

function Plane() {
  return <g fill="var(--muted)" fontSize="13">
    {ticks.map(t => <g key={t}>
      <path d={`M${px(t)} 27V241M39 ${py(t)}H253`} fill="none" stroke={t ? 'var(--line)' : 'var(--muted)'} />
      <text x={px(t)} y="261" textAnchor="middle">{t}</text>
      {t > 0 && <text x="23" y={py(t)+5} textAnchor="middle">{t}</text>}
    </g>)}
  </g>;
}

type Pair = [number, number];
const fmt = (v: number) => Number(v.toFixed(3));
const label = ([a,b]: Pair) => '(' + fmt(a) + ', ' + fmt(b) + ')';

// Each pixel sends the same fraction of its brightness to its neighbour.
function mix([a,b]: Pair, fraction: number): Pair {
  const transfer = (a-b)*fraction;
  return [a-transfer,b+transfer];
}

function Photo({values, caption}: {values: Pair; caption?: string}) {
  return <div className="mini-photo">
    {caption && <div className="photo-caption">{caption}</div>}
    <div className="pixel-pair">
      {values.map((v,i)=><span key={i} style={{backgroundColor: `hsl(0 0% ${20*v}%)`, color: v < 2.32 ? 'white' : 'black'}}>{fmt(v)}</span>)}
    </div>
  </div>;
}

export function PhotoPoint() {
  const [[x, y], setPoint] = useState([3, 2]);
  function place(e: PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const snap = (v: number) => Math.min(5, Math.max(0, Math.round(v/41)));
    setPoint([snap(p.x-px(0)),snap(py(0)-p.y)]);
  }
  return <div className="inquiry discovery photo-point" role="group" aria-label="两格照片和它的坐标">
    <div>
      <Photo values={[x, y]} />
      <div className="photo-controls">
        <label>左格亮度<input type="range" min="0" max="5" value={x} onChange={e=>setPoint([e.target.valueAsNumber,y])}/></label>
        <label>右格亮度<input type="range" min="0" max="5" value={y} onChange={e=>setPoint([x,e.target.valueAsNumber])}/></label>
      </div>
      <div className="choices">
        <button type="button" onClick={()=>setPoint([y,x])}>左右互换</button>
        <button type="button" onClick={()=>setPoint([3,2])}>回到 (3, 2)</button>
      </div>
    </div>
    <figure>
      <svg viewBox="0 0 296 276" width="296" role="img" aria-label={`左格亮度 ${x}，右格亮度 ${y}。点在 (${x}, ${y})`}
        style={{touchAction:'none',cursor:'crosshair'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);place(e)}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))place(e)}}>
        <Plane/>
        <g fontSize="13" fill="var(--ink)"><text x="9" y="15">右格</text><text x="263" y="246">左格</text></g>
        <path d={`M39 ${py(y)}H${px(x)}V241`} strokeDasharray="4 3" stroke={blue} strokeWidth="1.6" fill="none"/>
        <circle cx={px(x)} cy={py(y)} r="14" fill={green} opacity=".15"/>
        <circle cx={px(x)} cy={py(y)} r="6" fill={green}/>
        <text x={px(x) + (x>3?-16:16)} y={py(y)-11} textAnchor={x>3?'end':'start'} fontSize="17" fontWeight="600" fill={green}>P ({x}, {y})</text>
      </svg>
      <figcaption aria-live="polite">整张照片对应点 P ({x}, {y})</figcaption>
    </figure>
  </div>;
}

export function BuildPoint() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const second: Pair = step===0 ? [0,1] : step===1 ? [1,1] : [1,0];
  const x = a + b*second[0], y = b*second[1];
  const hit = x===3 && y===2;
  return <div className="inquiry discovery" role="group" aria-label="用两张底图拼出目标照片">
    <div>
      <div className="photo-row">
        <Photo values={[1,0]} caption={`甲 × ${a}`}/>
        <span>+</span>
        <Photo values={second} caption={`乙 × ${b}`}/>
      </div>
      <label>甲取 {a} 份<input type="range" min="0" max="3" value={a} onChange={e=>setA(e.target.valueAsNumber)}/></label>
      <label>乙取 {b} 份<input type="range" min="0" max="2" value={b} onChange={e=>setB(e.target.valueAsNumber)}/></label>
      <div className="choices" role="group" aria-label="换一张底图乙">{['乙亮右格','乙两格都亮','乙也亮左格'].map((name,i)=>
        <button type="button" key={name} aria-pressed={step===i} onClick={()=>setStep(i)}>{name}</button>)}</div>
      <div className="photo-row">
        <Photo values={[x,y]} caption="拼出的照片"/>
        <span>{hit?'＝':'≠'}</span>
        <Photo values={[3,2]} caption="目标照片"/>
      </div>
    </div>
    <figure>
      <svg viewBox="0 0 296 276" width="296" role="img" aria-label={`先到 (${a}, 0)，再到 (${x}, ${y})，目标 (3, 2)`}>
        <Plane/>
        <path d={`M39 241H${px(a)}`} stroke={green} strokeWidth="5"/>
        <path d={`M${px(a)} 241L${px(x)} ${py(y)}`} stroke={orange} strokeWidth="5" strokeDasharray="8 3"/>
        <circle cx={px(3)} cy={py(2)} r="11" fill="none" stroke="var(--red)" strokeWidth="2"/>
        <circle cx={px(x)} cy={py(y)} r="5.5" fill={blue}/>
        <text x={px(3)} y={py(2)-19} fontSize="15" textAnchor="middle" fill="var(--ink)">目标 (3, 2)</text>
      </svg>
      <figcaption aria-live="polite">{hit ? '实心点与空圈重合。更换乙后，要几份甲才能得到同一张图？' : step===2 ? '两张底图的右格亮度都是 0，组合后仍为 0。' : y!==2 ? '只有乙能改变右格，目标亮度是 2。' : '右格正好是 2。调整甲的份数只会改变左格。'}</figcaption>
    </figure>
  </div>;
}

export function Records() {
  const [x,setX] = useState(3);
  const [y,setY] = useState(2);
  const [showDifference,setDifference] = useState(true);
  return <div className="inquiry discovery" role="group" aria-label="同一张照片的两种记录">
    <div>
      <Photo values={[x,y]}/>
      <label>左格亮度<input type="range" min="0" max="5" value={x} onChange={e=>setX(e.target.valueAsNumber)}/></label>
      <label>右格亮度<input type="range" min="0" max="5" value={y} onChange={e=>setY(e.target.valueAsNumber)}/></label>
    </div>
    <div>
      <div className="choices">
        <button type="button" aria-pressed={!showDifference} onClick={()=>setDifference(false)}>左右分别记</button>
        <button type="button" aria-pressed={showDifference} onClick={()=>setDifference(true)}>记总和与差</button>
      </div>
      <div className="pair-record" role="status">
        <span>{showDifference?'两格之和':'左格'}<b>{showDifference?x+y:x}</b></span>
        <span>{showDifference?'左减右':'右格'}<b>{showDifference?x-y:y}</b></span>
      </div>
      <p>{showDifference ? <>把和与差加起来再平分，左格是 ({x+y} + ({x-y})) ÷ 2 = {x}。把差减掉再平分，右格是 ({x+y} − ({x-y})) ÷ 2 = {y}。</> :
        <>左格 {x}，右格 {y}。换一种记法之前，猜猜差会是正数、负数还是零。</>}</p>
    </div>
  </div>;
}

export function MergePhotos() {
  const [percent, setPercent] = useState(0);
  const [close, setClose] = useState(false);
  const a: Pair = close ? [3,2] : [4,0];
  const b: Pair = [a[1],a[0]];
  const [x,y] = mix(a,percent/100);
  const gain = (100 - 2 * percent) / 100;
  const diff = fmt(x-y);
  // Integer percentages and integer inputs give exact hundredths before display rounding.
  const tenth = (v: number) => (Math.round(Math.round(v * 100) / 10) / 10).toFixed(1);
  const left = tenth(x), right = tenth(y);
  const rounded = left === right;
  const [guess, setGuess] = useState<number | null>(null);
  const show = (value: number, prediction: number | null = null) => {
    setGuess(prediction);
    setPercent(value);
  };
  return <div className="inquiry blend" role="group" aria-label="两张照片的明暗差">
    <div className="choices" role="group" aria-label="预测把亮度全部交换的结果">
      {[ '两张会相同', '两张能分开' ].map((answer,i) =>
        <button type="button" key={answer} aria-pressed={guess === i} onClick={() => show(100, i)}>{answer}</button>)}
    </div>
    {guess !== null && <p role="status">{guess === 0
      ? '两张图仍然不同。再交换一次，两张照片都能恢复原状。'
      : '交换后仍能区分两张照片。调到哪一档会让两个点重合？'}</p>}
    <div className="discovery">
    <div>
      <div className="photo-row"><Photo caption="原图甲" values={a}/><span>→</span><Photo caption="处理后" values={[x,y]}/></div>
      <div className="photo-row"><Photo caption="原图乙" values={b}/><span>→</span><Photo caption="处理后" values={[y,x]}/></div>
      <label>各给对方 {percent}%<input type="range" value={percent} aria-label="每格送给对方的比例" aria-valuetext={percent+"%"} min="0" max="100" onChange={e=>show(e.target.valueAsNumber)}/></label>
      <div className="choices">
        {[0,25,49,50,75,100].map(p => <button key={p} type="button" aria-pressed={percent === p}
          onClick={() => show(p)}>{p === 0 ? '还原' : p === 50 ? '各给一半' : p+'%'}</button>)}
      </div>
      <div className="choices">
        <button type="button" onClick={()=>setClose(!close)}>{close?'换回 (4, 0)':'换成 (3, 2)'}</button>
      </div>
    </div>
    <figure>
      <svg viewBox="0 0 296 276" width="296" role="img" aria-label={`两个结果分别为 ${label([x,y])} 和 ${label([y,x])}`}>
        <Plane/>
        <path d={`M39 241L${px(5)} ${py(5)}`} stroke="var(--muted)" strokeDasharray="4 4"/>
        <path d={`M${px(a[0])} ${py(a[1])}L${px(b[0])} ${py(b[1])}`} stroke={blue} strokeOpacity=".5"/>
        <circle cx={px(x)} cy={py(y)} r="9" fill={green}/>
        <circle cx={px(y)} cy={py(x)} r="5" fill={orange}/>
        <g fontSize="15" fill="var(--ink)"><text x={px(x)+13} y={py(y)-9}>甲</text><text x={px(y)+(y<1?13:-25)} y={py(x)-9}>乙</text></g>
      </svg>
      <figcaption aria-live="polite">{percent === 50
        ? '两个点重合了。只看结果，已经分不出甲和乙。'
        : percent > 50 ? '两个点已经交错。现在甲的右格更亮。' : '两个点分开，甲的左格更亮。'}</figcaption>
    </figure>
    </div>
    <div className="blend-readout" aria-live="polite">
      <div><span>甲的总亮度</span><strong>{a[0]+a[1]} → {fmt(x+y)}</strong></div>
      <div><span>甲的左格减右格</span><strong>{a[0]-a[1]} → {diff}</strong></div>
      <div><span>明暗差乘了几倍</span><strong>{gain}</strong></div>
    </div>
    <p className="blend-meter">若亮度只显示一位小数，甲为 ({left}, {right})，乙为 ({right}, {left})。
      {rounded && diff !== 0 && <strong>显示相同，精确读数仍不同。</strong>}
      {diff === 0 && <strong>这次即使多显示几位也分不开。</strong>}
      {diff < 0 && <strong>甲原来左格亮，现在右格亮。亮暗次序反了，差还在。</strong>}
    </p>
  </div>;
}
export function RecoverPhoto() {
  const [mode,setMode]=useState(0);
  const [x,setX]=useState(2);
  const [y,setY]=useState(2);
  const target: Pair = mode===1 ? [2,2] : [3,1];
  const fraction = mode===0 ? .25 : .5;
  const output=mix([x,y],fraction);
  const hit = output[0]===target[0] && output[1]===target[1];
  const cases = ['各给四分之一，目标 (3, 1)','各给一半，目标 (2, 2)','各给一半，目标 (3, 1)'];
  return <div className="inquiry reverse-lab" role="group" aria-label="根据目标照片反推原图">
    <div className="choices">{cases.map((name,i)=><button key={name} type="button" aria-pressed={i===mode} onClick={()=>setMode(i)}>{name}</button>)}</div>
    <div className="photo-row">
      <Photo caption="猜测的原图" values={[x,y]}/><span>→</span>
      <Photo caption="处理后" values={output}/><span>{hit?'＝':'≠'}</span>
      <Photo caption="目标" values={target}/>
    </div>
    <div className="planes">
      <label>原图左格<input type="range" min="0" max="5" value={x} onChange={e=>setX(e.target.valueAsNumber)}/></label>
      <label>原图右格<input type="range" min="0" max="5" value={y} onChange={e=>setY(e.target.valueAsNumber)}/></label>
    </div>
    <div className="choices">{[4,3,2,1,0].map(a=>
      <button key={a} type="button" aria-pressed={x===a && y===4-a} onClick={()=>{setX(a);setY(4-a)}}>{label([a,4-a])}</button>)}</div>
    <p className="result" role="status">{mode===2 ? '各给一半时，输出的两格一样亮，因此不可能得到 (3, 1)。' :
      !hit ? x+y!==4 ? '处理前后总亮度不变。原图的两格之和也应为 4。' : '总亮度已符合要求，还要调整左格与右格的亮度差。' :
      mode===0 ? '总和与差都是 4，只有这张原图符合。' :
      '只要总亮度是 4，处理后都会得到 (2, 2)。'}</p>
  </div>;
}

export function NearestPhoto() {
  const [v,setV]=useState(1);
  const error = (v-3)**2 + (v-1)**2;
  const best = v===2;
  return <div className="inquiry discovery" role="group" aria-label="寻找最接近目标的等亮照片">
    <figure>
      <svg viewBox="0 0 296 276" width="296" role="img" aria-label={`候选点 ${label([v,v])}，目标点 (3, 1)`}>
        <Plane/>
        <path d={`M39 241L${px(5)} ${py(5)}`} stroke={green} strokeWidth="2"/>
        <path d={`M${px(v)} ${py(v)}L${px(3)} ${py(1)}`} stroke={orange} strokeWidth="3" strokeDasharray="6 3"/>
        {best && <path d="M130 150l8 9 -8 9" stroke="var(--ink)" strokeWidth="2" fill="none"/>}
        <circle cx={px(3)} cy={py(1)} r="7" fill="none" stroke={orange} strokeWidth="2"/>
        <circle cx={px(v)} cy={py(v)} r="6" fill={green}/>
        <text x="176" y="207" fontSize="14" fill="var(--ink)">目标 (3, 1)</text>
      </svg>
    </figure>
    <div>
      <div className="photo-row"><Photo caption="可做出的照片" values={[v,v]}/><Photo caption="目标" values={[3,1]}/></div>
      <label>两格亮度 {v}<input type="range" min="0" max="5" step=".1" value={v} onChange={e=>setV(e.target.valueAsNumber)}/></label>
      <div className="choices">{[1,2,3].map(a=><button key={a} type="button" aria-pressed={v===a} onClick={()=>setV(a)}>{label([a,a])}</button>)}</div>
      <p className="result" role="status">两点距离约为 {Math.sqrt(error).toFixed(2)}。{best ? '距离最短时，虚线与对角线恰好垂直。' : '沿对角线挪动，虚线的长度还会变。'}</p>
    </div>
  </div>;
}

function displayDifference(n: number) {
  return n <= 10 ? String(4 / 2**n) : '4 除以 2 的 ' + n + ' 次方';
}

export function RepeatedMix() {
  const [n,setN]=useState(2);
  const difference=4 / 2**n;
  return <div className="inquiry repeat-lab" role="group" aria-label="反复交换四分之一的亮度">
    <div className="photo-row">
      <Photo values={[4,0]} caption="最初"/>
      <span>→</span>
      <Photo values={[3,1]} caption="第 1 次"/>
      <span>→</span>
      <Photo values={[2+difference/2,2-difference/2]} caption={`第 ${n} 次`}/>
    </div>
    <label>处理次数 {n}<input type="range" min="1" max="100" value={n} onChange={e=>setN(e.target.valueAsNumber)}/></label>
    <div className="choices">{[1,2,3,10,100].map(i=><button key={i} type="button" aria-pressed={i===n} onClick={()=>setN(i)}>{i} 次</button>)}</div>
    <div className="change-bars" role="status">
      <div><span>两格之和</span><i/><b>4</b></div>
      <div><span>左减右</span><i style={{width: (100/2**n)+'%'}}/><b>{displayDifference(n)}</b></div>
    </div>
    <p className="result">{n<4 ? '每一轮，两格的和保持不变，差变成上一次的一半。' : '亮度最多显示三位小数。即使看起来一样亮，精确的差仍然大于零。'}</p>
  </div>;
}

export function FixedDirections() {
  const [angle, setAngle] = useState(10);
  const t = angle*Math.PI/180;
  const x = Math.cos(t), y = Math.sin(t);
  // Use the linear rule from the first pair of drawings.
  const u = 2*x+y, v = x+2*y;
  const tip = (a: number,b: number) => [160+44*a,160-44*b];
  const [ix,iy] = tip(x,y);
  const [ox,oy] = tip(u,v);
  const note = angle===45 ? '同向，长度变为 3 倍。两个坐标一起增加，差别始终是零。'
    : angle===135 ? '同向，长度不变。两个坐标一增一减，恰好抵消。' : '变换后的点离开了虚线，箭头转了方向。';
  return <div className="inquiry discovery" role="group" aria-label="哪些箭头重画后仍沿原方向？">
    <figure>
      <svg viewBox="0 0 320 320" width="300" role="img" aria-label={`输入角度 ${angle} 度。${note}`}>
        <path d="M10 160H310M160 10V310" stroke="var(--line-strong)"/>
        <circle cx="160" cy="160" r="44" fill="none" stroke={blue} opacity=".55"/>
        <ellipse cx="160" cy="160" rx="132" ry="44" transform="rotate(-45 160 160)" fill="var(--green-soft)" fillOpacity=".45" stroke={green}/>
        <path d={`M${tip(-4*x,-4*y)}L${tip(4*x,4*y)}`} stroke="var(--muted)" strokeDasharray="5 4"/>
        <path d={`M160 160L${ox} ${oy}`} stroke={orange} strokeWidth="3"/>
        <circle cx={ox} cy={oy} r="8" fill={orange}/>
        <path d={`M160 160L${ix} ${iy}`} stroke={blue} strokeWidth="3"/>
        <circle cx={ix} cy={iy} r="5" fill={blue}/>
        <circle cx="160" cy="160" r="3" fill="var(--ink)"/>
      </svg>
    </figure>
    <div>
      <p>小圆上的点是原来的箭头终点，椭圆上的点是重画后的终点。转动箭头，看看两个点何时都落在虚线上。</p>
      <label>方向 {angle}°<input type="range" min="0" max="180" value={angle} onChange={e=>setAngle(e.target.valueAsNumber)}/></label>
      <div className="choices">{[0,45,90,135].map(v=><button type="button" key={v} aria-pressed={angle===v} onClick={()=>setAngle(v)}>{v}°</button>)}</div>
      <p role="status" className="result">{note}</p>
    </div>
  </div>;
}

export function RebuildScene() {
  const [count,setCount] = useState(1);
  const size = count*(128+80+1);
  return <div className="inquiry scene-lab" role="group" aria-label="逐层重建山水图">
    <div className="planes scene-comparison">
      <figure>
        <img alt="原图。山间落日和水上的白帆" width="384" height="240" src={basePath + '/preface/landscape/original.png'}/>
        <figcaption>原图 · 128 × 80 像素</figcaption>
      </figure>
      <figure>
        <img alt={`第 ${count} 层的明暗贡献`} width="384" height="240" src={`${basePath}/preface/landscape/layer-${count}.png`}/>
        <figcaption>单看第 {count} 层</figcaption>
      </figure>
      <figure>
        <img alt={`重建误差的绝对值，放大 4 倍`} width="384" height="240" src={`${basePath}/preface/landscape/detail-${count}.png`}/>
        <figcaption>还差的细节 · 放大 4 倍</figcaption>
      </figure>
      <figure>
        <img alt={`使用前 ${count} 层重建的山水图`} width="384" height="240" src={`${basePath}/preface/landscape/${count}.png`}/>
        <figcaption>前 {count} 层合起来</figcaption>
      </figure>
    </div>
    <p className="scene-guide">为便于观察，单层图增强了对比度。中灰表示亮度不变，较亮处表示增加，较暗处表示减少。细节图越暗，重建结果与原图越接近。</p>
    <label>保留层数 {count}<input type="range" min="1" max="24" value={count} onChange={e=>setCount(e.target.valueAsNumber)}/></label>
    <div className="choices">{[1,4,12,24].map(n=><button type="button" key={n} aria-pressed={count===n} onClick={()=>setCount(n)}>{n} 层</button>)}</div>
    <p className="result" role="status">逐个记录原图的亮度需要 10,240 个数。当前保留 {size.toLocaleString('en-US')} 个，约为原来的 {Math.round(size/10240*100)}%。{count<4 ? '还能分清水面和天空吗？' : '看看落日的轮廓和船帆的边缘。'}</p>
  </div>;
}
