# 第六轮核对记录与复查方法

2026-12-15　｜　基线 `8c10659`　｜　[返回交互实验与图表审查](interaction-review-round-6.md)　·　[188 处实验逐项定位](#inventory)

## 一、检查了什么

从 285 页教学内容、前言和独立 SVD 实验的构建结果中，按页面和文档顺序清点 `astro-island`。共 165 个不同的导出名，188 处使用，其中 187 处滚动到可见位置才激活，1 处随页面加载。每处使用单独计数，也检查了前言中复用的实验。另核对正文内独立于这些组件和公式的两幅静态 SVG。站点装饰、封面和公式内部的 SVG 不在静态图清单内。

| 范围 | 有实验的页数 | 实验处数 |
|---|---:|---:|
| 前言 | 1 | 24 |
| 核心册 | 68 | 77 |
| 专题 A | 22 | 23 |
| 专题 B | 27 | 27 |
| 专题 C | 33 | 35 |
| 附录 | 1 | 1 |
| 独立 SVD 实验 | 1 | 1 |
| 合计 | 153 | 188 |

用同一基线的临时构建副本、Google Chrome 159.0.8154.58 与 Playwright 复查。桌面视口为 1280 × 900，窄屏为 360 × 800，窄屏启用触摸模拟，两种视口均减少动态效果。下列三组证据各有范围。

1. **逐项响应。** 展开包住实验的所有折叠层，滚动到可见内容，等待组件脱离服务端静态状态。初始共 936 个输入框、选择框或按钮。逐处操作，忽略输入框自身的 value 属性后检查组件内容、图形或控件状态是否变化。两种视口均为 188/188 有变化。常规扫描用 DOM 事件触发，不能替代真实按键、触屏拖动或逐项答案检查。
2. **边界与版面。** 360 像素宽下，238 个初始可用滑块依次到达最小值、最大值，再恢复初值。另 1 个是 [1.6 的第三栏](../src/components/labs/BasisLabs.tsx#L137)，默认跟随前两栏，解除接线后用 Home、End 验证 −4、4 两端。后续操作才出现的新控件未全部遍历。扫描状态中未发现页面横向溢出、控件或主图超出视口、未捕获异常或无效数值串。图内文本单独检查。
3. **专项复算。** 下表对读页面结果和独立计算，同时从浏览器读取关键图元。另对 SVD 进行逐键输入试验，对 10.1、11.4 做近零和画框外的测试。数值程序、图形坐标与按键输入分开判定。

## 二、71 组状态的计算依据

每种视口各复核 71 组。水泵实验两处各 9 组，按页面计数。其余各组按表内参数计数。以下列出关键预期值，方便改版后复测。

| 位置与组数 | 输入与独立核对方式 | 结果 |
|---|---|---|
| [5.5 换基](../src/content/book/core/05/05.mdx#L89) · 9 | 输入基与输出基各取标准基、交换两轴、斜基，逐组验 $QA'=AP$、$Px'=x$、$Qy'=Ax$ | 9 组都还原成 (4, 10)，新矩阵各项也相符 |
| [10.4 重根](../src/content/book/core/10/04.mdx#L42) · 5 | $s=1,0.6,0.01,0$，再换 $2I$。用 $(\lambda-2)^2=s^2$ 验根，复核矩阵四元素与线条 | 前三组右端纵坐标分别为 ±129、±77.4、±1.29。零参数仅剩横轴，标量矩阵标明整个平面并画出 18 条示意直线 |
| [前言](../src/pages/preface.astro#L197)与[第 13 章](../src/content/book/core/13/index.mdx#L45) · 18 | 第二次时间为 0.99、0.95、0.5，单次误差上限为 0、0.005、0.01。流量区间为 $2\pm2\varepsilon/(1-t)$ | 最大误差下三段为 [0, 4]、[1.6, 2.4]、[1.96, 2.04]。两页对“保证超过 1.5”的回答一致且正确 |
| [A4.2 主成分](../src/content/book/topics/a/04/02.mdx#L46) · 5 | 依次取 0°、45°、90°、135°、180°。四个中心化点的投影平方和记作 $S$，核对 $S/3$、$S/20$ 和 $20-S$ | 45° 为 6、90%、2，135° 为 0.67、10%、18，其余为 3.33、50%、10 |
| [B2.6 排产](../src/content/book/topics/b/02/06.mdx#L125) · 19 | $H=0$ 至 18。约束 $2x+y\le8$、$x+2y\le H$、$x,y\ge0$。顶点分母只可能为 1 或 3，分别用整数和三分之一网格求最大利润 $4x+5y$ | 核对两组排程可行性、利润、利润差及下一小时增量，含计算增量所需的 $H=19$。第 6 小时为 20、18 元，第 7 小时都为 22 元 |
| [C6.5 视差](../src/content/book/topics/c/06/05.mdx#L51) · 15 | 基线 0、10、20 毫米，第二像素横坐标 300、320、330、340、350。有效时 $Z=500B/(340-u_2)$、$X=0.04Z$ | 6 个有效交点的读数和黑点位置相符。另 9 组正确区分重合、仅在光心相交、平行、交于后方，均未画前方交点 |

### 图片与图内文字

- [前言山水图](../src/pages/preface.astro#L151)从构建后的 128 × 80 原图重新做 NumPy SVD。令第 $k$ 层为 $L_k=\sigma_k u_kv_k^T$，累计为 $R_k$。独立计算重建图 $R_k$、单层图 $128+127L_k/\max|L_k|$、细节图 $4|M-R_k|$，按[生成规则](../src/pages/preface/landscape/%5Blayer%5D.png.ts#L55)取整并限制到 0 至 255。24 层的三类图均逐像素相等。第 1、4、12、24 层未量化的重建均方根误差约为 42.00、25.20、13.68、8.47。四个预设的图像均能解码，存储数分别为 209、836、2,508、5,016。
- [A3 灰度格](../src/content/book/topics/a/03/index.md#L26)中两灰度色值对应 90 与 110，甲的主对角线、乙的副对角线较亮，和矩阵一致。[A4 散点](../src/content/book/topics/a/04/index.md#L35)中四点均值为 (3, 3)，两个待测点 (5, 5)、(5, 1) 到中心的距离同为 $2\sqrt2$。窄屏截图中标签与点位对应。
- 初筛使用文字框越界超过 1.5 CSS 像素或重叠面积超过较小框 18% 的阈值。复看 12.5、14、B1.4、B2.5、B2.6、C3、C5、C5.2 的默认截图，未见明确缺字。C3“读数”紧邻刻度 10，B2.6 横轴标题紧邻 16、18，改版时可留出更多间隔。文字框包含字形上下留白，命中阈值不直接计作缺陷。

<a id="near-zero"></a>

## 三、近零特征值复查

在项目根目录用 Node 运行下段。参数顺序为 $a=i/10,d=j/10,b=k/20$。先用整数 $4ij-k^2$ 排除精确的零，再按页面的两位小数格式检查符号信息。这是参数枚举，浏览器中另抽查了正、负、零三类输入。

```js
const counts = { singular: 0, indefinite: 0, positive: 0, negative: 0 }
for (let i = -20; i <= 30; i++) {
  for (let j = -20; j <= 30; j++) {
    for (let k = -30; k <= 30; k++) {
      const det400 = 4*i*j - k*k
      if (det400 === 0) {
        counts.singular++
        continue
      }
      const a = i/10, d = j/10, b = k/20
      const m = (a+d)/2, r = Math.hypot((a-d)/2, b)
      if ([m+r, m-r].some(x => Number(x.toFixed(2)) === 0)) {
        counts[det400 < 0 ? 'indefinite' : i > 0 ? 'positive' : 'negative']++
      }
    }
  }
}
console.log(counts)
```

结果为精确奇异 273 组，另外三类误显示分别有 596、32、16 组。修订后应使用新的显示函数复测，保留精确奇异作为对照。

## 四、仓库自带检查

在临时副本完成生产构建后运行以下命令。复核时保留原截图，不带更新基准的选项。

| 命令 | 本次结果 | 解释 |
|---|---|---|
| `npm run check:interactions` | 1,162 / 1,167 通过 | 5 处失败集中在 [10.4 矩阵行字符串](../scripts/check-interactions.mjs#L1625)。上表分别复算了同一批状态 |
| `npm run check:visual` | 5 项差异后中断 | [第六项目标](../scripts/check-visual.mjs#L20)等待超时。另查两条旧路由均无目标，并在 C4、C6 章首取得当前实验截图 |
| `npm run check:a11y` | 291 页完成 | 控制台错误、KaTeX 错误、390 像素宽页面溢出、axe 报告的违规均为 0。[脚本的路由表](../scripts/check-browser.mjs#L15)未列前言，也未逐项触发可见后才加载的实验 |

<a id="inventory"></a>

## 五、188 处实验逐项定位

位置链接指向源文件中实际挂载组件的行。控件数按初始页面中的 input、select、button 合计。桌面列给出一次产生变化的操作，窄屏列给出已测两端的滑块数，无滑块时列出一次操作。两列记录响应范围，具体数学复算见第二、三节与主报告。

### 前言

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [前言](../src/pages/preface.astro#L40) | 两格照片和它的坐标 | 4 | 左右互换 | 2 |
| [前言](../src/pages/preface.astro#L50) | 用两张底图拼出目标照片 | 5 | 乙两格都亮 | 2 |
| [前言](../src/pages/preface.astro#L60) | 同一张照片的两种记录 | 4 | 左右分别记 | 2 |
| [前言](../src/pages/preface.astro#L64) | 同一个点，在两张格纸上各走几格？ | 7 | 斜格 | 2 |
| [前言](../src/pages/preface.astro#L71) | 换成开头的 (3, 2)，能断定笔尖落在哪里吗？ | 3 | (7, 8) | (7, 8) |
| [前言](../src/pages/preface.astro#L79) | 拖动两支箭头，观察线性变换 | 6 | 原方格 | 原方格 |
| [前言](../src/pages/preface.astro#L86) | 两张照片逐渐变得相同 | 4 | 各给一半 | 1 |
| [前言](../src/pages/preface.astro#L91) | 让两个终点靠近 | 2 | 重新展开方格 | 1 |
| [前言](../src/pages/preface.astro#L98) | 根据目标照片反推原图 | 10 | 各给一半，目标 (2, 2) | 2 |
| [前言](../src/pages/preface.astro#L103) | 约束相交还是冲突？ | 5 | 重合 | 2 |
| [前言](../src/pages/preface.astro#L119) | 一张记录容许哪些答案？ | 7 | 加上第二份 | 3 |
| [前言](../src/pages/preface.astro#L127) | 寻找最接近目标的等亮照片 | 4 | (2, 2) | 1 |
| [前言](../src/pages/preface.astro#L133) | 沿直线走，哪一步最接近目标？ | 1 | 滑到 3 | 1 |
| [前言](../src/pages/preface.astro#L140) | 反复交换四分之一的亮度 | 6 | 1 次 | 1 |
| [前言](../src/pages/preface.astro#L146) | 寻找绘图仪的特征方向 | 5 | 0° | 1 |
| [前言](../src/pages/preface.astro#L153) | 逐层重建山水图 | 5 | 4 层 | 1 |
| [前言](../src/pages/preface.astro#L179) | 把两步的次序交换 | 4 | 先旋转，再拉宽 | 1 |
| [前言](../src/pages/preface.astro#L183) | 沿底边推移对边 | 2 | 滑到 1 | 1 |
| [前言](../src/pages/preface.astro#L187) | 同一段位移，三组有序基下的坐标 | 3 | 标准基 | 标准基 |
| [前言](../src/pages/preface.astro#L192) | 哪支单位箭头能碰到最远处？ | 4 | 输出转 90° | 1 |
| [前言](../src/pages/preface.astro#L197) | 能确定乙泵每分钟超过 1.5 升吗？ | 2 | 选 0.95 分钟 | 选 0.95 分钟 |
| [前言](../src/pages/preface.astro#L203) | 周表的原曲线和重构曲线 | 3 | 滑到 3 | 2 |
| [前言](../src/pages/preface.astro#L205) | 八个样本中的余弦和正弦读数 | 7 | 乘余弦刻度 | 1 |
| [前言](../src/pages/preface.astro#L207) | 固定轴与随书转动的轴 | 9 | 先 x 后 z | 2 |

### 核心册

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [1](../src/content/book/core/01/index.mdx#L30) | 同一个点，在两张格纸上各走几格？ | 7 | 斜格 | 2 |
| [1.1](../src/content/book/core/01/01.mdx#L57) | 挪动箭头，还是挪动原点？ | 4 | 移动原点 | 移动原点 |
| [1.2](../src/content/book/core/01/scale.mdx#L39) | 同一支箭头，三个目标 | 4 | (−0.5, −0.5) | 1 |
| [1.3](../src/content/book/core/01/02.mdx#L43) | 两次移动怎样合成？ | 5 | 交换先后 | 2 |
| [1.4](../src/content/book/core/01/03.mdx#L27) | 一对按钮，三张订单 | 7 | (0, 1) | 2 |
| [1.5](../src/content/book/core/01/04.mdx#L139) | 第二个方向什么时候变得多余？ | 5 | k = 0.95 | 1 |
| [1.6](../src/content/book/core/01/05.mdx#L27) | 给每个墨点一份记录 | 4 | ✓ 反向横步 (−1, 0) | ✓ 反向横步 (−1, 0) |
| [1.6](../src/content/book/core/01/05.mdx#L86) | 第三栏能单独改变吗？ | 6 | 接回 z = x + y | 3 + 解锁后 1 |
| [1.7](../src/content/book/core/01/06.mdx#L88) | 留住墨点，还是留住指令？ | 4 | 向左一格 | 1 |
| [2](../src/content/book/core/03/index.mdx#L36) | 给两台绘图仪同一支箭头 | 5 | (0, 1) | (0, 1) |
| [2.1](../src/content/book/core/03/01.mdx#L112) | 加法规则的反例 | 3 | 滑到 3 | 2 |
| [2.2](../src/content/book/core/03/02.mdx#L35) | 移动输入，输出会跟着怎样动？ | 4 | 让输出落在原点 | 2 |
| [2.3](../src/content/book/core/03/03.mdx#L92) | 看矩阵的列如何生成输出 | 3 | 滑到 -3 | 2 |
| [2.4](../src/content/book/core/03/04.mdx#L63) | 交换拉伸和旋转的顺序 | 4 | 先旋转再拉伸 | 2 |
| [2.4](../src/content/book/core/03/04.mdx#L134) | 选一个格子，追踪它的来源 | 4 | C12 | C12 |
| [2.6](../src/content/book/core/03/06.mdx#L45) | 同一台绘图仪 · (2x + ty, tx + 2y) | 6 | t = 0 | 1 |
| [3](../src/content/book/core/02/index.mdx#L48) | 改写第二条方程，交点会动吗？ | 4 | 2x + 2y = 10 | 1 |
| [3.1](../src/content/book/core/02/01.mdx#L60) | 改一次单价，两笔总额各变多少？ | 2 | 滑到 5 | 2 |
| [3.3](../src/content/book/core/02/03.mdx#L175) | 跟着消元的每一步 | 4 | 下一步 | 1 |
| [3.4](../src/content/book/core/02/04.mdx#L44) | 约束相交还是冲突？ | 5 | 重合 | 2 |
| [3.6](../src/content/book/core/02/06.mdx#L89) | 电流从哪里来，又从哪里走？ | 5 | 只在右侧注入 | 只在右侧注入 |
| [4](../src/content/book/core/04/index.mdx#L39) | 三个系数怎样确定一整条曲线？ | 6 | 只留二次项 | 3 |
| [4.1](../src/content/book/core/04/01.mdx#L108) | 第三次在哪里测，才能分辨这些曲线？ | 2 | 滑到 2 | 2 |
| [4.4](../src/content/book/core/04/04.mdx#L97) | 用三个高度调节一条曲线 | 7 | 只在 −1 处取 1 | 3 |
| [4.6](../src/content/book/core/04/06.mdx#L84) | 把同一条曲线分写在两张记录单上 | 3 | 第二张只写二次项 | 1 |
| [5](../src/content/book/core/05/index.mdx#L40) | 把混合多做几轮 | 3 | 滑到 12 | 3 |
| [5](../src/content/book/core/05/index.mdx#L57) | 用两个数还原四段车流 | 4 | 第三段多一次 | 2 |
| [5.1](../src/content/book/core/05/01.mdx#L95) | 同一段位移，三组有序基下的坐标 | 3 | 标准基 | 标准基 |
| [5.2](../src/content/book/core/05/02.mdx#L37) | 分别转动向量与坐标轴 | 3 | 转箭头 | 转箭头 |
| [5.3](../src/content/book/core/05/03.mdx#L78) | 纵向信息还能恢复吗？ | 3 | 滑到 1.5 | 2 |
| [5.3](../src/content/book/core/05/03.mdx#L184) | 两种还原规则何时给出同一个数？ | 3 | 滑到 8 | 2 |
| [5.4](../src/content/book/core/05/04.mdx#L157) | 在斜基下，哪两把尺能直接读出坐标？ | 2 | 滑到 4 | 2 |
| [5.5](../src/content/book/core/05/05.mdx#L91) | 输入、输出分别换基，矩阵会怎么变？ | 2 | 输入基选“交换两轴” | 输入基选“交换两轴” |
| [5.6](../src/content/book/core/05/06.mdx#L137) | 左格算一份，右格算几份？ | 4 | 滑到 12 | 4 |
| [6](../src/content/book/core/06/index.mdx#L45) | 试着改变设置，保住原来的读数 | 2 | 滑到 2 | 1 |
| [6.1](../src/content/book/core/06/01.mdx#L131) | 什么时候会把非零向量映到零？ | 3 | 让两列共线 | 1 |
| [6.3](../src/content/book/core/06/03.mdx#L76) | 换一个解，还是换一整条解线？ | 4 | b = 0 | 1 |
| [6.4](../src/content/book/core/06/04.mdx#L43) | 固定前两个读数，还能改动后两个吗？ | 3 | 第三项抄录值加 1 | 1 |
| [6.6](../src/content/book/core/06/06.mdx#L41) | 同一台绘图仪 · (2x + ty, tx + 2y) | 6 | 压平 | 2 |
| [6.6](../src/content/book/core/06/06.mdx#L97) | 同一份输入，两张输出纸 | 6 | 目标 (2, 2) | 2 |
| [7](../src/content/book/core/07/index.mdx#L41) | 底、高与剪切 | 4 | 滑到 3 | 3 |
| [7.1](../src/content/book/core/07/01.mdx#L52) | 沿底边推移对边 | 2 | 滑到 1 | 1 |
| [7.3](../src/content/book/core/07/03.mdx#L82) | 沿不同的行或列展开 | 11 | 2 | 2 |
| [7.6](../src/content/book/core/07/06.mdx#L57) | 同一块方格，两次压成线 | 1 | 滑到 3 | 1 |
| [8](../src/content/book/core/08/index.mdx#L41) | 换一条验收规定 | 4 | 逐轴行程 | 1 |
| [8.2](../src/content/book/core/08/02.mdx#L52) | 夹角决定内积符号 | 4 | 垂直 | 1 |
| [8.4](../src/content/book/core/08/04.mdx#L43) | 固定向量，改变斜步 | 4 | 正方格 | 1 |
| [8.5](../src/content/book/core/08/05.mdx#L73) | 减去投影，剩下的是垂直分量 | 6 | 0° | 1 |
| [9](../src/content/book/core/09/index.mdx#L50) | 两只表怎样变，估计才会跟着动？ | 2 | 滑到 2 | 2 |
| [9](../src/content/book/core/09/index.mdx#L60) | 同一台绘图仪 · (2x + ty, tx + 2y) | 6 | 压平 | 1 |
| [9.1](../src/content/book/core/09/01.mdx#L35) | 沿直线走，哪一步最接近目标？ | 1 | 滑到 3 | 1 |
| [9.3](../src/content/book/core/09/03.mdx#L40) | 在原平面内拆开第二列 | 5 | λ = 0 | 1 |
| [9.3](../src/content/book/core/09/03.mdx#L229) | 追踪单位方格上的一个点 | 6 | 第一列 | 第一列 |
| [9.4](../src/content/book/core/09/04.mdx#L102) | 目标相同，两台机器该停在哪里？ | 6 | 目标 (2, 2) | 2 |
| [9.5](../src/content/book/core/09/05.mdx#L149) | 让残差平方和最小 | 4 | 最优直线 | 2 |
| [9.6](../src/content/book/core/09/06.mdx#L89) | 两份读数都能复现，位移就量准了吗？ | 7 | −0.01 | 1 |
| [10](../src/content/book/core/10/index.mdx#L41) | 把箭头的尾端固定在原点 | 1 | 滑到 4 | 1 |
| [10.1](../src/content/book/core/10/01.mdx#L53) | 转动一支箭头，寻找留在原直线上的输入 | 7 | 竖直翻转 | 4 |
| [10.4](../src/content/book/core/10/04.mdx#L42) | 重根处的两种情形 | 5 | 几乎重合 | 1 |
| [11](../src/content/book/core/11/index.mdx#L37) | 固定向右一格，再改变纵向步数 | 4 | 甲单 | 1 |
| [11.1](../src/content/book/core/11/01.mdx#L92) | 转动两根垂直的轴，比较单位位移的得分 | 7 | 乙单 | 1 |
| [11.4](../src/content/book/core/11/04.mdx#L61) | 二次型的正负等值线 | 6 | 双曲线 | 3 |
| [12](../src/content/book/core/12/index.mdx#L34) | 哪支单位箭头能碰到最远处？ | 4 | 输出转 90° | 1 |
| [12.3](../src/content/book/core/12/03.mdx#L55) | 三格读数中的第三根轴 | 6 | 沿 v₂ | 2 |
| [12.4](../src/content/book/core/12/04.mdx#L98) | 同一台绘图仪 · (2x + ty, tx + 2y) | 16 | 压平 | 1 |
| [12.5](../src/content/book/core/12/05.mdx#L26) | 乙的读数不动，哪份输入最短？ | 1 | 滑到 2 | 1 |
| [12.5](../src/content/book/core/12/05.mdx#L142) | 三格预测与照片读数 | 7 | 乙 · (2, 1, 7) | 2 |
| [12.6](../src/content/book/core/12/06.mdx#L174) | 给三次观测各留一个坐标 | 7 | 反向配对 | 1 |
| [13](../src/content/book/core/13/index.mdx#L45) | 能确定乙泵每分钟超过 1.5 升吗？ | 2 | 选 0.95 分钟 | 选 0.95 分钟 |
| [13](../src/content/book/core/13/index.mdx#L55) | 同一台绘图仪 · (2x + ty, tx + 2y) | 15 | 压平 | 1 |
| [13.2](../src/content/book/core/13/02.mdx#L58) | 把一整圈允许的误差送进矩阵 | 9 | 换一张矩阵 | 1 |
| [13.4](../src/content/book/core/13/04.mdx#L118) | 同一条弱读数的三种估计 | 5 | 真值 0 | 2 |
| [13.5](../src/content/book/core/13/05.mdx#L35) | 消元让第二条直线绕交点转动 | 5 | 1 | 1 |
| [13.6](../src/content/book/core/13/06.mdx#L51) | 非零项与索引的存储量 | 1 | 滑到 6 | 1 |
| [14](../src/content/book/core/14/index.mdx#L37) | 哪一个位置能同时解释这些读数？ | 2 | 切换选项 | 切换选项 |
| [14.4](../src/content/book/core/14/04.mdx#L70) | 读数误差的方向与残差 | 3 | 位移同时增加 | 1 |
| [14.5](../src/content/book/core/14/05.mdx#L98) | 拆掉一只探头，这件零件还能直接分箱吗？ | 6 | 水平＋竖直 | 1 |

### 专题 A

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [A1](../src/content/book/topics/a/01/index.mdx#L56) | 第一次拉长的方向，第二次还会拉长吗？ | 2 | 滑到 180 | 2 |
| [A1.2](../src/content/book/topics/a/01/02.mdx#L61) | 消元让第二条直线绕交点转动 | 5 | 1 | 1 |
| [A1.4](../src/content/book/topics/a/01/04.mdx#L44) | 四路读数的正交消元 | 4 | 第一轮 | 1 |
| [A1.4](../src/content/book/topics/a/01/04.mdx#L142) | QR：先正交化，再记录系数 | 1 | 滑到 180 | 1 |
| [A1.6](../src/content/book/topics/a/01/06.mdx#L39) | 改动一个读数，输入还能报到哪一位？ | 8 | ε = 10⁻² | ε = 10⁻² |
| [A2](../src/content/book/topics/a/02/index.mdx#L40) | 选一个内点，写出它的温度方程 | 9 | 1 | 1 |
| [A2.1](../src/content/book/topics/a/02/01.mdx#L107) | 非零项与索引的存储量 | 3 | 方板 | 1 |
| [A2.2](../src/content/book/topics/a/02/02.mdx#L121) | 九点网格的消元次序与填充 | 4 | 先消中心 | 1 |
| [A2.3](../src/content/book/topics/a/02/03.mdx#L43) | 第几步能改动最右列？ | 2 | 滑到 5 | 1 |
| [A2.5](../src/content/book/topics/a/02/05.mdx#L139) | 网格上的特征向量 | 7 | 7 × 7 | 2 |
| [A3.2](../src/content/book/topics/a/03/02.mdx#L56) | 截断项数与两种误差 | 6 | 0 | 1 |
| [A3.3](../src/content/book/topics/a/03/03.mdx#L60) | 灰底与标记的亮暗差 | 3 | 保留两项 | 1 |
| [A3.4](../src/content/book/topics/a/03/04.mdx#L47) | 同样的已知评分，多种补全 | 4 | 补看左下格 | 1 |
| [A4.2](../src/content/book/topics/a/04/02.mdx#L48) | 把点云投影到一条直线上 | 6 | 0° | 1 |
| [A4.4](../src/content/book/topics/a/04/04.mdx#L47) | 同一对巡检记录的三种坐标 | 3 | 换到主轴 | 换到主轴 |
| [A4.6](../src/content/book/topics/a/04/06.mdx#L109) | 沿主轴移动，或离开主轴 | 7 | (3, 6) | 2 |
| [A5.1](../src/content/book/topics/a/05/01.mdx#L50) | 逐步舍入的十进制计算器 | 1 | 滑到 9 | 1 |
| [A5.3](../src/content/book/topics/a/05/03.mdx#L41) | 读数误差的方向与反演增益 | 6 | s = 0.01 | 2 |
| [A5.4](../src/content/book/topics/a/05/04.mdx#L116) | 直接反演与岭估计 | 3 | 滑到 0.1 | 3 |
| [A5.6](../src/content/book/topics/a/05/06.mdx#L173) | 两种角度误差上界 | 7 | 2° | 1 |
| [A6.3](../src/content/book/topics/a/06/03.mdx#L66) | 周表的原曲线和重构曲线 | 3 | 滑到 3 | 2 |
| [A6.4](../src/content/book/topics/a/06/04.mdx#L39) | 七个早班的重构和预报 | 12 | 1 日周日 | 1 日周日 |
| [A6.5](../src/content/book/topics/a/06/05.mdx#L99) | 十三个周二共用一个预报 | 5 | 事后均值 | 1 |

### 专题 B

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [B1](../src/content/book/topics/b/01/index.mdx#L36) | 两张地图上的集合地点 | 3 | 2P − Q | 2P − Q |
| [B1.2](../src/content/book/topics/b/01/02.mdx#L49) | 从权重读出位置 | 5 | 线段 | 2 |
| [B1.3](../src/content/book/topics/b/01/03.mdx#L49) | 同一位置的不同温度估计 | 3 | D 读 30°C | 1 |
| [B1.4](../src/content/book/topics/b/01/04.mdx#L47) | 沿边界找顶点 | 7 | b = 0 | 2 |
| [B1.5](../src/content/book/topics/b/01/05.mdx#L41) | 支撑线与目标的投影差 | 8 | 顶点外 | 1 |
| [B1.6](../src/content/book/topics/b/01/06.mdx#L51) | 收益方向与最优面 | 8 | (1, 1.1) | 2 |
| [B2.1](../src/content/book/topics/b/02/01.mdx#L150) | 收益方向与最优面 | 8 | (1, 1) | 2 |
| [B2.2](../src/content/book/topics/b/02/02.mdx#L97) | 单纯形法的换基与步长 | 6 | 包装上限 4 | 包装上限 4 |
| [B2.4](../src/content/book/topics/b/02/04.mdx#L66) | 资源总报价与排程收益 | 3 | 甲 2 份，乙 4 份 | 1 |
| [B2.5](../src/content/book/topics/b/02/05.mdx#L140) | 混合策略的收益下界与上界 | 4 | 乙选列 | 1 |
| [B2.6](../src/content/book/topics/b/02/06.mdx#L125) | 两种交付方式下的最高利润 | 1 | 滑到 18 | 1 |
| [B3](../src/content/book/topics/b/03/index.mdx#L30) | 两只水箱的轮末读数与报警 | 3 | 先收水，再排一半 | 1 |
| [B3.1](../src/content/book/topics/b/03/01.mdx#L202) | 旋转、缩放与矩阵幂 | 9 | 转直角 | 3 |
| [B3.3](../src/content/book/topics/b/03/03.mdx#L209) | 同一衰减过程的三种读数 | 6 | 0.25 秒 | 1 |
| [B3.4](../src/content/book/topics/b/03/04.mdx#L126) | 起始分布与两状态链的长期变化 | 6 | 每步互换 | 2 |
| [B3.6](../src/content/book/topics/b/03/06.mdx#L119) | 从访问份额到可以确认的名次 | 6 | 三页图 | 1 |
| [B4](../src/content/book/topics/b/04/index.mdx#L34) | 八个样本中的余弦和正弦读数 | 7 | 乘余弦刻度 | 1 |
| [B4.2](../src/content/book/topics/b/04/02.mdx#L39) | 同一支模板的两种乘法 | 5 | x = (1, −i) | x = (1, −i) |
| [B4.3](../src/content/book/topics/b/04/03.mdx#L130) | 四个样本合成一个复坐标 | 5 | k = 0 | 1 |
| [B4.4](../src/content/book/topics/b/04/04.mdx#L162) | 边界、滤波权重与交替成分 | 9 | (5, 0, 4, 1) | 2 |
| [B4.5](../src/content/book/topics/b/04/05.mdx#L43) | 连续曲线与等间隔采样点 | 6 | 两个正弦 | 两个正弦 |
| [B4.6](../src/content/book/topics/b/04/06.mdx#L50) | 同一支 50.5 Hz 正弦的峰形与格点 | 6 | 1 秒补到 4000 点 | 1 |
| [B5.1](../src/content/book/topics/b/05/01.mdx#L80) | 这道割能证明已经运得最多吗？ | 5 | s | 1 |
| [B5.2](../src/content/book/topics/b/05/02.mdx#L63) | 逐层补足两厂的领料 | 4 | 五箱 | 1 |
| [B5.3](../src/content/book/topics/b/05/03.mdx#L111) | 甘特图上的并行与等待 | 4 | 一班先做 B | 1 |
| [B5.4](../src/content/book/topics/b/05/04.mdx#L55) | 到交接点时，车停住了吗？ | 6 | 三拍方案 | 1 |
| [B5.6](../src/content/book/topics/b/05/06.mdx#L61) | 客户换了第六箱，还按原价扩容吗？ | 7 | 只装乙两单位 | 1 |

### 专题 C

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [C1](../src/content/book/topics/c/01/index.mdx#L53) | 保持预测不变的权重改动 | 2 | 滑到 0.1 | 2 |
| [C1.1](../src/content/book/topics/c/01/01.mdx#L43) | 平方函数的切线与余项 | 5 | 0.25 | 1 |
| [C1.2](../src/content/book/topics/c/01/02.mdx#L95) | 从同一点向五个方向走 | 6 | 沿 x 轴 | 1 |
| [C1.5](../src/content/book/topics/c/01/05.mdx#L146) | 用重新结算的费用检查一阶估计 | 3 | 甲厂领乙 A₂₁ | 1 |
| [C1.6](../src/content/book/topics/c/01/06.mdx#L127) | 用方向差分核对两张梯度表 | 8 | 表 B | 表 B |
| [C2](../src/content/book/topics/c/02/index.mdx#L28) | 两块板的新增用料与费用 | 5 | 只加长 y | 只加长 y |
| [C2.1](../src/content/book/topics/c/02/01.mdx#L99) | 两批用料的预测与实际增量 | 3 | 滑到 0.2 | 1 |
| [C2.2](../src/content/book/topics/c/02/02.mdx#L146) | 同一个步长下的两条坐标轨迹 | 5 | 0.05 | 1 |
| [C2.3](../src/content/book/topics/c/02/03.mdx#L82) | 尺寸相同，连接方式不同 | 5 | 只改方板 | 1 |
| [C2.5](../src/content/book/topics/c/02/05.mdx#L84) | 同一个输入的两份梯度贡献 | 2 | 滑到 -3 | 1 |
| [C2.6](../src/content/book/topics/c/02/06.mdx#L143) | 同一份梯度，不同的更新幅度 | 6 | 0.00 | 1 |
| [C3](../src/content/book/topics/c/03/index.mdx#L52) | 增长曲线与四个时刻的残差 | 2 | 滑到 1.7 | 1 |
| [C3.1](../src/content/book/topics/c/03/01.mdx#L59) | 切线上的预测与曲线上的真实残差 | 6 | x = 1 | 1 |
| [C3.2](../src/content/book/topics/c/03/02.mdx#L63) | 切线上的垂足与曲线上的新预测 | 5 | x = 1.8 | 1 |
| [C3.3](../src/content/book/topics/c/03/03.mdx#L125) | 阻尼、预测下降与真实下降 | 6 | x = 1 | 2 |
| [C3.4](../src/content/book/topics/c/03/04.mdx#L82) | 同一个半径，缩短原步与重新选步 | 6 | 20% | 1 |
| [C3.6](../src/content/book/topics/c/03/06.mdx#L128) | 四行拟合与留出末行的对照 | 3 | 只用前三行 | 1 |
| [C4](../src/content/book/topics/c/04/index.mdx#L32) | 固定轴与随书转动的轴 | 9 | 先 x 后 z | 2 |
| [C4.3](../src/content/book/topics/c/04/03.mdx#L62) | 沿着转轴看箭头尖走过的圆 | 9 | 竖轴 | 1 |
| [C4.4](../src/content/book/topics/c/04/04.mdx#L108) | 同一次转动的两只圆盘 | 7 | 0° | 1 |
| [C4.5](../src/content/book/topics/c/04/05.mdx#L109) | 同一终点的不同转动路径 | 7 | 先慢后快 | 1 |
| [C4.6](../src/content/book/topics/c/04/06.mdx#L151) | 给相机再选一根标定轴 | 8 | 再测一次 x 轴 | 1 |
| [C5](../src/content/book/topics/c/05/index.mdx#L32) | 移动光心与固定孔位 | 4 | 滑到 180 | 3 |
| [C5.2](../src/content/book/topics/c/05/02.mdx#L120) | 绕光心转动与绕基座原点转动 | 4 | 滑到 3 | 3 |
| [C5.4](../src/content/book/topics/c/05/04.mdx#L33) | 每一小步都转到当时的方向 | 11 | 1 段 | 1 |
| [C5.5](../src/content/book/topics/c/05/05.mdx#L39) | 绕光心转动时三个位置的瞬时速度 | 6 | 基座原点 O | 1 |
| [C5.6](../src/content/book/topics/c/05/06.mdx#L130) | 用两个标记量出光心的移动 | 5 | 基座系左乘 | 1 |
| [C6](../src/content/book/topics/c/06/index.mdx#L30) | 同一个目标的两种摆法 | 7 | 肘上 | 2 |
| [C6.2](../src/content/book/topics/c/06/02.mdx#L80) | 两个关节给出的瞬时速度 | 10 | 肘上 | 2 |
| [C6.3](../src/content/book/topics/c/06/03.mdx#L112) | 相同初值下的两次求解 | 3 | 误差不降就减半 | 1 |
| [C6.4](../src/content/book/topics/c/06/04.mdx#L73) | 从关节速度圆到指尖速度椭圆 | 9 | 向右 | 2 |
| [C6.5](../src/content/book/topics/c/06/05.mdx#L53) | 两次拍照的视线与深度 | 2 | 右移 10 mm | 右移 10 mm |
| [C6.6](../src/content/book/topics/c/06/06.mdx#L91) | 像素、桌面位置与两支逆解 | 3 | 滑到 470 | 2 |
| [C6.6](../src/content/book/topics/c/06/06.mdx#L99) | 关节匀速与指尖沿直线匀速 | 3 | 指尖沿直线匀速 | 1 |
| [C6.6](../src/content/book/topics/c/06/06.mdx#L163) | 下一帧的像素与起点处的线性预报 | 7 | 只转肩 | 1 |

### 附录

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [附.2](../src/content/book/appendix/02.mdx#L51) | 一台仪器的输入与输出 | 6 | 滑到 6 | 3 |

### 独立实验

| 位置 | 标题或图意 | 控件 | 桌面操作 | 窄屏滑块或操作 |
|---|---|---:|---|---|
| [SVD](../src/pages/book/labs/svd.astro#L32) | 单位圆的像：奇异值就是椭圆的两条半轴 | 9 | 旋转 + 缩放 | 旋转 + 缩放 |
