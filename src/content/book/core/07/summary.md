---
title: "小结与自测"
chapter: 7
chapterLabel: "07"
chapterTitle: "行列式"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述行列式的几何、性质与计算"]
prerequisites: ["core-07-06"]
keywords: ["行列式小结", "有向面积", "余子式", "克莱姆法则"]
difficulty: "core"
estimatedMinutes: 20
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 有向面积与体积

$n$ 阶方阵的列张成一个 $n$ 维平行体。$|\det A|$ 是体积倍率，符号记录定向是否反转。二阶：

$$
\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc.
$$

剪切矩阵 $\begin{pmatrix}1&s\\0&1\end{pmatrix}$ 的行列式为 $1$：形状变斜，面积不变。

### 2. 定义

三条规则唯一确定行列式：对每列线性、两列相同为零、$\det I_n=1$。二读时，把每行、每列各选一次的乘积合并起来，就得到排列公式。

$$
\det A
=\sum_{\pi\in S_n}
\operatorname{sgn}(\pi)\prod_{i=1}^{n}a_{i,\pi(i)}.
$$

### 3. 性质

| 操作 | 结果 |
|---|---|
| 交换两行或两列 | 变号 |
| 某行乘 $c$ | 乘 $c$ |
| 某行加另一行倍数 | 不变 |
| 转置 | 不变 |
| 整体乘 $c$ | $\det(cA)=c^n\det A$ |
| 相乘 | $\det(AB)=\det A\det B$ |

两行成比例或有一行全零则为 $0$；三角矩阵取对角积。

### 4. 两条计算路线

代数余子式 $C_{ij}=(-1)^{i+j}M_{ij}$，按任一行或列展开。消元则化成上三角取对角积；交换两行补负号，若曾把某行乘以非零数 $c$，还原原行列式时需除以 $c$。

### 5. 逆、伴随与 克莱姆

$$
A\text{ 可逆}\iff\det A\neq0,
\qquad
A^{-1}=\frac{1}{\det A}\operatorname{adj}(A).
$$

克莱姆法则：$\det A\neq0$ 时，$x_i=\det A_i/\det A$，其中 $A_i$ 是把第 $i$ 列换成 $\mathbf b$ 后的矩阵。

### 6. 分块三角矩阵

$$
\det\begin{pmatrix}A&B\\0&D\end{pmatrix}
=\det A\det D.
$$

两个对角块都要是方阵，左下或右上有一个整块为零。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 把行列式当成元素之和 | 它是体积倍率 |
| 认为 $\det(cA)=c\det A$ | $n$ 阶时应为 $c^n\det A$ |
| 交换两行忘记变号 | 每次交换乘 $-1$ |
| 代数余子式漏符号 | $C_{ij}=(-1)^{i+j}M_{ij}$ |
| 认为 $\det(AB)=\det A+\det B$ | 乘法对应乘积 |
| $\det A=0$ 时仍用 克莱姆 | 只有 $\det A\neq0$ 才有唯一解 |
| 一般分块也直接乘对角块 | 先检查是否有整块零及方形对角块 |

## 自测

<details data-pagefind-ignore>
<summary>1. $\det\begin{pmatrix}2&3\\0&-4\end{pmatrix}$ 是多少？面积和定向如何？</summary>
<p>$-8$。面积扩大 $8$ 倍，定向反转。</p>
</details>

<details data-pagefind-ignore>
<summary>2. 上三角矩阵 $\begin{pmatrix}2&1&3\\0&5&4\\0&0&-1\end{pmatrix}$ 的行列式？</summary>
<p>对角积 $2\cdot5\cdot(-1)=-10$。</p>
</details>

<details data-pagefind-ignore>
<summary>3. $A$ 是 $3$ 阶方阵，$\det A=5$。$\det(2A)$ 是多少？</summary>
<p>$2^3\cdot5=40$。三个方向各贡献一个因子。</p>
</details>

<details data-pagefind-ignore>
<summary>4. $A(t)=\begin{pmatrix}2&t\\t&2\end{pmatrix}$，$t=3$ 与 $t=2$ 分别怎样？</summary>
<p>$t=3$：$\det=-5$，面积倍率 $5$，定向反转。$t=2$：$\det=0$，不可逆。</p>
</details>

<details data-pagefind-ignore>
<summary>5. 分块上三角矩阵的两个对角块的行列式为 $3$ 和 $-2$，总行列式是多少？</summary>
<p>两者相乘，得到 $-6$。</p>
</details>

## 离开方格纸，再选一次方法

一台绘图仪交给你三个读数任务。每个任务需要从矩阵中取出多少信息？先想一想再展开。

<details data-pagefind-ignore>
<summary>只知道平面绘图仪的行列式为 $-2$，能画出单位方格的像吗？</summary>

能写下像的面积为 $2$，沿原顶点顺序绕行会反向。要画出四个角，还需要两条边。例如 $\operatorname{diag}(2,-1)$ 和 $\operatorname{diag}(1,-2)$ 的行列式同为 $-2$，水平边却分别长 $2$ 和 $1$。分别送入两支标准基向量，便可读出所缺的边。

</details>

<details data-pagefind-ignore>
<summary>若报告改为“面积倍率为零”，能认定某个目标点到不了吗？</summary>

要看是哪一个点。零倍率只说明输出覆盖不了整个平面。求两列张成的空间，才知道指定的目标能否到达。若能到达，沿核中的方向改变输入就能得到更多解。这正是第六章用消元回答的问题。

</details>

## 合起第二篇，分清换纸和压纸

有人把同一张照片寄来两次。第一封写“改用横步和斜步”，第二封写“把所有点的高度抹掉”。两封信都说坐标发生了变化。你会交给他哪一个小实验，判断还能不能恢复原图？

<details data-pagefind-ignore>
<summary>只寄回一块单位方格</summary>

约定横步 $(1,0)$、斜步 $(1,1)$。把旧坐标改成新坐标的规则为 $(x,y)\mapsto(x-y,y)$，从新单 $(a,b)$ 可以还原 $(a+b,b)$。两个单位步的坐标仍围出面积 $1$。在另一封信中，竖直一步直接变成零。方格压成线段，面积为零，沿竖直方向的信息无法恢复。

再加一道限制，只需要恢复原图中所有点的水平位置。压过的纸现在够用吗？足够。判断一次丢失是否要紧，得先说清想找回什么。

</details>

## 下一步

把方格横向拉到两倍，纵向压到一半。面积完全没变，原来的正方形却变成了长方形。要找出变形，得重新量一量边长和夹角。[第八章](/book/core/08/)先问用哪把尺量。
