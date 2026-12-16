import { useState } from 'react';
import { transpose, type Matrix } from '../labs/planeMatrix';
import { Array2, Formula, fmt, type Analysis } from './MatrixView';

const methods = ['消元','LU','换基','QR','特征值分解','谱分解','SVD'];

function Factorization({M,method}:{M: Analysis; method:string}) {
  const {A,lu:{P,PA,L,U},basis:{H,coord},qr:{Q,R},spectrum,svd:{s1,s2,u1,u2,v1,v2}}=M;
  switch(method) {
    case '消元':
      return <>
        <p>{P[0][0]?'保持行序。':'先交换两行。'}{PA[0][0]?
          '第二行减去第一行的 '+fmt(L[1][0])+' 倍，清掉左下角。':
          '第一列全零，直接检查第二列。'}右端也要同步操作。</p>
        <Formula><Array2 name="原矩阵" value={A}/> → <Array2 name="选行后" value={PA}/> → <Array2 name="上三角" value={U}/></Formula>
        <p>只要这些操作都能撤销，解集就没变。{M.rank<2?'这里没有两个主元，能否回代还要看右端。':''}</p>
      </>;
    case 'LU':
      return <>
        <p>把刚才的换行记作 P，消元用的倍数存到 L 里。下次只换右端 b，就可依次处理 Ly = Pb 和 Ux = y。</p>
        <Formula><Array2 name="PA" value={PA}/> = <Array2 name="L" value={L}/> × <Array2 name="U" value={U}/></Formula>
        <p>{P[0][0]?'P 是单位阵。':'P 互换两行。'}{M.rank===2?'这两步都是唯一可解的三角方程组。':'U 不可逆，末步未必有解，也不会有唯一解。'}</p>
      </>;
    case '换基':
      return <>
        <p>把两端都换成和与差的正交单位基。坐标先经 H 还原，再作用 A，最后经 Hᵀ 读回。</p>
        <Formula><Array2 name="Hᵀ" value={H}/> × <Array2 name="A" value={A}/> × <Array2 name="H" value={H}/> = <Array2 name="新表示" value={coord}/></Formula>
        <p>{Math.abs(coord[0][1])+Math.abs(coord[1][0])<1e-10?'这两条轴能把作用完全分开。':'新表示仍有非零的非对角项，这组基没能把两项完全分开。'}</p>
      </>;
    case 'QR':
      return <>
        <p>先在输出端选一组正交单位轴，把每一列在这些轴上的坐标写进 R。</p>
        <Formula><Array2 name="A" value={A}/> = <Array2 name="Q" value={Q}/> × <Array2 name="R" value={R}/></Formula>
        <p>{M.rank===2?'求 Ax = b 时，先算 Qᵀb，再用 R 回代。':'这里展示完整的正交基。先把 Qᵀb 投到 R 的列空间，再乘回 Q。若把 Q 的两列全用来作投影，像以外的误差分量也会原样保留。'}</p>
      </>;
    case '特征值分解':
    case '谱分解': {
      const spectral=method==='谱分解';
      if(spectral && A[0][1]!==A[1][0]) return <p>这里考察实正交谱分解。若 A = QΛQᵀ 且 Λ 为实对角阵，转置后必有 Aᵀ = A。当前矩阵不对称，不能这样分解。试试“两端分别选轴”的 SVD。</p>;
      if(!spectrum.vectors.length) return <p>特征方程没有实根。没有一条实直线在作用下保持不变，无法在实数范围内对角化。</p>;
      if(spectrum.vectors.length===1) return <p>特征值 {fmt(spectrum.values[0])} 重复两次，却只有一个独立的特征方向，拼不出可逆的基矩阵。试试 SVD。</p>;
      const S=transpose(spectrum.vectors as Matrix);
      const [x,y]=spectrum.values;
      const D:Matrix=[[x,0],[0,y]];
      return <>
        <p>{spectral?'对称矩阵可选正交单位特征基。每支轴上单独乘一个数，合回去就得到原变换。':'把两支独立特征向量排成 S。由 AS = SΛ 得 A = SΛS⁻¹，反复作用只需把 Λ 的对角元乘方。'}</p>
        <Formula>{spectral?<><Array2 name="Q" value={S}/> × <Array2 name="Λ" value={D}/> × <Array2 name="Qᵀ" value={transpose(S)}/> = <Array2 name="A" value={A}/></>:
          <><Array2 name="A" value={A}/> × <Array2 name="S" value={S}/> = <Array2 name="S" value={S}/> × <Array2 name="Λ" value={D}/></>}</Formula>
        {spectral && <p>负特征值会让方向反转。切到 SVD，看看这个负号去了哪一端。</p>}
      </>;
    }
    default:
      return <>
        <p>从右向左读。Vᵀ 读入坐标，Σ 按各自的倍率伸缩，U 选定输出方向。</p>
        <Formula><Array2 name="U" value={transpose([u1,u2])}/> × <Array2 name="Σ" value={[[s1,0],[0,s2]]}/> × <Array2 name="Vᵀ" value={[v1,v2]}/> = <Array2 name="A" value={A}/></Formula>
        <p>即便两端不共用一组轴，也可以把伸缩分开。{s2===0?'零倍率对应的输入信息无法从输出恢复。':'沿正倍率除回去，就能倒推原来各项坐标。'}</p>
      </>;
  }
}

export default function MatrixFactors({M}:{M:Analysis}) {
  const [method,setMethod]=useState('换基');
  return <div className="rv-factors">
    <h4>保持上面的矩阵，换一种算法</h4>
    <div className="rv-buttons" role="group" aria-label="比较分解">
      {methods.map(name=><button type="button" key={name} aria-pressed={name===method} onClick={()=>setMethod(name)}>{name}</button>)}
    </div>
    <div className="rv-work" data-method={method}><Factorization M={M} method={method}/></div>
    <p className="rv-caption">计算沿用原值。图中数值四舍五入，基向量的次序和符号可以有不同选法。</p>
  </div>;
}
