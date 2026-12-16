export type Vec = [number, number];
export type Matrix = [Vec, Vec];

export function svd2(A: Matrix) {
  const [[a, b], [c, d]] = A;
  const size = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
  if (size === 0) return { s1: 0, s2: 0, theta: 0 };
  const aa = a / size, bb = b / size, cc = c / size, dd = d / size;
  const p = aa * aa + cc * cc;
  const q = aa * bb + cc * dd;
  const r = bb * bb + dd * dd;
  const largest = Math.sqrt((p + r + Math.hypot(p - r, 2 * q)) / 2);
  // The product of the two singular values is |det A|.
  const determinant = aa * dd - bb * cc;
  const roundoff = Number.EPSILON * (Math.abs(aa * dd) + Math.abs(bb * cc));
  const smallest = Math.abs(determinant) <= roundoff ? 0 : Math.abs(determinant) / largest;
  return { s1: size * largest, s2: size * smallest, theta: 0.5 * Math.atan2(2 * q, p - r) };
}

export const dot = (v: Vec, w: Vec) => v[0]*w[0]+v[1]*w[1];
export const scale = (v: Vec, t: number): Vec => [t*v[0],t*v[1]];
export const add = (v: Vec, w: Vec): Vec => [v[0]+w[0],v[1]+w[1]];
export const sub = (v: Vec, w: Vec): Vec => [v[0]-w[0],v[1]-w[1]];
export const apply = (A: Matrix,v: Vec): Vec => [dot(A[0],v),dot(A[1],v)];
export function transpose([[a,b],[c,d]]: Matrix): Matrix { return [[a,c],[b,d]]; }
export const mul = (A: Matrix, B: Matrix): Matrix => {
  const [p,q]=transpose(B);
  return transpose([apply(A,p),apply(A,q)]);
};
const turn = ([x,y]: Vec): Vec => [-y,x];
function unit(v: Vec): Vec {
  const n = Math.hypot(...v);
  return n ? scale(v,1/n) : [1,0];
}

const eye: Matrix = [[1,0],[0,1]];
function eigen(A: Matrix, discr: number) {
  const [[a,b],[c,d]] = A;
  const center=(a+d)/2;
  if(discr<0) return {values:[], vectors:[], imag: Math.sqrt(-discr)/2};
  const delta=Math.sqrt(discr)/2;
  const values=[center+delta,center-delta];
  if(a===d && !b && !c) return { values, vectors:eye, imag:0 };
  const vectors = (delta ? values : [center]).map(lambda=>{
    const u: Vec = [b,lambda-a], v: Vec = [lambda-d,c];
    return unit(dot(u,u)>dot(v,v)?u:v);
  });
  return { values, vectors, imag:0 };
}

// The review editor uses exact hundredths in [-4,4]. Rank and root
// multiplicity use integer tests, even when a column is almost redundant.
export function analyze(A: Matrix) {
  const [[a,b],[c,d]]=A;
  const [ia,ib,ic,id]=[a,b,c,d].map(v=>Math.round(v*100));
  const det=(ia*id-ib*ic)/10000;
  const rank = det!==0 ? 2 : a||b||c||d ? 1 : 0;
  const discr=((ia-id)**2+4*ib*ic)/10000;
  const {s1,s2,theta}=svd2(A);
  const v1: Vec = [Math.cos(theta),Math.sin(theta)];
  const v2=turn(v1);
  const u1=unit(apply(A,v1));
  const u2=scale(turn(u1),det<0?-1:1);
  const spectrum = eigen(A,discr);
  // Build Q even if the first column vanishes. At full rank, make R's
  // second diagonal positive by respecting the orientation of the columns.
  const q1=unit([a,c]), q2=scale(turn(q1),det<0 || (!a && !c && d<0)?-1:1);
  const Qt: Matrix = [q1,q2];
  const R=mul(Qt,A);
  const H: Matrix = [[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2]];
  const swap=Math.abs(c)>Math.abs(a);
  const P: Matrix=swap?[[0,1],[1,0]]:eye;
  const PA=mul(P,A);
  const factor=PA[0][0]?PA[1][0]/PA[0][0]:0;
  const L: Matrix=[[1,0],[factor,1]];
  const U: Matrix=[PA[0],sub(PA[1],scale(PA[0],factor))];
  return {
    A,det,rank,cond:rank===2?s1/s2:Infinity,spectrum,
    svd:{s1,s2,u1,u2,v1,v2},qr:{Q:transpose(Qt),R},
    lu:{P,PA,L,U},basis:{H,coord:mul(H,mul(A,H))},
  };
}

export function solve(M: ReturnType<typeof analyze>, target: Vec) {
  const {A,rank,svd:{s1,s2,u1,u2,v1,v2}}=M;
  const [[a,b],[c,d]]=A;
  const [p,q]=target;
  // Integer targets, same convention as the editor. Check collinearity
  // independently of the display precision of the projected coordinates.
  const reachable = rank===2 || (!p&&!q) || (rank===1 &&
    Math.round(100*a)*q===Math.round(100*c)*p && Math.round(100*b)*q===Math.round(100*d)*p);
  const projected: Vec=reachable?target:rank?scale(u1,dot(u1,target)):[0,0];
  const x=add(s1?scale(v1,dot(u1,target)/s1):[0,0],s2?scale(v2,dot(u2,target)/s2):[0,0]);
  return {x,projected,reachable,residual:sub(target,projected)};
}
