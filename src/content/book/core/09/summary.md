---
title: "小结与自测"
chapter: 9
chapterLabel: "09"
chapterTitle: "投影、QR 与最小二乘"
part: "核心册"
volume: "核心册"
kind: "summary"
objectives: ["用一页纸复述投影、QR 与最小二乘"]
prerequisites: ["core-09-06"]
keywords: ["投影小结", "QR 分解", "最小二乘", "正则化"]
difficulty: "core"
estimatedMinutes: 20
legacyIds: []
order: 99
---

## 一页纸小结

### 1. 正交投影

$b$ 在 $W$ 上的投影 $p$ 由两条条件确定：$p\in W$ 且 $b-p\perp W$。对直线 $W=\operatorname{span}(a)$：

$$
p=a\frac{a^Tb}{a^Ta}.
$$

最佳逼近：对任意 $w\in W$，

$$
\|b-w\|^2=\|b-p\|^2+\|p-w\|^2\ge\|b-p\|^2.
$$

### 2. 投影矩阵

若 $Q$ 的列是 $W$ 的一组正交归一基，先用左式。若 $A$ 的列是 $W$ 的一组普通基，解正规方程后便得到右式。

$$
P=QQ^T\quad(Q^TQ=I),\qquad
P=A(A^TA)^{-1}A^T.
$$

性质：

$$
P^2=P,
\qquad
P^T=P,
\qquad
\operatorname{im}P=W,
\qquad
\ker P=W^\perp.
$$

任意 $b$ 唯一分解为 $b=p+r$，$p\in W$，$r\in W^\perp$。

### 3. 格拉姆–施密特与 QR

$$
u_j=a_j-\sum_{i=1}^{j-1}(q_i^Ta_j)q_i,
\qquad
q_j=\frac{u_j}{\|u_j\|}.
$$

满列秩时 $A=QR$，$Q^TQ=I$，$R$ 是可逆上三角。$k$ 维体积：

$$
V_k=\sqrt{\det(A^TA)}=|\det R|.
$$

### 4. 最小二乘

最小化 $\|b-Ax\|^2$。正规方程：

$$
A^TAx=A^Tb.
$$

满列秩时

$$
\hat x=(A^TA)^{-1}A^Tb.
$$

QR 解法：

$$
Rx=Q^Tb.
$$

最优残差与列空间垂直，$A^T\hat r=0$。

### 5. 回归与加权

设计矩阵 $X$，参数 $\beta$，观测 $y$：

$$
X^TX\beta=X^Ty.
$$

加权版本，$W$ 对称正定：

$$
X^TWX\beta=X^TWy.
$$

### 6. 正则化

岭回归：

$$
\min_\beta\ \|y-X\beta\|^2+\lambda\|\beta\|^2,
$$

$$
(X^TX+\lambda I)\hat\beta=X^Ty.
$$

惩罚系数越大，越倾向于选择长度小的参数，拟合的残差也可能随之增加。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 把残差当成 $b-Ax$ 却不检查垂直 | 普通最小二乘检验 $A^Tr=0$，带权时检验 $A^TWr=0$ |
| 认为 $P^2=P$ 就一定是正交投影 | 还要有 $P^T=P$ |
| 格拉姆–施密特忘记减掉所有旧方向 | 第 $j$ 步要减去 $q_1,\dots,q_{j-1}$ 上的投影 |
| 用正规方程时显式求逆 | 可以直接用 QR 化为上三角方程 |
| 共线性时仍然相信单个系数 | 预测可能稳定，参数却不可辨识 |
| 正则化越大越好 | $\lambda$ 太大会压掉真实信号，需要权衡 |

## 自测

<details data-pagefind-ignore>
<summary>1. $b=(3,4)$ 到 $a=(1,1)$ 的投影是什么？</summary>
<p>$z=7/2$，$p=(3.5,3.5)$，残差 $(-0.5,0.5)$。</p>
</details>

<details data-pagefind-ignore>
<summary>2. 为什么正交投影矩阵一定对称？</summary>
<p>投影后残差与目标子空间垂直；用内积写出来就是 $\langle Pb,c\rangle=\langle b,Pc\rangle$，所以 $P^T=P$。</p>
</details>

<details data-pagefind-ignore>
<summary>3. $A$ 的两列相同，最小二乘解唯一吗？</summary>
<p>不唯一。最优输出 $Ax$ 唯一，但两个系数可以一增一减而保持输出不变。</p>
</details>

<details data-pagefind-ignore>
<summary>4. 如何用薄 QR 分解求满列秩问题的最小二乘解？</summary>
<p>解上三角方程 $Rx=Q^Tb$。</p>
</details>

<details data-pagefind-ignore>
<summary>5. 两只探头成 $179^\circ$，位移估计能复现全部读数。能据此保证竖直位移量准了吗？</summary>
<p>还需和已知位移比较。如果只有第二只多报 $0.01$ mm，竖直估计会多出 $0.01/\sin179^\circ\approx0.573$ mm。两行独立，带误差的两份读数也能被精确复现。</p>
</details>

## 一份估计报告能回答到哪里？

两只表报出 $60,64$。记录员写了三句：“最佳车速为 $62$；换成两只都多报 $2$，残差会变大；只要两只表一致，车速就一定量准了。”先逐句复核，再看下面的记录。

<details data-pagefind-ignore>
<summary>对照预测、残差和独立校验</summary>

若模型预测为 $(x,x)$，两只表同权且以平方和评判，则第一句成立。报告中可同时写下参数 $62$、预测 $(62,62)$、残差 $(-2,2)$。这里三个量的单位都是千米每小时，但参数有一个分量，预测与残差各有两个分量。

读数一起增加 $2$ 时，投影从 $(62,62)$ 移到 $(64,64)$，残差仍是 $(-2,2)$。若两只表一致，则它们落在可达直线上，残差为零。要判断它们是否同时偏高，还需用已知车速独立校验。若一只表精度更高，则要先说明权重，再判断“最佳”是哪一个数。

</details>

## 合起第三篇，解释同一条垂线

在[第一篇的三格屏幕](/book/core/02/summary/)上，两键能显示 $(x,y,x+y)$。照片却写着 $(3,2,6)$。若三格同等可信，应该直接把最后一格改成 $5$ 吗？试着用收成单的办法，完全不列正规方程。

<details data-pagefind-ignore>
<summary>从一条核对规则得到最佳修正</summary>

每张真照片都垂直于 $w=(-1,-1,1)$。实测 $b$ 满足 $w^Tb=1$，所以拿掉 $w/3$，得到 $(10/3,7/3,17/3)$。误差平方和从单改一格的 $1$ 降到 $1/3$。若写成两列表 $A$，则 $A^Tw=0$。原来消元时揭穿矛盾的那条规则，正好也标出了改动最省的方向。

把照片换成四个时段的租车数，只有两种变化可选。还有没有一条垂线能告诉你该怎么改？[练习 9.13](/book/core/09/exercises/#exercise-9.13)会让你亲自试一次。

</details>

## 下一步

把一支箭头投到一条线上，再投一次。线上的箭头倍率是 1，垂直的箭头倍率是 0。换一台普通机器，能否也找到几条只改变倍数的方向，让连续操作一百次变成几次乘方？[第十章](/book/core/10/)从这件事开始。
