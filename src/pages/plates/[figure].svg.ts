import type { APIRoute } from 'astro';

// Print the plates as static vector drawings. No client rendering library is needed.
type Point = [number, number];
const mesh = 'var(--mesh)';
const ink = 'var(--ink)';
const red = 'var(--signal)';
const xy = (p: Point) => p.map(v => +v.toFixed(2)).join(' ');
const range = (n: number) => Array.from({length:n}, (_,i)=>i);
function path(d:string, stroke=mesh, weight=1, extra='') {
  return `<path d="${d}" stroke="${stroke}" stroke-width="${weight}" ${extra}/>`;
}
function segment(a:Point,b:Point,stroke=ink,weight=1,extra='') {
  return path('M'+xy(a)+'L'+xy(b),stroke,weight,extra);
}
function letter(p:Point,word:string,color=ink) {
  return `<text x="${p[0]}" y="${p[1]}" fill="${color}" font-size="23" font-family="Georgia,serif" font-style="italic">${word}</text>`;
}
function pin(p:Point,color=red,r=5.7) {
  return `<circle cx="${p[0]}" cy="${p[1]}" fill="${color}" r="${r}" stroke="var(--paper)" stroke-width="1.7"/>`;
}
const dash='stroke-dasharray="5 6"';
const arrow='marker-end="url(#axis)"';
const hot='marker-end="url(#vector)"';

// A slice at fixed y is a parabola. Its tangent intersection is the Bézier control.
function saddle() {
  const project = (x:number,y:number,z:number):Point=>[350+202*x+100*y,225+56*x-103*y-132*z];
  const point = (x:number,y:number)=>project(x,y,x*x-y*y);
  const edge = (y:number,reverse=false) => {
    const [x,v]=point(0,y);
    return 'Q'+xy([x,v+132])+' '+xy(point(reverse?-1:1,y));
  };
  const slice=(y:number)=>'M'+xy(point(-1,y))+edge(y);
  const rows = 40, cols = 46;
  let svg = segment(project(-1.55,0,0),project(1.55,0,0),ink,1.05,arrow)
          + segment(project(0,-1.85,0),project(0,1.85,0),ink,1.05,arrow)
          + segment([350,461],[350,12],ink,1.05,arrow)
          + letter([667,331],'x')+letter([542,38],'y')+letter([362,24],'z');
  svg+=segment(point(0,1),project(0,1,0),ink,1,dash);
  for(let i=0;i<rows;i++){
    const y=1-2*i/rows, next=1-2*(i+1)/rows;
    const band=slice(y)+'L'+xy(point(1,next))+edge(next,true)+'Z';
    svg+=path(band,mesh,.88,'fill="url(#wash)"');
    const threads=range(cols+1).map(j=>{
      const x=2*j/cols-1;
      return 'M'+xy(point(x,y))+'L'+xy(point(x,next));
    }).join('');
    svg+=path(threads,'var(--thread)',.94);
  }
  svg+=path(slice(-1),mesh,1.8);
  svg+=path(slice(0),red,2.6);
  svg+=segment(point(.76,0),project(.76,0,0),ink,1.2,dash)+pin(point(.76,0));
  svg+=segment(project(0,0,0),[350,12],ink,1.13,arrow)+pin(point(0,0),ink,4.6);
  return svg;
}

function ellipsoid(){
  // Orthographic view of a surface of revolution, tilted towards the viewer.
  let svg=segment([44,388],[658,96],ink,1.2,arrow)+letter([666,94],'x')
     +segment([235,26],[470,468],ink,1.2,arrow)+letter([482,464],'y')
     +segment([113,144],[606,345],ink,1.2,arrow)+letter([612,359],'z');
  const rx=283, ry=153;
  const contour=`<ellipse rx="${rx}" ry="${ry}"`;
  svg+='<g transform="translate(350 242) rotate(-25.45)">'+contour+' fill="url(#orb)" stroke="'+mesh+'" stroke-width="2"/>';
  const turn=.53;
  for(const i of range(38)) {
    const t=Math.PI*(i+.5)/38;
    const x=rx*Math.cos(t)*Math.cos(turn), a=rx*Math.sin(t)*Math.sin(turn), h=ry*Math.sin(t);
    const cut=-Math.cos(t)*Math.tan(turn)/Math.sin(t);
    if(cut>=1)continue;
    if(cut<=-1) svg+=`<ellipse cx="${x}" rx="${a}" ry="${h}" stroke="${mesh}" stroke-width="1.1"/>`;
    else {
      const z=h*Math.sqrt(1-cut*cut);
      svg+=path('M'+xy([x-a*cut,z])+'A'+xy([a,h])+' 0 '+(cut<0?'1':'0')+' 1 '+xy([x-a*cut,-z]),mesh,1.15);
    }
  }
  for(const i of range(34)) {
    const t=Math.PI*i/34;
    const u=rx*Math.cos(turn), v=-rx*Math.sin(turn)*Math.sin(t), w=ry*Math.cos(t);
    const phi=Math.atan2(Math.cos(turn)*Math.sin(t),Math.sin(turn));
    const d=range(65).map(j=>{
      const a=phi+(j/64-.5)*Math.PI;
      return xy([u*Math.cos(a)+v*Math.sin(a),w*Math.sin(a)]);
    });
    svg+=path('M'+d.join(' '),'var(--thread)',.9);
  }
  svg+=segment([-rx,0],[0,0],ink,1.2,dash)+segment([0,0],[rx,0],red,2.6,hot)
      +pin([0,0],ink,4.5)+pin([rx,0])+'</g>';
  return svg;
}

function projection(){
  const plane=(x:number,y:number):Point=>[350+190*x+125*y,301+62*x-100*y];
  const o=plane(-.7,-.55), b=plane(.62,.65), a:Point=[b[0],b[1]-227];
  let svg='';
  svg+=path('M'+[plane(-1,-1),plane(1,-1),plane(1,1),plane(-1,1)].map(xy).join(' ')+'Z',mesh,2,'fill="url(#wash)"');
  for(const i of range(31)) {
    const t=i/15-1;
    svg+=segment(plane(t,-1),plane(t,1),mesh,.92)+segment(plane(-1,t),plane(1,t),'var(--thread)',.92);
  }
  svg+=segment(o,b,ink,2.8,arrow)+segment(o,a,red,3,hot)+segment(a,b,ink,1.8,dash);
  const dy=20*(o[1]-b[1])/(o[0]-b[0]);
  svg+=path('M'+xy([b[0]-20,b[1]-dy])+'v-19l20 '+dy,ink,1.6);
  return svg+pin(o,ink,4.5)+pin(b,mesh)+pin(a)+letter([a[0]+14,a[1]],'b',red)+letter([b[0]+14,b[1]-10],'p')+letter([o[0]-23,o[1]+24],'O')+letter([547,400],'W',mesh);
}

const figures = { saddle, ellipsoid, projection };
export function getStaticPaths(){
  return Object.keys(figures).map(figure=>({params:{figure}}));
}
export const GET:APIRoute=({params})=>{
  const draw=figures[params.figure as keyof typeof figures];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" class="${params.figure}" width="700" height="490" viewBox="0 0 700 490" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <style>
      :root {
        --ink: #20313a;
        --mesh: #356f66;
        --thread: #81948a;
        --signal: #c35c1a;
        --paper: #fdfdf9;
        --shade: #e1e7df;
      }
      .ellipsoid { --mesh: #805560; --thread: #9a8278; --shade: #ede5de; }
      .projection { --mesh: #415e62; --thread: #998873; --shade: #eae6db; }
      @media (prefers-color-scheme: dark) {
        :root {
          --ink: #e7eee9;
          --mesh: #87c3b2;
          --thread: #649084;
          --signal: #ffae69;
          --paper: #141c19;
          --shade: #22312d;
        }
        .ellipsoid { --mesh: #db9f99; --thread: #a0948d; --shade: #352928; }
        .projection { --mesh: #a0bfc1; --thread: #a08d77; --shade: #302e28; }
      }
    </style>
    <defs>
      <marker id="axis" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="10" markerHeight="8" orient="auto"><path d="M0 0L10 4L0 8L2 4Z" fill="${ink}"/></marker>
      <marker id="vector" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="6" markerHeight="5" orient="auto"><path d="M0 0L10 4L0 8L2 4Z" fill="${red}"/></marker>
      <linearGradient id="wash" gradientUnits="userSpaceOnUse" x1="130" y1="70" x2="440" y2="450">
        <stop stop-color="var(--shade)"/><stop offset=".45" stop-color="var(--paper)"/><stop offset="1" stop-color="var(--shade)"/>
      </linearGradient>
      <radialGradient id="orb" cx=".36" cy=".28" r=".74"><stop stop-color="var(--paper)"/><stop offset="1" stop-color="var(--shade)"/></radialGradient>
    </defs>
    ${draw()}
  </svg>`;
  return new Response(svg,{headers:{'Content-Type':'image/svg+xml'}});
};
