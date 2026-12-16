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

每次巡检都要记录设备的温度和压力。如果两次巡检的读数离正常记录的中心一样远，它们是否同样值得关注？

我们可以先减去这些记录共有的部分。比如比较[两幅灰度图](/book/topics/a/03/summary/)时，可以先减去两图共有的灰底。

从每次巡检的温度和压力中，分别减去它们在正常记录中的平均值，就得到了这次巡检相对于中心的偏差。

下面是四次确认正常的巡检。每次记录温度和压力，两项都已经换到可以比较的刻度上。

$$
(1,2),\quad (2,1),\quad (4,5),\quad (5,4).
$$

它们的中心是 $(3,3)$。图中的两个空心点 $A=(5,5)$ 和 $B=(5,1)$ 是两条新记录。哪一个偏离以往的情形更多？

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

用尺量一量，两条虚线一样长，都是 $\sqrt8$。

比较它们和四个绿点的位置，就能看出区别。绿点大致从左下排向右上，温度较高时，压力也较高。以往两项读数只差一格，$B$ 的两项却相差四格。

看来，一个点离中心有多远，还得看它朝哪个方向走了这么远。

## 只记平均数的代价

如果每次只保留一个数，可以先试试两项的平均值。四次结果依次为 $1.5,1.5,4.5,4.5$，正好分为高低两组。用平均值同时估计两项读数，每一项的误差都只有半格。

现在用同样的办法处理 $B$。

两项读数的平均值为 $3$，还原结果 $(3,3)$ 就是中心。原来的两项读数相差四格，只看平均值却完全看不出这次偏离。

以重构误差为标准，保留两项共同升降的部分很合算。以发现异常为目的，平时变化很小的差值却可能更有用。

有两列数时，凭图就猜得到该算和与差。换成几百列，找出这些组合就得借助线性代数了。
