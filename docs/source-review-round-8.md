# 《线性代数：从计算到结构》第八轮参考文献、数据复现与授权标注审查

2026-12-15　｜　基线 `8c10659`　｜　[来源逐条记录与复算方法](source-review-round-8-checks.md)　·　[第七轮数字阅读与发布](reading-review-round-7.md)

## 一、审查结论

**发布前先确认旧版全文的再发布范围，补齐随站点交付的许可说明和 A6 的论文引文。** 教材的单车案例可以从原始数据重建。最容易让读者算出两个答案的地方在 B3.6，教材和参考书用同一个字母表示了互补的概率。

| 优先级 | 发现 | 建议验收条件 |
|---|---|---|
| P1 | 仅供迁移对照的旧版 31 章出现在静态站点 | 发布清单中有对应的再发布依据，或不包含该全文，同时保留旧书签跳转 |
| P1 | 教材许可在三个位置有三种表述，随站点分发的第三方文件缺少统一说明 | 仓库、网页、导出物采用同一确认口径，能查到代码、字体、数据及例外条款 |
| P1 | 单车数据集的作者、DOI 和许可已有标注，下载包指定的研究论文没有列出 | 数据集与论文分别可检索，前言、图表和单独下载的示例有来源入口 |
| P2 | B3.6 与所引 PageRank 教材的 α 定义相反 | 加一句换算，用相同的第一轮分布核对两种写法 |
| P2 | 用不完整的小时表也能跑完复算，命令成功容易误当成复现成功 | 报告输入与基准的差异，再给出模型结果 |
| P3 | 若干外链依赖站点验证、动态版本或仅到资料总页 | 增补作者、篇名、版本、页码或函数名，使读者可脱离链接查找 |

P1 表示对外分发前建议处理，P2 涉及结论复现，P3 涉及查阅成本。许可部分只核对仓库说明、公开条款与实际构建物。这里没有认定侵权，也没有核验未随项目提供的合同或授权书。

## 二、发布范围与许可

### 1．旧版全文仍会随静态站点交付

[许可记录末段](../LICENSE.md#L16)明确写明旧单页用于迁移对照，再发布前要单独确认权利。[旧版原件](../archive/legacy/original.html)与生产构建中的 `dist/legacy/original.html` 均有 31 个带标识的章和 340 个三级标题。前者与后者字节不同，本次按内容结构核实。构建版本仍有约 1.17 MB。

[爬虫规则](../src/pages/robots.txt.ts#L6)列出了这个地址。只要整目录交付，接收方仍拿得到文件。仓库内未看到单独的授权记录，也未核查线上服务器是否另有限制。

**建议分开处理两个文件。** [兼容跳转页](../public/legacy.html)用自身的映射表跳转。保留它不需要一并发布旧版全文。如只获准迁移对照，可将原件保留在非发布目录。若已有再发布授权，应记录适用版本、渠道和署名要求。验收时同时确认旧全文的处理结果以及旧书签仍能跳转到新教材。

### 2．读者需要一份能够带走的许可说明

| 核查位置 | 目前看到的内容 | 建议 |
|---|---|---|
| [LICENSE.md](../LICENSE.md#L3) | 声明正文、习题与图表采用 CC BY-NC-SA 4.0，代码采用 MIT，第三方资源另列 | 由作者确认最终范围和署名方式，补上代码适用的许可全文 |
| [README](../README.md#L232) 与[教材页脚](../src/layouts/BookLayout.astro#L256) | README 用“建议”，前言与 285 个教学页的页脚均带“许可（示例）” | 确认后统一措辞，页脚链接到实际随站点发布的许可页，说明第三方例外 |
| PDF、EPUB 与题库 | PDF 文本和 EPUB 章节有 A6 数据署名，但未找到全书 BY-NC-SA 声明。单独的 CSV 和 JSON 也没有该声明 | 在离线版版权页或元数据中保留版本、署名、许可与例外。题库可提供同目录说明或打包下载，避免破坏既有列名 |

当前[许可清单](../LICENSE.md#L9)将 KaTeX 列为 MIT。检查构建物发现还应区分**排版代码与字库**。本次构建交付 20 个 TTF、20 个 WOFF、19 个 WOFF2 文件。逐一读取 20 个 TTF 的 name 表，全部在记录 13 声明 SIL Open Font License 1.1。只查 npm 包的 license 字段会漏掉这层信息。未把 TTF 的取证结果直接外推为其他格式的逐文件结论。

构建中三个 React 脚本保留版权头并指向源码树的 LICENSE。对站点文本资源检索，未找到 MIT 通用授权正文或独立的 OFL 许可文件。建议按实际交付物汇集上游版权及许可文本，保留已有文件头，复核其余字体格式。构建工具和读者实际收到的文件分开列。参考 [MIT 正文](https://opensource.org/license/mit)、[React 许可](https://github.com/react/react/blob/main/LICENSE)、[KaTeX 代码许可](https://github.com/KaTeX/KaTeX/blob/main/LICENSE)和 [OFL 1.1 第 2 条](https://openfontlicense.org/open-font-license-official-text/)。

## 三、单车案例的来源与复现

### 1．A6.6 已给出数据集，仍需补充配套论文

[A6.6.3](../src/content/book/topics/a/06/06.md#L46)交代了作者、年份、DOI、许可、时间切分、聚合、分解和回归。这些信息与 [UCI 的数据登记](https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset)一致。[官方压缩包](https://archive.ics.uci.edu/static/public/275/bike+sharing+dataset.zip)中的 `Readme.txt` 第 88–103 行还明确要求出版使用时引用配套论文。当前正文、仓库许可和下载程序中均未检出该论文题名或 DOI。

建议在现有数据说明后并列放入以下两条，防止读者把数据集和论文误作同一条文献。

- **数据集**　Fanaee-T, H. (2013). [Bike Sharing](https://doi.org/10.24432/C5W894) [Dataset]. UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- **配套论文**　Fanaee-T, H. & Gama, J. (2014). [Event labeling combining ensemble detectors and background knowledge](https://doi.org/10.1007/s13748-013-0040-3). *Progress in Artificial Intelligence*, 2, 113–127。论文于 2013 年在线发表，卷期年为 2014 年，见[作者机构留存稿首页](https://repositorio.inesctec.pt/server/api/core/bitstreams/a3c1c933-3432-4934-9bd3-b2becf6ec6d7/content#page=1)。

[前言实验](../src/pages/preface.astro#L203)、[周表实验](../src/content/book/topics/a/06/03.mdx#L66)、[早班实验](../src/content/book/topics/a/06/04.mdx#L39)与[晚班实验](../src/content/book/topics/a/06/05.mdx#L99)均使用同一份派生数据。[JSON](../src/data/bike-week.json)有 source 字段，但[组件](../src/components/labs/BikeWeekLab.tsx#L2)没有把它显示给读者。第一次从前言接触图表时，容易只读到全书许可。建议在这四处共用一行短注，下载脚本的说明也加上论文 DOI。

> 数据来自 H. Fanaee-T 的 Bike Sharing（UCI，CC BY 4.0）。本书按时段汇总并计算重构与预报，原始记录和复算方法见 A6.6.3。

可把短注中的许可和节号分别做成链接。保留本书对数据做了哪些处理的说明。数据署名可参照 [CC BY 4.0 第 3 节](https://creativecommons.org/licenses/by/4.0/legalcode.en)，全书内容另按作者确认的 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 范围说明。

### 2．从原始小时记录到网页图表，结果能够重建

| 核查项 | 独立复算结果 |
|---|---|
| 官方文件 | CSV 有 17,379 行记录，校验值与书中一致。UCI 页面概览为 17,389，压缩包说明第 56 行为 17,379。正文已提示这个差异，应保留 |
| 训练、验证、测试 | 分别为 13,003、2,208、2,168 行。按日期和小时重排后，周表 168 格的样本数、均值与教材相符 |
| 两项重构 | 每格均方根误差 9.31366。按周表与其转置的乘积求主子空间，结果与脚本的奇异值分解一致 |
| 日历岭回归 | 在四个正惩罚候选中选 0.1。测试 RMSE 为 118.65475，MAE 为 83.64232，平均预报减实际为 −3.83396 |
| 图表文件 | 重新生成的 JSON 与仓库文件逐字节相同。7 个早班和 13 个晚班的日期、星期、实测及预报另行对齐 |

[A6.5](../src/content/book/topics/a/06/05.mdx#L25)区分原实验与后来增加的无惩罚对照，这一点值得保留。无惩罚的验证 RMSE 约为 139.22，确实略低于 0.1 对应的 139.33。不能把 0.1 扩写为所有方案中的最优值。

### 3．让脚本主动报告“输入与书中不同”

[下载脚本](../public/examples/bike_week.py#L46)检查时间范围、重复、星期和总数，也打印校验值。[教材](../src/content/book/topics/a/06/06.md#L57)提醒读者自行比较。用临时副本去掉最后一条观测后，脚本仍正常结束，测试样本变成 2,167，测试 RMSE 变成 118.67609。这个对照只说明计算成功不能证明输入完整。

建议在显示结果之前列出与书中基准的差异，区分仅换行或编码改变、记录键缺失和内容发生改变。允许继续计算其他样本，但给结果注明“自选数据”。保留当前无随机划分、公开校验值和图表再生的设计。

## 四、读者从教材跳到原文时，需要转换哪些约定

**B3.6 的 α 最容易被直接照抄。** [教材](../src/content/book/topics/b/03/06.mdx#L48)用 α 表示按已补齐的转移矩阵前进的概率。[Manning、Raghavan 与 Schütze 的 PageRank 说明](https://nlp.stanford.edu/IR-book/html/htmledition/pagerank-1.html)在有出链时用 α 表示随机跳转概率。两处模型相容，代入前须取补数。

从均匀分布开始，按教材取 0.85，第一轮页 3 的份额为 0.409375。若把同一数值当作随机跳转概率，则得到 0.278125。建议紧接参考链接加一句。

> 所引教材用 α 表示随机跳转概率。本例按链接走的概率为 0.85，对应参考书的 α 为 0.15。没有出链的页面，两种写法都按均匀分布重新选页。

**另两处可以用定位词降低核对成本。** [C6.5](../src/content/book/topics/c/06/05.mdx#L171)的坐标方向与 [OpenCV 的 calibrateHandEye](https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html)一致，建议在链接旁列出末端到基座、标定板到相机、相机到末端三个方向和参数名。[B5.4](../src/content/book/topics/b/05/04.mdx#L89)的 [EE263 讲义](https://ee263.stanford.edu/archive/263lectures_slides.pdf#page=219)第 219 页确为第 18 讲起点，注明 PDF 第 221–222 页可更快找到可控矩阵。

## 五、审查边界与下一轮

本轮核了 22 处正文外链、20 个不同地址，逐项记录到[复查附录](source-review-round-8-checks.md)。从构建后的网页提取 11 个 Python 代码块，按书中说明在 9 个页面分别运行，全部完成。另运行了 A6 的独立下载脚本。复算覆盖指定案例和程序示例，未把全部教学设定视为外部实测，也未对每个数学定理做引文溯源。

下一轮建议做**跨章综合案例与学习迁移审查**。沿“三格屏幕、方格纸、测量仪、一天的车流”追踪同一个问题在不同章节怎样改变条件、传递数据和检验结论，尤其检查学生能否只凭前一站留下的记录完成下一步。
