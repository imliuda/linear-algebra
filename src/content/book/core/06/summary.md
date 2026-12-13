---
title: "小结与自测"
chapter: 6
chapterLabel: "06"
chapterTitle: "秩与四个基本子空间"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述秩、秩－零度定理、通解与四个基本子空间"]
prerequisites: ["core-06-06"]
keywords: ["秩小结", "秩－零度定理", "四个基本子空间", "秩分解"]
difficulty: "core"
estimatedMinutes: 20
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 秩

消元后主元的个数就是秩：

$$
\operatorname{rank}A
=\dim\operatorname{Col}(A)
=\dim\operatorname{Row}(A)
=r.
$$

行秩等于列秩。行变换保持行空间和列之间的依赖关系，但可能改变列空间的位置，所以列空间的基要取原矩阵的主元列。

$$
0\le\operatorname{rank}A\le\min(m,n).
$$

### 2. 秩－零度定理

$A$ 有 $n$ 列、秩为 $r$，则

$$
\operatorname{rank}A+\dim\ker A=n.
$$

轮流把某个自由位置填成 $1$，其余自由位置填 $0$，再回代，得到 $n-r$ 个核的基向量。若只剩一条盲区方向 $h$，新测量 $L$ 能区分这条线上的输入，当且仅当 $L(h)\ne0$。对方阵，秩为 $n$ 当且仅当核只有零向量，当且仅当可逆。

### 3. 通解

齐次方程的解集就是 $\ker A$。若 $Ax=b$ 有特解 $x_p$，则

$$
\{x:Ax=b\}=x_p+\ker A.
$$

有解的条件是

$$
\operatorname{rank}[A\mid b]=\operatorname{rank}A.
$$

有解时，满列秩则唯一，否则有无穷多解。

### 4. 四个基本子空间

| 空间 | 所在空间 | 维数 |
|---|---|---|
| $\operatorname{Col}(A)$ | $\mathbb R^m$ | $r$ |
| $\operatorname{Row}(A)$ | $\mathbb R^n$ | $r$ |
| $\ker A$ | $\mathbb R^n$ | $n-r$ |
| $\ker(A^T)$ | $\mathbb R^m$ | $m-r$ |

给定新记录 $b$，取左零空间的一组基，逐个核对 $w^Tb=0$。任何一项失败都足以证明无解；全部通过就能回代取特解。接下来才用输入端的 $n-r$ 个自由方向写出全部解。

### 5. 秩分解

若 $A$ 为 $m\times n$、秩为 $r$，取 $r$ 个独立主元列组成 $C$，组合系数组成 $R$，则

$$
A=CR,
$$

其中 $C$ 是 $m\times r$，$R$ 是 $r\times n$。存储量为 $mr+rn$，只有小于 $mn$ 时才省。

### 6. 矩阵等价

$$
B=QAP,\qquad P,Q\text{ 可逆}.
$$

秩相同的同尺寸矩阵等价，标准形为

$$
\begin{pmatrix}
I_r&0\\
0&0
\end{pmatrix}.
$$

相似 $P^{-1}AP$ 要求输入和输出使用同一组新基。例如单位矩阵和 $\operatorname{diag}(2,1)$ 同秩且等价，但单位矩阵在同一组新基下仍写成单位矩阵，所以这两个矩阵不相似。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 把行数或列数当成秩 | 秩是独立方向的个数，不超过 $\min(m,n)$ |
| 直接用消元后的列做列空间基 | 行变换可能改变列空间，要取原矩阵的主元列 |
| 把秩－零度定理写成 $m-r$ | $n$ 是列数，即定义域维数 |
| 无解时仍写“特解加零空间” | 先验证 $\operatorname{rank}[A\mid b]=\operatorname{rank}A$ |
| 把左零空间和零空间当成同一个空间 | 一个在 $\mathbb R^m$，一个在 $\mathbb R^n$ |
| 认为 $\operatorname{rank}(AB)=\min(\operatorname{rank}A,\operatorname{rank}B)$ | 只能保证“小于等于”，复合可能继续丢维 |
| 认为秩分解唯一 | 换独立列或做可逆组合都会得到不同分解 |
| 把矩阵等价与相似混为一谈 | 等价允许输入输出分别换基，相似要求两端使用同一组基 |

## 自测

<details data-pagefind-ignore>
<summary>1. 一个 $3\times 5$ 矩阵秩为 2，零空间维数是多少？</summary>
<p>$5-2=3$。行数 3 不参与这个计算。</p>
</details>

<details data-pagefind-ignore>
<summary>2. 一台仪器只读 $x+2y$，然后按原值和三倍值报两个数。输入端怎样改动不会被看见？输出端该用哪一条关系核对？</summary>
<p>输入端沿 $(-2,1)$ 走一步，原读数保持不变，全部盲区是这支向量的倍数。输出端每份记录形如 $(u,3u)$，核对的是 $-3b_1+b_2=0$，权重为 $(-3,1)$。这里输入和输出都有两项，但核与左零空间有不同的方向。</p>
</details>

<details data-pagefind-ignore>
<summary>3. 为什么行变换可以求行空间，却不能直接求列空间？</summary>
<p>行变换的每一行都是旧行的线性组合，且可逆，所以行空间不变。列空间可能随行变换移动到另一个平面或直线，但列之间的依赖系数不变，所以只能用主元位置回指原矩阵的列。</p>
</details>

<details data-pagefind-ignore>
<summary>4. $A(2)=\begin{pmatrix}2&2\\2&2\end{pmatrix}$ 的核是什么？$A(2)x=(4,4)^T$ 的通解是什么？</summary>
<p>核由 $(1,-1)^T$ 张成。通解为 $(2,0)^T+s(1,-1)^T$。</p>
</details>

<details data-pagefind-ignore>
<summary>5. 一个 $100\times 100$、秩为 5 的矩阵，秩分解后要存多少个数？</summary>
<p>$100\cdot5+5\cdot100=1000$ 个，比原来的 $10000$ 个少得多。</p>
</details>

## 回到开头

章首的装置留下 $(4,8,1)$。若只问 $x+z$，直接拿第一项减两倍第三项就有 $4-2=2$。再装一块测 $x+z$ 的表，只会重复这个答案。若要找回全部输入，单靠旧记录只能写出 $(2-s,1-s,s)$。加装测 $z$ 的表就不同：读到的正是剩下的参数 $s$。若纸条原本写的是 $(4,9,1)$，第二项已与第一项冲突，补测也不能让这张原单变得相容。

在别的装置上也可以这样决定下一步。先问已有记录是否相容，再看要回答的量是否沿着核保持不变。若有多个自由方向，把每块新表在每个方向上的变化量排成矩阵，它的秩就是能额外分辨的维数。

## 下一步

秩回答“有没有丢维”。下一章用行列式回答“没丢时，面积或体积放大了多少倍”，并把可逆性、秩与体积变化连在一起。

<p><a href="/book/core/07/">进入第 7 章：行列式 →</a></p>
