# 第八轮来源逐条记录与复算方法

2026-12-15　｜　基线 `8c10659`　｜　[返回审查结论](source-review-round-8.md)　·　[单车数据复算](#bike)　·　[程序与算例](#code)　·　[发布物检查](#release)

## 一、外部资料逐项记录

清点范围为 285 个教学页、前言、首页、目录、路径、搜索、独立 SVD 实验和错误页的 main 区域。用构建后 HTML 中的外部超链接与源文件交叉核对，共 22 次引用、20 个不同地址。页脚、构建依赖、迁移存档中的旧链接未计入这张表。每行的第一列跳到教材源码，第二列保留教材实际引用的地址。

对这 20 个地址做直接请求，18 个返回 HTTP 200，其中 2 个实为验证页，1 个返回 403，1 个连接超时。以下按实际取得的证据区分直接阅读、馆藏题录、检索文本与其他版本。网络受限的四处不计为已证实的死链。

| 教材位置 | 外部来源 | 核查记录 |
|---|---|---|
| [前言](../src/pages/preface.astro#L117) | [《九章算术》卷八〈方程〉](https://ctext.org/nine-chapters/fang-cheng/zhs) | 直连出现验证页。与[卷八文本](https://zh.wikisource.org/zh/九章算術)及[另一版本](https://www.shidianguji.com/book/SBCK080/chapter/SBCK080_15)交叉核对，三行收成记录和依次消元的叙述吻合。建议在链接旁标“卷八第一问” |
| [前言](../src/pages/preface.astro#L131) | [Legendre，彗星轨道著作](https://www.e-rara.ch/zut/content/titleinfo/10838079) | ETH 题录核实书名、作者和 1805 年版。可用[馆藏 DOI](https://doi.org/10.3931/e-rara-35115)补充定位，最小二乘法见[附录介绍](https://www.gtfp.cs.rhul.ac.uk/pulskamp/Legendre/legendre.html) |
| [前言](../src/pages/preface.astro#L178) | [Cayley，A Memoir on the Theory of Matrices](https://www.jstor.org/stable/108649) | 直连出现客户端验证。JSTOR 可检索题录为 1858 年、第 148 卷、17–37 页。年份与篇名一致，未逐页核对原刊 |
| [A6.1](../src/content/book/topics/a/06/01.md#L21)、[A6.6](../src/content/book/topics/a/06/06.md#L50)、[A6 章首](../src/content/book/topics/a/06/index.md#L44) | [UCI Bike Sharing](https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset) | 三处同址。作者、时间范围、变量和许可吻合。网页概览与实际文件行数不同，以包内说明和实数为准 |
| [A6.6](../src/content/book/topics/a/06/06.md#L48) | [数据集 DOI](https://doi.org/10.24432/C5W894) | 直接跳转到上列 UCI 页面，数据 DOI 与配套论文 DOI 用途不同 |
| [A6.6](../src/content/book/topics/a/06/06.md#L48) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 许可摘要可读。数据标注复核另见[正式条款](https://creativecommons.org/licenses/by/4.0/legalcode.en)和下载包说明 |
| [B3.5](../src/content/book/topics/b/03/05.md#L91) | [CMU，Markov Chains: The Stationary Distribution](https://www.math.cmu.edu/~gautam/c/2025-326/notes/markov2-stationary.html) | 支持不可约、非周期条件下的分布收敛。教材在有限状态下使用，未把稳态存在与从任意初值收敛混为一谈 |
| [B3.6](../src/content/book/topics/b/03/06.mdx#L55) | [Stanford，PageRank](https://nlp.stanford.edu/IR-book/html/htmledition/pagerank-1.html) | 两次直连超时。通过同页检索文本和[书本 PDF](https://nlp.stanford.edu/IR-book/pdf/irbookprint.pdf#page=490)核对随机跳转。α 与教材定义相反，见主报告 |
| [B4.5](../src/content/book/topics/b/04/05.mdx#L145) | [MIT 2.161，Sampling and the Discrete Fourier Transform](https://ocw.mit.edu/courses/2-161-signal-processing-continuous-and-discrete-fall-2008/80ec6fb9bd027f30adcdc16577e8ab16_samplingdft.pdf) | PDF 可读，文件第 4 页含采样率条件和混叠。可作为采样与频谱补读，未用它替代连续傅里叶完备性的证明 |
| [B4.5](../src/content/book/topics/b/04/05.mdx#L196) | [Julius O. Smith，Zero-Padding for Interpolating Spectral Peaks](https://www.dsprelated.com/freebooks/sasp/Zero_Padding_Interpolating_Spectral_Peaks.html) | 支持补零细化峰附近取样。不要据此把补零等同于增加实际观察时间 |
| [B4.6](../src/content/book/topics/b/04/06.mdx#L42) | [NumPy 1.26，FFT 归一化](https://numpy.org/doc/1.26/reference/routines.fft.html#normalization) | normalization 锚点存在。默认正变换不缩放，ortho 为酉归一化。复算采用书中同一约定 |
| [B5.2](../src/content/book/topics/b/05/02.mdx#L92) | [BEA，需求表 FAQ 32](https://www.bea.gov/help/faq/32) | 可对照直接需求与总需求、产业和产品的行列定义。教材使用自设的两产品领料单，未把样例系数当作 BEA 统计量 |
| [B5.4](../src/content/book/topics/b/05/04.mdx#L89) | [Boyd，EE263 第 18 讲](https://ee263.stanford.edu/archive/263lectures_slides.pdf#page=219) | PDF 共 256 页。实开第 219 页确为状态转移与可控性一讲的起点，第 221–222 页有可控矩阵。讲义与教材的输入列次序可按定义核对 |
| [C1.5](../src/content/book/topics/c/01/05.mdx#L195) | [MIT 18.S096，矩阵微分资料](https://ocw.mit.edu/courses/18-s096-matrix-calculus-for-machine-learning-and-beyond-january-iap-2023/pages/lecture-notes-and-readings/) | 课程讲义目录可读。建议直接提示查看向量和矩阵微分笔记。有限差分的精度问题另见同段 PyTorch 链接 |
| [C1.5](../src/content/book/topics/c/01/05.mdx#L195) | [PyTorch，gradcheck](https://docs.pytorch.org/docs/main/generated/torch.autograd.gradcheck.gradcheck.html) | 官方文档的双精度提示与正文相符。main 是移动版本，建议在复算记录里列出验证过的软件版本 |
| [C2 小结](../src/content/book/topics/c/02/summary.md#L100) | [JAX，The Autodiff Cookbook](https://docs.jax.dev/en/latest/notebooks/autodiff_cookbook.html) | 可查 JVP、VJP 与正反向模式。可将两个缩写放在链接旁，供读者在长页内搜索 |
| [C3 小结](../src/content/book/topics/c/03/summary.md#L105) | [Ceres，Trust Region Methods](https://ceres-solver.readthedocs.io/latest/nnls_solving.html#trust-region-methods) | trust-region-methods 锚点存在。公式用新值减旧值，分子分母同时反号，和教材的实际下降量除以预测下降量等价 |
| [C4 小结](../src/content/book/topics/c/04/summary.md#L98) | [Lynch 与 Park，旋转矩阵 3.2.1 第二部分](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-2-1-rotation-matrices-part-2-of-2/) | 页面及文字稿可读，内容涉及表示姿态、变换表示坐标和主动旋转。未实测视频播放 |
| [C5 小结](../src/content/book/topics/c/05/summary.md#L100) | [Lynch 与 Park，刚体速度 3.3.2 第二部分](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-2-twists-part-2-of-2/) | 文字稿明确涉及伴随矩阵和速度坐标换算。未实测视频播放 |
| [C6.5](../src/content/book/topics/c/06/05.mdx#L194) | [OpenCV，calibrateHandEye](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html) | 原地址转到 4.13.0 后直连返回 403。经[对应版本接口页](https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html)核对，gripper2base、target2cam 为输入，cam2gripper 为输出，和教材方向相符 |

<a id="bike"></a>

## 二、A6 的数据、计算与网页展示

**运行环境**　Python 3.13.5、NumPy 2.2.4、Linux，复算时限制 OpenBLAS 为单线程。使用 [UCI 官方压缩包](https://archive.ics.uci.edu/static/public/275/bike+sharing+dataset.zip)里的 hour.csv。压缩包中另有 day.csv 和 Readme.txt。原始文件、计算结果和临时依赖均置于工作区之外。

| 对象 | 复查基准 |
|---|---|
| hour.csv | SHA-256 为 `e03de4ee4ef4dc376ac6e04bf829673c6269e8eba5c60fa121640fa2f829504f` |
| [网页数据](../src/data/bike-week.json)与本次生成文件 | SHA-256 均为 `fca0605fa0cfbdcf5a60986e57e68048d5913486bc442d514ba83ba471d9733b` |
| 压缩包说明 | 第 56 行列出小时文件 17,379 条，第 88–103 行列明论文引用要求。与 [UCI 当前页面](https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset)的数据集引文一起保留 |
| [A6.1 表格](../src/content/book/topics/a/06/01.md#L23) | 逐行核对星期、天气码、温度、湿度和次数。7 月 2 日八、九、十点为 568、295、174，合计 1,037。7 月 7 日十二、十三点为 342、360 |
| [时间划分](../src/content/book/topics/a/06/01.md#L59) | 以 2012-07-01 和 2012-10-01 为后段首日。全期日历 17,544 个小时格，比实际记录多 165 格。未用零填补缺测 |
| [周表](../src/content/book/topics/a/06/03.mdx#L66) | 星期日为 0，周一八点对应第 32 号格。78 次合计 27,463，查表 352.08974，两项重构 373.03822。三种秩的重构 RMSE 为 56.81366、9.31366、4.47601 |
| [日历模型](../src/content/book/topics/a/06/05.mdx#L25) | 正惩罚 0.1、1、10、100 的验证 RMSE 依次为 139.32531、140.27839、149.09819、193.81304。只惩罚 168 个时段系数。选定后不再用验证数据拟合 |
| [验收与分组](../src/content/book/topics/a/06/05.mdx#L52) | 2,168 个测试小时，测试决定系数 0.65354。天气码 1 至 4 分别有 1,224、784、160、0 个样本。无样本一组保留无法估计 |
| [周二晚班](../src/content/book/topics/a/06/05.mdx#L82) | 12 月 18 日和 25 日十七点预报均为 537.08583，实际为 572、50。全表最大绝对误差在 25 日十七点 |

### 重做时的最小步骤

把下载的压缩包命名为 `bike.zip`，在临时目录解出 hour.csv。下列命令在项目根目录执行，变量取实际目录，避免覆盖仓库中的图表文件。

```sh
work=/path/to/temporary-folder
unzip -p "$work/bike.zip" hour.csv > "$work/hour.csv"
sha256sum "$work/hour.csv"
OPENBLAS_NUM_THREADS=1 python3 public/examples/bike_week.py "$work/hour.csv" --web-data "$work/bike-week.json"
sha256sum "$work/bike-week.json" src/data/bike-week.json
```

本次另用日期本身算出星期，逐格汇总，再对周表与其转置的乘积做特征分解。前一、二、三项的重构结果和网页因子乘积的最大绝对差均低于 $7\times 10^{-10}$。手工复核图表时优先比较重构乘积，奇异向量成对变号不改变数值。回归另解带惩罚的线性方程，用于这份数据的独立对照，保留教材程序的增广最小二乘实现。

将下段保存为临时目录下的 verify.py。从项目根目录运行 `OPENBLAS_NUM_THREADS=1 python3 "$work/verify.py" "$work"`，程序将读取仓库中的网页数据作对照。它不调用教材的计算函数。

```python
import csv, json, sys
from datetime import date
from pathlib import Path
import numpy as np

work = Path(sys.argv[1])
rows = list(csv.DictReader((work / "hour.csv").open(encoding="utf-8-sig")))
data = json.loads(Path("src/data/bike-week.json").read_text())
days = np.array([v["dteday"] for v in rows])
hours = np.array([int(v["hr"]) for v in rows])
weekday = np.array([date.fromisoformat(d).isoweekday() % 7 for d in days])
y = np.array([int(v["cnt"]) for v in rows])
assert len(set(zip(days, hours))) == len(y) == 17379
assert all(int(v["casual"]) + int(v["registered"]) == int(v["cnt"]) for v in rows)
slot = 24 * weekday + hours
train = days < "2012-07-01"
test = days >= "2012-10-01"
valid = ~(train | test)
assert [m.sum() for m in (train, valid, test)] == [13003, 2208, 2168]
week = np.array([y[train & (slot == j)].mean() for j in range(168)]).reshape(7, 24)
np.testing.assert_allclose(week, data["week"], atol=5.1e-9, rtol=0)
np.testing.assert_array_equal(np.bincount(slot[train]), np.ravel(data["counts"]))
_, U = np.linalg.eigh(week @ week.T)
for n in (1, 2, 3):
    W = U[:, -n:]
    rebuilt = W @ W.T @ week
    online = np.array(data["weights"])[:, :n] @ np.array(data["modes"])[:n]
    np.testing.assert_allclose(rebuilt, online, atol=2e-8, rtol=0)
    print(n, np.sqrt(np.mean((rebuilt - week)**2)))
M = np.column_stack((np.ones(len(y)), days >= "2012-01-01", np.eye(168)[slot]))
X = M[train]
R = np.diag([0, 0] + [1]*168)
pred = {}
for k in (0.1, 1, 10, 100):
    pred[k] = M @ np.linalg.solve(X.T @ X + k*R, X.T @ y[train])
score = {k: np.sqrt(np.mean((p[valid]-y[valid])**2)) for k, p in pred.items()}
best = pred[min(score, key=score.get)]
e = best[test] - y[test]
print(score, np.sqrt(np.mean(e**2)), np.mean(abs(e)), e.mean())
for group, hour in [("mornings", 8), ("tuesdays", 17)]:
    for item in data[group]:
        i, = np.flatnonzero((days == item["date"]) & (hours == hour))
        assert weekday[i] == item["day"] and y[i] == item["actual"]
        assert abs(best[i] - item["forecast"]) < 5.1e-9
```

对照试验只在副本上移去最后一条观测，程序仍退出成功。可在[读取与检查逻辑](../public/examples/bike_week.py#L50)之后输出期望与实际行数、各段样本数、缺失小时数和文件校验值的对照。仅遇到不同平台的换行差异时，先比较解码后的字段再判断数值是否改变。

<a id="code"></a>

## 三、网页程序与补充算例

在 285 个教学页的源文件中同时识别反引号和波浪线标出的 Python 块，对照生产 HTML 内 `pre[data-language="python"] > code` 的文本，忽略首尾空白。9 页共 11 个代码块全部一致。按页执行，C2.6 的三段按原次序在同一程序中运行。附.3 使用本次构建生成的 question-bank.json。另有 A6 的两条 shell 示例，实际运行其中的 Python 命令，直接使用已安装的 NumPy。文本形式的伪代码未作可执行代码计数。

| 页面与代码入口 | 环境及操作 | 实际输出要点 |
|---|---|---|
| [练习 12.6](../src/content/book/core/12/exercises.mdx#L89) | NumPy 2.2.4 | 奇异值约 2.828427、1.414214，两侧正交检查为真，重构误差约 $6.75\times10^{-16}$ |
| [C1.6](../src/content/book/topics/c/01/06.mdx#L166) | 临时目录安装 PyTorch 2.8.0+cpu，双精度 | 两张梯度表的行分别为 (1, 2)、(2.5, 5) 和 (1, 2)、(2, 4)，逐项吻合。建议在代码前说明需要 PyTorch |
| [C2.4](../src/content/book/topics/c/02/04.md#L100) | 标准库，运行两组种子 | 两个输出的值均为 4、3，方向变化依次为 (0, −1) 和 (4, 2) |
| [C2.6 第一段](../src/content/book/topics/c/02/06.mdx#L67)、[第二段](../src/content/book/topics/c/02/06.mdx#L111)、[第三段](../src/content/book/topics/c/02/06.mdx#L164) | 标准库，依次建立计算记录、检查梯度、比较共享参数 | 损失 32，梯度 (48, 24, 32)。两份独立权重得 (8, 16)，共享后为 24 |
| [C3.6](../src/content/book/topics/c/03/06.mdx#L159) | 标准库，分别拟合四行和前三行 | 第三分钟拟合值 7.9239，遮住末行后的预测 8.1409。两次共六步均通过程序内验收 |
| [C4.6](../src/content/book/topics/c/04/06.mdx#L67) | 标准库，检查两种复合顺序 | 正确次序位移变化 (0, 0, 1)，交换后 (−1, 0, 0)，断言通过 |
| [C5.6](../src/content/book/topics/c/05/06.mdx#L151) | 标准库，左右更新各核一次 | 断言通过，最后两项 0.01951、1.87975 |
| [C6.6](../src/content/book/topics/c/06/06.mdx#L171) | 标准库，逆解、限位与重新投影 | 目标 (0, 100) 两支逆解均能回代，只有第一支满足限位。另能区分越界与完全折回。这里只验证题设模型 |
| [附.3](../src/content/book/appendix/03.mdx#L39) | 与下载的 JSON 同目录 | 依次取出 2.12、3.12、6.10 三道题的题干和分类，没有把答案一起打印 |

### 三个引文旁的独立计算

- **前言与《九章算术》**　用[网页的三行记录](../src/pages/preface.astro#L116)解方程，每捆产量分别为 9.25、4.25、2.75 斗。代回总数为 39、34、26。第一种与第二种相差 5 斗。
- **B3.6 与 PageRank**　给[第四行](../src/content/book/topics/b/03/06.mdx#L42)填入均匀分布，以 15% 的概率均匀跳转，即每个目的页得到 0.0375。按教材权重重算第 1、2、5、7 轮，结果与表中六位小数相符。使用第一轮的页 3 份额便能发现把两种 α 混用的问题。
- **B5.2 与投入产出表**　对[教材矩阵](../src/content/book/topics/b/05/02.mdx#L87)直接求逆，第二列为 $(2/3,16/9)^T$。去除最终需求自身后变为 $(2/3,7/9)^T$。这个算例用于解释口径，没有使用外部统计表做数值拟合。

### B4.6 归一化核对

按[教材参数](../src/content/book/topics/b/04/06.mdx#L46)从第 0 个样本开始，采样率 1,000 Hz，单一正弦频率 50.5 Hz，振幅 1。以真实窗权之和作分母，另用 NumPy 的实数 FFT 复核。只比较计算读数。

| 真实样本数 | 变换长度 | 窗 | 检查频率（Hz） | 复算振幅 |
|---:|---:|---|---|---|
| 1,000 | 1,000 | 矩形 | 50、51 | 0.63968、0.63359 |
| 1,000 | 4,000 | 矩形 | 48、49.5、50.5 | 0.13045、约 0、1 |
| 1,000 | 4,000 | 对称汉恩 | 48、49.5 | 0.02433、0.50075 |
| 2,000 | 2,000 | 矩形 | 50.5 | 1 |

对称汉恩窗权之和为 499.5。换成周期窗或把变换长度代入振幅分母会改变对照值。上表先列五位小数，回查[教材四位数表述](../src/content/book/topics/b/04/06.mdx#L74)应从未舍入结果取整，48 Hz 矩形窗的原值约 0.130449095。

<a id="release"></a>

## 四、发布物与授权记录复查

| 检查对象 | 已核实 | 后续验收 |
|---|---|---|
| [根许可](../LICENSE.md#L3)、[项目说明](../README.md#L232)、[教学布局](../src/layouts/BookLayout.astro#L256) | 286 页带“许可（示例）”，包含前言和全部教学页。独立实验和门户未计入 | 确认适用范围、书名、版本、署名主体、第三方例外，检查各渠道对应的许可入口 |
| [迁移原件](../archive/legacy/original.html)与[爬虫文件](../src/pages/robots.txt.ts#L6) | 旧版源文件和构建物均保留 31 章，且出现在构建目录。构建物为 1,172,010 字节 | 复查交付清单及实际可访问路径，不以站内是否有链接判断文件是否交付 |
| 程序与字体 | 本次安装版本为 Astro 5.18.2、KaTeX 0.16.47、Pagefind 1.6.0、React 与 React DOM 19.3.1。React 文件头保留，20 个 TTF 均另载 OFL 1.1 | 对照上游许可记录和交付清单，区分构建工具、运行时代码、网页字体和嵌入文档的字形。不要把软件包顶层许可直接套到所有字体 |
| 图表及数据 | 核查[前言山水图生成逻辑](../src/pages/preface/landscape/%5Blayer%5D.png.ts#L65)、单车 JSON 和使用它的组件。A6.6 有来源，前言未显示同一引文 | 数值能重建只证明计算链可复查。图表原创、投稿授权和原始数据许可分别登记 |
| 本地导出物 | PDF 提取文本保留单车作者和 CC BY 说明。EPUB 章节保留数据集 DOI。两者未检出全书 BY-NC-SA 标记。题库 CSV 与 JSON 的八项导出字段中也没有全书许可字段 | 离线查看书名、署名、许可证、参考文献和下载附件说明。成品排版与结构缺陷另见[第七轮](reading-review-round-7.md) |

### 推荐交付前检查顺序

1. 用已确认的发布清单比对生产目录，核查迁移原件和公开示例的去向。
2. 分别检查站点许可页、PDF 版权页、EPUB 元数据及题库随附说明是否可以脱离仓库使用。逐项比对第三方通知。
3. 保存本次数据集版本、论文引文、输入校验和及一组预期输出。核实章节、图表、附件入口均能找到来源。
4. 在独立环境复跑 A6 和上述九页示例。针对需要 JS 验证、返回 403 或超时的链接，用普通读者环境再次打开，保留篇名、函数名或其他查找线索。

本轮没有发布、修改或重新授权任何材料。版权审查结论限于可见的声明和交付物，不涵盖作品权属证明、合同审查、司法辖区差异或完整的依赖许可审计。
