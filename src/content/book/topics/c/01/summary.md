---
title: "小结与自测"
chapter: 26
chapterLabel: "C1"
chapterTitle: "矩阵微分与迹技巧"
part: "专题 C"
volume: "专题 C"
kind: "summary"
objectives: ["用一页纸复述微分、梯度、迹技巧与矩阵求导"]
prerequisites: ["topics/c/01/01", "topics/c/01/06"]
keywords: ["微分", "梯度", "弗罗贝尼乌斯内积", "迹", "反向传播"]
difficulty: "advanced"
estimatedMinutes: 25
legacyIds: []
order: 99
---

## 一页纸总结

| 概念 | 公式 |
|---|---|
| 可微 | $f(x+h)=f(x)+Df(x)[h]+o(\|h\|)$ |
| 方向导数 | $D_vf=\nabla f^Tv$ |
| 欧氏单位步长的最速上升 | 梯度非零时沿 $\nabla f/\|\nabla f\|$ |
| 矩阵内积 | $\langle A,B\rangle_F=\operatorname{tr}(A^TB)$ |
| 矩阵梯度 | $dL=\operatorname{tr}(G^TdX)$ |
| 逆（可逆） | $d(A^{-1})=-A^{-1}dA\,A^{-1}$ |
| 行列式（可逆处的公式） | $d\det A=\det A\,\operatorname{tr}(A^{-1}dA)$ |
| log det（行列式为正） | $d\log\det A=\operatorname{tr}(A^{-1}dA)$ |
| 最小二乘 | $\nabla_w L=X^T(Xw-y)$，$L=\tfrac12\|Xw-y\|^2$ |
| 两层网络 | $G_2=rz^T$，$G_1=W_2^Trx^T$ |

## 常见错误

| 错误 | 纠正 |
|---|---|
| 认为偏导存在就可微 | 还需要统一的线性近似 |
| 比较方向时用了不同的步长 | 先用实际调节量写出步长预算，再比较同样预算下的一阶变化 |
| 梯度形状与变量不一致 | 分母布局下 $G$ 与 $X$ 同形状 |
| 迹里随意交换顺序 | 只能循环移位，不能任意交换 |
| 漏掉转置 | 从 $\operatorname{tr}(M\,dX)$ 读出的是 $M^T$ |
| 把 $d(A^{-1})$ 写成 $-A^{-2}dA$ | 对称矩阵也未必与扰动交换，正确顺序是 $-A^{-1}dA\,A^{-1}$ |
| 代码与公式布局混用 | 检查 `W@x` 还是 `x@W` |

## 自测

<details>
<summary>1. 可微的定义中，$o(\|h\|)$ 起什么作用？</summary>
<p>它要求余项比 $\|h\|$ 更快趋近零，保证一阶线性项是主部；仅有偏导存在不保证这一点。</p>
</details>

<details>
<summary>2. 为什么梯度与等值线正交？</summary>
<p>沿等值线切向函数不变，方向导数为零，即 $\nabla f^Tv=0$，所以梯度垂直于切向。</p>
</details>

<details>
<summary>3. $dL=\operatorname{tr}(G^TdX)$ 中 $G$ 为什么与 $X$ 同形状？</summary>
<p>因为 $G^TdX$ 必须是方阵才能取迹；$G$ 与 $X$ 同形状时，$G^TdX$ 是 $n\times n$。</p>
</details>

<details>
<summary>4. 最小二乘梯度怎么推？</summary>
<p>$dL=r^TX\,dw=(X^Tr)^Tdw$，所以 $\nabla=X^Tr$。</p>
</details>

<details>
<summary>5. 两层网络的 $G_1$ 为什么有一个 $W_2^T$？</summary>
<p>隐藏量若改变 $\delta z$，输出会改变 $W_2\delta z$。要让损失变化在两层算得相同，就要有 $r^T W_2\delta z=(W_2^T r)^T\delta z$，因此隐藏层收到的梯度是 $W_2^Tr$。</p>
</details>

## 回到开头

第一项预测原本比目标高 1。对左上角的改动 $h=0.01$，梯度给出 $2h=0.02$，实际多出的 $0.0002$ 正好来自残差平方里的二阶项。若同时把右上角调低 $0.02$，两个权重对同一预测的改动完全抵消。换到两层模型，仍然可以把多个权重的改动相加，但第一层的影响还要经过第二层。只改一个非对角元素可以检验它所在的那一格。若要逐格核对小矩阵，就让每格各动一次。

换一个问题：如果同一份数据上两个权重的改动恰好抵消，多收一份数据能把它们分开吗？把样本排成 $X$ 的各列，权重改动记作 $D$，先算 $DX$。哪一列非零，哪份样本就能看见这次改动。若还想知道它让损失增减多少，再把预测的改变量与原残差一起代入平方误差。[用两次校准分辨两个系数](/book/topics/c/01/exercises/#exercise-C1.12)

## 下一步

刚才手算了两层权重。若一个中间量同时传给三个下游，反向计算时该取哪一路的贡献？[C2](/book/topics/c/02/)把沿一条链求导的办法推广到有分支的计算图。
