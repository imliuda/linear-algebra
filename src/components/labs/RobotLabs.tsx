import { useState } from 'react';

function fmt(x: number) {
  const v = Math.abs(x) < 1e-9 ? 0 : x;
  return Number(v.toFixed(2)).toString().replace('-', '−');
}

const formatXY = (x: number,y: number) => '(' + [x,y].map(v => String(Number(v.toFixed(5))).replace('-', '−')).join(', ') + ')';

const W = 440;
const H = 360;

export function ArmLab({ differential = false }) {
  const [joint, setJoint] = useState(1);
  const [q1Deg, setQ1] = useState(0);
  const [q2Deg, setQ2] = useState(90);

  const q1 = (q1Deg * Math.PI) / 180;
  const q2 = (q2Deg * Math.PI) / 180;
  const l1 = 1;
  const l2 = 1;

  const ex = l1 * Math.cos(q1);
  const ey = l1 * Math.sin(q1);
  const px = ex + l2 * Math.cos(q1 + q2);
  const py = ey + l2 * Math.sin(q1 + q2);

  const [target, changeTarget] = useState(0);
  const [circles,draw] = useState(false);
  const [tx,ty] = !differential && circles && target ? [target,0] : [1,1];
  const scale = tx===1 ? 73 : 64;
  const cx = W / 2;
  const cy = H / 2;
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const J = [
    [-l1 * Math.sin(q1) - l2 * Math.sin(q1 + q2), -l2 * Math.sin(q1 + q2)],
    [l1 * Math.cos(q1) + l2 * Math.cos(q1 + q2), l2 * Math.cos(q1 + q2)],
  ];
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];

  const col = [J[0][joint], J[1][joint]];
  const [h,step] = useState(0.1);
  const [preview,showPreview] = useState(false);
  const twist = q1 + q2 + 5 * Math.PI / 180;
  const peekX = ex + Math.cos(twist), peekY = ey + Math.sin(twist);
  const offsetX = peekX - px, offsetY = peekY - py;
  const speed = Math.hypot(...col);
  const columnAngle = Math.atan2(-col[1], col[0]) * 180 / Math.PI;
  const shoulder = joint===0 ? q1+h : q1;
  const dx = Math.cos(shoulder)+Math.cos(q1+q2+h)-px;
  const dy = Math.sin(shoulder)+Math.sin(q1+q2+h)-py;
  return (
    <section className="svd-lab vector-lab" aria-labelledby="arm-lab-title">
      <div className="svd-lab-head">
        <h3 id="arm-lab-title">{differential ? '两个关节给出的瞬时速度' : '同一个目标的两种摆法'}</h3>
        <p>{differential ? '从指尖出发的箭头表示所选雅可比列的方向，长度按四分之一绘制。比较不同试转角的预测位移和实际位移。' : '第一根杆从原点的肩连到肘，第二根杆从肘连到指尖。两杆各长一格。切换“肘下”和“肘上”，看看指尖有没有离开虚圈。'}</p>
      </div>
      <div className="svd-lab-grid geometry-grid arm-grid">
        <div className="svd-plot-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'肩在原点，肘在 ' + formatXY(ex,ey) + '，指尖在 ' + formatXY(px,py) + (preview ? '，试转肘部后指尖在 ' + formatXY(peekX,peekY) : differential ? '，起步速度 ' + formatXY(col[0],col[1]) : '')}>
            <g className="v-grid">
              {[-2, -1, 1, 2].map((v) => (
                <g key={v}>
                  <line x1={sx(v)} y1={sy(-2.2)} x2={sx(v)} y2={sy(2.2)} />
                  <line x1={sx(-2)} y1={sy(v)} x2={sx(2)} y2={sy(v)} />
                </g>
              ))}
              <line className="v-axis" x1={sx(-2)} y1={sy(0)} x2={sx(2)} y2={sy(0)} />
              <line className="v-axis" x1={sx(0)} y1={sy(-2.2)} x2={sx(0)} y2={sy(2.2)} />
            </g>
            {!differential && circles && <g fill="none" strokeWidth="2" strokeDasharray="6 4">
              <circle cx={sx(0)} cy={sy(0)} r={scale} stroke="var(--green)" />
              <circle cx={sx(tx)} cy={sy(ty)} r={scale} stroke="var(--orange)" />
            </g>}
            <line x1={sx(0)} y1={sy(0)} x2={sx(ex)} y2={sy(ey)} stroke="var(--green)" strokeWidth={7} strokeLinecap="round" />
            <line x1={sx(ex)} y1={sy(ey)} x2={sx(px)} y2={sy(py)} stroke="var(--orange)" strokeWidth={7} strokeLinecap="round" />
            {!differential && preview && <g stroke="var(--blue)" fill="none">
              <line x1={sx(ex)} y1={sy(ey)} x2={sx(peekX)} y2={sy(peekY)} strokeWidth="2" strokeDasharray="5 3"/>
              <circle cx={sx(peekX)} cy={sy(peekY)} r="3.5" strokeWidth="2" fill="var(--paper)" />
            </g>}
            <circle cx={sx(0)} cy={sy(0)} r={6} fill="var(--ink)" />
            <circle cx={sx(ex)} cy={sy(ey)} r={5} fill="var(--orange)" />
            <circle cx={sx(px)} cy={sy(py)} r={6} fill="var(--green)" />
            <circle cx={sx(tx)} cy={sy(ty)} r={9} fill="none" stroke="var(--muted)" strokeDasharray="4 3" />
            {!differential && <text x={sx(tx) - 10} y={sy(ty) - 14} textAnchor="end" fontSize={16} fill="var(--muted)">目标 ({tx},{ty})</text>}
            {differential && speed > 1e-6 &&
              <g transform={'translate('+sx(px)+' '+sy(py)+') rotate('+columnAngle+')'} fill="var(--blue)">
                <line x2={speed*scale/4} y2="0" stroke="var(--blue)" strokeWidth="3"/>
                <path transform={'translate('+speed*scale/4+' 0) scale('+Math.min(1,speed*scale/36)+')'} d="M0 0L-8 -5V5Z"/>
              </g>}
          </svg>
        </div>
        <div className="svd-panel">
          <div className="vector-controls">
            <label>肩角 q₁ <b>{q1Deg}°</b>
              <input type="range" min="-180" max="180" step="1" value={q1Deg} onChange={(e) => setQ1(Number(e.target.value))} />
            </label>
            <label>相对肘角 q₂ <b>{q2Deg}°</b>
              <input type="range" min="-180" max="180" step="1" value={q2Deg} onChange={(e) => setQ2(Number(e.target.value))} />
            </label>
            <div className="vector-presets" role="group" aria-label="纸条摆法">
              {([['肘下',0,90],['肘上',90,-90],['伸直',0,0],['两角平均',45,0]] as const).map(([name,a,b])=>
                <button key={name} type="button" aria-pressed={a===q1Deg && b===q2Deg} className={a===q1Deg && b===q2Deg?'active':''} onClick={()=>{setQ1(a);setQ2(b)}}>{name}</button>)}
            </div>
            {!differential && <div className="vector-presets">
              <button type="button" aria-pressed={preview} className={preview?'active':''}
                onClick={()=>showPreview(!preview)}>试转肘部 5°</button>
            </div>}
            {!differential && <label><input type="checkbox" checked={circles} onChange={e=>draw(e.target.checked)}/>画出肘要同时落在的两个圆</label>}
            {!differential && circles && <>
              <label>移动目标<select value={target} onChange={e=>changeTarget(Number(e.target.value))}>
                <option value={0}>(1, 1)</option><option value={2}>(2, 0)</option><option value={2.2}>(2.2, 0)</option>
              </select></label>
              <p className="svd-note" aria-live="polite">{target===0?'两个圆相交于两点，选“肘上”和“肘下”各试一次。':target===2?'两圆恰好相切，只剩一个肘位。选“伸直”检查指尖的位置。':'两圆之间有间隙。手臂完全伸直还差 0.2 格。'}{Math.hypot(px-tx,py-ty)<1e-8?'当前指尖已到目标。':'当前指尖没有碰到目标。'}</p>
            </>}
          </div>
          {differential && <div className="vector-controls"><label>单独转动的关节<select value={joint} onChange={e=>setJoint(Number(e.target.value))}>
            <option value="0">肩关节</option><option value="1">肘关节</option></select></label></div>}
          {differential && <div className="vector-presets" role="group" aria-label="试转角（弧度）">
            {[0.1,0.05,0.01].map(t=><button type="button" key={t} className={t===h?'active':''} aria-pressed={t===h} onClick={()=>step(t)}>{t} rad</button>)}
          </div>}
          <dl className="svd-readout" aria-live="polite">
            <div><dt>末端</dt><dd>({fmt(px)}, {fmt(py)})</dd></div>
            <div><dt>肘部</dt><dd>({fmt(ex)}, {fmt(ey)})</dd></div>
            {differential && <>
              <div><dt>det J</dt><dd>{fmt(det)}</dd></div>
              <div><dt>所选列</dt><dd>({fmt(col[0])}, {fmt(col[1])})</dd></div>
              <div><dt>预测位移</dt><dd>{formatXY(h*col[0],h*col[1])}</dd></div>
              <div><dt>实际位移</dt><dd>{formatXY(dx,dy)}</dd></div>
            </>}
          </dl>
          {!differential && preview && <figure style={{margin:'0.75rem 0 0'}}>
            <svg viewBox="0 0 304 132" role="img" aria-label={'放大后的指尖位移 '+formatXY(offsetX,offsetY)}>
              <g stroke="var(--line)" strokeWidth="1.2">
                <path d="M6 66H126M66 6V126" />
                <circle cx="66" cy="66" r="48" fill="none" strokeDasharray="4 4"/>
              </g>
              <line x1="66" y1="66" x2={66+550*offsetX} y2={66-550*offsetY} stroke="var(--blue)" strokeWidth="3"/>
              <circle cx="66" cy="66" r="5" fill="var(--green)"/>
              <circle cx={66+550*offsetX} cy={66-550*offsetY} r="5" fill="var(--paper)" stroke="var(--blue)" strokeWidth="2"/>
              <g fill="var(--ink)" fontSize="15">
                <text x="138" y="28">指尖附近放大</text>
                <text x="138" y="56">转前 ({fmt(px)}, {fmt(py)})</text>
                <text x="138" y="82" fontSize="14">转后 ({+peekX.toFixed(3)}, {+peekY.toFixed(3)})</text>
                <text x="138" y="110" fill="var(--blue)">肘角 {q2Deg}° → {q2Deg+5}°</text>
              </g>
            </svg>
            <figcaption aria-live="polite">肩不动，肘逆时针转 5°。放大图中心是起点，空心圆是试转后的位置，指尖位移为 {formatXY(offsetX,offsetY)} 格。</figcaption>
          </figure>}
        </div>
      </div>
    </section>
  );
}

export function PixelReachLab() {
  const [u,setU] = useState(240);
  const [v,setV] = useState(260);
  const [sign,setSign] = useState(1);
  // The camera in the acquisition pose faces the table. Z/f = 1 mm per pixel.
  const x = 80+(u-320);
  const y = 120-(v-240);
  const radius = Math.hypot(x,y);
  const reachable = radius <= 200;
  const origin = radius === 0;
  const elbowAngle = sign*Math.acos(Math.min(1,(radius*radius-20000)/20000));
  const shoulder = Math.atan2(y,x)-Math.atan2(Math.sin(elbowAngle),1+Math.cos(elbowAngle));
  const q1 = shoulder*180/Math.PI;
  const q2 = elbowAngle*180/Math.PI;
  // Wrap before checking the physical shoulder stops.
  const shoulderDegrees = ((q1+540)%360)-180;
  const inLimits = reachable && !origin && shoulderDegrees >= -100-1e-9 && shoulderDegrees <= 120+1e-9 && Math.abs(q2)<=150+1e-9;
  const ex = 100*Math.cos(shoulder), ey = 100*Math.sin(shoulder);
  const fx = ex+100*Math.cos(shoulder+elbowAngle), fy=ey+100*Math.sin(shoulder+elbowAngle);
  const sx=(z:number)=>188+0.68*z, sy=(z:number)=>164-0.68*z;
  const status = !reachable ? '超出工作空间' : origin ? '完全折叠，超过肘限位' : inLimits ? '此解满足角度限位' : '此解超过角度限位';
  return <section className="svd-lab vector-lab" aria-labelledby="pixel-reach-title">
    <div className="svd-lab-head"><h3 id="pixel-reach-title">像素、桌面位置与两支逆解</h3>
    <p>保持第一张照片的相机位置和朝向，改变桌面标记的像素坐标。深度固定为 500 毫米。下图是基座俯视图，长度单位为毫米。外圈是两杆伸直能到达的边界，小圈是换算出的目标。虚线表示超出限位的摆法。</p></div>
    <div className="svd-lab-grid geometry-grid arm-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 385 325" role="img" aria-label={'桌面目标 '+formatXY(x,y)+'，'+status}>
        <circle cx={sx(0)} cy={sy(0)} r="136" fill="none" stroke="var(--line)"/>
        <line x1="25" x2="360" y1={sy(0)} y2={sy(0)} stroke="var(--line)"/><line x1={sx(0)} x2={sx(0)} y1="15" y2="308" stroke="var(--line)"/>
        <text x="364" y={sy(0)+5} fill="var(--ink)" fontSize="13">x</text><text x={sx(0)+6} y="15" fill="var(--ink)" fontSize="13">y</text>
        {reachable && !origin && <g fill="none" stroke={inLimits?'var(--green)':'var(--muted)'} strokeWidth="4" strokeDasharray={inLimits?undefined:'6 4'}>
          <polyline points={[[0,0],[ex,ey],[fx,fy]].map(([cx,cy])=>sx(cx)+','+sy(cy)).join(' ')}/></g>}
        <circle cx={sx(x)} cy={sy(y)} r="6" fill="none" stroke="var(--orange)" strokeWidth="2"/>
      </svg></div><div className="svd-panel"><div className="vector-controls">
        <label>像素横坐标 u = {u}<input type="range" min="190" max="470" step="5" value={u} onChange={e=>setU(Number(e.target.value))}/></label>
        <label>像素纵坐标 v = {v}<input type="range" min="160" max="380" step="5" value={v} onChange={e=>setV(Number(e.target.value))}/></label>
        <label>逆解分支<select value={sign} onChange={e=>setSign(Number(e.target.value))}><option value="1">肘角取正</option><option value="-1">肘角取负</option></select></label>
      </div><dl className="svd-readout" aria-live="polite">
        <div><dt>桌面目标 (mm)</dt><dd>{formatXY(x,y)}</dd></div><div><dt>肩角、肘角</dt><dd>{!reachable?'无几何解':origin?'肩角任意，肘角 ±180°':fmt(shoulderDegrees)+'°, '+fmt(q2)+'°'}</dd></div>
        <div><dt>正算回代 (mm)</dt><dd>{reachable && !origin ? formatXY(fx,fy) : origin ? '(0, 0)' : '无候选解'}</dd></div>
        <div><dt>限位检查</dt><dd>{status}</dd></div></dl></div></div>
  </section>;
}

function pathPose(progress: number, straight: boolean) {
  // Equal 100 mm links, using the continuous positive-elbow branch.
  const desiredX = 100 * (1 - progress);
  const elbow = straight
    ? Math.acos((desiredX * desiredX - 10000) / 20000)
    : Math.PI / 2 + progress * Math.PI / 6;
  const shoulder = straight
    ? Math.atan2(100, desiredX) - elbow / 2
    : progress * Math.PI / 6;
  const jointX = 100 * Math.cos(shoulder);
  const jointY = 100 * Math.sin(shoulder);
  return {
    shoulder, elbow, jointX, jointY,
    x: jointX + 100 * Math.cos(shoulder + elbow),
    y: jointY + 100 * Math.sin(shoulder + elbow),
  };
}

export function ArmPathLab() {
  const [straight, setStraight] = useState(false);
  const [percent, setPercent] = useState(50);
  const pose = pathPose(percent / 100, straight);
  const sx = (x: number) => 40 + 2 * x;
  const sy = (y: number) => 268 - 2 * y;
  const trace = Array.from({length: 61}, (_, i) => {
    const {x, y} = pathPose(i / 60, straight);
    return sx(x) + ',' + sy(y);
  }).join(' ');
  const inside = pose.y >= 95 - 1e-9 && pose.y <= 105 + 1e-9;
  return <section className="svd-lab vector-lab" aria-labelledby="arm-path-title">
    <div className="svd-lab-head"><h3 id="arm-path-title">关节匀速与指尖沿直线匀速</h3>
    <p>图中浅色带要求指尖全程保持在 y = 95 至 105 毫米之间。虚线是所选指令的整条指尖轨迹。</p></div>
    <div className="svd-lab-grid geometry-grid arm-grid"><div className="svd-plot-wrap">
      <svg viewBox="0 0 300 292" role="img" aria-label={'指尖坐标 '+ formatXY(pose.x,pose.y) +' 毫米，当前'+ (inside ? '在带内' : '越界')}>
        <rect x="20" y={sy(105)} width="260" height="20" fill="var(--green-soft)" stroke="var(--green)" />
        <polyline points={trace} fill="none" stroke="var(--blue)" strokeDasharray="4 3" strokeWidth="2" />
        <polyline points={[[0,0],[pose.jointX,pose.jointY],[pose.x,pose.y]].map(([x,y])=>sx(x)+','+sy(y)).join(' ')}
          fill="none" stroke="var(--ink)" strokeWidth="3" />
        <circle cx={sx(pose.x)} cy={sy(pose.y)} r="5" fill={inside ? 'var(--green)' : 'var(--red)'} />
        <text x={sx(0)} y={sy(100)+28} textAnchor="middle" fill="var(--ink)" fontSize="12">终点</text>
        <text x={sx(100)} y={sy(100)+28} textAnchor="middle" fill="var(--ink)" fontSize="12">起点</text>
      </svg>
    </div><div className="svd-panel">
      <div className="vector-presets" role="group" aria-label="运动方式">
        <button type="button" aria-pressed={!straight} className={!straight ? 'active' : ''} onClick={()=>setStraight(false)}>两个关节各自匀速</button>
        <button type="button" aria-pressed={straight} className={straight ? 'active' : ''} onClick={()=>setStraight(true)}>指尖沿直线匀速</button>
      </div>
      <div className="vector-controls"><label>行程进度 {percent}%<input type="range" min="0" max="100" value={percent}
        onChange={event=>setPercent(Number(event.target.value))} /></label></div>
      <dl className="svd-readout" aria-live="polite">
        <div><dt>肩角、肘角</dt><dd>{fmt(pose.shoulder*180/Math.PI)}°，{fmt(pose.elbow*180/Math.PI)}°</dd></div>
        <div><dt>指尖坐标（毫米）</dt><dd>{formatXY(pose.x,pose.y)}</dd></div>
        <div><dt>此刻的位置</dt><dd>{inside ? '带内' : '越界'}</dd></div>
      </dl>
    </div></div>
  </section>;
}
