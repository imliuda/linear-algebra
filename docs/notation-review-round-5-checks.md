# 第五轮逐章核对与复查方法

[返回第五轮报告](notation-review-round-5.md)　·　基线 `8c10659`　·　显示章号取自[教材目录](../src/data/book.json)

## 一、每章的重点核对位置

页数含章首页、教学节、习题、小结。“引用”计该章各页的正文 Markdown 站内链接出现次数，含本页跳转。下表为每章保留一处具体复查入口，点击节号可定位原文。数字不代表问题数。

| 章 | 页数 | 引用 | 定位 | 重点 | 结论或使用建议 |
|---|---:|---:|---|---|---|
| 1 | 10 | 21 | [1.2](../src/content/book/core/01/scale.mdx#L80) | 求和号的上下界和分量下标 | 此处已介绍求和号。2.1 证明中回指这里是正确的，即便文件名叫 scale。 |
| 2 | 9 | 22 | [2.3](../src/content/book/core/03/03.mdx#L64) | 映射的 T 和上标 T | 文中已区分对有序数对求值和把行转成列。读到 B(x,y) 时需按映射理解。 |
| 3 | 9 | 15 | [3.2](../src/content/book/core/02/02.md#L56) | 增广矩阵 | 竖线左为系数，右为右端。分块矩阵的分隔线另有用途。 |
| 4 | 9 | 15 | [4.4](../src/content/book/core/04/04.mdx#L107) | 拉格朗日插值基 | 这里有函数公式和取值表，4.5 接着讨论基交换。查询构造时优先回到这里。 |
| 5 | 9 | 22 | [5.4](../src/content/book/core/05/04.mdx#L94) | 坐标变换方向 | 两个下标指明起点、终点。换回原基应取逆，不能只凭矩阵尺寸猜方向。 |
| 6 | 9 | 10 | [6.2](../src/content/book/core/06/02.md#L113) | 满列秩、满行秩 | 这里给出定义与单射、满射的对应，建议沿用这两种语序。 |
| 7 | 9 | 4 | [7.4](../src/content/book/core/07/04.mdx#L107) | 经典伴随矩阵 | 代数余子式表还要转置。其用途是行列式与求逆，和 8.4 的伴随分开。 |
| 8 | 9 | 12 | [8.4](../src/content/book/core/08/04.mdx#L189) | 内积下的伴随 | 两端的内积矩阵都会进入公式。可用后面的加权例子检验星号的含义。 |
| 9 | 9 | 21 | [9.4](../src/content/book/core/09/04.mdx#L25) | 最小二乘残差 | 实测减预测。移到 C3 的公式时要连同线性化右端一起看。 |
| 10 | 9 | 24 | [10.5](../src/content/book/core/10/05.mdx#L128) | 列随机矩阵 | 每一列描述起点。跨到 B3.4 后同一条链的转移表要转置。 |
| 11 | 9 | 23 | [11.2](../src/content/book/core/11/02.md#L52) | 共轭转置 | 复内积的第二个变量线性。建议将星号与 H 的等同限定在标准内积下。 |
| 12 | 9 | 41 | [12.3](../src/content/book/core/12/03.mdx#L110) | 左核与左零空间 | 本表从完整分解读出两端的核，建议在这里补上 6.4 的同义称呼。 |
| 13 | 9 | 22 | [13.3](../src/content/book/core/13/03.md#L218) | 长方形矩阵的条件数 | 这里给满列秩情形单独下定义。附录一只列可逆方阵，建议加一个回查入口。 |
| 14 | 9 | 21 | [14.2](../src/content/book/core/14/02.md#L81) | 超定、恰定、欠定 | 按方程数描述形态，能否区分输入另看秩。将“列满秩”与 6.2 的语序对齐。 |
| A1 | 9 | 10 | [A1.4](../src/content/book/topics/a/01/04.mdx#L124) | 完整 QR 与薄 QR | 保留下来的列数决定能否直接读出残差坐标。与 9.3 的正对角约定相容。 |
| A2 | 9 | 7 | [A2.5](../src/content/book/topics/a/02/05.mdx#L35) | 按列向量化 | 从 1 起按列编号。公式中右因子转置和这个约定相关。 |
| A3 | 9 | 9 | [A3.1](../src/content/book/topics/a/03/01.md#L92) | 奇异值与有符号倍率 | 甲乙的第二项异号，负号落在奇异向量，奇异值仍非负。 |
| A4 | 9 | 17 | [A4.3](../src/content/book/topics/a/04/03.md#L82) | 累计解释方差比例 | 分母为总方差，已排除总方差为零的情形。与未中心化矩阵的平方能量比例区分。 |
| A5 | 9 | 11 | [A5.4](../src/content/book/topics/a/05/04.mdx#L59) | 岭参数 | 在正规方程中加 λI，和 9.5 一致。C6.4 改用阻尼量的平方。 |
| A6 | 9 | 18 | [A6.1](../src/content/book/topics/a/06/01.md#L78) | 预报偏差 | 预测减实际，正值表示高估。这里与第九章拟合残差的符号方向不同，已明示。 |
| B1 | 9 | 9 | [B1.1](../src/content/book/topics/b/01/01.md#L41) | 点与位移 | 原点移动后点坐标加同一偏移量，点差不变。适合从 1.1 回读。 |
| B2 | 9 | 12 | [B2.1](../src/content/book/topics/b/02/01.mdx#L116) | 行满秩与基变量 | 与 6.2 的满行秩同义。这里的基矩阵从约束矩阵中选列构成。 |
| B3 | 9 | 23 | [B3.4](../src/content/book/topics/b/03/04.mdx#L57) | 行随机矩阵 | 用第十章的数字比较两张表。第 90 行明确稳态分布也叫平稳分布。 |
| B4 | 9 | 18 | [B4.2](../src/content/book/topics/b/04/02.mdx#L124) | 复内积下的伴随 | 用标准复内积限定星号与 H 的关系，可供 11.2 直接参照。 |
| B5 | 9 | 19 | [B5.4](../src/content/book/topics/b/05/04.mdx#L172) | 能观性矩阵 | 附录二用“可观测”。建议同时列正文检索词，并保留相同输入的前提。 |
| C1 | 9 | 24 | [C1.2](../src/content/book/topics/c/01/02.mdx#L29) | 微分、梯度、方向导数 | 先假定可微。梯度是列向量，微分是把方向送到标量的线性映射。 |
| C2 | 9 | 22 | [C2.1](../src/content/book/topics/c/02/01.mdx#L44) | 雅可比 | 此处直接给出微分与雅可比矩阵的关系，适合作为附录二的查询落点。 |
| C3 | 9 | 24 | [C3.1](../src/content/book/topics/c/03/01.mdx#L90) | 预测的雅可比和残差符号 | 明确对照第九章，J 始终是预测函数的雅可比。既有说明可以保留。 |
| C4 | 9 | 11 | [C4.2](../src/content/book/topics/c/04/02.md#L101) | 旋转矩阵下标 | 从书坐标到房间坐标的矩阵与反向变换互为转置。题组里的 X 另见第四轮。 |
| C5 | 9 | 17 | [C5.3](../src/content/book/topics/c/05/03.mdx#L163) | 六维运动坐标 | 先角分量后线分量。C5.5 的伴随变换与附录一采用相同顺序。 |
| C6 | 9 | 17 | [C6.5](../src/content/book/topics/c/06/05.mdx#L148) | 像素误差 | 当前减目标，因此目标变化率取负反馈。与 C6.3 的待补位移方向相反，原文分别有说明。 |
| 附录 | 5 | 209 | [附录一](../src/content/book/appendix/01.mdx)、[附录二](../src/content/book/appendix/02.mdx) | 符号与术语 | 两页各有 41 处站内链接。附录三的题号引用和附录四的阅读区间另查。 |
| 合计 | 285 | 750 | | | |

## 二、三段编号的正文引用

下面按显示顺序列出在非标题行定位到的三段式小节编号。逐条核对了编号、标题和上下文。这里没有把单纯的节号、章节名以及“上一节”等相对说法合并进来。

| 引用位置 | 要找的小节 | 实际标题 |
|---|---|---|
| [5.3 第 29 行](../src/content/book/core/05/03.mdx#L29) | [5.3.4](../src/content/book/core/05/03.mdx#L126) | 用一组右端同时求逆矩阵的各列 |
| [8.4 第 86 行](../src/content/book/core/08/04.mdx#L86) | [8.4.4](../src/content/book/core/08/04.mdx#L124) | 换坐标与改变内积 |
| [8.6 第 137 行](../src/content/book/core/08/06.md#L137) | [8.4.5](../src/content/book/core/08/04.mdx#L176) | 伴随映射与两端的内积（选读） |
| [10.5 第 95 行](../src/content/book/core/10/05.mdx#L95) | [10.5.1](../src/content/book/core/10/05.mdx#L21) | 初值决定哪些特征方向参与变化 |
| [13.6 第 21 行](../src/content/book/core/13/06.mdx#L21) | [13.6.4](../src/content/book/core/13/06.mdx#L101) | 用残差改进估计并决定何时停止 |
| [A1.5 第 21 行](../src/content/book/topics/a/01/05.md#L21) | [A1.5.4](../src/content/book/topics/a/01/05.md#L102) | 剪切中的非对角项与若尔当块 |
| [A3.4 第 146 行](../src/content/book/topics/a/03/04.mdx#L146) | [A3.4.4](../src/content/book/topics/a/03/04.mdx#L93) | 固定一侧，把另一侧化成岭回归 |
| [A4.1 第 104 行](../src/content/book/topics/a/04/01.md#L104) | [A4.1.5](../src/content/book/topics/a/04/01.md#L131) | 相关系数与方向上的方差 |
| [B3 第 40 行](../src/content/book/topics/b/03/index.mdx#L40) | [B3.3.4](../src/content/book/topics/b/03/03.mdx#L119) | 从一分钟的倍率到瞬时变化率 |
| [C2.6 第 63 行](../src/content/book/topics/c/02/06.mdx#L63) | [C2.6.4](../src/content/book/topics/c/02/06.mdx#L107) | 用原始公式检查，再同时更新 |
| [C5 第 44 行](../src/content/book/topics/c/05/index.mdx#L44) | [C5.4.1](../src/content/book/topics/c/05/04.mdx#L25) | 从折线的和到四分之一圆 |
| [附.4 第 56 行](../src/content/book/appendix/04.mdx#L56) | [11.4.6](../src/content/book/core/11/04.mdx#L177) | 多个正交方向的极值（选读） |

其中 B3 章首允许按轮更新的读者从 B3.3.4 起略过连续时间。该小节正是连续部分起点。附录四引用的 11.4.6 虽在标题中写作“多个正交方向的极值”，正文给出的就是总分上界。这两处均可保留。

## 三、如何复查

本轮把 src、public、scripts、依赖及构建配置复制到临时目录，在副本中执行 `npm test`。项目自带的[链接检查](../scripts/check-links.mjs)核对本地资源与教材锚点，[内容检查](../scripts/check-content.mjs)核对目录、分节和题号。另用下方程序独立读取生成的 HTML，比较源文件与页面中的编号归属，并检查全部本地锚点是否唯一。

**本次结果**　294 个 HTML 文件包含 6,620 次带非空片段的本地链接，共 2,285 个不同的“页面与片段”组合，其中 1,602 个目标在 /book/ 下。未发现缺失的锚点或同页重复的 ID。教材页面的 948 个三段式小节编号、506 道题号都与对应源文件相符。源文中另核对了 49 次习题锚点引用，其中 14 次明确说到末题。以“上一节”或“下一节”为完整链接文字的 30 次引用与目录相邻关系相符。

**复查范围**　代码按本版源文件结构设计。在已完成构建的项目副本根目录，以安装了 lxml 的 Python 3 运行。正文统计从 YAML 头之后开始，保留公式、表格、题干与答案。词频为字面子串出现次数。程序检查编号和落点存在性，链接文字是否准确说明目标内容仍需对读原文。

```python
from pathlib import Path
from collections import Counter
from urllib.parse import unquote, urljoin
from lxml import html
import re, json

dist = Path('dist')
assert dist.is_dir()
pages, heads, questions, references = {}, {}, {}, []
book = json.loads(Path('src/data/book.json').read_text(encoding='utf-8'))
for c in book['chapters']:
    items = [c, *c['sections']]
    if c['label'] != '附':
        items.extend({'route': c['route']+x+'/'} for x in ['exercises','summary'])
    for item in items:
        route = item['route']
        path = Path('src/content/book') / route[6:-1]
        if item is c:
            path = path/'index'
        files = list(path.parent.glob(path.name+'.md*'))
        assert len(files)==1 and route not in pages
        s = files[0].read_text(encoding='utf-8').split('---',2)[2]
        pages[route] = s
        for key in re.findall(r'^(?:##+ |<h[23][^>]*>)([ABC附]?\d*\.\d+\.\d+)\s+',s,re.M):
            assert key not in heads and key.rsplit('.',1)[0]==item['number']
            heads[key] = route
        for k in re.findall(r'<Exercise number="([^"]+)"',s):
            assert k not in questions and k.split('.')[0]==c['label'].lstrip('0')
            questions[k] = route
        for label,href in re.findall(r'\[([^\[\]\n]*)\]\(([^)]+)\)',s):
            if not href.startswith('http'):
                references.append((route,label,href))

alltext = '\n'.join(pages.values())
print('pages, heads, questions, internal references',len(pages),len(heads),len(questions),len(references))
for key in ['左零空间','左核','满列秩','列满秩','满行秩','行满秩','平稳分布','稳态分布',
            r'\begin{pmatrix}',r'\begin{bmatrix}',r'\begin{smallmatrix}',r'\binom']:
    print(key,alltext.count(key),sum(key in s for s in pages.values()))

seen, ids, links, heading_ids, question_ids = set(), {}, [], {}, {}
for file in dist.rglob('*.html'):
    page = '/'+file.relative_to(dist).as_posix().removesuffix('index.html')
    doc = html.fromstring(file.read_bytes(),parser=html.HTMLParser(encoding='utf8'))
    ids[page] = Counter(doc.xpath('//*[@id]/@id'))
    assert all(v==1 for v in ids[page].values()),page
    if page in pages:
        seen.add(page)
        article, = doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," article-body ")]')
        for h in article.xpath('.//h2|.//h3'):
            m = re.match(r'([ABC附]?\d*\.\d+\.\d+)\s+', ''.join(h.itertext()).strip())
            if m:
                assert m[1] not in heading_ids
                heading_ids[m[1]] = page
        for token in article.xpath('.//*[starts-with(@id,"exercise-")]/@id'):
            assert token[9:] not in question_ids
            question_ids[token[9:]] = page
    for raw in doc.xpath('//a[@href]/@href'):
        url = unquote(urljoin('https://local'+page,raw))
        if not url.startswith('https://local/'):
            continue
        to,_,frag = url[len('https://local'):].partition('#')
        if frag:
            links.append((to.split('?')[0],frag))
assert seen==set(pages) and heading_ids==heads and question_ids==questions
for target,key in links:
    assert ids[target][key]==1,(target,key)
print('HTML, anchor links, unique targets',len(ids),len(links),len(set(links)))
print('unique /book/ targets',sum(d.startswith('/book/') for d,k in set(links)))
for route,t,href in references:
    if '#exercise-' in href:
        key=href.split('#exercise-')[1]
        dst=href.split('#')[0] or route
        assert questions[key]==dst
        if '末题' in t or '最后一题' in t or '最后一道题' in t or '最后一道习题' in t:
            assert int(key.split('.')[1])==sum(v==dst for v in questions.values())
    if t in ['上一节','下一节']:
        offset = 1 if t=='下一节' else -1
        assert list(pages)[list(pages).index(route)+offset]==href.split('#')[0]
```
