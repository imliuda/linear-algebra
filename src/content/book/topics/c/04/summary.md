---
title: "小结与自测"
chapter: 29
chapterLabel: "C4"
chapterTitle: "三维旋转与 SO(3)"
part: "专题 C"
volume: "专题 C"
kind: "summary"
objectives: ["用一页纸复述旋转矩阵、轴角、四元数与误差"]
prerequisites: ["topics/c/04/01", "topics/c/04/06"]
keywords: ["SO(3)", "轴角", "四元数", "slerp", "姿态误差"]
difficulty: "advanced"
estimatedMinutes: 25
legacyIds: []
order: 99
---

## 一页纸总结

| 表示 | 形式 | 复合 | 关键点 |
|---|---|---|---|
| 旋转矩阵 | $R^TR=I,\det R=1$ | $R_2R_1$ | 列是机体轴 |
| 欧拉角 | 三个角 | 依赖顺序 | 万向节锁 |
| 轴角 | $(\theta,n)$ | 转矩阵/四元数 | $\theta=0,\pi$ 特殊 |
| 旋转向量 | $\omega=\theta n$ | 先指数化再乘矩阵 | 很小的步可以一阶相加 |
| 四元数 | $q=(\cos\frac\theta2,\sin\frac\theta2 n)$ | $q_2q_1$ | 双覆盖 $q\sim-q$ |
| 罗德里格斯 | $R=I+\sin\theta[n]_\times+(1-\cos\theta)[n]_\times^2$ | — | 指数映射 |

误差：$R_\Delta=R_1^TR_2$，$\theta=\arccos((\operatorname{tr}R_\Delta-1)/2)$。

## 常见错误

| 错误 | 纠正 |
|---|---|
| 把旋转角直接相加 | 三维不交换，需矩阵/四元数复合 |
| 认为 $R^TR=I$ 就够 | 还要 $\det R=1$ 排除反射 |
| 混淆主动旋转与被动换基 | 物体转、坐标轴固定时用主动转动矩阵。坐标轴同向转而物体固定时，读新坐标用它的转置 |
| 四元数不归一化 | 长期累积会漂移 |
| 要走短弧却保留负点积 | 先翻转一个终点四元数的符号。若要还原实际转动，另查时间和转速记录 |
| 用矩阵元素差衡量姿态误差 | 取相对旋转的主转角，常用 $\arccos((\operatorname{tr}(R_1^TR_2)-1)/2)$ |
| 欧拉角在 $\pm90^\circ$ 附近硬插值 | 改用四元数/slerp |

## 自测

<details>
<summary>1. 为什么 $SO(3)$ 不是向量空间？</summary>
<p>若沿用矩阵加法，$I+I=2I$ 会把箭头的长度加倍，已经离开旋转集合。数乘也不封闭，例如 $0I$ 把所有箭头送到零。</p>
</details>

<details>
<summary>2. 罗德里格斯公式的几何含义？</summary>
<p>把旋转分解为沿轴不变、垂直于轴旋转两部分：$I+\sin\theta[n]_\times+(1-\cos\theta)[n]_\times^2$。</p>
</details>

<details>
<summary>3. 四元数为什么是双覆盖？</summary>
<p>$q$ 与 $-q$ 在旋转公式中负号抵消，表示同一旋转；单位四元数到 $SO(3)$ 是二对一映射。</p>
</details>

<details>
<summary>4. 怎样定义两个姿态的误差？</summary>
<p>相对旋转 $R_1^TR_2$，误差角 $\arccos((\operatorname{tr}-1)/2)$，把所选旋转对数的反对称矩阵读成三维向量，给出局部修正。</p>
</details>

<details>
<summary>5. 为什么优化中常用局部扰动 $R\exp([\delta\omega]_\times)$？</summary>
<p>它保持 $R\in SO(3)$，避免直接加矩阵后失去正交性；$\delta\omega$ 是局部切空间坐标。</p>
</details>

## 回到开头

把书放回起点。在房间的固定轴上先绕 $z$ 再绕 $x$ 各转九十度，书面箭头最终指向上方。若改用书自己的轴，先绕 $z$ 转完后，书的 $x$ 轴已指向房间前方；第二次绕它转，恰好让已经指向前方的箭头留在原处。两份指令只差“房间的轴”还是“书上的轴”，却给出不同终点。写计算前先画出第二根轴属于谁。

想对照实体坐标架的演示，可看 Lynch 与 Park 如何用同一组坐标架区分记录姿态、换基和转动向量。[《Modern Robotics》旋转矩阵演示](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-2-1-rotation-matrices-part-2-of-2/)

## 下一步

两台相机朝向完全一样，都报告正前方一米。它们看到的是同一个位置吗？[C5](/book/topics/c/05/)给三根坐标轴再添一列，记下每台相机从哪里开始量。
