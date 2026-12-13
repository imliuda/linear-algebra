import { PNG } from 'pngjs';
import type { APIRoute } from 'astro';

const width = 128, height = 80;

// A small grayscale version of the cover motif, sampled on a regular grid.
function brightness(x: number, y: number) {
  const sun = (x-79)**2 + (y-21)**2 < 15**2;
  if (y >= 52) {
    if (y < 63 && y > 46 && x >= 53 && x <= 72 && (x < 64 ? x > 64-(y-43)*.63 : x < 64+(y-48)*.56)) return x<64 ? 255 : 80;
    if (y>=63 && y<66 && x>49+(y-63) && x<76-(y-63)) return 18;
    if (x < 38 && y>64+x*.42+Math.cos(x)) return 27;
    return 177+Math.sin(y*3+x*.2)*13+(Math.abs(x-79)<8+4*Math.cos(2*y) ? 48 : 0);
  }
  if (x >= 54 && x <= 64 && x>64-(y-43)*.63) return 255;
  if (y > 51-Math.abs(x-68)*.38+3*Math.sin(x*.21)+Math.sin(x*1.44)) return 35;
  if (y > 37+7*Math.sin(x*.15)+3*Math.cos(x*.28)+Math.sin(x*1.22)) return 85;
  if (y > 29+6*Math.sin(x*.11)+4*Math.cos(x*.24)+Math.cos(x*1.8)) return 127;
  if (y > 21+6*Math.cos(x*.13)+2*Math.sin(x*.54)) return 171;
  return sun ? 92 : 242-y*.8;
}

// Orthogonalize the rows by Jacobi rotations. Undoing each rotation on
// the identity gives the left singular vectors; each resulting row is σᵢvᵢᵀ.
function layers(image: number[][]) {
  const rows = image.map(row=>row.slice());
  const vectors = rows.map((_,i)=>rows.map((_,j)=>Number(i===j)));
  for (let sweep=0; sweep<40; sweep++) {
    let changed = false;
    for (let p=0; p<height; p++) for (let q=p+1; q<height; q++) {
      const a=rows[p], b=rows[q];
      let aa=0, bb=0, ab=0;
      for (let x=0; x<width; x++) {
        aa+=a[x]*a[x]; bb+=b[x]*b[x]; ab+=a[x]*b[x];
      }
      if (Math.abs(ab)<=1e-9*Math.sqrt(aa*bb)+1e-10) continue;
      const tau=(bb-aa)/(2*ab);
      const t=(tau<0 ? -1 : 1)/(Math.abs(tau)+Math.hypot(1,tau));
      const c=1/Math.hypot(1,t), s=c*t;
      for (const m of [rows,vectors]) {
        for (let i=0;i<m[p].length;i++) {
          const u=m[p][i], v=m[q][i];
          m[p][i]=c*u-s*v;
          m[q][i]=s*u+c*v;
        }
      }
      changed=true;
    }
    if (!changed) break;
  }
  return rows.map((row,i)=>({ row, column:vectors[i], power:row.reduce((sum,x)=>sum+x*x,0) }))
    .sort((a,b)=>b.power-a.power);
}

function encode(matrix: number[][]) {
  const data = Buffer.alloc(width*height*4);
  matrix.forEach((row,y)=>row.forEach((n,x)=>{
    const i=(y*width+x)*4;
    data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,Math.round(n)));
    data[i+3]=255;
  }));
  return PNG.sync.write({width,height,data},{colorType:0});
}

export function getStaticPaths() {
  const original=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>Math.round(brightness(x,y))));
  const result=original.map(row=>row.map(()=>0));
  const paths=[{params:{layer:'original'},props:{png:encode(original)}}];
  let error=Infinity;
  layers(original).forEach(({row,column},i)=>{
    let squared=0;
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      result[y][x]+=column[y]*row[x];
      squared+=(result[y][x]-original[y][x])**2;
    }
    if (!(squared<=error+.0001)) throw new Error('山水图重建误差异常');
    error=squared;
    if (i < 24) {
      // Keep subtraction signed for the layer, but show absolute residuals.
      const layer=column.map(c=>row.map(r=>c*r));
      const peak=Math.max(...layer.flat().map(Math.abs));
      const signed=layer.map(line=>line.map(value=>128+127*value/(peak||1)));
      const detail=result.map((line,y)=>line.map((value,x)=>4*Math.abs(original[y][x]-value)));
      paths.push(
        {params:{layer:String(i+1)},props:{png:encode(result)}},
        {params:{layer:'layer-'+(i+1)},props:{png:encode(signed)}},
        {params:{layer:'detail-'+(i+1)},props:{png:encode(detail)}},
      );
    }
  });
  if(error>.0001) throw new Error('山水图无法完整重建');
  return paths;
}

export const GET: APIRoute = ({props}) => new Response(new Uint8Array(props.png),{
  headers:{'Content-Type':'image/png'}
});
