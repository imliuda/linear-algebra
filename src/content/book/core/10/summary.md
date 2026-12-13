---
title: "小结与自测"
chapter: 10
chapterLabel: "10"
chapterTitle: "特征值与特征向量"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述特征值、对角化、若尔当结构与应用"]
prerequisites: ["core-10-06"]
keywords: ["特征值小结", "对角化", "若尔当标准形", "最小多项式"]
difficulty: "core"
estimatedMinutes: 20
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 特征值与特征向量

$$
Av=\lambda v,
\qquad
v\neq0.
$$

特征向量张成一条在映射下保持的直线，特征值是整根箭头共享的倍率。$v$ 不能为零；$\lambda$ 可以为零，且 $\lambda=0$ 等价于 $A$ 不可逆。

固定 $\lambda$，特征空间是

$$
E_\lambda=\ker(A-\lambda I).
$$

### 2. 特征多项式与重数

$$
p_A(t)=\det(tI-A),
\qquad
p_A(\lambda)=0
\iff
\lambda\text{ 是特征值}.
$$

二阶时 $p_A(t)=t^2-(\operatorname{tr}A)t+\det A$。代数重数是根在 $p_A$ 中的重数，几何重数是 $\dim E_\lambda$，满足

$$
1\le\dim E_\lambda\le\alpha(\lambda).
$$

按代数重数计数时，

$$
\operatorname{tr}A=\sum\lambda_i,
\qquad
\det A=\prod\lambda_i.
$$

### 3. 对角化

$$
A=PDP^{-1},
\qquad
D=\operatorname{diag}(\lambda_1,\dots,\lambda_n).
$$

充要条件：$A$ 有 $n$ 个线性无关的特征向量。在所选数域内有 $n$ 个互不相同的特征值，就一定能凑齐这组基；有重根时要数各特征空间的维数。

对角化的收益：

$$
A^k=PD^kP^{-1}.
$$

相似不变量包括特征多项式、特征值、行列式、迹、秩；若用了斜基，对称性可能改变。

### 4. 凑不齐方向时（进阶选读）

若尔当块

$$
J=\begin{pmatrix}\lambda&1\\0&\lambda\end{pmatrix}
=\lambda I+N,
\qquad
N^2=0,
$$

满足

$$
J^k=\lambda^kI+k\lambda^{k-1}N.
$$

多出的 $k$ 来自广义特征链。

凯莱–哈密顿：

$$
p_A(A)=0.
$$

最小多项式 $m_A$ 是次数最低的首一零化多项式，且 $m_A\mid p_A$。$A$ 可对角化，当且仅当 $m_A$ 分解为互不相同的一次因子。

### 5. 应用

若初值可写成特征向量的线性组合，差分方程 $x_{k+1}=Ax_k$ 给出

$$
x_k=A^kx_0
=\sum_i c_i\lambda_i^kv_i.
$$

- 离散稳定性看谱半径 $\rho(A)=\max|\lambda_i|$；
- 连续稳定性看 $\operatorname{Re}\lambda_i$；
- 马尔可夫链的平稳分布满足 $P\pi=\pi$，$\lambda=1$；
- PageRank 加入正概率的均匀跳转后，平稳分布唯一，其他特征值的模都小于 $1$。

### 6. 贯穿案例

$$
A(t)=\begin{pmatrix}2&t\\t&2\end{pmatrix}
=P\begin{pmatrix}2+t&0\\0&2-t\end{pmatrix}P^{-1},
\qquad
P=\begin{pmatrix}1&1\\1&-1\end{pmatrix}.
$$

同一组特征向量对角化整族矩阵。$t=2$ 时一个特征值为零，$A(2)$ 不可逆；$t=0$ 时 $A(0)=2I$，特征多项式有重根但最小多项式是 $\lambda-2$。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 允许特征向量取零向量 | 零向量对任何 $\lambda$ 都成立，必须排除 |
| 把特征值当成每个分量各自的倍率 | 特征值是整根向量共享的一个数 |
| 只求特征值就断言可对角化 | 还要检查独立特征向量总数是否为 $n$ |
| 看到重根就说不可对角化 | 要看几何重数；$2I$ 有重根仍可对角化 |
| 认为特征值相同就相似 | 完整的若尔当块结构可以判定复矩阵的相似性；最小多项式有时能先排除相似 |
| 稳定性只看矩阵元素正负 | 离散看 $\lvert\lambda\rvert$，连续看 $\operatorname{Re}\lambda$ |
| 随机矩阵一定有唯一平稳分布 | 各留原地时每份分布都平稳；每步互换时平稳分布唯一，从单个状态出发却一直振荡 |

## 自测

<details data-pagefind-ignore>
<summary>1. 求 $A=\begin{pmatrix}4&1\\2&3\end{pmatrix}$ 的特征值与特征向量。</summary>
<p>$p_A(t)=t^2-7t+10=(t-5)(t-2)$。$\lambda=5$ 对应 $(1,1)$，$\lambda=2$ 对应 $(1,-2)$。</p>
</details>

<details data-pagefind-ignore>
<summary>2.（选读）$J=\begin{pmatrix}2&1\\0&2\end{pmatrix}$ 的特征多项式、几何重数与最小多项式是什么？</summary>
<p>$p_J(t)=(t-2)^2$，几何重数为 $1$，$m_J(t)=(t-2)^2$。它不可对角化。</p>
</details>

<details data-pagefind-ignore>
<summary>3. $A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ 的 $A^5$ 是多少？</summary>
<p>$A=P\operatorname{diag}(3,1)P^{-1}$，所以 $A^5=\begin{pmatrix}122&121\\121&122\end{pmatrix}$。</p>
</details>

<details data-pagefind-ignore>
<summary>4. Fibonacci 矩阵的两个特征值是什么？长期增长率由谁决定？</summary>
<p>$\lambda_\pm=(1\pm\sqrt5)/2$。长期由 $|\lambda_+|\approx1.618$ 主导，$F_k$ 近似按 $\lambda_+^k$ 增长。</p>
</details>

<details data-pagefind-ignore>
<summary>5. $A(t)$ 在 $t=2$ 和 $t=0$ 时各有什么特殊之处？</summary>
<p>$t=2$ 时特征值为 $4,0$，$A(2)$ 不可逆，核是 $\operatorname{span}\{(1,-1)\}$。$t=0$ 时 $A(0)=2I$，特征多项式为 $(\lambda-2)^2$，每个非零向量都是特征向量，仍可对角化。</p>
</details>

## 不用连乘，给绘图仪写两份预报

章首绘图仪仍执行 $(x,y)\mapsto(2x+y,-y)$。一份输入要让笔尖来回走两步就回到起点；另一份要让横坐标越走越大、高度却保持为零。分别给出非零输入。然后考虑：若只看一份来回走的输入记录，能断定整台机器运行两次就等于什么也没做吗？

<details data-pagefind-ignore>
<summary>用两个方向交叉检验</summary>

送入 $(1,-3)$ 时每步乘 $-1$，两步回到原位。送入 $(1,0)$ 时每步乘 $2$，第 $k$ 步到 $(2^k,0)$。这两个输入给出了不同的两步结果，一份轨迹只能检验它所用到的方向。更一般地，把任意输入写成 $c(1,0)+d(1,-3)$，两步后为 $4c(1,0)+d(1,-3)$。要回到原位必须有 $c=0$。这样就找全了能两步复原的箭头。

</details>

## 两条斜轴从哪里冒出来的？

现在回看第五章的两格像素。用全亮 $(1,1)$ 和一明一暗 $(1,-1)$ 试走，前者不动，后者减半。平均与半差正是这两条特征方向上的系数。第 $k$ 轮的亮度因此是 $6(1,1)+2^{1-k}(1,-1)$。

若把左右两格对调，和方向不变，差方向翻面。这时两步就回到原图。两台机器沿用同一套坐标，却给出完全不同的长期命运。要把这种判断带到网络访问与人口流动中，可以继续读[专题 B 的动态系统](/book/topics/b/03/)。

## 下一步

剪切留下的特征方向不够填满平面。即便凑够了，几根轴也可能斜得让坐标很难读。有没有一类矩阵既能凑够方向，又能让它们彼此垂直？到[第十一章](/book/core/11/)看看一张左右对称的评分表。
