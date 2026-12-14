---
title: "统计几何与主成分分析"
chapter: 18
chapterLabel: "A4"
chapterTitle: "统计几何与主成分分析"
part: "专题 A"
volume: "专题 A"
kind: "chapter"
objectives:
  - 能把一组数据中心化，并写出协方差矩阵及其对角、非对角含义
  - 能用特征值或瑞利商找出最大方差方向，并说明主成分为什么正交
  - 能计算主成分得分、解释方差比例与重构误差，按任务选择保留维数
  - 能用白化把马氏距离变成欧氏距离，并读懂协方差椭圆的轴
  - 能区分“方差大”和“任务重要”，用得分与残差两类指标做异常检测
prerequisites: ["core/12/06","topics/a/03/summary"]
keywords: ["协方差", "主成分分析", "主成分得分", "白化", "马氏距离", "异常检测"]
difficulty: "advanced"
estimatedMinutes: 15
legacyIds: []
order: 0
---

## 两次离中心一样远的巡检

[上一章的两幅图](/book/topics/a/03/summary/)有大片相同的灰底。去掉平均图以后，原先只占很少能量的明暗对比，解释了两幅图之间的全部差异。现在把一幅图换成一次巡检。每次只记录两个数，温度和压力。我们可以把每条记录画成一个点，亲眼看看减去平均值以后还剩下什么。

两项读数已经换到可比较的刻度上。四次确认正常的巡检留下四个绿点，

$$
(1,2),\quad (2,1),\quad (4,5),\quad (5,4).
$$

它们的中心在 $(3,3)$。今天又来了两个空心点 $A=(5,5)$ 和 $B=(5,1)$。假如值班员只能先复查一条，你会指给他哪一条？

<svg viewBox="0 0 344 268" width="344" style="max-width:100%;height:auto" role="img" aria-label="温度为横轴、压力为纵轴。四个正常点围绕对角线分布。两条新记录与中心等距，右上方的记录靠近正常点，右下方的记录远离它们。">
  <g transform="translate(36 232) scale(34 -34)" fill="none">
    <path d="M1 0V6 M2 0V6 M3 0V6 M4 0V6 M5 0V6 M0 1H6 M0 2H6 M0 3H6 M0 4H6 M0 5H6" stroke="var(--line-strong)" stroke-width=".02"/>
    <path d="M0 6V0H6" stroke="currentColor" stroke-width=".035"/>
    <path d="M5 5L3 3L5 1" stroke="currentColor" stroke-width=".04" stroke-dasharray=".12 .12"/>
    <g fill="var(--green)">
      <circle cx="1" cy="2" r=".13"/><circle cx="2" cy="1" r=".13"/>
      <circle cx="4" cy="5" r=".13"/><circle cx="5" cy="4" r=".13"/>
    </g>
    <rect x="2.91" y="2.91" width=".18" height=".18" fill="currentColor"/>
    <g stroke="var(--orange)" stroke-width=".08">
      <circle cx="5" cy="5" r=".17"/><circle cx="5" cy="1" r=".17"/>
    </g>
  </g>
  <g fill="currentColor" font-size="13">
    <text x="15" y="19">压力</text><text x="251" y="237">温度</text>
    <text x="25" y="249">0</text><text x="134" y="249">3</text><text x="201" y="249">5</text>
    <text x="19" y="134">3</text><text x="19" y="66">5</text>
    <text x="91" y="132">中心</text>
    <text x="218" y="67">(5, 5)</text><text x="218" y="202">(5, 1)</text>
  </g>
</svg>

沿两条虚线量，从中心出发都走了 $\sqrt8$。可你多半已经注意到，绿点从左下排向右上。以往温度高的时候，压力也高。四次巡检里两项读数都只差一格，到了 $B$ 却差了四格。

## 只记平均数的代价

把每条记录的两个数平均一下，四次巡检依次得到 $1.5,1.5,4.5,4.5$。只凭一个数，已经能把工况整体偏低和整体偏高的两组分开。要还原读数，就把这个数写两遍。试着算算，过去四次的每一项都只差半格。

先不看原图，给同伴报一个平均数 $3$。哪两条相距很远的记录都可能报出这个数？试把这个办法用在 $B$ 上，它会被还原成 $(3,3)$，恰好是中心。刚才让你想去复查的那四格差别，一点也没留下。

这两件事值得一起研究。为了**还原记录**，我们想找出数据变化最充分的方向。为了**发现反常**，我们还得知道数据在哪些方向上一向变化很小。两个读数时可以凭图猜出该算和与差。几百项读数又该怎样组合？

先把四次巡检中两项读数的共同起伏算出来。沿着这个计算，我们会得到一组适合这批数据的坐标，也会知道，在决定舍去哪一项之前该做什么检查。
