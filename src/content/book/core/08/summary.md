---
title: "小结与自测"
chapter: 8
chapterLabel: "08"
chapterTitle: "内积、范数与正交"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述内积、范数、格拉姆矩阵与正交分解"]
prerequisites: ["core-08-06"]
keywords: ["内积小结", "范数", "格拉姆矩阵", "正交基", "正交补"]
difficulty: "core"
estimatedMinutes: 25
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 内积、范数与距离

标准欧氏内积 $\langle u,v\rangle=u^Tv$，长度 $\|v\|=\sqrt{\langle v,v\rangle}$，距离 $d(u,v)=\|u-v\|$。内积满足对称、双线性、正定；范数满足非负、绝对齐次、三角不等式。

### 2. 夹角与柯西–施瓦茨

$$
\cos\theta=\frac{\langle u,v\rangle}{\|u\|\|v\|},
\qquad
|\langle u,v\rangle|\le\|u\|\|v\|.
$$

对两个非零向量，柯西–施瓦茨保证余弦落在 $[-1,1]$，等号当且仅当两个向量线性相关。内积为零就是正交。

### 3. p 范数

$$
\|x\|_p=\left(\sum_i|x_i|^p\right)^{1/p},
\qquad
\|x\|_\infty=\max_i|x_i|.
$$

常用的是 $p=1$（绝对值和）、$p=2$（欧氏长度）、$p=\infty$（最大偏差）。内积诱导的范数一定满足平行四边形恒等式；在二维及更高维，$1$ 范数不满足这个恒等式，因而不能由内积诱导。

### 4. 格拉姆矩阵与加权内积

若基矩阵为 $B$，坐标 $c,d$ 的物理内积是

$$
\langle Bc,Bd\rangle=c^T(B^TB)d=c^TGd,
\qquad
G=B^TB.
$$

$G$ 对称半正定；$B$ 的列线性无关时 $G$ 正定。正交归一基下 $G=I$。对称正定矩阵 $W$ 定义加权内积 $\langle x,y\rangle_W=x^TWy$。

### 5. 正交基与正交矩阵

正交归一基下，坐标直接由内积读出：$c_j=\langle v,q_j\rangle$。格拉姆–施密特：

$$
u_k=a_k-\sum_{i=1}^{k-1}\langle a_k,q_i\rangle q_i,
\qquad
q_k=\frac{u_k}{\|u_k\|}.
$$

正交矩阵满足 $Q^TQ=I$，于是 $Q^{-1}=Q^T$，$\det Q=\pm1$。它保持内积、长度、距离和夹角。

### 6. 正交补与四空间

$W^\perp=\{v:\langle v,w\rangle=0\text{ 对所有 }w\in W\}$，并且

$$
V=W\oplus W^\perp,
\qquad
\dim W+\dim W^\perp=\dim V.
$$

在输入、输出均采用标准欧氏内积时，四个基本子空间满足

$$
\ker(A)=(\operatorname{Row}A)^\perp,
\qquad
\ker(A^T)=(\operatorname{Col}A)^\perp.
$$

因此

$$
\mathbb R^n=\operatorname{Row}(A)\oplus\ker(A),
\qquad
\mathbb R^m=\operatorname{Col}(A)\oplus\ker(A^T).
$$

## 常见错误

| 错误 | 纠正 |
|---|---|
| 把内积为零理解成“有零向量” | 两支非零箭头可以互相垂直。零向量也与每个向量正交，但没有方向可供测角 |
| 认为所有范数都能定义夹角 | 长度的三条规则没有指定内积。用余弦公式测角或作正交投影前，要确认用的是哪一个内积，以及长度是否由它诱导 |
| 在斜基下直接用坐标点积当内积 | 要乘 格拉姆矩阵：$c^TGd$ |
| 把 格拉姆矩阵当成基矩阵 | $B$ 的列是基向量，$G=B^TB$ 是内积信息 |
| 格拉姆–施密特 忘记减去所有先前方向 | 第 $k$ 步要减去对 $q_1,\dots,q_{k-1}$ 的全部投影 |
| 认为正交矩阵一定是对称矩阵 | 旋转矩阵正交但一般不对称 |
| 把输入空间和输出空间的四空间画在一起 | 行空间、零空间在 $\mathbb R^n$，列空间、左零空间在 $\mathbb R^m$ |

## 自测

<details data-pagefind-ignore>
<summary>1. $u=(3,-4)$，$v=(1,2)$。内积、长度和夹角余弦分别是多少？</summary>
<p>$\langle u,v\rangle=3-8=-5$，$\|u\|=5$，$\|v\|=\sqrt5$，所以 $\cos\theta=-5/(5\sqrt5)=-1/\sqrt5$。夹角为钝角。</p>
</details>

<details data-pagefind-ignore>
<summary>2. $x=(1,-2,2)$ 的 $1$、$2$、$\infty$ 范数分别是多少？</summary>
<p>$\|x\|_1=1+2+2=5$，$\|x\|_2=\sqrt{1+4+4}=3$，$\|x\|_\infty=2$。</p>
</details>

<details data-pagefind-ignore>
<summary>3. 基 $b_1=(1,1)$，$b_2=(0,1)$，坐标 $c=(1,1)$。格拉姆矩阵和长度平方是多少？</summary>
<p>$G=\begin{pmatrix}2&1\\1&1\end{pmatrix}$。$c^TGc=2+2+1=5$。物理向量 $b_1+b_2=(1,2)$，长度平方也是 $5$。</p>
</details>

<details data-pagefind-ignore>
<summary>4. 对 $a_1=(1,1)$，$a_2=(1,0)$ 做 格拉姆–施密特，得到的正交归一基是什么？</summary>
<p>$q_1=(1,1)/\sqrt2$；$u_2=(1,0)-\frac12(1,1)=(\frac12,-\frac12)$，所以 $q_2=(1,-1)/\sqrt2$。</p>
</details>

<details data-pagefind-ignore>
<summary>5. $A=\begin{pmatrix}1&1\\1&1\end{pmatrix}$ 的四个基本子空间分别是什么？</summary>
<p>秩为 $1$。行空间和列空间都沿 $(1,1)$；零空间和左零空间都沿 $(1,-1)$。它们分别构成 $\mathbb R^2$ 的正交直和。</p>
</details>

## 给两台定位台开调整单

目标仍是 $(10,10)$ 毫米，甲停在 $(13,6)$，乙停在 $(15,10)$。维修人员只能沿水平槽来回移动。哪台可以完全调回目标？另一台应先走几毫米，调完还差多少？先画出从实测点指回目标的箭头，再填调整单。

<details data-pagefind-ignore>
<summary>核对两份调整单</summary>

乙需要 $(-5,0)$，沿槽向左五毫米就能回到目标。甲需要 $(-3,4)$，沿槽向左三毫米后到 $(10,6)$，还差向上的四毫米。若继续沿槽走 $s$ 毫米，离目标的直线距离变为 $\sqrt{4^2+s^2}$，会比四毫米更远（$s\ne0$）。两台原来都偏了五毫米，调整单上却必须分别写明沿槽的量和垂直于槽的量。实验里更换验收规定可以改变合格名单，维修时可用的移动方向始终由槽决定。

</details>

## 下一步

下一章把“子空间内的部分”写成投影矩阵，系统讲正交投影、QR 分解与最小二乘。遇到无法精确复现的读数时，先找最接近它的可达输出，再回到方程里找能产生这个输出的输入。

<p><a href="/book/core/09/">进入第 9 章：投影、QR 与最小二乘 →</a></p>
