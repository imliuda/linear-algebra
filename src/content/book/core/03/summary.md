---
title: "小结与自测"
chapter: 2
chapterLabel: "02"
chapterTitle: "矩阵与线性映射"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述线性映射、矩阵、复合与转置"]
prerequisites: ["core-03-06"]
keywords: ["线性映射小结", "矩阵乘法", "核与像"]
difficulty: "core"
estimatedMinutes: 20
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 线性映射

$$
T(u+v)=T(u)+T(v),
\qquad
T(cu)=cT(u).
$$

线性映射把零送到零。矩阵是线性映射在选定基下的表示。

### 2. 核与像

$$
\ker T=\{v:T(v)=0\},
\qquad
\operatorname{im}T=\{T(v):v\in V\}.
$$

这里 $T:V\to W$ 表示从输入空间 $V$ 到目标空间 $W$ 的线性映射。

- 单射 $\iff \ker T=\{0\}$；
- 满射 $\iff \operatorname{im}T=W$；
- 同构 = 单射 + 满射。

### 3. 矩阵的列

$$
A\mathbf x=x_1 c_1+x_2 c_2+\cdots+x_n c_n.
$$

把第 $j$ 个按钮单独按一次，得到的输出就是第 $j$ 列 $c_j$。列数是输入维数，行数是输出维数。

### 4. 矩阵乘法

$$
(AB)_{ij}=\sum_k A_{ik}B_{kj}.
$$

$AB$ 表示先做 $B$，再做 $A$。矩阵乘法满足结合律，一般不交换。

### 5. 左乘、右乘、转置、外积

- 左乘重组行（测量/输出混合）；
- 右乘重组列（输入方向混合）；
- $(AB)^T=B^TA^T$；
- $\operatorname{tr}(AB)=\operatorname{tr}(BA)$；
- $uv^T$ 的每一列都是 $u$ 的倍数。

### 6. 一行怎样给出一个读数

行 $(0,1)$ 从 $(x,y)$ 中读出高度，行 $(1,-1)$ 读出 $x-y$。若先经过矩阵 $A$ 再用权重 $w$ 读数，合并后的行是 $w^TA$。用列记录相同的权重就得到 $A^Tw$。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 认为所有函数都线性 | 线性要求同时对加法和数乘成立 |
| 把核和像混为一谈 | 核在输入空间，像在输出空间 |
| 矩阵乘法顺序随便换 | $AB$ 与 $BA$ 通常不同，尺寸也可能不匹配 |
| 认为矩阵的列是输出分量 | 列是基向量的像 |
| 认为转置只是“翻一下” | 转置改变行/列角色，乘积要反序 |

## 自测

<details data-pagefind-ignore>
<summary>1. $T(x,y)=(x+1,y)$ 为什么不是线性？</summary>
<p>$T(0,0)=(1,0)\neq(0,0)$，线性映射必须把零送到零。</p>
</details>

<details data-pagefind-ignore>
<summary>2. $T(x,y)=(x,0)$ 的核与像？</summary>
<p>核是 $x=0$ 的竖线；像是 $x$ 轴。</p>
</details>

<details data-pagefind-ignore>
<summary>3. $A$ 是 $3\times2$，$B$ 是 $2\times4$，$AB$ 的尺寸？</summary>
<p>$3\times4$。中间维数 2 匹配。</p>
</details>

<details data-pagefind-ignore>
<summary>4. 外积的所有输出能落到哪里？</summary>
<p>所有列都是 $u$ 的倍数，它们的组合仍在 $u$ 张成的空间里。</p>
</details>

<details data-pagefind-ignore>
<summary>5. 为什么矩阵乘法对应映射复合？</summary>
<p>先算 $Bx$，再算 $A(Bx)$；对每个基向量追踪像，就得到 $AB$ 的列。乘法规则正是复合的坐标表示。</p>
</details>

## 回到开头

章首的绘图仪只试画了两步。确定它保持线性组合后，$(3,1)$ 的落点就只能是 $3(2,1)+(1,2)=(7,5)$。如果它实际画到了 $(7,6)$，这三张试画单已经足以推翻线性假设。它若画到了 $(7,5)$，这一张单子通过检验，我们仍须从仪器的规则解释它为什么对所有输入都保持加法和数乘。

## 从一张说明书到一张订单

给出指令 $(x,y)$，现在你能算出两台机器串联的结果。可客户只寄来终点，要求你保证一定能画到，而且只能有一种按法。该怎样看出哪里会出问题？[下一章](/book/core/02/)把每一项输出拆成一条线索。
