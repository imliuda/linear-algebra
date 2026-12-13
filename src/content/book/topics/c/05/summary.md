---
title: "小结与自测"
chapter: 30
chapterLabel: "C5"
chapterTitle: "SE(3)、李群与李代数"
part: "专题 C"
volume: "专题 C"
kind: "summary"
objectives: ["用一页纸复述 SE(3)、se(3)、指数映射与伴随"]
prerequisites: ["topics/c/05/01", "topics/c/05/06"]
keywords: ["SE(3)", "se(3)", "指数映射", "伴随", "位姿误差"]
difficulty: "advanced"
estimatedMinutes: 25
legacyIds: []
order: 99
---

## 一页纸总结

| 概念 | 公式 |
|---|---|
| 齐次变换 | $T=\begin{pmatrix}R&t\\0&1\end{pmatrix}$ |
| 复合 | $T_2T_1=(R_2R_1,\ R_2t_1+t_2)$ |
| 逆 | $T^{-1}=\begin{pmatrix}R^T&-R^Tt\\0&1\end{pmatrix}$ |
| 李代数 | $\xi^\wedge=\begin{pmatrix}[\omega]_\times&v\\0&0\end{pmatrix}$ |
| 指数映射 | $\exp(\xi^\wedge)=\begin{pmatrix}R&V(\omega)v\\0&1\end{pmatrix}$ |
| 对数映射 | $\xi=(\log T)^\vee$ |
|伴随 | $\operatorname{Ad}_T=\begin{pmatrix}R&0\\ [t]_\times R&R\end{pmatrix}$ |
| 左右扰动 | $\xi_L=\operatorname{Ad}_T\xi_R$ |

## 常见错误

| 错误 | 纠正 |
|---|---|
| 逆的平移写成 $-t$ | 是 $-R^Tt$ |
| 复合平移忘记旋转 | $t=R_2t_1+t_2$ |
| twist 顺序混用 | $(\omega,v)$ 与 $(v,\omega)$ 的伴随不同 |
| 左扰动当右扰动 | 差一个 $\operatorname{Ad}_T$ |
| 直接加 $4\times4$ 矩阵优化 | 破坏 $SE(3)$ 结构，用 $\exp$ 更新 |
| 对数映射在 $\theta=0,\pi$ 硬算 | 需要特殊处理 |
| 协方差不做伴随传播 | 世界/机体坐标混淆 |

## 自测

<details>
<summary>1. 为什么用齐次坐标？</summary>
<p>把旋转和平移统一成矩阵乘法，复合、逆、链式变换都变成普通矩阵运算。</p>
</details>

<details>
<summary>2. $SE(3)$ 与 $\mathfrak{se}(3)$ 的关系？</summary>
<p>$\mathfrak{se}(3)$ 是单位元处的切空间，$\exp$ 把它映到 $SE(3)$；局部用六维向量，全局用矩阵。</p>
</details>

<details>
<summary>3. 指数映射的几何意义？</summary>
<p>螺旋运动：非零角速度时绕一条可能偏离原点的轴旋转，并可沿它平移；角速度为零时为纯平移。</p>
</details>

<details>
<summary>4. 左扰动与右扰动的区别？</summary>
<p>左乘作用在世界/固定坐标，右乘作用在机体/局部坐标；通过伴随转换。</p>
</details>

<details>
<summary>5. 位姿误差为什么用 $\log(T_1^{-1}T_2)$？</summary>
<p>若要在当前机体系里发出修正，先解 $T_1\Delta=T_2$，得 $\Delta=T_1^{-1}T_2$。选定对数分支后，读出 $\xi=(\log\Delta)^\vee$，再用 $T_1\exp(\xi^\wedge)=T_2$ 核对六个数。</p>
</details>

## 回到开头

相机报告的 $(20,10,0)$ 先成为基座位移 $(-10,20,0)$，加上光心位置才是孔心 $(90,60,0)$ 毫米。若平移光心、保持朝向和局部读数，孔心位置随之改变，两点间的位移保持原值。若台面上的孔固定，同一次光心平移会改变相机读数。此时已知的是基座点 $p_b$，要用逆变换 $R^T(p_b-t)$ 读回相机坐标。若接着绕光心纠正朝向，改用基座指令时还要补偿绕基座原点旋转产生的位置变化。对于有限变换用共轭，对相应的六维增量用伴随。最终都可用同一条等式验算：$\Delta_L T=T\Delta_R$。

想对照实体坐标架观察六个速度分量如何换算，可看 [《Modern Robotics》的刚体速度演示](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-2-twists-part-2-of-2/)。

## 下一步

已经能把相机的读数换到桌面上了。若要把夹爪送到那里，肩和肘各该转多少？[C6](/book/topics/c/06/)会把这个反推问题与开头的两支箭头接起来。
