# 理解线性代数：空间、变换与计算 · 教材站点

本书由人工智能（AI）撰写。书中的推导和参考答案可能有误，详见[前言中的编写说明](https://imliuda.github.io/linear-algebra/preface/#writing-note)。

本站是从旧版单文件 HTML 拆分出来的 Astro 教材项目。

当前状态：

- **全书 31 章 + 附录已迁移进站点**；
- **全部 31 章都已可访问**。第一章 7 节，其余各章 6 节，每章配有习题和小结。附录另有 4 节查阅材料。
- 核心册分为五篇。点击首页或正文侧栏的篇名，可展开该篇目录。首页、目录和正文从 `src/data/journey.ts` 读取篇名。显示章号按书中顺序排列，链接和进度沿用既有路径（第 2 章在 core/03，第 3 章在 core/02）。
- 交互实验从重画正方形的四个角出发，让读者在同一张方格图上研究可达性、投影、奇异值和误差。三格记录、方格纸、从结果倒推、租车记录四条选读路线收在 `/paths/`。
- `/review/` 是第十四章和专题 A 之间的全书回望。六节共用一个页面，目录、搜索和阅读书签都能定位到其中一节。实验包括概念关系、高差测量、四个基本空间、二阶矩阵和不同场景中的核。
- 初学可从 `/preface/#loss` 的两格照片实验开始。31 章小结各有一道“再想一步”，均可从 `/book/appendix/04/#connections` 进入。学过一遍可先从左右交换推回投影，再用两天的客流表检查能否独立判断哪些信息可以恢复。
- 正文公式统一使用 KaTeX，旧版 MathML/Unicode 公式已清理；
- 侧边栏支持“只看未学习”：完成章节/小节后可用漏斗按钮过滤，状态保存在本地；
- 首页可按册选章，点篇名查看该篇的全部小节。首页主图展示单位圆在线性变换下的像。“开始阅读”进入前言。首页和章节目录共用“继续阅读”，浏览器本地存储 `la-last-page` 只保留最近一条阅读位置。
- 目录顶部和首页导航的调色盘可切换五套主题，默认使用「黑白 · 极简」。五套主题共用同一套排版。极简主题采用白底黑字，实验读数、图中文字和代码也使用灰阶。实验图中用来区分数据的点、线和图例保留颜色。主题和深色模式分别保存在本机浏览器的 `la-palette`、`la-theme` 中。
- `/contents/` 列出篇、章、节、习题与小结，支持按标题和编号筛选。问题选读和课程路线在 `/paths/`。旧书签 `/#outline`、`/#trails` 和 `/#volume-…` 会跳转到对应页面。
- 篇章、顺读顺序和跨章节选读路线在 `src/data/journey.ts`，章与节的基础数据在 `src/data/book.json`，学时路线在 `src/data/outline.json`。

## 教材记号

续写或使用 `$math-textbook` 审校时，参照[符号表](src/content/book/appendix/01.mdx)和[数学记号审查记录](docs/notation-review.md)。正文、题解、实验里的同一对象使用相同记号。

- 矩阵、显式行列向量用 `bmatrix`，增广矩阵和分块表用方括号包住 `array`。行内小矩阵用方括号包住 `smallmatrix`。行列式用 `\det` 或 `vmatrix`，`\binom` 留给组合数。
- 有序数对写成 $(x,y)$，列可简写成 $(x,y)^T$。乘法中标明方向。向量与同名分量并列时用粗体区分，如 $\mathbf x=(x,y)^T$。没有歧义时可写 $x=(x_1,x_2)^T$。
- 元素可写 $a_{ij}=A_{ij}$。分块计算时说明下标指哪一块。切换残差方向时写明定义，并核对导数的符号。

## 环境

- Node.js **20.3+**（在 20.19.2 与 24.12.0 下构建通过）
- npm 9+

```bash
npm install
npm run dev
# http://localhost:4321
```

生产构建与预览：

```bash
npm run build
npm run preview
```

常用命令：

```bash
npm test             # 构建、断链、内容结构、题库和离线转换回归检查
npm run check:offline # 用本次构建结果完整导出并校验 PDF 和 EPUB
npm run check:links  # 只检查 dist/ 内部链接
npm run check:content # 检查章节结构、习题、小结与旧链接残留
npm run check:a11y   # Playwright + axe 全站可访问性检查
npm run check:interactions  # 关键实验交互断言
npm run check:reading # 旧书签、精确搜索、选读路线、焦点和窄屏
npm run check:themes  # 五套主题、深色模式、跨页记忆、实验用色和键盘切换
npm run check:visual # 关键页面/实验的截图回归（--update 更新基线）
npm run build:pdf    # 生成 dist/pdf/textbook.pdf（需本机 Chrome）
npm run build:epub   # 生成 dist/epub/textbook.epub（需 Chrome 和 Python 3）
npm run build:bank   # 导出 dist/exports/question-bank.{json,csv}
npm run clean        # 清理 .astro/ 与 node_modules/.astro/ 内容缓存
node scripts/fill-legacy-map.mjs  # 补齐旧章节锚点（迁移存档工具）
```

`npm run build` 会先构建 Astro（全书包含大量 MDX 与公式，构建进程的 V8 老生代堆上限设为 8 GiB，按需使用），再运行 Pagefind 生成搜索索引。KaTeX 根依赖需与 `rehype-katex` 使用的版本一致（当前 0.16.47），否则上下标 CSS 类名不匹配。

## 项目结构

```text
textbook/
├─ scripts/
│  ├─ migrate-all.mjs      # 全量：旧 HTML -> 30 个新章节页
│  ├─ migrate.mjs          # 单章迁移工具
│  ├─ fill-legacy-map.mjs  # 旧锚点补全
│  └─ check-links.mjs      # 构建后断链检查
├─ public/
│  ├─ favicon.svg
│  ├─ exports/NOTICE.txt   # 随附署名与第三方许可
│  └─ legacy.html         # 旧书签兼容页
├─ archive/legacy/original.html # 仅供本地迁移核对
├─ src/
│  ├─ components/
│  │  ├─ labs/SvdLab.tsx
│  │  ├─ labs/VectorLabs.tsx  # 第 1 章的 3 个实验
│  │  ├─ labs/TwoTrials.tsx       # 前言中重画点 P 的两种规则
│  │  ├─ labs/LinearMapLabs.tsx   # 第 2 章的线性映射
│  │  ├─ labs/SystemLabs.tsx      # 第 3 章的方程组
│  │  ├─ labs/MapInvestigation.tsx # 跨章方格图实验
│  │  ├─ labs/TowerPlanesLab.tsx  # 前言的积木塔与平面相交实验
│  │  ├─ labs/FourReadings.tsx    # 一天四个时段的租车次数
│  │  ├─ labs/FunctionSpaceLabs.tsx # 第 4 章的多项式实验
│  │  ├─ labs/CoordinateLabs.tsx  # 第 5 章的 3 个实验
│  │  ├─ labs/RankLabs.tsx        # 第 6 章的 2 个实验
│  │  ├─ labs/GeometryLabs.tsx    # 第 7、8 章的面积与内积实验
│  │  ├─ ui/Exercise.astro
│  │  └─ ui/OutlineSections.astro
│  ├─ content/book/
│  │  ├─ core/01/          # 7 节正文、习题与小结
│  │  ├─ core/01 ... core/14/
│  │  └─ topics/a|b|c/01 ...
│  ├─ content.config.ts
│  ├─ data/
│  │  ├─ journey.ts        # 五篇核心课程、专题册与选读路线
│  │  ├─ book.json         # 31 章 + 附录导航
│  │  ├─ outline.json      # 1 核心 + 3 专题目录
│  │  └─ legacy-map.json   # 旧锚点 -> 新路由
│  ├─ layouts/BookLayout.astro
│  ├─ pages/
│  │  ├─ index.astro       # 教材静态介绍与阅读入口
│  │  ├─ contents.astro    # 章节目录
│  │  ├─ paths.astro       # 按问题、专业和学时选读
│  │  ├─ search.astro
│  │  └─ book/[...slug].astro
│  └─ styles/global.css
└─ astro.config.mjs
```

## 路由与章节形态

- 核心册：`/book/core/01/` … `/book/core/14/`
- 专题 A：`/book/topics/a/01/` … `/06/`
- 专题 B：`/book/topics/b/01/` … `/05/`
- 专题 C：`/book/topics/c/01/` … `/06/`

31 个教学章节各有章首页、正文、习题和小结。第一章有 7 节，其他教学章节各 6 节。附录有首页及 4 节查阅材料。编号章节与附录合计 285 个页面，含 191 节。前言和全书回望独立编排。章序由 `journey.ts` 指定，节序以 `book.json` 为准。第一章新增的 1.2 使用 `/book/core/01/scale/`，后续各节保留原有网址。请根据 `route` 找到源文件。

## 内容维护

正文已经全部手写完成，`scripts/migrate*.mjs`、`fill-incomplete.mjs` 等只作为旧版迁移过程的存档，不再作为日常维护流程。修改内容后直接运行：

```bash
npm test
```

日常入口：

- 章节正文：`src/content/book/core/` 与 `src/content/book/topics/`
- 交互实验：`src/components/labs/`
- 导航与目录：`src/data/journey.ts`、`src/data/book.json`、`src/data/outline.json`
- 旧书签跳转由 public/legacy.html 负责。src/data/legacy-map.json 仅保留作旧迁移对照。

调整顺序时保持既有页面路径与内容 ID 稳定，同步更新 `journey.ts`、`book.json`、`outline.json` 和正文中的显示编号、先修关系与交叉引用。运行 `npm test` 检查节标题、编号、题号和链接。

## 内容模型

节页/章页 frontmatter 示例：

```yaml
---
title: "奇异值分解的定义与存在性"
chapter: 12
section: 3
chapterLabel: "12"
chapterTitle: "奇异值、伪逆与低秩近似"
part: "核心册"
volume: "核心册"
kind: "section"
objectives: []
prerequisites: []
keywords: []
difficulty: "core"
estimatedMinutes: 20
legacyIds: ["concept-042"]
order: 3
---
```

`kind`：

- `chapter`：整章页；
- `section`：节页；
- `exercises`：习题；
- `summary`：小结。

`chapter` 是全局序号（教学章节 1–31，附录 32）；`chapterLabel` 是显示标签（`01`、`A1`、`B3`、`C6`）。

## 搜索与旧链接

- Pagefind 索引前言、全书回望、章首页、节页和小结，习题通过独立题库查阅；
- 搜索页：`/search/`；
- 旧版锚点：

```text
/legacy.html#ch1     -> /book/core/01/
/legacy.html#ch23    -> /book/topics/a/01/
/legacy.html#l52-s1  -> /book/topics/c/06/01/
```

兼容页 public/legacy.html 内置映射，章号接受 ch1 与 ch01 两种格式。旧节拆分或合并时回到相应主题。仅交付 dist 目录。

## 写作规范（渐进式）

以初学者能独立解释、预测和检验为目标。跨会话继续改稿时，先看[全书改写方案与续写记录](docs/whole-book-rewrite-plan.md)，其中保留了读者反馈、C5 两轮讨论、各章审读起点和实际进度。

- 让标题标出数学对象和推理次序，把提问放到读者有理由产生疑惑的那一步。详见[逐章重写的编辑依据](docs/teaching-rewrite.md)与[三格屏幕试读提纲](docs/three-screen-reading.md)。
- 章首提出读者可以动手尝试的问题。例如，重画正方形时，知道三个角的位置，能否确定第四个角？
- 每个新概念先交代它解决了什么困难。允许先画图、比两种想法、构造反例或从简单数据计算，再给出精确定义与适用条件。
- 推导时标明哪个量已知、哪个量待求，给读者一个能独立核对结果的办法。
- 保留关键证明和适用条件。引入交互时先说明值得观察的变化，再解释现象成立的理由。例如，第 9.3 节先通过正交化找到最近点，再从刚才的计算中读出原列的坐标，最后用上三角回代找回原参数。
- 章末回到开头的问题，改一项条件，看结论是否仍成立。有自然延伸时再引向下章。单独点开某节，也能找到眼前需要的条件和记号。

## 阅读与参考

- `/book/appendix/`：符号表、术语表、习题导出与六条阅读路线；
- 附录“习题导出”页提供全书习题的 CSV 和 JSON 文件，包含题型、难度、答案和可用的提示。增删题目后，校验程序从本次构建的 `dist/exports/question-bank.json` 读取题号和每题的提示标记。
- 搜索支持公式片段（构建时把 KaTeX 的 TeX 源文本注入隐藏节点，供 Pagefind 索引）；
- 先执行 `npm test` 构建并检查网页，再执行 `npm run check:offline`。命令依次生成 PDF 和 EPUB，共用本次构建的网页和 Chrome 生成的静态实验图。两种格式逐题检查答案、提示和题号。PDF 还检查习题定位与书内跳转，EPUB 用 Python 3 标准库复核成品中的题目顺序、公式、资源和链接。Chrome 不在默认位置时设置 `CHROME_PATH`。若有正式站点，构建和导出应使用相同的 `SITE_URL` 和 `SITE_BASE`。
- 实验的初始画面不足以完成任务时，在交互组件旁放一个服务端渲染的 `<template data-offline="实验标题的ID">`。导出时，模板内容替换实验，首个元素继承标题锚点。用 `data-offline-png` 标记要随书打包的站内 PNG。另放的 `<template data-offline="">` 会在原位置展开，适合放延后揭晓的答案。可参考 [A3.3 的逐层对照](src/components/labs/LandscapeBudgetLab.tsx) 和 [C3.6 的预报与核对](src/components/labs/ResidualAuditLab.tsx)。
- 交付前运行 `npm run check:reading` 复查旧书签、两种搜索提交、全节检索、路线和窄屏。运行 `python3 scripts/verify-epub.py dist/epub/textbook.epub` 可独立复查电子书。PDF 按题号抽查答案、公式与书内链接。新版构建会清理 dist，交付前应重新导出。

## 当前限制

1. 目前的自动检查验证内容结构、导航和实验行为。理解效果仍需要初学者试读。
2. 习题导出是 JSON/CSV，尚未提供按章节/难度筛选的在线界面。
3. 视觉回归基线在本地生成。不同操作系统的字体可能产生差异，CI 不比较截图像素。

## 部署

[在线阅读](https://imliuda.github.io/linear-algebra/) · [PDF](https://imliuda.github.io/linear-algebra/pdf/textbook.pdf) · [EPUB](https://imliuda.github.io/linear-algebra/epub/textbook.epub)

推送到 `main` 或提交拉取请求时，[CI and GitHub Pages 工作流](.github/workflows/pages.yml) 安装一次依赖并构建一次。路径、题库、PDF、EPUB、交互及无障碍检查共用这份构建结果。只有 `main` 的推送或手动运行在全部检查通过后才发布 `dist/`。拉取请求只执行检查。可在 Actions → CI and GitHub Pages 手动运行。仓库的 Settings → Pages → Source 需设为 GitHub Actions。无需把 `dist/` 提交到 Git。

本地复查 GitHub Pages 项目路径时，在同一终端执行以下命令。构建会重建 `dist/`，测试需要 Chrome。

```bash
export SITE_URL=https://imliuda.github.io SITE_BASE=/linear-algebra
npm test
node scripts/check-pages.mjs
npm run check:offline
npm run check:interactions
npm run check:a11y
unset SITE_URL SITE_BASE
```

`SITE_URL` 填站点域名（含协议），`SITE_BASE` 填部署子路径。部署到域名根目录时省略 `SITE_BASE`。

### 其他静态托管

静态站点，可部署到 Cloudflare Pages、Vercel、GitHub Pages 或 Netlify。

构建：

```bash
npm run build
```

输出目录：`dist/`。

上线前设置环境变量：

```bash
SITE_URL=https://your-domain.example npm run build
PUBLIC_REPORT_URL=https://github.com/your-org/your-repo/issues/new npm run build
```

- `SITE_URL` 用于 canonical、sitemap 与 `robots.txt`；
- `PUBLIC_REPORT_URL` 用于“发现错误”链接；不设置时回退到 `mailto:`；
- 再确认 `LICENSE.md`、`book.json` 的书名/版本/副标题和页脚信息。

## License

本书正文、习题和自有图表采用 CC BY-NC-SA 4.0，项目代码采用 MIT。第三方材料、数据与字库另见 LICENSE.md 和 public/exports/NOTICE.txt。分发题库时请一并附上 NOTICE.txt。旧版迁移原件不随站点交付。
