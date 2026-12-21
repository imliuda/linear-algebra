import { basePath } from '@/scripts/site';
import { useState } from 'react';

const names = ['照片','高差','曲线','租车','镜头','机械臂'];
const fmt = (v:number)=>Number(v.toFixed(3));
function Scene({mode,t}:{mode:number;t:number}) {
  const q = 4*t;
  const h = t*Math.PI/3;
  const n = Math.round(t*5);
  const cos = Math.cos(h), sin = Math.sin(h);
  const solar = (v:number) => 'color-mix(in srgb, var(--green) '+(18+20*v)+'%, var(--paper))';
  switch(mode) {
    case 0:
      return <>
        {[2+2*t,2-2*t,2,2].map((l,i)=><g key={i}>
          <rect x={i%2?168:77} y={i<2?12:112} width="75" height="48" rx="4" fill={solar(l)} stroke="var(--green)"/>
          <text x={i%2?205:114} y={i<2?82:181} textAnchor="middle">{fmt(l)}</text>
        </g>)}
        <text x="11" y="41">原图</text><text x="11" y="142">等分</text>
      </>;
    case 1:
      return <>
        <path d="M38 157 160 94 282 116" stroke="var(--muted)" strokeWidth="2" strokeDasharray="6 4" fill="none"/>
        {[0,1,2].map((i)=><path key={i} d={'M'+[38,160,282][i]+' '+[157,94,116][i]+'v'+(-56*t)} stroke="var(--blue)" strokeDasharray="3 3"/>)}
        <g transform={'translate(0 '+(-56*t)+')'}>
          <path d="M38 157 160 94 282 116" stroke="var(--green)" strokeWidth="3" fill="none"/>
          {[0,1,2].map(i=><g key={i}><circle cx={[38,160,282][i]} cy={[157,94,116][i]} r="5" fill="var(--green)"/>
            <text textAnchor="middle" x={[38,160,282][i]} y={[145,82,104][i]}>{'ABC'[i]}</text></g>)}
        </g>
      </>;
    case 2:
      return <>
        <path d="M32 16v144h260M42 128 278 36" fill="none" stroke="var(--muted)" strokeDasharray="4 4"/>
        <path d={'M42 128 Q160 '+(82+23*q)+' 278 36'} strokeWidth="3" fill="none" stroke="var(--green)"/>
        <circle cx="42" cy="128" r="5" fill="var(--blue)"/><circle cx="278" cy="36" r="5" fill="var(--blue)"/>
        <circle cx="160" cy={82+11.5*q} r="5" fill="var(--green)"/>
        <text x="45" y="117">(0, 2)</text><text x="234" y="24">(1, 4)</text>
        <text x="160" y="180" textAnchor="middle">中点高度 {fmt(3-t)}</text>
      </>;
    case 3:
      return <>
        {[5+n,5-n,5+n,5-n].map((v,i)=><g key={i}>
          <rect x={30+i*69} y={148-11*v} width="51" height={11*v} rx="3" fill={i%2?'var(--blue)':'var(--green)'}/>
          <text x={55+i*69} y={139-11*v} textAnchor="middle">{v}</text>
        </g>)}
        <path d="M30 155v8H150v-8M168 155v8h120v-8" fill="none" stroke="var(--muted)"/>
        <text x="90" y="182" textAnchor="middle">共 10 次</text><text x="228" y="182" textAnchor="middle">共 10 次</text>
      </>;
    case 4:
      return <>
        <path d="M35 145h259M35 145 284 20" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="5 4" fill="none"/>
        <path d="M115 40v123" stroke="var(--blue)" strokeWidth="2.5"/>
        <circle cx="35" cy="145" r="6" fill="var(--ink)"/><text x="21" y="171">光心</text>
        <circle cx="115" cy="105" r="5" fill="var(--blue)"/><text x="119" y="124">像点</text>
        <circle cx={155+120*t} cy={85-60*t} r="7" fill="var(--green)"/>
        <text x={155+120*t} y={111-60*t} textAnchor="middle">物点</text>
      </>;
    default:
      return <>
        <path d="M39 134H281" stroke="var(--muted)" strokeWidth="2" strokeDasharray="4 4"/>
        <path d={'M39 134l'+121*cos+' '+(-121*sin)+' '+121*cos+' '+121*sin} stroke="var(--green)" strokeWidth="7" fill="none" strokeLinejoin="round"/>
        <circle cx="39" cy="134" r="8" fill="var(--ink)"/>
        <circle cx={39+121*cos} cy={134-121*sin} r="6" fill="var(--paper)" stroke="var(--green)" strokeWidth="3"/>
        <circle cx={39+242*cos} cy="134" r="7" fill="var(--blue)"/>
        <text x="160" y="174" textAnchor="middle">指尖向内收了 {fmt(2-2*cos)}</text>
      </>;
  }
}

export default function KernelLab() {
  const [mode,setMode]=useState(0);
  const [v,setV]=useState(50);
  const t=v/100;
  const scenes=[
    ['左增右减 '+fmt(2*t),'两格各给对方一半。总和始终为 4，处理后的两格始终为 (2, 2)。','/preface/#loss'],
    ['三点都升高 '+fmt(t)+' 米','共同抬高只改变相对于海平面的高度。三段高差都不变。','/review/#heights'],
    ['加上 '+fmt(4*t)+'t(t−1)','原曲线是 2 + 2t。附加项在 0 和 1 处都为零，两个端点的读数不变，曲线内部却能改变。','/book/core/04/06/'],
    ['第 1、3 段各多 '+Math.round(5*t)+' 次','租车点把一天等分成四段，原本每段租出 5 次。第 1、3 段各多几次，第 2、4 段就各少几次。若只留前半天和后半天各自的合计，仍然都是 10 次。','/book/topics/b/04/03/#day-vector'],
    ['深度变为原来的 '+fmt(1+t)+' 倍','把空间点沿视线移远，X、Y、Z 同比增大，像点 (X/Z, Y/Z) 不变。投影本身非线性，在这一点的导数把径向速度送到零。','/book/topics/c/06/05/'],
    ['肩角 '+fmt(60*t)+'°，相对肘角 '+fmt(-120*t)+'°','从伸直处起步，角速度按 1 和 −2 配合，指尖初速度为零。转过 h 后，横坐标变成 2 cos h。零速度只说中了起步那一刻。','/book/topics/c/06/summary/#insight'],
  ];
  const [label,note,url]=scenes[mode];
  return <section className="rv-lab" data-review="kernel" aria-label="六个场景中的零空间">
    <h3>改变原件，盯住读数</h3>
    <div className="rv-buttons" role="group" aria-label="切换情境">
      {names.map((name,i)=><button type="button" key={i} aria-pressed={i===mode} onClick={()=>{setMode(i);if(i===3)setV(Math.round(v/20)*20)}}>{name}</button>)}
    </div>
    <div className="rv-split">
      <svg viewBox="0 0 320 195" role="img" aria-label={names[mode]+'，'+label}><Scene mode={mode} t={t}/></svg>
      <div>
        <label className="rv-range">{label}
          <input type="range" aria-label="改变幅度" min="0" max="100" value={v} step={mode===3?20:1} aria-valuetext={label} onChange={e=>setV(e.target.valueAsNumber)}/>
        </label>
        <p>{note}</p>
        <a href={basePath + url}>回看{names[mode]}的推理 →</a>
      </div>
    </div>
  </section>;
}
