# 线性代数：从计算到结构 · 教材站点

从旧版单文件 HTML 拆分出来的 Astro 教材项目。

当前状态：

- **全书 31 章 + 附录已迁移进站点**；
- **全部 31 章都已可访问**，每章 6 节 + 习题 + 小结；附录另有 4 节查阅材料；
- **31 章正文已按统一模板重写**：每章 6 节、8–9 道章节习题、小结与自测；
- 已组件化 45 个交互实验插槽（核心第 1–13 章、专题 A1–A5、B1–B4、C1–C6），正文中不再有指向旧版的实验说明；
- 正文公式统一使用 KaTeX，旧版 MathML/Unicode 公式已清理；
- 侧边栏支持“只看未学习”：完成章节/小节后可用漏斗按钮过滤，状态保存在本地；
- 首页包含“1 本核心册 + 3 个专题册”的完整目录（`/#outline`）；
- 全书目录数据在 `src/data/outline.json`，导航数据在 `src/data/book.json`。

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
npm test             # build + 断链 + 内容结构检查
npm run check:links  # 只检查 dist/ 内部链接
npm run check:content# 检查章节结构、习题、小结与旧链接残留
npm run check:a11y   # Playwright + axe 全站可访问性检查
npm run check:interactions  # 关键实验交互断言
npm run check:visual # 关键页面/实验的截图回归（--update 更新基线）
npm run build:pdf    # 生成 dist/pdf/textbook.pdf（需本机 Chrome）
npm run build:epub   # 生成 dist/epub/textbook.epub（需 pandoc）
npm run build:bank   # 导出 dist/exports/question-bank.{json,csv}
npm run clean        # 清理 .astro/ 与 node_modules/.astro/ 内容缓存
node scripts/fill-legacy-map.mjs  # 补齐旧章节锚点（迁移存档工具）
```

`npm run build` 会先构建 Astro，再运行 Pagefind 生成搜索索引。KaTeX 根依赖需与 `rehype-katex` 使用的版本一致（当前 0.16.47），否则上下标 CSS 类名不匹配。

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
│  ├─ legacy.html          # 旧 #anchor 兼容跳转
│  └─ legacy/original.html # 旧版单页原件
├─ src/
│  ├─ components/
│  │  ├─ labs/SvdLab.tsx
│  │  ├─ labs/VectorLabs.tsx  # 第 1 章的 3 个实验
│  │  ├─ labs/SystemLabs.tsx  # 第 2 章的 2 个实验
│  │  ├─ labs/LinearMapLabs.tsx # 第 3 章的 6 个实验
│  │  ├─ labs/FunctionSpaceLabs.tsx # 第 4 章的多项式实验
│  │  ├─ labs/CoordinateLabs.tsx  # 第 5 章的 3 个实验
│  │  ├─ labs/RankLabs.tsx        # 第 6 章的 2 个实验
│  │  ├─ labs/GeometryLabs.tsx    # 第 7、8 章的面积与内积实验
│  │  ├─ ui/Exercise.astro
│  │  └─ ui/OutlineSections.astro
│  ├─ content/book/
│  │  ├─ core/01/          # 精修：6 节 + 习题 + 小结
│  │  ├─ core/01 ... core/14/
│  │  └─ topics/a|b|c/01 ...
│  ├─ content.config.ts
│  ├─ data/
│  │  ├─ book.json         # 31 章 + 附录导航
│  │  ├─ outline.json      # 1 核心 + 3 专题目录
│  │  └─ legacy-map.json   # 旧锚点 -> 新路由
│  ├─ layouts/BookLayout.astro
│  ├─ pages/
│  │  ├─ index.astro       # 首页 + 完整目录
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

全部 31 章与附录现在都是节级页面：

```text
/book/core/01/          + 01/ … 06/ + exercises/ + summary/
/book/core/02/          + 01/ … 06/ + exercises/ + summary/
/book/core/03/          + 01/ … 06/ + exercises/ + summary/
/book/core/04/          + 01/ … 06/ + exercises/ + summary/
/book/core/05/          + 01/ … 06/ + exercises/ + summary/
/book/core/06/ … /11/    + 01/ … 06/ + exercises/ + summary/
/book/core/12/          + 01/ … 06/ + exercises/ + summary/
```

每章都有章首页、6 个节页、习题页和小结页；正文与实验已经统一到当前模板。

## 内容维护

正文已经全部手写完成，`scripts/migrate*.mjs`、`fill-incomplete.mjs` 等只作为旧版迁移过程的存档，不再作为日常维护流程。修改内容后直接运行：

```bash
npm test
```

日常入口：

- 章节正文：`src/content/book/core/` 与 `src/content/book/topics/`
- 交互实验：`src/components/labs/`
- 导航与目录：`src/data/book.json`、`src/data/outline.json`
- 旧锚点映射：`src/data/legacy-map.json` 与 `public/legacy.html`

新增章节时保持每章 6 节、练习题和小结的固定结构，并在 `book.json` / `outline.json` 中登记。

## 内容模型

节页/章页 frontmatter 示例：

```yaml
---
title: "奇异值与奇异向量"
chapter: 12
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

`chapter` 是 1–31 的全局序号；`chapterLabel` 是显示标签（`01`、`A1`、`B3`、`C6`）。

## 搜索与旧链接

- Pagefind 在构建后索引 279 个内容页面；
- 搜索页：`/search/`；
- 旧版锚点：

```text
/legacy.html#ch1     -> /book/core/01/
/legacy.html#ch23    -> /book/topics/a/01/
/legacy.html#l52-s1  -> /book/topics/c/06/
```

映射由 `src/data/legacy-map.json` 和 `public/legacy.html` 提供，目前覆盖 1100 多个旧 id。

## 写作规范（渐进式）

精修章按下面这条线组织，后续润色建议沿用：

1. 章首页第一屏只放具体现象，不先列后面才定义的术语；
2. 先给一个能回答的问题，再给 4–6 步路线；
3. 术语延迟出现，第一次出现先给一句大白话；
4. 每节按“现象 → 尝试 → 失败 → 概念 → 例题 → 检查”推进；
5. 每节结尾留钩子，下一节开头接住；
6. 章末回到开头的现象，形成闭环；
7. “学完你能”写成可观察动作，不写“掌握”“理解”。

## 阅读与参考

- `/book/appendix/`：符号表、术语表、习题导出与六条阅读路线；
- 习题 CSV/JSON 导出入口在附录“习题导出”页：266 道题，含题型、难度和答案；
- 搜索支持公式片段（构建时把 KaTeX 的 TeX 源文本注入隐藏节点，供 Pagefind 索引）；
- `npm run build:pdf` 可生成本地 PDF；`npm run build:epub` 可生成 EPUB（需要 pandoc）。

## 当前限制

1. 核心第 3–5 章已扩写到约 2800 字/节，接近第 8 章；第 11 章仍有更长的推导，可作为后续继续加深的方向。
2. 旧版实验已全部有对应的站内交互或组件；目前有 45 个交互插槽（覆盖核心第 1–13 章、专题 A1–A5、B1–B4、C1–C6），其中少数章节复用同一组件。
3. 习题导出是 JSON/CSV，尚未提供按章节/难度筛选的在线界面。
4. 视觉回归基线在本地生成；不同操作系统字体可能产生差异，CI 只运行构建、内容、交互与 axe 检查。

## 部署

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

内容建议使用 CC BY-NC-SA 4.0，代码建议 MIT；详见 `LICENSE.md`。上线前请确认图表、例题和旧版文字的版权。
