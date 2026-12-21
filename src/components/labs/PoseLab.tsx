import { useRef, useState } from 'react';
import './MathExperiment.css';
import './PoseLab.css';

type Pair = [number, number];
const fmt = (n: number) => Number(n.toFixed(3)).toString().replace('-', '−');
const pair = (v: Pair) => '(' + v.map(fmt).join(', ') + ')';

function rotate([x,y]: Pair, degrees: number): Pair {
  const angle = degrees*Math.PI/180;
  return [Math.cos(angle)*x-Math.sin(angle)*y, Math.sin(angle)*x+Math.cos(angle)*y];
}

// The orange dot and the original zero mark stay on the desk.
export function CameraRulers() {
  const [shift, setShift] = useState(0);
  const grab = useRef<{start: number; shift: number; unit: number} | null>(null);
  const direction = shift === 0 ? '在起点' : (shift > 0 ? '向右 ' : '向左 ') + Math.abs(shift) + ' 毫米';
  const unit = 6.5;
  const dotX = 160;
  const dotY = 51;
  const left = 10 + shift;
  const originX = dotX + left * unit;
  const originY = dotY + 20 * unit;
  const ticks = Array.from({ length: 23 }, (_,i) => i);
  const stop = () => { grab.current = null; };

  return <section className="svd-lab math-experiment camera-rulers use-plot-colors" aria-labelledby="camera-rulers-title">
    <div className="svd-lab-head">
      <h3 id="camera-rulers-title">孔固定在纸上，零点随相机移动</h3>
      <p>沿竖尺读画面的 x，沿横尺读画面的 y。起初读到 (20, 10) 毫米。拖动尺子，或按下方的按钮。</p>
    </div>
    <div className="experiment-grid">
      <div className="experiment-plot">
        <svg viewBox="0 0 350 270" role="img" aria-label={'两把尺共用一个零点，'+direction+'。竖尺读数为 20 毫米，横尺读数为 '+left+' 毫米。'}>
          <defs>
            <pattern id="desk-squares" x={dotX} y={dotY} width={5*unit} height={5*unit} patternUnits="userSpaceOnUse">
              <path d="M0 32.5V0H32.5" stroke="var(--line)" fill="none" strokeWidth="1.5"/>
            </pattern>
          </defs>
          <rect width="350" height="250" fill="url(#desk-squares)" rx="10"/>
          <path d={`M${dotX} ${originY} V${dotY} H${originX}`} fill="none" stroke="var(--orange)" strokeDasharray="4 3" strokeWidth="2"/>
          <g className="ruler-frame" transform={`translate(${originX},${originY})`}
            onPointerDown={e=>{
              if (!e.isPrimary || e.button !== 0) return;
              const matrix = e.currentTarget.getScreenCTM();
              if (!matrix) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              grab.current = {start:e.clientX, shift, unit:matrix.a*unit};
            }}
            onPointerMove={e=>{
              const g=grab.current;
              if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              setShift(Math.max(-10, Math.min(10, Math.round(g.shift + (e.clientX-g.start)/g.unit))));
            }}
            onLostPointerCapture={stop}>
            <path d="M-150 0H0V-150H43V37H-150Z" fill="var(--paper)" stroke="var(--line-strong)" strokeWidth="1.3"/>
            <path d="M0 -150H43V0H0Z" fill="var(--blue)" opacity=".1"/>
            <path d="M-150 0H0V37H-150Z" fill="var(--green)" opacity=".12"/>
            <path d="M-150 0H0" stroke="var(--green)" strokeWidth="1.8"/>
            <path d="M0 0V-150" stroke="var(--blue)" strokeWidth="1.8"/>
            {ticks.map(i=>{
              const d=-unit*i, len=i%5===0?11:5;
              return <g key={i}>
                <path d={`M${d} 0v${len} M0 ${d}h${len}`} stroke="var(--ink)" strokeWidth={i%5===0?1.4:1}/>
                {i>0 && i%5===0 && <g textAnchor="middle" fill="var(--ink)">
                  <text x={d} y="29">{i}</text><text x="27" y={d+5}>{i}</text>
                </g>}
              </g>;
            })}
            <path d="M0 -130h12" stroke="var(--orange)" strokeWidth="3"/>
            <path d={`M${-left*unit} 0v12`} stroke="var(--orange)" strokeWidth="3"/>
            <rect x="-4" y="-4" width="8" height="8" fill="var(--ink)" rx="1"/>
            <text x="16" y="24" textAnchor="middle" fill="var(--ink)">0</text>
          </g>
          <g pointerEvents="none">
            <circle cx={dotX} cy={dotY} r="6" fill="var(--orange)" stroke="var(--paper)" strokeWidth="1.5"/>
            <text x={dotX-13} y={dotY+5} textAnchor="end" fill="var(--ink)">纸上的点</text>
            <path d={'M'+originX+' 219v16'} fill="none" stroke="var(--ink)" strokeWidth="1.8"/>
            {shift !== 0 && <>
              <path d={'M'+(dotX+10*unit)+' 220v15H'+originX}
                stroke="var(--muted)" strokeWidth="1.6" fill="none" strokeDasharray="3 2"/>
              <rect x={dotX+10*unit-2.5} y="232.5" width="5" height="5" fill="var(--muted)"/>
            </>}
            <circle cx={originX} cy="235" r="3.5" fill="var(--ink)"/>
            <text x={originX} y="258" textAnchor="middle" fill="var(--ink)">零点</text>
          </g>
        </svg>
      </div>
      <div className="experiment-controls">
        <label>零点相对起点 <b>{direction}</b>
          <input type="range" min="-10" max="10" step="1" value={shift} aria-label="尺子水平移动的毫米数" aria-valuetext={direction}
            onChange={e=>setShift(e.currentTarget.valueAsNumber)}/>
        </label>
        <div className="experiment-options" role="group" aria-label="把尺子放到指定位置">
          {([-10,0,10]).map((n,i)=><button type="button" key={n} aria-pressed={shift===n}
            onClick={()=>setShift(n)}>{['左移 10','起点','右移 10'][i]}</button>)}
        </div>
        <div className="experiment-values" role="status">
          <div>竖尺读数 x <b>20 毫米</b></div>
          <div>横尺读数 y <b>{left} 毫米</b></div>
          <p className="ruler-pair">画面读数 {pair([20,left])} 毫米</p>
        </div>
        <p className="ruler-note">尺上每小格 1 毫米，纸上每格 5 毫米。{shift===0 ? '沿橙色虚线找两条刻度。' : '尺下的灰色小方块标出原来的零点。'}</p>
      </div>
    </div>
  </section>;
}

export function PoseLab() {
  const [degrees, setDegrees] = useState(90);
  const [tx, setTx] = useState(100);
  const [ty, setTy] = useState(40);
  const [fixedHole, setFixedHole] = useState(true);
  function resetPose() {
    setFixedHole(true);
    setDegrees(90);
    setTx(100);
    setTy(40);
  }
  const displacement: Pair = fixedHole ? [90 - tx, 60 - ty] : rotate([20, 10], degrees);
  const hole: Pair = [tx + displacement[0], ty + displacement[1]];
  const reading: Pair = fixedHole ? rotate(displacement, -degrees) : [20, 10];
  const [axisX, axisY] = [rotate([13,0],degrees),rotate([0,13],degrees)];
  const labelPosition = ([x,y]:Pair, i:number) => {
    const close = Math.hypot(displacement[0]-1.45*x,displacement[1]-1.45*y)<10;
    const side = close ? (i===0 ? -1 : 1) : 0;
    return [tx+1.45*x-.88*side*y, ty+1.45*y+.88*side*x];
  };
  const sx = (x:number) => 45+2*x;
  const sy = (y:number) => 210-2*y;
  return <section className="svd-lab vector-lab" aria-labelledby="pose-lab-title">
    <div className="svd-lab-head"><h3 id="pose-lab-title">移动相机，核对孔心的位置</h3>
    <p>方块是光心在台面上的投影 C，圆环是孔。蓝色箭头标出画面的 x、y 方向。每次移动后，把台面上的起点与位移相加，看看终点在哪里。长度单位为毫米。</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 415 250" role="img" aria-label={'基座中光心 '+pair([tx,ty])+'，孔心 '+pair(hole)}>
        <defs><marker id="pose-axis-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="3.5" markerHeight="3.5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--blue)"/></marker></defs>
        {[0,40,80,120,160].map(x=><g key={x}><line x1={sx(x)} x2={sx(x)} y1="15" y2="210" stroke="var(--line)"/><text x={sx(x)} y="230" textAnchor="middle" fill="var(--ink)" fontSize="12">{x}</text></g>)}
        {[0,20,40,60,80].map(y=><g key={y}><line x1="45" x2="375" y1={sy(y)} y2={sy(y)} stroke="var(--line)"/><text x="37" y={sy(y)+4} textAnchor="end" fill="var(--ink)" fontSize="12">{y}</text></g>)}
        <text x="386" y="220" fill="var(--ink)" fontSize="12">x</text><text x="31" y="16" fill="var(--ink)" fontSize="12">y</text>
        {[axisX,axisY].map(([x,y],i)=><g key={i}>
          <line x1={sx(tx)} y1={sy(ty)} x2={sx(tx+x)} y2={sy(ty+y)} stroke="var(--blue)" strokeWidth="2.5" markerEnd="url(#pose-axis-tip)"/>
          <text x={sx(labelPosition([x,y],i)[0])} y={sy(labelPosition([x,y],i)[1])+5} textAnchor="middle" fill="var(--blue)" fontSize="12">{i===0?'x':'y'}</text></g>)}
        <line x1={sx(tx)} y1={sy(ty)} x2={sx(hole[0])} y2={sy(hole[1])} stroke="var(--green)" strokeWidth="2" strokeDasharray="5 3"/>
        <rect x={sx(tx)-3} y={sy(ty)-3} width="6" height="6" fill="var(--ink)"/>
        <circle cx={sx(hole[0])} cy={sy(hole[1])} r="7" fill="none" stroke="var(--orange)" strokeWidth="3"/>
      </svg></div><div className="svd-panel"><div className="vector-controls">
        <label>实验条件<select value={fixedHole ? 'table' : 'camera'} onChange={e => setFixedHole(e.target.value === 'table')}>
          <option value="camera">相机读数固定为 (20, 10)</option>
          <option value="table">孔固定在台面 (90, 60)</option>
        </select></label>
        <label>相机朝向 {degrees}°<input type="range" min="-180" max="180" step="5" value={degrees} onChange={e=>setDegrees(Number(e.target.value))}/></label>
        <label>起点 C 的横坐标 x = {tx} mm<input type="range" min="40" max="130" step="5" value={tx} onChange={e=>setTx(Number(e.target.value))}/></label>
        <label>起点 C 的纵坐标 y = {ty} mm<input type="range" min="25" max="70" step="5" value={ty} onChange={e=>setTy(Number(e.target.value))}/></label>
        <div className="vector-presets"><button type="button" onClick={resetPose}>回到起点</button></div>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>台面上从 C 到孔心的位移</dt><dd>{pair(displacement)}</dd></div>
        <div><dt>孔心在台面上的位置</dt><dd>{pair(hole)}</dd></div>
        <div><dt>相机中的孔心读数</dt><dd>{pair(reading)}</dd></div>
      </dl>
      <p role="status" className="svd-note">{fixedHole && tx===90 && ty===60 ? '已对准。现在转动机身，孔心仍在画面中心。' :
        pair([tx,ty])+' + '+pair(displacement)+' = '+pair(hole)}</p>
      </div></div>
  </section>;
}

export function PoseCorrectionLab() {
  const [mode,setMode] = useState('local');
  const [offset,setOffset] = useState(2);
  const [degrees,setDegrees] = useState(90);
  const [shift,setShift] = useState(0);
  function resetExample() {
    setMode('local');
    setOffset(2);
    setDegrees(90);
    setShift(0);
  }
  // T has orientation +90°. The right increment has rotation Q and translation (shift,0).
  const rotatedOrigin = rotate([offset,0],degrees);
  const leftTranslation: Pair = [offset-rotatedOrigin[0], shift-rotatedOrigin[1]];
  const addend: Pair = mode==='converted' ? leftTranslation : [shift,0];
  const origin: Pair = mode==='local' ? [offset,shift] : [rotatedOrigin[0]+addend[0],rotatedOrigin[1]+addend[1]];
  const direction = rotate([0,1],degrees);
  const mark: Pair = [origin[0]+direction[0],origin[1]+direction[1]];
  const sx=(x:number)=>190+31*x, sy=(y:number)=>150-31*y;
  const pivot = mode==='local' ? offset : 0;
  const arc = (y:number) => Array.from({length:49},(_,i)=>{
    const [u,v]=rotate([offset-pivot,y], degrees*i/48);
    return (i?'L':'M')+sx(pivot+u)+' '+sy(v);
  }).join(' ');
  const intermediate = mode==='local' ? [offset,0] : rotatedOrigin;
  const oldFrame: Pair = [mark[1], offset - mark[0]];
  return <section className="svd-lab vector-lab pose-correction" aria-labelledby="pose-correction-title">
    <div className="svd-lab-head"><h3 id="pose-correction-title">绕光心转动与绕基座原点转动</h3>
    <p>蓝方块是光心，橙点是机身标记。空心圈标出转动中心。虚线是原来的机身，弧线画出转动路线，带箭头的虚线表示转完后再做的平移。每格 1 厘米。</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 310" role="img" aria-label={'绕'+(mode==='local'?'原光心':'桌面原点')+'转动 '+degrees+' 度。桌面上光心在 '+pair(origin)+'，标记在 '+pair(mark)+'，单位为厘米。'}>
        <defs>
          <pattern id="correction-grid" x={sx(0)} y={sy(0)} width="31" height="31" patternUnits="userSpaceOnUse">
            <path d="M31 0H0V31" fill="none" stroke="var(--line)" strokeWidth="1.6"/>
          </pattern>
          <marker id="correction-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--blue)"/></marker>
        </defs>
        <rect x="16" y="10" width="368" height="282" fill="url(#correction-grid)"/>
        <path d="M22 150H370M190 12V290" stroke="var(--muted)" strokeWidth="1.15"/>
        <g fill="var(--ink)">
          <text x="376" y="155">x</text><text x="196" y="20">y</text>
          <text x="167" y="170">O</text>
        </g>
        <path d={arc(0)} fill="none" stroke="var(--blue)" strokeWidth="2.2" opacity=".75"/>
        <path d={arc(1)} fill="none" stroke="var(--orange)" strokeWidth="2.2" opacity=".9"/>
        <line x1={sx(offset)} x2={sx(offset)} y1={sy(0)} y2={sy(1)} stroke="var(--muted)" strokeWidth="3" strokeDasharray="4 3"/>
        <rect x={sx(pivot)-9} y={sy(0)-9} width="18" height="18" rx="9" fill="none" stroke="var(--ink)" strokeWidth="1.5"/>
        {Math.hypot(...addend)>1e-7 && <g>
          <line x1={sx(intermediate[0])} y1={sy(intermediate[1])}
            x2={sx(intermediate[0]+direction[0])} y2={sy(intermediate[1]+direction[1])}
            stroke="var(--muted)" strokeWidth="3" opacity=".65"/>
          {[0,1].map(i=><line key={i} x1={sx(intermediate[0]+i*direction[0])} y1={sy(intermediate[1]+i*direction[1])}
            x2={sx(origin[0]+i*direction[0])} y2={sy(origin[1]+i*direction[1])} stroke="var(--blue)"
            strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#correction-arrow)"/>)}
        </g>}
        <line x1={sx(origin[0])} y1={sy(origin[1])} x2={sx(mark[0])} y2={sy(mark[1])} stroke="var(--green)" strokeWidth="3"/>
        <rect x={sx(origin[0])-4} y={sy(origin[1])-4} width="8" height="8" fill="var(--blue)"/>
        <circle cx={sx(mark[0])} cy={sy(mark[1])} r="5" fill="var(--orange)"/>
      </svg>
      <div className="correction-readings">
        <p>同一终点，橙点的两组读数（厘米）</p>
        <div>从原光心沿旧轴量 <b>{pair(oldFrame)}</b></div>
        <div>从新光心沿新轴量 <b>(1, 0)</b></div>
      </div>
    </div><div className="svd-panel"><div className="vector-controls">
        <label>指令的写法<select value={mode} onChange={e=>setMode(e.target.value)}>
          <option value="local">绕光心转（右乘）</option>
          <option value="same">绕桌面原点转（直接左乘）</option>
          <option value="converted">绕桌面原点转，再补偿（左乘）</option></select></label>
        <label>原光心横坐标 {offset} cm<input type="range" min="0" max="3" step="0.5" value={offset} onChange={e=>setOffset(Number(e.target.value))}/></label>
        <label>修正转角 {degrees}°<input type="range" min="-180" max="180" step="15" value={degrees} onChange={e=>setDegrees(Number(e.target.value))}/></label>
        <label>原指令沿机身 x 轴移动 {shift} cm<input type="range" min="-1" max="1" step="0.5" value={shift} onChange={e=>setShift(Number(e.target.value))}/></label>
        <div className="vector-presets"><button type="button" onClick={resetExample}>恢复原例</button></div>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>平移列（{mode==='local'?'原机身轴':'桌面轴'}）</dt><dd>{pair(addend)}</dd></div>
        <div><dt>光心在桌面上的新位置</dt><dd>{pair(origin)}</dd></div>
        <div><dt>标记在桌面上的新位置</dt><dd>{pair(mark)}</dd></div></dl>
        <p className="svd-note" role="status">{mode==='local'?'转动中心是原来的光心。平移量沿转动前的机身轴量。':mode==='same'?'绕桌面原点 O 转动，照抄的平移量也沿桌面的轴执行。':'先绕 O 转动，再把光心移到和右乘时相同的位置。'}</p></div></div>
  </section>;
}
