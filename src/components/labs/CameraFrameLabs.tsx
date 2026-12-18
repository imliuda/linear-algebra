import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import './MathExperiment.css';
import './CameraFrameLabs.css';

type Pair = [number, number];
const mm = (x: number) => String(+x.toFixed(2)).replace('-', '−');
const pair = ([x,y]: Pair) => '(' + mm(x) + ', ' + mm(y) + ')';
function turn([x,y]: Pair, degrees: number): Pair {
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [x*c-y*s, x*s+y*c];
}

function pointerPosition(e: ReactPointerEvent<SVGElement>): Pair {
  const svg = e.currentTarget.ownerSVGElement!;
  const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  return [p.x,p.y];
}

const directions = [
  { name: '向前', dx: 0, dy: 5, key: 'ArrowUp', icon: '↑' },
  { name: '向左', dx: -5, dy: 0, key: 'ArrowLeft', icon: '←' },
  { name: '向右', dx: 5, dy: 0, key: 'ArrowRight', icon: '→' },
  { name: '向后', dx: 0, dy: -5, key: 'ArrowDown', icon: '↓' },
];
const endpoint = (v: number) => Math.max(-30,Math.min(30,5*Math.round(v/5)));
const start: Pair = [10,-20]; // camera relative to a hole at (90, 60), in table axes
const scale = 2.9;

export function CameraBench() {
  const [[x,y],place] = useState<Pair>(start);
  const [angle,orient] = useState(0);
  const drag = useRef<Pair | null>(null);
  const [u,v] = turn([-x,-y], -angle);
  const aligned = x===0 && y===0;
  const cx = 156+scale*x, cy = 131-scale*y;
  const move = (dx:number,dy:number) => place(([a,b])=>[endpoint(a+dx),endpoint(b+dy)]);
  const describe = (z:number,plus:string,minus:string) => z===0 ? '' : (z>0 ? plus : minus) + Math.abs(z);
  const moved = [describe(x-start[0],'向右','向左'),describe(y-start[1],'向前','向后')].filter(Boolean).join('、');
  const screen = pair([u,v]);
  return <section className="svd-lab math-experiment camera-frame use-plot-colors" aria-labelledby="camera-bench-title">
    <div className="svd-lab-head"><h3 id="camera-bench-title">把孔心对准十字</h3></div>
    <div className="cf-toolbar">
      <div className="experiment-options" role="group" aria-label="相机的安装方向">
        {[0,90].map(a=><button type="button" key={a} aria-pressed={a===angle}
          onClick={()=>orient(a)}>{a===0?'摆正相机':'逆时针转 90°'}</button>)}
      </div>
      <button className="cf-reset" type="button" onClick={()=>place(start)}>回到起点</button>
    </div>
    <div className="cf-pair">
      <div>
        <div className="cf-caption"><b>台面</b><span>蓝框是相机</span></div>
        <svg className="cf-desk" viewBox="0 0 312 262" role="img"
          aria-label={'孔在钢板中央。相机'+(moved ? '从起点'+moved+'毫米' : '在起点')+'，安装角 '+angle+' 度。'}>
          <defs>
            <linearGradient id="cf-steel" x1="0" x2="1" y1="0" y2=".75">
              <stop stopColor="var(--line-strong)"/><stop offset=".52" stopColor="var(--paper)"/><stop offset="1" stopColor="var(--line)"/>
            </linearGradient>
            <pattern id="cf-grid" patternUnits="userSpaceOnUse" x="156" y="131" width="29" height="29">
              <path d="M29 0H0V29" fill="none" stroke="var(--muted)" strokeWidth=".8" opacity=".42"/>
            </pattern>
            <pattern id="cf-rail" patternUnits="userSpaceOnUse" width="7" height="8">
              <path d="M0 1H7" stroke="var(--line-strong)" strokeWidth="2"/>
            </pattern>
          </defs>
          <rect width="312" height="262" rx="10" fill="var(--bg)"/>
          <rect x="37" y="13" width="238" height="236" rx="8" fill="url(#cf-steel)" stroke="var(--line-strong)" strokeWidth="1.5"/>
          <rect x="37" y="13" width="238" height="236" rx="8" fill="url(#cf-grid)"/>
          {[19,293].map(x=><g key={x}>
            <rect x={x-6} y="12" width="12" height="238" rx="6" fill="var(--line)" stroke="var(--line-strong)"/>
            <rect x={x-3} y="18" width="6" height="226" fill="url(#cf-rail)"/>
          </g>)}
          {[47,265].flatMap(a=>[23,239].map(b=><g key={a+','+b}>
            <circle cx={a} cy={b} r="4" fill="var(--muted)" opacity=".6"/>
            <path d={`M${a-2} ${b+2}l4 -4`} stroke="var(--paper)"/>
          </g>))}
          <g stroke="var(--blue)" fill="var(--paper)" strokeWidth="1.5">
            <path d={`M20 ${cy} H292`} strokeWidth="9" opacity=".16"/>
            <path d={`M20 ${cy-5}H292M20 ${cy+5}H292`} opacity=".45"/>
            {[19,293].map(a=><rect key={a} x={a-9} y={cy-14} width="18" height="28" rx="4"/>)}
          </g>
          <circle cx="156" cy="131" r="10" fill="#242b37" stroke="var(--orange)" strokeWidth="4"/>
          <g className="cf-grab" transform={`translate(${cx} ${cy}) rotate(${-angle})`}
             onPointerDown={e=>{
               if(!e.isPrimary || e.button!==0) return;
               const [a,b]=pointerPosition(e);
               drag.current=[a-cx,b-cy];
               e.currentTarget.setPointerCapture(e.pointerId);
             }}
             onPointerMove={e=>{
               if(!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
               const [a,b]=pointerPosition(e);
               place([endpoint((a-drag.current[0]-156)/scale),endpoint((131-b+drag.current[1])/scale)]);
             }}
             onLostPointerCapture={()=>{drag.current=null;}}>
            <rect x="-25" y="-25" width="50" height="50" fill="transparent"/>
            <rect x="-21" y="-19" width="42" height="38" rx="6" stroke="var(--blue)" strokeWidth="3" fill="var(--blue)" fillOpacity=".1"/>
            <circle r="14" stroke="var(--blue)" strokeWidth="2" fill="none"/>
            <path d="M-7 -19L0 -26L7 -19Z" fill="var(--blue)"/>
            <path d="M-5 0H5M0 -5V5" stroke={aligned ? '#fff':'var(--blue)'} strokeWidth="2.5"/>
          </g>
        </svg>
      </div>
      <div>
        <div className="cf-caption"><b>取景画面</b><span>每格 10 mm</span></div>
        <svg viewBox="0 0 312 262" role="img" aria-label={'孔心相对于画面中心的坐标 '+screen+' 毫米'}>
          <defs>
            <radialGradient id="cf-field">
              <stop stopColor="#454f61"/><stop offset="1" stopColor="#222c3d"/>
            </radialGradient>
            <pattern id="cf-finder-grid" x="156" y="131" width="33" height="33" patternUnits="userSpaceOnUse">
              <path d="M33 0H0V33" fill="none" stroke="#fff" opacity=".19"/>
            </pattern>
          </defs>
          <rect width="312" height="262" rx="10" fill="url(#cf-field)"/>
          <rect width="312" height="262" rx="10" fill="url(#cf-finder-grid)"/>
          <path d="M14 37V14H37 M275 14H298V37 M298 225V248H275 M37 248H14V225" fill="none" stroke="#cad5e6" strokeWidth="2.5"/>
          <path d="M156 15V247M15 131H297" fill="none" stroke="#c4cedc" opacity=".55" strokeDasharray="5 5"/>
          <g transform={`translate(${156+3.3*u} ${131-3.3*v})`}>
            <circle r="12" stroke={aligned?'#83efca':'#ffb564'} strokeWidth="4" fill="#101822"/>
            <circle r="2.5" fill={aligned?'#83efca':'#ffb564'}/>
          </g>
          <path d="M131 131H152M160 131H181M156 106V127M156 135V156" stroke="#fff" strokeWidth="2.6"/>
        </svg>
      </div>
    </div>
    <div className="cf-bottom">
      <div className="cf-move" role="group" aria-label="沿台面移动相机，每次 5 毫米" onKeyDown={e=>{
        const d=directions.find(d=>d.key===e.key);
        if(!d) return;
        e.preventDefault();
        move(d.dx,d.dy);
      }}>
        {directions.map(d=><button key={d.key} type="button" className={d.key}
          aria-label={d.name} disabled={Math.abs(x+d.dx)>30 || Math.abs(y+d.dy)>30}
          onClick={()=>move(d.dx,d.dy)}><span aria-hidden="true">{d.icon}</span>{d.name}</button>)}
        <span>每步 5 mm</span>
      </div>
      <div role="status" className="cf-result">
        <div><span>相机移动量</span><b>{moved ? moved+' mm':'在起点'}</b></div>
        <div><span>在起点拍照时</span><b>{pair(turn([-start[0],-start[1]],-angle))} mm</b></div>
        <div><span>现在的画面读数</span><b data-screen>{screen} mm</b></div>
        <p>{aligned ? '对准了，孔心和十字中心重合。' : '从十字中心量起，先数横格，再数竖格。向右、向上为正。'}</p>
      </div>
    </div>
  </section>;
}

const examples: Pair[] = [[20,10],[20,20],[30,5]];
const captions = ['在起点拍下的孔','相机向右移了 10 mm 后的同一个孔','另一张照片里的孔'];
const sheetScale = 3.35;
const cardinals = ['右','右前','前','左前','左','左后','后','右后'];

function directionName(deg:number) {
  const a = ((deg%360)+360)%360;
  return a%45===0 ? '朝'+cardinals[a/45] : a<180 ? '从右向前转 '+a+'°' : '从右向后转 '+(360-a)+'°';
}

export function AxisSheet() {
  const [angle,setAngle] = useState(0);
  const [which,selectPoint] = useState(0);
  const [x,y] = examples[which];
  const target = turn([x,y],angle);
  const dragOffset = useRef<number | null>(null);
  const angleFromCenter = (e:ReactPointerEvent<SVGElement>) => {
    const [a,b]=pointerPosition(e);
    if (Math.hypot(a-178,b-178)<12) return null;
    return Math.atan2(178-b,a-178)*180/Math.PI;
  };
  return <section className="svd-lab math-experiment camera-frame use-plot-colors" aria-labelledby="camera-sheet-title">
    <div className="svd-lab-head"><h3 id="camera-sheet-title">转动透明纸</h3>
      <p>照片已经拍好，橙点是照片上的孔。拖动纸的边缘，或选 90°，看橙点转到桌面的哪一边。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 356 356" role="img" aria-label={'透明纸转角 '+angle+' 度，x 轴'+directionName(angle)+'，y 轴'+directionName(angle+90)+'，纸上的点 '+pair([x,y])+' 在桌上为 '+pair(target)}>
          <defs>
            <pattern id="cf-sheet-grid" width="33.5" height="33.5" patternUnits="userSpaceOnUse">
              <path d="M33.5 0H0V33.5" stroke="var(--blue)" strokeWidth="1.2" fill="none" opacity=".27"/>
            </pattern>
          </defs>
          <g transform="translate(178 178)">
            <path d="M-151 0H151 M0 -151V151" stroke="var(--muted)" strokeDasharray="5 5" strokeWidth="1.4"/>
            <g textAnchor="middle" fill="var(--ink)" fontSize="16">
              <text y="-155">前</text><text y="168">后</text><text x="-161" y="6">左</text><text x="161" y="6">右</text>
            </g>
            <g className="cf-turn" transform={`rotate(${-angle})`}
              onPointerDown={e=>{
                if(!e.isPrimary || e.button!==0) return;
                const start=angleFromCenter(e);
                if(start===null) return;
                dragOffset.current=start-angle;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={e=>{
                if(!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const a=angleFromCenter(e);
                if(a===null || dragOffset.current===null) return;
                // Measure from the initial grab so that slow drags do not accumulate rounding errors.
                const degrees=Math.round(a-dragOffset.current);
                const nearest=45*Math.round(degrees/45);
                const snapped=Math.abs(degrees-nearest)<=2 ? nearest : degrees;
                setAngle(((snapped+540)%360)-180);
              }}
              onLostPointerCapture={()=>{dragOffset.current=null;}}>
              <rect x="-110" y="-110" width="220" height="220" rx="7" fill="var(--blue)" fillOpacity=".06" stroke="var(--blue)" strokeOpacity=".55" strokeWidth="1.5"/>
              <rect x="-110" y="-110" width="220" height="220" rx="7" fill="url(#cf-sheet-grid)"/>

              <path d="M-110 0H120M112 -5L120 0L112 5" fill="none" stroke="var(--blue)" strokeWidth="2.8"/>
              <path d="M0 110V-120M-5 -112L0 -120L5 -112" fill="none" stroke="var(--green)" strokeWidth="2.8"/>
              <g fontSize="19" fontWeight="bold" textAnchor="middle" paintOrder="stroke" stroke="var(--bg)" strokeWidth="4">
                <text transform={`translate(133 0) rotate(${angle})`} fill="var(--blue)" y="6">x</text>
                <text transform={`translate(0 -133) rotate(${angle})`} fill="var(--green)" y="6">y</text>
              </g>
              <path d={`M${x*sheetScale} 0V${-y*sheetScale}H0`} stroke="var(--orange)" strokeWidth="2" strokeDasharray="5 3" fill="none"/>
              <path d={`M0 0L${x*sheetScale} ${-y*sheetScale}`} stroke="var(--orange)" strokeWidth="2.5"/>
              <circle cx={x*sheetScale} cy={-y*sheetScale} r="6" fill="var(--orange)" stroke="var(--paper)" strokeWidth="1.6"/>
              <circle r="5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.6"/>
            </g>
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        <label>透明纸转角 <b>{angle}°</b>
          <input type="range" aria-label="透明纸转角" min="-180" max="180" value={angle} step="1" onChange={e=>setAngle(e.currentTarget.valueAsNumber)}/>
        </label>
        <div className="experiment-options" role="group" aria-label="常用转角">
          {[0,45,90,-90].map(a=><button key={a} type="button" onClick={()=>setAngle(a)} aria-pressed={a===angle}>{mm(a)}°</button>)}
        </div>
        <div className="cf-label">选择照片上的读数（毫米）</div>
        <div className="experiment-options" role="group" aria-label="照片上的读数">
          {examples.map((p,i)=><button key={i} type="button" aria-pressed={i===which} onClick={()=>selectPoint(i)}>{pair(p)}</button>)}
        </div>
        <div className="cf-result" role="status">
          <p className="cf-photo">{captions[which]}</p>
          <div><span>画面右方（x 轴）</span><b>{directionName(angle)}</b></div>
          <div><span>画面上方（y 轴）</span><b>{directionName(angle+90)}</b></div>
          <div><span>沿台面两轴量</span><b data-offset>{pair(target)} mm</b></div>
        </div>
      </div>
    </div>
  </section>;
}
