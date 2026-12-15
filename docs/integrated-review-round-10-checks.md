# 第十轮补查与复测记录

[综合结论](integrated-review-round-10.md)　·　[修订与验收清单](integrated-review-round-10-list.md)　｜　基线 `8c10659`

<a id="questions"></a>

## 一、单题出卷新增九个核对点

[附录三](../src/content/book/appendix/03.mdx#L37)给出的程序只打印题干。导出保留整个 Exercise 内的题干，但不会自动取得标签之外的共用条件。将[第四轮的 59 题](exercise-review-round-4-checks.md#L5)与两份新导出对齐，再查题干中的前题引用、章内对照与 C6 前十二题的共同约定，增加以下九题。共 68 题，涉及 19 章，基础 29、综合 26、挑战 13，其中 C6 占 18 题。**这是出卷核对样本，不能据此认定 68 份答案有错，也不能断言其余题都能单发。**

| 新增题 | 独立发题时的影响 | 最少随题提供什么 |
|---|---|---|
| [9.10](../src/content/book/core/09/exercises.mdx#L121) | 自身可完成 QR 拟合，末问还要和 9.4 对照 | 附 9.4 题干，或明确“用正规方程再做一次”，核对两套中间量 |
| [14.3](../src/content/book/core/14/exercises.mdx#L48) | 能猜出 60° 的方向，指定从第 2 题推导却没有第 2 题 | 连同 14.1 的探头次序和 14.2 的 p、b 定义及题干，或改为自行列正规方程 |
| [C4.12](../src/content/book/topics/c/04/exercises.mdx#L123) | 可算四元数，但“与第 7 题核对”依赖第 2 题与页首的符号 | 给 X、Z 的旋转轴和角、右手系与列向量约定，要求和 ZX 的轴角比较 |
| [C4.18](../src/content/book/topics/c/04/exercises.mdx#L177) | 半圈问题自足，末问引用另一组九十度运动 | 附 [C4.6.4](../src/content/book/topics/c/04/06.mdx#L137) 中的运动条件，说明比较的是绕两条不平行轴的有向直角旋转 |
| [C6.3](../src/content/book/topics/c/06/exercises.mdx#L43) | 杆长改变三个目标的可达性和解数 | 肩在原点、两杆各一格、平面内自由转动，同一摆法加整圈不另计 |
| [C6.6](../src/content/book/topics/c/06/exercises.mdx#L67) | “退一格”只能确定末杆长度，肘到肩的距离仍影响方向方程 | 补肩位置、首杆也长一格，方向角从水平向右逆时针量 |
| [C6.9](../src/content/book/topics/c/06/exercises.mdx#L93) | 伸直总长为 2 不能推出两杆等长。参考曲线依赖等长 | 给两根单位杆及相对肘角约定。可取[试读题三](transfer-review-round-9-tasks.md#L35)的初始条件 |
| [C6.10](../src/content/book/topics/c/06/exercises.mdx#L101) | 姿态和可操作度仍不足以给出两条半轴长度 | 补两杆各一格，角速度用弧度，关节速度采用标准欧氏长度 |
| [C6.11](../src/content/book/topics/c/06/exercises.mdx#L109) | “肘下姿态”单独出现，无法唯一复原线性模型 | 给单位杆、(0°,90°)、正向和相对角，或直接给 [C6.2 的肘下雅可比](../src/content/book/topics/c/06/02.mdx#L39) |

**给出卷者的两条规则。** 先核对题目指的是正文、题号还是一组装置。前题只是供比较时，可以把比较动作改写为独立任务。还要判断前置条件是否沿题号继续向前引用，例如 C4.12 → C4.7 → C4.2 → 页首约定。给条件时保留题目要考的推导。

**可复用的题组说明**　取自 [C6 共用约定](../src/content/book/topics/c/06/exercises.mdx#L23)，供抽题时选用。

> 肩固定在原点，两杆在平面内运动。除题中另有说明，两杆各长一格。肩角从水平向右量起，肘角相对第一根杆量取，均以逆时针为正。角速度用弧度计。

C6.4 另给杆长 2 与 1，应优先使用题内条件。C6.11 还要补初始姿态。C4.17–18 应先消除 X 重名，再决定如何复用页首约定。

## 二、为什么只补“总长”或“面积”还不够

**C6.3。** 肘是两个圆的交点，一个圆以肩为心，另一个以目标为心。两杆各长 1 时，目标距离 2、0、2.01 分别对应外切、重合、相离。杆长为 2 与 1 时，可达距离在闭区间 [1,3]，距离 2 和 2.01 都在内部，各有两解，距离 0 不可达。

**C6.9。** 取关节角 $(h,-2h)$，两段杆的绝对方向分别为 $h,-h$。指尖位置为 $((l_1+l_2)\cos h,(l_1-l_2)\sin h)$。两杆总长即便相同，只要不等长，这条曲线一般会产生竖直分量。补上等长条件就能直接使用书中的试探曲线。

**C6.10。** 将[位置雅可比](../src/content/book/topics/c/06/02.mdx#L73)代入肘下姿态，结合[可操作度定义](../src/content/book/topics/c/06/04.mdx#L33)可得

$$
J=\begin{bmatrix}-l_2&-l_2\\ l_1&0\end{bmatrix},\quad
w=|\det J|=l_1l_2,\quad
\operatorname{tr}(JJ^T)=l_1^2+2l_2^2.
$$

两组杆长 (1,1) 和 (1/2,2) 都满足可操作度 1。半轴长度平方的积同为 1，和却分别为 3 和 33/4。只有第一组对应原解的 $(3\pm\sqrt5)/2$。这也可以做成一个考查“面积能否确定形状”的变式。

## 三、复查方法

在含本轮和第四轮文档的项目根目录，使用已构建的题库。下面的 Python 3 代码只读文件，核对样本编号和原版难度，并检查三个反例。各题应附材料仍需读题判断，修订后应按实际导出另做盲测。

```python
import csv, json, math, re
from collections import Counter
from pathlib import Path

old = Path("docs/exercise-review-round-4-checks.md").read_text()
old = set(re.findall(r"\[([A-C]?\d+\.\d+)\]", old.split("## 核对方法")[0]))
new = set("9.10 14.3 C4.12 C4.18 C6.3 C6.6 C6.9 C6.10 C6.11".split())
assert len(old) == 59 and len(new) == 9 and old.isdisjoint(new)
base = Path("dist/exports")
rows = json.loads((base / "question-bank.json").read_text())["items"]
with (base / "question-bank.csv").open(newline="", encoding="utf-8-sig") as f:
    flat = list(csv.DictReader(f))
assert len(rows) == len(flat) == len({q["number"] for q in rows}) == 506
for a, b in zip(rows, flat):
    assert all(str(a.get(k, "")) == v for k, v in b.items())
picked = [q for q in rows if q["number"] in old | new]
assert len(picked) == 68 and len({q["chapter"] for q in picked}) == 19
assert sum(q["chapter"] == "C6" for q in picked) == 18
assert Counter(q["difficulty"] for q in picked) == {1: 29, 2: 26, 3: 13}

def poses(a, b, d):
    if d == 0 and a == b:
        return math.inf
    if d < abs(a-b) or d > a+b:
        return 0
    return 1 if d in (abs(a-b), a+b) else 2

assert [poses(1, 1, d) for d in (2, 0, 2.01)] == [1, math.inf, 0]
assert [poses(2, 1, d) for d in (2, 0, 2.01)] == [2, 0, 2]
h = math.acos(.99)
assert math.isclose(2*math.cos(h), 1.98)
assert (1.5-.5)*math.sin(h) > .14
for a, b, total in [(1, 1, 3), (.5, 2, 33/4)]:
    J = ((-b, -b), (a, 0))
    assert abs(J[0][0]*J[1][1] - J[0][1]*J[1][0]) == 1
    assert sum(x*x for row in J for x in row) == total
print("68 题与三个反例核对通过")
```

## 四、对照当前版本的证据

本轮查阅前九轮主报告及相关附录，按原文和影响重新分级。重新复制工作区的 src、public、scripts、tests、构建配置、清单、锁文件及已安装依赖，在临时目录构建。Node 20.19.2。对照第六至九轮使用的构建副本，src、public、scripts、构建配置与包清单一致。去掉构建生成的 astro-island 的 uid 属性后，两次的 294 份 HTML 分别相同。184 份 _astro 文件及两份题库逐文件相同。故可以沿用同版本的浏览器实测与截图，以下明确区分本轮重跑和前轮取证。

| 对象 | 本轮实际检查 | 证据能支持的判断 |
|---|---|---|
| 构建、链接、内容 | `npm test` 通过。294 份 HTML、1,602 个书内锚点。32 个章级单元含附录，191 节含附录 4 节 | 与 31 个教学章、187 个教学节和 506 道章末题相符。该命令不含交互、PDF 或 EPUB 检查 |
| 数学、习题、记号 | 重跑[第二轮含原始数据的复算](math-review-round-2-checks.md)、[第四轮题库检查](exercise-review-round-4-checks.md#L30)、[第五轮编号与链接复查](notation-review-round-5-checks.md#L66) | 复算通过，31 章各抽一道的检查通过，948 个三段编号、506 道题、6,620 次片段引用与记录一致。反例成功复现仍需改稿 |
| 输入与读数 | 重跑[近零网格枚举](interaction-review-round-6-checks.md#L47)，核对既有逐键输入与退化图形记录 | 排除精确奇异后，596＋32＋16＝644 组会把非零值显示成零。两页共用参数，计一次。手输和画框问题见[实验对照](interaction-review-round-6.md#L23) |
| 项目交互测试 | `npm run check:interactions` 实跑 1162/1167。仅对临时测试副本做下述对照，得到 1167/1167 | 五处失败均由旧文本预期触发。原仓库检查仍会失败。该检查也在 [CI 工作流](../.github/workflows/ci.yml) 中单独执行 |
| EPUB | 重跑 `npm run build:epub` 和[成品检查](reading-review-round-7-checks.md#L170) | 命令退出成功，压缩包完整。32/32 个章文件严格 XML 解析失败，9 处块公式和 7 处行内公式残留源码，671 处链接仍用根路径 |
| PDF | 对第七轮实际生成的 1,433 页 PDF 重新提取第 40 页与末两页文字，并执行 `pdfinfo -url` | 练习 1.1 只见答案摘要，末两页为“页面不存在”，仍有 1,045 条回环链接。全书答案及提示隐藏数量来自[第七轮打印媒体检查](reading-review-round-7-checks.md#L143)，本轮未重新生成 PDF |
| 分发范围 | 新构建仍有 `dist/legacy/original.html`，大小 1,172,010 字节。对照 [LICENSE](../LICENSE.md#L16)、[README](../README.md#L232)、[页脚](../src/layouts/BookLayout.astro#L256)及第八轮留存的数据包说明 | 发布文件与作者确认记录应逐一对应。具体授权现状、线上是否实际开放，无法从仓库判定 |
| 数据与迁移 | 用留存的 hour.csv 重跑[第八轮复算](source-review-round-8-checks.md#L52)及下载脚本，并单独去掉末条再算。重跑[第九轮四路线变式](transfer-review-round-9-checks.md#L88) | 原始文件散列符合第二轮记录，生成的周表 JSON 与仓库相同。去末条后仍能运行，测试 RMSE 从 118.65475 变为 118.67609。四路线数值复算通过 |

**五项失败的对照方法。** 保持同一构建、Chrome、控件操作和其余断言不变。复制[交互脚本](../scripts/check-interactions.mjs#L1630)到隔离项目内，将第 1630 行的两行矩阵预期从 `(2, 1) 和 (s², 2)` 改为 `[2　1] 和 [s²　2]`，保持原来的 s² 数值表达式。第 1635 行标量矩阵也只改相同标点与分隔空格。两次运行都保留四个斜率 1、0.6、0.01、0 及 2I。差异只在这两行。对照脚本没有写回项目。

**沿用证据的范围。** [视觉基准与目标定位](interaction-review-round-6.md#L67)、[窄屏、旧书签和搜索](reading-review-round-7-checks.md)、[外部资料及字体记录](source-review-round-8-checks.md)及[四条路线的浏览器操作](transfer-review-round-9-checks.md#L71)沿用原轮记录。本轮没有逐项重做视觉截图、重新访问全部外站、逐题证明所有答案、使用实体阅读器或收集课堂数据。修订后应按清单重新验收，不能用旧截图判定已修复。
