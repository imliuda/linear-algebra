---
title: "低秩、压缩与推荐"
chapter: 17
chapterLabel: "A3"
chapterTitle: "低秩、压缩与推荐"
part: "专题 A"
volume: "专题 A"
kind: "chapter"
objectives: ["能用外积描述图样、预测与线性改动的秩限制","能证明截断奇异值分解的两种最优性并区分其唯一性","能把图像误差、辨认要求和实际字节预算放在一起比较","能判断观测是否足以补全评分，完成一次交替最小二乘更新","能说明 LoRA 的表达能力、初始更新与参数开销"]
prerequisites: ["core-12"]
keywords: ["截断奇异值分解", "埃卡特–扬", "图像压缩", "矩阵补全", "推荐系统", "LoRA"]
difficulty: "advanced"
estimatedMinutes: 12
legacyIds: ["ch21", "l35", "concept-045", "l35-s1", "l35-s2", "l35-s5", "l35-s4"]
order: 0
---

一张温度图有一千行、一千列，每个位置都有一个非零读数。要把它传给别人，一定得传一百万个数吗？

图里没有零，[只存非零项](/book/topics/a/02/summary/)省不下空间。再看看列与列之间的关系。

假设第一列开头的三个温度是 $20,25,30$ 度，第二列相应位置是 $16,20,24$ 度。后一组数都是前一组的 $0.8$ 倍。如果整列都满足这个关系，第二列就只需传一个数 $0.8$。

如果每一列都是同一个非零向量的倍数，只需传这个向量和各列的倍数，共两千个数。甚至知道图中任意一行和一列也够了。只要交点不为零，就能从这一行算出其余各列与已知列的比值。这里有个前提，整列都要满足同样的比例，前面三格符合还远远不够。

这样用一列数和一行数相乘得到的图样，叫作一个秩一矩阵。一般的图要把好几层这样的图样叠起来。[精确还原所需的最少层数](/book/topics/a/03/01/)就是矩阵的秩。如果只传其中几层，接收人还能拿这张图做什么？

## 留下百分之九十九还会丢掉什么

左边两张图是两种标记。沿左上到右下这条对角线较亮的记为甲，沿另一条对角线较亮的记为乙。现在只给你右边两张压缩后的图，打乱顺序，还能把甲挑出来吗？

<svg viewBox="0 0 360 267" width="440" style="max-width:100%;height:auto" role="img" aria-label="甲原图主对角线灰度110，另外两格90。乙的明暗位置相反。只留平均灰度后，甲乙所有格子都变为100。">
  <g fill="currentColor" font-size="16" text-anchor="middle">
    <text x="98" y="20">原图</text><text x="272" y="20">只留灰底</text>
    <text x="19" y="87">甲</text><text x="19" y="206">乙</text>
  </g>
  <path d="M155 81h55l-8 -6m8 6l-8 6 M155 200h55l-8 -6m8 6l-8 6" fill="none" stroke="var(--muted)" stroke-width="2"/>
  <g fill="#5a5a5a"><rect x="50" y="33" width="96" height="96"/><rect x="50" y="152" width="96" height="96"/></g>
  <g fill="#6e6e6e"><rect x="50" y="33" width="48" height="48"/><rect x="98" y="81" width="48" height="48"/><rect x="98" y="152" width="48" height="48"/><rect x="50" y="200" width="48" height="48"/></g>
  <g fill="#646464"><rect x="224" y="33" width="96" height="96"/><rect x="224" y="152" width="96" height="96"/></g>
  <g fill="white" font-size="15" text-anchor="middle">
    <text fill="white" x="74" y="62">110</text><text fill="white" x="122" y="62">90</text>
    <text fill="white" x="74" y="110">90</text><text fill="white" x="122" y="110">110</text>
    <text fill="white" x="74" y="181">90</text><text fill="white" x="122" y="181">110</text>
    <text fill="white" x="74" y="229">110</text><text fill="white" x="122" y="229">90</text>
    <text fill="white" x="248" y="62">100</text><text fill="white" x="296" y="62">100</text>
    <text fill="white" x="248" y="110">100</text><text fill="white" x="296" y="110">100</text>
    <text fill="white" x="248" y="181">100</text><text fill="white" x="296" y="181">100</text>
    <text fill="white" x="248" y="229">100</text><text fill="white" x="296" y="229">100</text>
  </g>
</svg>

每格用一个数表示灰度，越大越亮。两张原图分别为

$$
A_{\text{甲}}=\begin{bmatrix}110&90\\90&110\end{bmatrix},
\qquad
A_{\text{乙}}=\begin{bmatrix}90&110\\110&90\end{bmatrix}.
$$

两张图都不能用一列和一排倍数精确还原。比如甲的第二列，第一格比第一列暗，第二格却更亮。但若只看每一行、每一列的平均灰度，得到的全是 $100$。

右边两张图就是用这个平均值填满四格得到的。每格只差 $10$，可原来要读的那条对角线已经消失了。

要恢复原图，只需在一条对角线上加 $10$，在另一条对角线上减 $10$。如果收发双方都知道只有这两种标记，连幅度 $10$ 都是已知的，传一个正负号就能说明哪条对角线更亮。

四格灰度的平方和称为图像的**平方能量**。原图有 $2\times110^2+2\times90^2=40400$，灰底有 $4\times100^2=40000$，保留了超过 $99\%$。只留灰底，恰好是奇异值分解给出的[最佳秩一近似](/book/topics/a/03/02/)。

**区分甲乙所需的信息全在被舍去的那一层里。**

## 同样是四格，哪一个矩阵的秩要小

| 手里的四格数 | 要做的事 | 怎样检验 |
|---|---|---|
| 图上四个像素的灰度 | [用少数几层代替原图](/book/topics/a/03/03/) | 标记还能认出来吗？算上每个数占的字节，文件小了多少？ |
| 两位学生对两门课的评分，只有两格已知 | [用低秩矩阵补全评分表](/book/topics/a/03/04/) | 两种补法都符合已有评分，会不会给出相反的推荐？ |
| 线性映射的四个系数 | [给已有的矩阵加一个低秩改动](/book/topics/a/03/05/) | 要把甲变成乙，只改动一个方向够不够？ |

最后一行可以直接检验。乙减去甲，得到 $\left[\begin{smallmatrix}-20&20\\20&-20\end{smallmatrix}\right]$。两列互为相反数。原来的两个矩阵都满秩，它们的差却只要一层就能表示。

[课程平台](/book/topics/a/03/06/)压缩封面、推荐课程和调整提示模型，都可以用低秩近似。怎样选秩，分别要看课程编号能否读清、未参与拟合的评分能否预测准、模型能否继续答对旧题。
