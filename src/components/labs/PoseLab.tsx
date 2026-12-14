import { useState } from 'react';

type Pair = [number, number];
const fmt = (n: number) => Number(n.toFixed(3)).toString().replace('-', '−');
const pair = (v: Pair) => '(' + v.map(fmt).join(', ') + ')';

function rotate([x,y]: Pair, degrees: number): Pair {
  const angle = degrees*Math.PI/180;
  return [Math.cos(angle)*x-Math.sin(angle)*y, Math.sin(angle)*x+Math.cos(angle)*y];
}

export function PoseLab() {
  const [degrees, setDegrees] = useState(90);
  const [tx, setTx] = useState(100);
  const [ty, setTy] = useState(40);
  const [fixedHole, setFixedHole] = useState(false);
  const displacement: Pair = fixedHole ? [90 - tx, 60 - ty] : rotate([20, 10], degrees);
  const hole: Pair = [tx + displacement[0], ty + displacement[1]];
  const reading: Pair = fixedHole ? rotate(displacement, -degrees) : [20, 10];
  const [axisX, axisY] = [rotate([13,0],degrees),rotate([0,13],degrees)];
  const sx = (x:number) => 45+2*x;
  const sy = (y:number) => 210-2*y;
  return <section className="svd-lab vector-lab" aria-labelledby="pose-lab-title">
    <div className="svd-lab-head"><h3 id="pose-lab-title">移动光心与固定孔位</h3>
    <p>俯视台面。可以保持相机读数，也可以把孔固定在台面上。方块是光心，圆点是孔心，虚线连接两点。坐标单位为毫米。蓝色短线标出相机的正 x 和正 y 方向。</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 415 250" role="img" aria-label={'基座中光心 '+pair([tx,ty])+'，孔心 '+pair(hole)}>
        {[0,40,80,120,160].map(x=><g key={x}><line x1={sx(x)} x2={sx(x)} y1="15" y2="210" stroke="var(--line)"/><text x={sx(x)} y="230" textAnchor="middle" fill="var(--ink)" fontSize="12">{x}</text></g>)}
        {[0,20,40,60,80].map(y=><g key={y}><line x1="45" x2="375" y1={sy(y)} y2={sy(y)} stroke="var(--line)"/><text x="37" y={sy(y)+4} textAnchor="end" fill="var(--ink)" fontSize="12">{y}</text></g>)}
        <text x="386" y="220" fill="var(--ink)" fontSize="12">x</text><text x="31" y="16" fill="var(--ink)" fontSize="12">y</text>
        {[axisX,axisY].map(([x,y],i)=><g key={i}>
          <line x1={sx(tx)} y1={sy(ty)} x2={sx(tx+x)} y2={sy(ty+y)} stroke="var(--blue)" strokeWidth="2.5"/>
          <text x={sx(tx+1.45*x)} y={sy(ty+1.45*y)+5} textAnchor="middle" fill="var(--blue)" fontSize="12">{i===0?'x':'y'}</text></g>)}
        <line x1={sx(tx)} y1={sy(ty)} x2={sx(hole[0])} y2={sy(hole[1])} stroke="var(--green)" strokeWidth="2" strokeDasharray="5 3"/>
        <rect x={sx(tx)-3} y={sy(ty)-3} width="6" height="6" fill="var(--ink)"/>
        <circle cx={sx(hole[0])} cy={sy(hole[1])} r="5" fill="var(--orange)"/>
      </svg></div><div className="svd-panel"><div className="vector-controls">
        <label>实验条件<select value={fixedHole ? 'table' : 'camera'} onChange={e => setFixedHole(e.target.value === 'table')}>
          <option value="camera">相机读数固定为 (20, 10)</option>
          <option value="table">孔固定在台面 (90, 60)</option>
        </select></label>
        <label>相机朝向 {degrees}°<input type="range" min="-180" max="180" step="5" value={degrees} onChange={e=>setDegrees(Number(e.target.value))}/></label>
        <label>光心 x = {tx} mm<input type="range" min="40" max="130" step="5" value={tx} onChange={e=>setTx(Number(e.target.value))}/></label>
        <label>光心 y = {ty} mm<input type="range" min="25" max="70" step="5" value={ty} onChange={e=>setTy(Number(e.target.value))}/></label>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>基座中从光心到孔心的位移</dt><dd>{pair(displacement)}</dd></div>
        <div><dt>基座中孔心的位置</dt><dd>{pair(hole)}</dd></div>
        <div><dt>相机中的孔心读数</dt><dd>{pair(reading)}</dd></div>
      </dl></div></div>
  </section>;
}

export function PoseCorrectionLab() {
  const [mode,setMode] = useState('local');
  const [offset,setOffset] = useState(2);
  const [degrees,setDegrees] = useState(90);
  const [shift,setShift] = useState(0);
  // T has orientation +90°. The right increment has rotation Q and translation (shift,0).
  const rotatedOrigin = rotate([offset,0],degrees);
  const leftTranslation: Pair = [offset-rotatedOrigin[0], shift-rotatedOrigin[1]];
  const addend: Pair = mode==='converted' ? leftTranslation : [shift,0];
  const origin: Pair = mode==='local' ? [offset,shift] : [rotatedOrigin[0]+addend[0],rotatedOrigin[1]+addend[1]];
  const direction = rotate([0,1],degrees);
  const mark: Pair = [origin[0]+direction[0],origin[1]+direction[1]];
  const sx=(x:number)=>190+31*x, sy=(y:number)=>150-31*y;
  return <section className="svd-lab vector-lab" aria-labelledby="pose-correction-title">
    <div className="svd-lab-head"><h3 id="pose-correction-title">绕光心转动与绕基座原点转动</h3>
    <p>原来相机 x 轴朝基座的 +y，机身上有一个沿相机 x 轴距光心 1 cm 的标记。虚线是修正前的机身，实线连接修正后的光心和标记，单位为厘米。</p></div>
    <div className="svd-lab-grid geometry-grid rotation-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 400 310" role="img" aria-label={'光心 '+pair(origin)+'，标记 '+pair(mark)}>
        <line x1="22" x2="370" y1={sy(0)} y2={sy(0)} stroke="var(--line)"/>
        <line x1={sx(0)} x2={sx(0)} y1="12" y2="290" stroke="var(--line)"/>
        <text x="373" y={sy(0)+4} fontSize="13" fill="var(--ink)">x</text><text x="197" y="15" fontSize="13" fill="var(--ink)">y</text>
        <text x="168" y="167" fill="var(--ink)" fontSize="12">O</text>
        <line x1={sx(offset)} x2={sx(offset)} y1={sy(0)} y2={sy(1)} stroke="var(--muted)" strokeWidth="3" strokeDasharray="4 3"/>
        <line x1={sx(origin[0])} y1={sy(origin[1])} x2={sx(mark[0])} y2={sy(mark[1])} stroke="var(--green)" strokeWidth="3"/>
        <rect x={sx(origin[0])-4} y={sy(origin[1])-4} width="8" height="8" fill="var(--blue)"/>
        <circle cx={sx(mark[0])} cy={sy(mark[1])} r="5" fill="var(--orange)"/>
      </svg></div><div className="svd-panel"><div className="vector-controls">
        <label>指令的写法<select value={mode} onChange={e=>setMode(e.target.value)}>
          <option value="local">相机系右乘</option><option value="same">原数值直接左乘</option><option value="converted">换算到基座后左乘</option></select></label>
        <label>原光心横坐标 {offset} cm<input type="range" min="0" max="3" step="0.5" value={offset} onChange={e=>setOffset(Number(e.target.value))}/></label>
        <label>修正转角 {degrees}°<input type="range" min="-180" max="180" step="15" value={degrees} onChange={e=>setDegrees(Number(e.target.value))}/></label>
        <label>右乘增量的平移列 x = {shift} cm<input type="range" min="-1" max="1" step="0.5" value={shift} onChange={e=>setShift(Number(e.target.value))}/></label>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>所用增量的平移列</dt><dd>{pair(addend)}</dd></div><div><dt>基座中的新光心</dt><dd>{pair(origin)}</dd></div>
        <div><dt>基座中的新标记</dt><dd>{pair(mark)}</dd></div></dl></div></div>
  </section>;
}
