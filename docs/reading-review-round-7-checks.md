# 第七轮实测清单与复查方法

2026-12-15　｜　基线 `8c10659`　｜　[回到发布判断](reading-review-round-7.md)　·　[搜索漏项](#search-misses)　·　[旧书签逐章落点](#legacy-chapters)　·　[导出复查](#exports)

## 一、基线和边界

使用与工作区 src、public、scripts、包清单、锁文件及 Astro 配置比对一致的临时生产构建。Node 20.19.2、Astro 5.18.2、Pagefind 1.6.0、Google Chrome 159.0.8154.58、Pandoc 3.1.11.1。临时预览与读者使用中的开发服务隔离。检查的是本次实际产物，页码随版式、字体和浏览器版本变化。

| 检查对象 | 实际证据 | 复测重点 |
|---|---|---|
| 主目录与翻页 | 按[阅读顺序](../src/data/journey.ts#L3)展开各章，目录 285 个教学入口逐项相同。教学页 569 个翻页链接符合前后顺序，含第一章回前言。每页侧栏当前项均为本页 | 核心册第 2、3 章的显示号和路径不同，按实际路由验证 |
| 首读与返回 | 1280 × 900、360 × 760 两种视口均从首页进前言，点第三幕，阅读位置记录到 `#equations`。顺读至 1.1，标记完成、刷新、过滤已学、切换主题，再经目录“继续阅读”返回 1.1 | 本次验证返回节页，未要求记录正文的像素位置 |
| 选读路线 | [/paths/ 的四条问题路线](../src/pages/paths.astro#L10)各 7 站。逐项比对后继链接与末站返回位置。360 像素宽实开 28 个入口，目标均有可见布局，顶边距视口上方 64 至 174 像素 | 特别复测带片段的例题和 9.13 题。这里仅计问题路线 |
| 键盘 | 两种视口都可跳到正文，下一次 Tab 到篇入口。本节目录可用 Enter 展开并跳转。B4.2 宽公式按右箭头后移动 40 像素 | 侧栏输入框的焦点样式及减少动态效果下的 Esc 恢复见主报告 |
| 图形与辅助说明 | 285 个教学页初始正文共查 158 个带图像角色的 SVG 或 img，均有替代说明、名称引用或标题。前言在窄屏展开折叠项后，axe 指定规则未报告违规 | 只核查说明是否存在。名称是否随状态变化见[第六轮](interaction-review-round-6.md)，不代表真人读屏验证 |
| 题库 | 网页、CSV、JSON 均有 506 道章末题，题号集合相同，两个文件逐行逐字段一致。JSON 中 506 个非空答案、179 个非空提示 | [生成程序](../scripts/build-question-bank.mjs#L11)与[阅读入口](../src/content/book/appendix/03.mdx#L19)应同时复测。数学正误另见[第四轮](exercise-review-round-4.md) |

本轮未检查线上部署、外站存活、所有操作系统的字体、其他浏览器内核、真机触控、实体打印机或特定 EPUB 阅读器。自动化检查不等同于用户试读。

## 二、窄屏复查

对 285 个教学页，以及首页、前言、选读路线、目录、搜索、独立 SVD 实验和错误页共 292 页，检查 360 × 800 与 320 × 760 两种视口。等待字体就绪，展开 main 下的 details，分别测量公式、表格、标题和控件。按页面只计一次加载，两种宽度分别记录布局。局部滚动容器按自身行为判断，超出视口的内容再用截图核对。部分证据截图使用 720 像素高度，宽度保持一致。

| 窗口宽度 | 行间公式总数 | 需要局部滚动 | 涉及页面 | 无法滚动或缺 Tab 入口 | 表格边界越过视口 | 行内公式边界越过视口 |
|---|---:|---:|---:|---:|---:|---:|
| 360 | 2,255 | 763 | 224 | 0 | 0 | 1 |
| 320 | 2,255 | 1,092 | 237 | 0 | 5 | 5 |

行间公式按滚动宽度大于可见宽度 1 像素以上筛选，实际设置水平滚动位置并检查焦点属性。行内公式检查 KaTeX 外框和内部排版块，表格和行内项均采用超出实测视口 2 像素以上的筛选阈值。B5.1 的末列表头同时命中两类。320 像素下共涉及 9 页，含 360 像素下的同一页。**越界数不等于缺字数。**

| 页面 | 320 像素下实测右边界 | 复看结果 |
|---|---:|---|
| [4 小结](../src/content/book/core/04/summary.md#L24) | 332 px | 表格边缘越界，末项紧贴屏边，未确认数字缺失 |
| [练习 12.9](../src/content/book/core/12/exercises.mdx#L131) | 336 px | 题干末组数据不全 |
| [14.5](../src/content/book/core/14/05.mdx#L73) | 349 px | 最右列读数不全，无可操作的表格滚动区 |
| [练习 A2.2 答案](../src/content/book/topics/a/02/exercises.mdx#L41) | 396 px | 两种宽度均缺少末组三元组的完整数据 |
| [练习 A4.16 答案](../src/content/book/topics/a/04/exercises.mdx#L164) | 338 px | 末个分数右侧不可见 |
| [B5.1](../src/content/book/topics/b/05/01.mdx#L27) | 335 px | 表头公式外框到 324 px，截图中仍可辨认数值 |
| [C1 小结](../src/content/book/topics/c/01/summary.md#L58) | 326 px | 表边越界，未确认缺字 |
| [C3 小结](../src/content/book/topics/c/03/summary.md#L35) | 343 px | 残差列末尾不完整 |
| [C5.6](../src/content/book/topics/c/05/06.mdx#L121) | 324 px | 右侧边框越界，坐标可辨 |

<a id="search-misses"></a>

## 三、191 节的标题和编号检索

以显示节号查询[目录筛选框](../src/components/ui/OutlineSections.astro#L122)，检查可见的节链接是否唯一且路径正确。两种视口各 191 次均通过。再从生产构建载入 Pagefind，分别用显示节号和完整标题查询，比较前 20 项的 URL 与目标路径。页面本身最多展示 20 项，未提供翻页。排名按 1 起算。

| 查询方式 | 首位为目标 | 第 2 至 20 位 | 前 20 条无目标 |
|---|---:|---:|---:|
| 正式节号 | 188 | 3 | 0 |
| 完整节标题 | 130 | 25 | 36 |

节号非首位的三例为附.1 第 2 位、附.2 第 3 位、附.4 第 3 位。以下 36 个标题中，15 个零结果、18 个返回 1 至 20 项却未含目标，另 3 个总数超过 20，只确认读者可见的前 20 项缺少本节。用页面真实输入另核了 1.2、2.2、13.3、A2.3、C3.1 五项，均复现。

[搜索页](../src/pages/search.astro#L19)举例的“奇异值分解”“主成分分析”“最小二乘”“kappa”“A^T”分别显示 20、15、20、15、20 项。输入希腊字符 κ 返回 0 项。由“最小二乘”进入 9.4 再返回，原词与 20 条结果恢复。当前构建索引 255 页，与前言加 285 个教学页再排除 31 个习题页的数量相符。习题不入全文索引属于[已说明的设计](../README.md#L171)。

| 应命中的节 | 测试所用完整标题 | 索引返回总数 | 实际首项 |
|---|---|---:|---|
| [1.2](../src/content/book/core/01/scale.mdx#L2) | 向量的数乘与长度 | 95 | [B4.1](../src/content/book/topics/b/04/01.md#L2) |
| [2.2](../src/content/book/core/03/02.mdx#L2) | 核、像与原像的唯一性 | 1 | [附.1](../src/content/book/appendix/01.mdx#L2) |
| [2.6](../src/content/book/core/03/06.mdx#L2) | 平面变换中的两个独立方向 | 28 | [12.1](../src/content/book/core/12/01.md#L2) |
| [3.1](../src/content/book/core/02/01.mdx#L2) | 线性方程组的三种读法 | 1 | [附.4](../src/content/book/appendix/04.mdx#L2) |
| [3.4](../src/content/book/core/02/04.mdx#L2) | 解的存在性、唯一性与通解 | 29 | [附.2](../src/content/book/appendix/02.mdx#L2) |
| [3.6](../src/content/book/core/02/06.mdx#L2) | 两节点电路的电流平衡与电压求解 | 0 | 无 |
| [4.2](../src/content/book/core/04/02.md#L2) | 向量空间的定义与基本性质 | 3 | [1.6](../src/content/book/core/01/05.mdx#L2) |
| [6.3](../src/content/book/core/06/03.mdx#L2) | 方程的相容性与解集的结构 | 1 | [3.4](../src/content/book/core/02/04.mdx#L2) |
| [9.5](../src/content/book/core/09/05.mdx#L2) | 加权最小二乘、线性回归与岭正则化 | 0 | 无 |
| [9.6](../src/content/book/core/09/06.mdx#L2) | 拟合检验、探头标定与重复测量 | 2 | [14.2](../src/content/book/core/14/02.md#L2) |
| [12.1](../src/content/book/core/12/01.md#L2) | 单位圆的像与两组正交方向 | 10 | [C6.4](../src/content/book/topics/c/06/04.mdx#L2) |
| [12.3](../src/content/book/core/12/03.mdx#L2) | 奇异值分解的存在性与四个基本子空间 | 1 | [A1.5](../src/content/book/topics/a/01/05.md#L2) |
| [13.3](../src/content/book/core/13/03.md#L2) | 条件数、残差与误差传播 | 3 | [C3.2](../src/content/book/topics/c/03/02.mdx#L2) |
| [13.6](../src/content/book/core/13/06.mdx#L2) | 稀疏矩阵与迭代法初步 | 0 | 无 |
| [14.1](../src/content/book/core/14/01.md#L2) | 从水平位移到三路读数的相容条件 | 5 | [14.5](../src/content/book/core/14/05.mdx#L2) |
| [14.5](../src/content/book/core/14/05.mdx#L2) | 探头选择、复测规则与异常处理 | 0 | 无 |
| [14.6](../src/content/book/core/14/06.mdx#L2) | 从分箱报告到独立验证实验 | 2 | [A6.6](../src/content/book/topics/a/06/06.md#L2) |
| [A1.4](../src/content/book/topics/a/01/04.mdx#L2) | 正交消元与 QR 分解的数值实现 | 1 | [12.5](../src/content/book/core/12/05.mdx#L2) |
| [A1.6](../src/content/book/topics/a/01/06.mdx#L2) | 分解方法的选择与误差检验 | 6 | [A5.5](../src/content/book/topics/a/05/05.md#L2) |
| [A2.3](../src/content/book/topics/a/02/03.mdx#L2) | 从局部残差到克雷洛夫子空间 | 0 | 无 |
| [A2.4](../src/content/book/topics/a/02/04.md#L2) | 特征值分布、收敛界与预条件共轭梯度 | 1 | [13.6](../src/content/book/core/13/06.mdx#L2) |
| [A2.6](../src/content/book/topics/a/02/06.md#L2) | 百万点温度场的求解方案与逐点误差界 | 0 | 无 |
| [A4.5](../src/content/book/topics/a/04/05.md#L2) | 重构误差与分类所需的方向 | 1 | [12.6](../src/content/book/core/12/06.mdx#L2) |
| [A6.1](../src/content/book/topics/a/06/01.md#L2) | 小时记录、报数时刻与评分标准 | 2 | [A6.2](../src/content/book/topics/a/06/02.md#L2) |
| [B2.6](../src/content/book/topics/b/02/06.mdx#L2) | 工时定价、配比约束与整件交付 | 0 | 无 |
| [B4.1](../src/content/book/topics/b/04/01.md#L2) | 复数乘法、平面旋转与相位 | 1 | [B4.2](../src/content/book/topics/b/04/02.mdx#L2) |
| [B4.6](../src/content/book/topics/b/04/06.mdx#L2) | 频谱测量、振幅校准与滤波验证 | 0 | 无 |
| [B5.3](../src/content/book/topics/b/05/03.mdx#L2) | 生产计划、整数约束与关键路径 | 0 | 无 |
| [B5.6](../src/content/book/topics/b/05/06.mdx#L2) | 订单决策中的容量上界、交接时刻与报价 | 0 | 无 |
| [C1.5](../src/content/book/topics/c/01/05.mdx#L2) | 最小二乘、投入产出与矩阵梯度检验 | 0 | 无 |
| [C1.6](../src/content/book/topics/c/01/06.mdx#L2) | 两层线性网络的梯度与反向传播 | 2 | [C2.6](../src/content/book/topics/c/02/06.mdx#L2) |
| [C3.1](../src/content/book/topics/c/03/01.mdx#L2) | 残差的局部线性化与加权最小二乘 | 7 | [C2 小结](../src/content/book/topics/c/02/summary.md#L2) |
| [C3.6](../src/content/book/topics/c/03/06.mdx#L2) | 指数增长拟合、残差诊断与留出检验 | 0 | 无 |
| [C5.1](../src/content/book/topics/c/05/01.mdx#L2) | 点与位移的齐次坐标及刚体变换 | 0 | 无 |
| [C5.4](../src/content/book/topics/c/05/04.mdx#L2) | 恒定机体速度、位姿的指数与对数映射 | 0 | 无 |
| [C6.6](../src/content/book/topics/c/06/06.mdx#L2) | 桌面抓取项目的定位、路径与误差检验 | 0 | 无 |

<a id="legacy-chapters"></a>

## 四、旧版 31 个章首逐项去向

从[旧版存档](../archive/legacy/original.html)读出章节 id 和原题，按[现行兼容页](../public/legacy.html)的映射及回退规则展开。1,213 个键共指向 200 个页面，目标均存在。存档中 1,186 个不同 id 有 1,139 个进入映射，未覆盖的 47 个含界面元素，不能全算作失效书签。表内“首页”表示匹配失败后的默认回退。其余为实际目标，不代表该目标在教学内容上已通过复核。

| 原锚点 | 存档章名 | 现行跳转目标 |
|---|---|---|
| `#ch01` | 向量与线性组合 | 首页 |
| `#ch02` | 向量空间、基与维数 | 首页 |
| `#ch03` | 坐标表示与有序基 | 首页 |
| `#ch04` | 线性映射 | 首页 |
| `#ch05` | 矩阵及其运算 | 首页 |
| `#ch06` | 逆矩阵与坐标变换 | 首页 |
| `#ch07` | 线性方程组与高斯消元 | 首页 |
| `#ch08` | 秩、解空间与四个基本子空间 | 首页 |
| `#ch09` | 行列式 | 首页 |
| `#ch10` | 消元与三角矩阵分解 | [10](../src/content/book/core/10/index.mdx#L2) 特征值与特征向量 |
| `#ch11` | 内积、范数与度量 | [11](../src/content/book/core/11/index.mdx#L2) 对称矩阵、二次型与正定 |
| `#ch12` | 正交性与正交矩阵 | [12](../src/content/book/core/12/index.mdx#L2) 奇异值、伪逆与低秩近似 |
| `#ch13` | 正交投影与 QR 分解 | [13](../src/content/book/core/13/index.mdx#L2) 矩阵范数、条件数与数值计算 |
| `#ch14` | 最小二乘与线性回归 | [14](../src/content/book/core/14/index.mdx#L2) 综合案例：从测量到决策 |
| `#ch15` | 特征值与特征向量 | [A1](../src/content/book/topics/a/01/index.mdx#L2) 矩阵分解的统一视角 |
| `#ch16` | 相似矩阵与对角化 | [A2](../src/content/book/topics/a/02/index.mdx#L2) 结构化矩阵与大规模计算 |
| `#ch17` | 对称矩阵与谱定理 | [A3](../src/content/book/topics/a/03/index.md#L2) 低秩、压缩与推荐 |
| `#ch18` | 二次型与正定矩阵 | [A4](../src/content/book/topics/a/04/index.md#L2) 统计几何与主成分分析 |
| `#ch19` | 奇异值与奇异值分解 | [A5](../src/content/book/topics/a/05/index.md#L2) 数值稳定性与误差分析 |
| `#ch20` | 伪逆与广义求解 | [A6](../src/content/book/topics/a/06/index.md#L2) 共享单车的周表压缩与小时预测 |
| `#ch21` | 低秩近似、协方差与 PCA | [B1](../src/content/book/topics/b/01/index.mdx#L2) 仿射空间与凸几何 |
| `#ch22` | 矩阵范数与数值稳定性 | [B2](../src/content/book/topics/b/02/index.md#L2) 线性规划与对偶 |
| `#ch23` | 进阶矩阵计算 | [B3](../src/content/book/topics/b/03/index.mdx#L2) 线性动态系统 |
| `#ch24` | 仿射空间与凸几何 | [B4](../src/content/book/topics/b/04/index.mdx#L2) 复数空间、傅里叶与信号 |
| `#ch25` | 线性规划与对偶理论 | [B5](../src/content/book/topics/b/05/index.md#L2) 应用：网络流、投入产出、排期、控制 |
| `#ch26` | 线性动态系统 | [C1](../src/content/book/topics/c/01/index.mdx#L2) 矩阵微分与迹技巧 |
| `#ch27` | 复数空间、信号与线性应用 | [C2](../src/content/book/topics/c/02/index.mdx#L2) 自动微分与反向传播 |
| `#ch28` | 矩阵微积分 | [C3](../src/content/book/topics/c/03/index.mdx#L2) 非线性最小二乘与优化 |
| `#ch29` | 雅可比矩阵、Hessian 与自动微分 | [C4](../src/content/book/topics/c/04/index.mdx#L2) 三维旋转与 SO(3) |
| `#ch30` | 非线性优化 | [C5](../src/content/book/topics/c/05/index.mdx#L2) SE(3)、李群与李代数 |
| `#ch31` | 三维空间与机器人运动 | [C6](../src/content/book/topics/c/06/index.mdx#L2) 机器人运动学、视觉与综合项目 |

实际浏览器又打开了 `ch01`、`ch1`、`ch09`、`ch15`、`ch19`、`l34-s1`、`ch23`、`l52-s1`、`ch25`、`ch26`、`ch31`。其中 `ch1` 与 `ch01` 去向不同。`l34-s1` 原为 19.1 的概念引入，当前到 A6.3 的周表应用。`l52-s1` 实到 C6.1，文档写的是 C6 章首。后者可按改版意图更新文档。

建议先复核主题差异明显的旧章号。例如 `ch15` 对应当前 [10](../src/content/book/core/10/index.mdx#L2)，`ch19` 对应 [12](../src/content/book/core/12/index.mdx#L2)，`ch25` 对应 [B2](../src/content/book/topics/b/02/index.md#L2)，`ch26` 对应 [B3](../src/content/book/topics/b/03/index.mdx#L2)。当前[目录数据](../src/data/book.json)中 564 个不同节级 legacyIds 有 106 个被多条路径共用，应逐项裁定，避免单纯依赖后写覆盖。

<a id="exports"></a>

## 五、导出复查

在隔离副本中执行。生产构建和静态检查的原始结果为 294 个 HTML 文件、1,602 个书内锚点通过链接检查，内容检查识别到 32 个章级单元、191 节、506 道章末题。下面两条导出命令也正常退出。建议复查时按以下顺序保留中间输出，对两种文件分别验收。

```sh
npm run build
npm run check:links
npm run check:content
npm run build:pdf
npm run build:epub
pdfinfo dist/pdf/textbook.pdf
pdfinfo -url dist/pdf/textbook.pdf > pdf-links.txt
pdftotext -layout dist/pdf/textbook.pdf paper.txt
pdftoppm -f 40 -l 40 -singlefile -scale-to 790 -png dist/pdf/textbook.pdf exercise-page
```

### PDF

- 输入清单中 285 个实际内容页以外的两次请求均为 HTTP 404。本次 1,433 页 PDF 的末两页均显示“页面不存在”。用 `pdfinfo -url` 数以 `http://127.0.0.1:4400/` 开头的链接注释，共 1,045 条。
- 用 Chrome 的 print 媒体模拟打开全部 31 章习题页。分别统计 `details.answer` 与 `details.exercise-hint`。判为隐藏时同时要求元素关闭、`::details-content` 的 content-visibility 为 hidden 且可见文字只含摘要。实测隐藏数量为 506/506 与 179/179。
- 在 1.1 题做有无展开的对照。分别对同一页面的首个 `details.answer` 设置 open 为 false 和 true 后再打印。两种窗口下，前者均提取不到“甲读到”，后者均可读到，图像证据见主报告。复测时还要查提示、节内证明、图表分页和末尾自测。
- 以分页符分割文本，去掉空白后仅余“合上书，检查自己能否做到”的页码为 7、214、240、251、258、423、595、706、766、792、843、880、1209、1239、1297、1420、1424。第 7、40、465、928、1432 页另做渲染核查。其他页未逐页目视。

### EPUB

以下脚本直接检查成品压缩包，使用 Python 标准库。XML 错误按每个文件的首个异常计数。源文本统计独立于 XML 解析成功与否，可在解析失败时保留诊断信息。

```python
import re
import xml.etree.ElementTree as ET
from zipfile import ZipFile

with ZipFile("dist/epub/textbook.epub") as z:
    assert z.testzip() is None
    names = sorted(f for f in z.namelist()
                   if re.fullmatch(r"EPUB/text/ch[0-9]+\.xhtml", f))
    failures = []
    chapters = []
    for f in names:
        data = z.read(f)
        chapters.append(data.decode("utf-8"))
        try:
            ET.fromstring(data)
        except ET.ParseError as err:
            failures.append((f, str(err)))
    text = "\n".join(chapters)
    hrefs = re.findall(r'<a [^>]*href="(/[^"]*)"', text)
    print(len(names), len(failures), failures[:1])
    print(text.count('<span class="math display">'),
          text.count('<span class="math inline">'))
    print(len(hrefs), sum(h.startswith("/book/") for h in hrefs))
```

本次预期三行计数分别为 32、32，9、7，671、650。转换日志 16 次 TeX 数学警告均指向 `\rm`。分布为第 13 章 3 处、第 14 章 1 处、A2 两处、A3 一处、A5 两处、B4 一处、C1 两处、C3 三处、C5 一处。另有 26,718 个 MathML 起始标签，此数不代表逐式验算通过。

对照检查仅在内存中把无值的 `data-pagefind-ignore` 改成带空值的属性，附录可解析，其他 31 章仍有交错闭合。不得据此认定只需批量替换属性即可发布。最终应再核查打包清单、目录层级、公式渲染、练习和答案边界、包内跳转以及阅读器打开情况。
