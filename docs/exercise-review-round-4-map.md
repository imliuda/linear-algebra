# 第四轮逐章核对表

[审查报告](exercise-review-round-4.md)　·　[复算与题库核对](exercise-review-round-4-checks.md)　｜　基线 `8c10659`

按章首页原有顺序列出 142 条目标。右栏是可以收集相关作答证据的章末题号，点击可查看题干和解答。一个目标有时包含多种能力，题号只表示题目涉及该目标中的至少一项。尤其要区分算一个例子、独立证明通式、编写程序和提交报告。各章表后列出一次数值抽查和一条选题或阅卷建议。

## 各章题量与提示

每格按“题数 / 有单独提示的题数”列出。点击章号跳至本章目标。难度按 [Exercise 组件](../src/components/ui/Exercise.astro#L3) 的基础、综合、挑战分组。

| 章 | 章名 | 基础 | 综合 | 挑战 | 合计 |
|---|---|---:|---:|---:|---:|
| [1](#ch-1) | 从一支向量到整个平面 | 6 / 6 | 6 / 6 | 3 / 3 | 15 / 15 |
| [2](#ch-2) | 矩阵与线性映射 | 5 / 0 | 6 / 3 | 1 / 1 | 12 / 4 |
| [3](#ch-3) | 线性方程组与高斯消元 | 5 / 0 | 7 / 4 | 1 / 1 | 13 / 5 |
| [4](#ch-4) | 向量空间与子空间 | 7 / 1 | 4 / 3 | 2 / 2 | 13 / 6 |
| [5](#ch-5) | 坐标、换基与相似 | 6 / 0 | 4 / 1 | 4 / 4 | 14 / 5 |
| [6](#ch-6) | 秩与四个基本子空间 | 6 / 1 | 4 / 0 | 4 / 4 | 14 / 5 |
| [7](#ch-7) | 行列式 | 6 / 0 | 5 / 1 | 3 / 3 | 14 / 4 |
| [8](#ch-8) | 内积、范数与正交 | 6 / 0 | 5 / 2 | 3 / 3 | 14 / 5 |
| [9](#ch-9) | 投影、QR 与最小二乘 | 4 / 0 | 7 / 3 | 4 / 4 | 15 / 7 |
| [10](#ch-10) | 特征值与特征向量 | 6 / 0 | 5 / 0 | 4 / 4 | 15 / 4 |
| [11](#ch-11) | 对称矩阵、二次型与正定 | 3 / 0 | 9 / 3 | 3 / 3 | 15 / 6 |
| [12](#ch-12) | 奇异值、伪逆与低秩近似 | 6 / 2 | 6 / 1 | 4 / 4 | 16 / 7 |
| [13](#ch-13) | 矩阵范数、条件数与数值计算 | 2 / 0 | 10 / 3 | 3 / 3 | 15 / 6 |
| [14](#ch-14) | 综合案例：从测量到决策 | 3 / 0 | 7 / 3 | 6 / 6 | 16 / 9 |
| [A1](#ch-a1) | 矩阵分解的统一视角 | 5 / 0 | 7 / 2 | 4 / 4 | 16 / 6 |
| [A2](#ch-a2) | 结构化矩阵与大规模计算 | 3 / 0 | 9 / 3 | 4 / 4 | 16 / 7 |
| [A3](#ch-a3) | 低秩、压缩与推荐 | 6 / 0 | 6 / 2 | 4 / 4 | 16 / 6 |
| [A4](#ch-a4) | 统计几何与主成分分析 | 6 / 0 | 6 / 1 | 4 / 4 | 16 / 5 |
| [A5](#ch-a5) | 数值稳定性与误差分析 | 6 / 0 | 6 / 1 | 4 / 4 | 16 / 5 |
| [A6](#ch-a6) | 共享单车的周表压缩与小时预测 | 6 / 0 | 5 / 3 | 5 / 5 | 16 / 8 |
| [B1](#ch-b1) | 仿射空间与凸几何 | 4 / 0 | 6 / 0 | 6 / 6 | 16 / 6 |
| [B2](#ch-b2) | 线性规划与对偶 | 7 / 0 | 7 / 1 | 3 / 3 | 17 / 4 |
| [B3](#ch-b3) | 线性动态系统 | 9 / 0 | 6 / 0 | 3 / 3 | 18 / 3 |
| [B4](#ch-b4) | 复数空间、傅里叶与信号 | 8 / 0 | 7 / 3 | 4 / 4 | 19 / 7 |
| [B5](#ch-b5) | 应用：网络流、投入产出、排期、控制 | 6 / 0 | 7 / 1 | 5 / 5 | 18 / 6 |
| [C1](#ch-c1) | 矩阵微分与迹技巧 | 3 / 0 | 11 / 1 | 5 / 5 | 19 / 6 |
| [C2](#ch-c2) | 自动微分与反向传播 | 8 / 0 | 7 / 2 | 5 / 5 | 20 / 7 |
| [C3](#ch-c3) | 非线性最小二乘与优化 | 6 / 0 | 10 / 1 | 4 / 4 | 20 / 5 |
| [C4](#ch-c4) | 三维旋转与 SO(3) | 6 / 0 | 11 / 0 | 3 / 3 | 20 / 3 |
| [C5](#ch-c5) | SE(3)、李群与李代数 | 7 / 0 | 10 / 0 | 3 / 3 | 20 / 3 |
| [C6](#ch-c6) | 机器人运动学、视觉与综合项目 | 8 / 0 | 10 / 0 | 4 / 4 | 22 / 4 |
| 全书 | 31 章 | 175 / 10 | 216 / 54 | 115 / 115 | 506 / 179 |

<a id="ch-1"></a>

## [1　从一支向量到整个平面](../src/content/book/core/01/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能分清纸上的箭头与记录它的数字 | [1.1](../src/content/book/core/01/exercises.mdx#L24)、[1.7](../src/content/book/core/01/exercises.mdx#L99) |
| 能解释为什么用两支箭头描述整个平面，需要同时考虑能否到达和记录是否唯一 | [1.5](../src/content/book/core/01/exercises.mdx#L68)、[1.11](../src/content/book/core/01/exercises.mdx#L153)、[1.12](../src/content/book/core/01/exercises.mdx#L164) |

**抽查 [1.7](../src/content/book/core/01/exercises.mdx#L99)**　换栏后原数重建成 (−14,15)。

从 1.5 的零组合过渡到 1.11 的两次设计，要求指出哪次改动保证唯一。

<a id="ch-2"></a>

## [2　矩阵与线性映射](../src/content/book/core/03/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能判断一个映射是不是线性映射 | [2.1](../src/content/book/core/03/exercises.mdx#L26)、[2.12](../src/content/book/core/03/exercises.mdx#L183) |
| 能说出核、像、单射与满射的含义 | [2.2](../src/content/book/core/03/exercises.mdx#L38)、[2.11](../src/content/book/core/03/exercises.mdx#L169) |
| 能把线性映射写成矩阵，并读出每一列 | [2.3](../src/content/book/core/03/exercises.mdx#L48) |
| 能用矩阵乘法表示映射的复合 | [2.5](../src/content/book/core/03/exercises.mdx#L90)、[2.6](../src/content/book/core/03/exercises.mdx#L109) |
| 能解释左乘、右乘、转置与外积各自在做什么 | [2.7](../src/content/book/core/03/exercises.mdx#L119)、[2.8](../src/content/book/core/03/exercises.mdx#L130) |

**抽查 [2.3](../src/content/book/core/03/exercises.mdx#L48)**　两组输入坐标得到同一输出 (1,7)。

2.12 让学生自己造出能骗过测试的非线性规则，适合检验反例能力。

<a id="ch-3"></a>

## [3　线性方程组与高斯消元](../src/content/book/core/02/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能把一个实际问题写成一元或多元线性方程组 | [3.12](../src/content/book/core/02/exercises.mdx#L176) |
| 能用增广矩阵和初等行变换化简方程组 | [3.1](../src/content/book/core/02/exercises.mdx#L26)、[3.2](../src/content/book/core/02/exercises.mdx#L40) |
| 能判断方程组无解、唯一解还是无穷多解 | [3.8](../src/content/book/core/02/exercises.mdx#L132)、[3.9](../src/content/book/core/02/exercises.mdx#L140) |
| 能用同一组行变换处理多组右端 | [3.6](../src/content/book/core/02/exercises.mdx#L100) |

**抽查 [3.6](../src/content/book/core/02/exercises.mdx#L100)**　两列解分别为 (1,2) 与 (2,1)。

先用 3.6 检查行操作，再用 3.12 区分新增条件与重复记录。

<a id="ch-4"></a>

## [4　向量空间与子空间](../src/content/book/core/04/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能说明函数、多项式、矩阵也能做加法和数乘 | [4.1](../src/content/book/core/04/exercises.mdx#L24)、[4.10](../src/content/book/core/04/exercises.mdx#L124) |
| 能用运算规则解释哪些结论可在函数、矩阵和箭头之间迁移 | [4.8](../src/content/book/core/04/exercises.mdx#L98)、[4.13](../src/content/book/core/04/exercises.mdx#L164) |
| 能用“对线性组合封闭”判断子空间 | [4.2](../src/content/book/core/04/exercises.mdx#L36)、[4.3](../src/content/book/core/04/exercises.mdx#L44)、[4.4](../src/content/book/core/04/exercises.mdx#L52) |
| 能说明基、维数与基交换引理 | [4.5](../src/content/book/core/04/exercises.mdx#L66) |
| 能计算子空间的和、交与直和 | [4.6](../src/content/book/core/04/exercises.mdx#L80)、[4.7](../src/content/book/core/04/exercises.mdx#L88)、[4.10](../src/content/book/core/04/exercises.mdx#L124) |

**抽查 [4.10](../src/content/book/core/04/exercises.mdx#L124)**　零迹基追加 I 秩为 4，追加 E₁₂ 仍为 3。

4.5 要解释可换掉哪些基向量。4.10 换成矩阵并要求说明所有解，跨度合理。

<a id="ch-5"></a>

## [5　坐标、换基与相似](../src/content/book/core/05/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能根据读数的接收方和要做的运算选择一组基 | [5.11](../src/content/book/core/05/exercises.mdx#L155)、[5.12](../src/content/book/core/05/exercises.mdx#L163) |
| 能说清坐标依赖有序基 | [5.1](../src/content/book/core/05/exercises.mdx#L26)、[5.5](../src/content/book/core/05/exercises.mdx#L74) |
| 能区分主动变换与被动换基 | [5.2](../src/content/book/core/05/exercises.mdx#L34) |
| 能判断矩阵是否可逆，并解释信息损失 | [5.3](../src/content/book/core/05/exercises.mdx#L44)、[5.4](../src/content/book/core/05/exercises.mdx#L64)、[5.10](../src/content/book/core/05/exercises.mdx#L147) |
| 能用基矩阵和换基公式转换坐标 | [5.5](../src/content/book/core/05/exercises.mdx#L74)、[5.9](../src/content/book/core/05/exercises.mdx#L128) |
| 能用两套坐标验证相似矩阵描述同一个变换 | [5.9](../src/content/book/core/05/exercises.mdx#L128)、[5.14](../src/content/book/core/05/exercises.mdx#L192) |

**抽查 [5.13](../src/content/book/core/05/exercises.mdx#L179)**　从第二、四段的 8 和 0 恢复系数 (4,4)。

5.9 与 5.14 可比较换基矩阵方向，要求先写每一列的意义。

<a id="ch-6"></a>

## [6　秩与四个基本子空间](../src/content/book/core/06/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能用主元数计算矩阵的秩，并解释秩的含义 | [6.1](../src/content/book/core/06/exercises.mdx#L24)、[6.5](../src/content/book/core/06/exercises.mdx#L106) |
| 能用秩－零度定理由秩推出零空间维数 | [6.2](../src/content/book/core/06/exercises.mdx#L48)、[6.9](../src/content/book/core/06/exercises.mdx#L189) |
| 能写出 Ax=b 的通解并判断解的数量 | [6.3](../src/content/book/core/06/exercises.mdx#L56)、[6.9](../src/content/book/core/06/exercises.mdx#L189) |
| 能找出四个基本子空间及其维数 | [6.4](../src/content/book/core/06/exercises.mdx#L85)、[6.13](../src/content/book/core/06/exercises.mdx#L247) |
| 能构造秩分解，判断两个矩阵是否等价 | [6.5](../src/content/book/core/06/exercises.mdx#L106)、[6.6](../src/content/book/core/06/exercises.mdx#L131) |
| 能根据核的基选择足以区分输入的补充测量 | [6.10](../src/content/book/core/06/exercises.mdx#L213)、[6.12](../src/content/book/core/06/exercises.mdx#L231)、[6.14](../src/content/book/core/06/exercises.mdx#L258) |

**抽查 [6.9](../src/content/book/core/06/exercises.mdx#L189)**　特解给出 (2,3,3)，两支自由方向都映到零。

6.9 的答案同时核对输入自由度和输出约束数，适合作为完整解的示范。

<a id="ch-7"></a>

## [7　行列式](../src/content/book/core/07/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能把行列式解释为有向面积或体积的倍率 | [7.1](../src/content/book/core/07/exercises.mdx#L24)、[7.11](../src/content/book/core/07/exercises.mdx#L144) |
| 能用定义、余子式与消元计算行列式 | [7.3](../src/content/book/core/07/exercises.mdx#L42)、[7.4](../src/content/book/core/07/exercises.mdx#L65)、[7.13](../src/content/book/core/07/exercises.mdx#L168) |
| 能用行列式判断可逆并写出伴随矩阵 | [7.5](../src/content/book/core/07/exercises.mdx#L83)、[7.8](../src/content/book/core/07/exercises.mdx#L109)、[7.10](../src/content/book/core/07/exercises.mdx#L136) |
| 能使用克莱姆法则并计算分块三角矩阵的行列式 | [7.6](../src/content/book/core/07/exercises.mdx#L91)、[7.7](../src/content/book/core/07/exercises.mdx#L101)、[7.9](../src/content/book/core/07/exercises.mdx#L126) |
| 能读懂 A(t) 的行列式随参数变化的图像 | [7.8](../src/content/book/core/07/exercises.mdx#L109) |

**抽查 [7.11](../src/content/book/core/07/exercises.mdx#L144)**　有向面积倍率为 −2。

7.8 检查两个参数值，可再让学生在图上标出所有退化点与翻向区间。

<a id="ch-8"></a>

## [8　内积、范数与正交](../src/content/book/core/08/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能用内积计算长度、距离与夹角 | [8.1](../src/content/book/core/08/exercises.mdx#L24)、[8.2](../src/content/book/core/08/exercises.mdx#L36) |
| 能证明并使用柯西–施瓦茨不等式 | [8.2](../src/content/book/core/08/exercises.mdx#L36)、[8.11](../src/content/book/core/08/exercises.mdx#L194) |
| 能比较 1、2、∞ 范数并判断范数公理 | [8.3](../src/content/book/core/08/exercises.mdx#L50)、[8.12](../src/content/book/core/08/exercises.mdx#L207)、[8.14](../src/content/book/core/08/exercises.mdx#L231) |
| 能用格拉姆矩阵在非正交基下计算内积 | [8.4](../src/content/book/core/08/exercises.mdx#L64)、[8.9](../src/content/book/core/08/exercises.mdx#L170) |
| 能构造正交基并解释四个基本子空间的正交关系 | [8.5](../src/content/book/core/08/exercises.mdx#L75)、[8.7](../src/content/book/core/08/exercises.mdx#L121)、[8.8](../src/content/book/core/08/exercises.mdx#L160)、[8.13](../src/content/book/core/08/exercises.mdx#L218) |

**抽查 [8.14](../src/content/book/core/08/exercises.mdx#L231)**　加权最优调整量为 13/5。

8.2、8.3 主要测计算。建议另检查不等式证明与范数公理，见报告。

<a id="ch-9"></a>

## [9　投影、QR 与最小二乘](../src/content/book/core/09/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能求出向量到直线或子空间的正交投影 | [9.1](../src/content/book/core/09/exercises.mdx#L24)、[9.13](../src/content/book/core/09/exercises.mdx#L197) |
| 能写出投影矩阵并解释它的幂等与对称 | [9.2](../src/content/book/core/09/exercises.mdx#L32)、[9.7](../src/content/book/core/09/exercises.mdx#L89) |
| 能用格拉姆–施密特构造正交基并写出薄 QR | [9.3](../src/content/book/core/09/exercises.mdx#L44)、[9.10](../src/content/book/core/09/exercises.mdx#L121) |
| 能用正规方程和 QR 解最小二乘 | [9.4](../src/content/book/core/09/exercises.mdx#L62)、[9.10](../src/content/book/core/09/exercises.mdx#L121) |
| 能比较加权与正则化的效果，并用读数扰动检查拟合 | [9.6](../src/content/book/core/09/exercises.mdx#L78)、[9.8](../src/content/book/core/09/exercises.mdx#L99)、[9.15](../src/content/book/core/09/exercises.mdx#L230) |

**抽查 [9.10](../src/content/book/core/09/exercises.mdx#L121)**　拟合参数均为 7/3。

9.4 与 9.10 要求用不同方法核对同一组数据，适合查出算法执行错误。

<a id="ch-10"></a>

## [10　特征值与特征向量](../src/content/book/core/10/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能判断一个非零向量是否为特征向量 | [10.9](../src/content/book/core/10/exercises.mdx#L103)、[10.11](../src/content/book/core/10/exercises.mdx#L127) |
| 能求特征多项式、特征值与特征空间 | [10.1](../src/content/book/core/10/exercises.mdx#L24)、[10.2](../src/content/book/core/10/exercises.mdx#L32) |
| 能判断矩阵是否可对角化并写出分解 | [10.2](../src/content/book/core/10/exercises.mdx#L32)、[10.3](../src/content/book/core/10/exercises.mdx#L42) |
| 能用二阶反例解释对角化为什么会失败 | [10.5](../src/content/book/core/10/exercises.mdx#L67)、[10.12](../src/content/book/core/10/exercises.mdx#L138) |
| 能用特征值分析差分方程、稳定性与 PageRank | [10.7](../src/content/book/core/10/exercises.mdx#L87)、[10.8](../src/content/book/core/10/exercises.mdx#L95)、[10.10](../src/content/book/core/10/exercises.mdx#L111)、[10.11](../src/content/book/core/10/exercises.mdx#L127) |

**抽查 [10.11](../src/content/book/core/10/exercises.mdx#L127)**　从三次记录恢复变换，预报 (1025,682)。

10.11 提示直接给出两种组合，独立构造时应先留出尝试机会。

<a id="ch-11"></a>

## [11　对称矩阵、二次型与正定](../src/content/book/core/11/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能解释实对称矩阵为什么总有一整组正交特征方向 | [11.2](../src/content/book/core/11/exercises.mdx#L32)、[11.9](../src/content/book/core/11/exercises.mdx#L107) |
| 能判断一个二次型在哪些方向上取正、取负、取零 | [11.6](../src/content/book/core/11/exercises.mdx#L75)、[11.8](../src/content/book/core/11/exercises.mdx#L97)、[11.13](../src/content/book/core/11/exercises.mdx#L147) |
| 能用特征值、顺序主子式和合同变换判断正定性 | [11.5](../src/content/book/core/11/exercises.mdx#L67)、[11.7](../src/content/book/core/11/exercises.mdx#L89)、[11.13](../src/content/book/core/11/exercises.mdx#L147) |
| 能写出并读懂乔莱斯基与 LDLᵀ 分解 | [11.5](../src/content/book/core/11/exercises.mdx#L67)、[11.7](../src/content/book/core/11/exercises.mdx#L89)、[11.15](../src/content/book/core/11/exercises.mdx#L171) |
| 能用 A(t) 把谱定理、二次型和正定性串起来 | [11.6](../src/content/book/core/11/exercises.mdx#L75)、[11.11](../src/content/book/core/11/exercises.mdx#L123) |

**抽查 [11.13](../src/content/book/core/11/exercises.mdx#L147)**　反例特征值为 −1、0、3。

11.6 只给定一个参数值。可由它追问一般 t 的瑞利商下界和正定区间。

<a id="ch-12"></a>

## [12　奇异值、伪逆与低秩近似](../src/content/book/core/12/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能看出一个矩阵把哪些方向拉长、哪些方向压扁 | [12.2](../src/content/book/core/12/exercises.mdx#L31)、[12.5](../src/content/book/core/12/exercises.mdx#L73)、[12.10](../src/content/book/core/12/exercises.mdx#L144) |
| 能把矩阵拆成两组正交方向和一组缩放倍数 | [12.2](../src/content/book/core/12/exercises.mdx#L31)、[12.6](../src/content/book/core/12/exercises.mdx#L85) |
| 能在方程无解或多解时，选出一个合理的答案 | [12.7](../src/content/book/core/12/exercises.mdx#L105)、[12.11](../src/content/book/core/12/exercises.mdx#L152)、[12.14](../src/content/book/core/12/exercises.mdx#L179) |
| 能解释为什么丢掉小方向可以做压缩和降维 | [12.3](../src/content/book/core/12/exercises.mdx#L39)、[12.8](../src/content/book/core/12/exercises.mdx#L115)、[12.15](../src/content/book/core/12/exercises.mdx#L200)、[12.16](../src/content/book/core/12/exercises.mdx#L213) |

**抽查 [12.11](../src/content/book/core/12/exercises.mdx#L152)**　最短输入为 (3,4,3)。

12.11 能检出把两个正奇异值误认为三列无关的错误，12.16 检验最优性与唯一性的区别。

<a id="ch-13"></a>

## [13　矩阵范数、条件数与数值计算](../src/content/book/core/13/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能区分“存在唯一解”与“数值上算得准” | [13.3](../src/content/book/core/13/exercises.mdx#L48)、[13.6](../src/content/book/core/13/exercises.mdx#L91) |
| 能计算常用的矩阵范数与条件数 | [13.2](../src/content/book/core/13/exercises.mdx#L38)、[13.3](../src/content/book/core/13/exercises.mdx#L48) |
| 能估计右端扰动对解的相对影响 | [13.9](../src/content/book/core/13/exercises.mdx#L131)、[13.15](../src/content/book/core/13/exercises.mdx#L209) |
| 能用截断奇异值分解或岭正则化抑制小奇异方向上的噪声 | [13.4](../src/content/book/core/13/exercises.mdx#L58)、[13.13](../src/content/book/core/13/exercises.mdx#L176) |
| 能说明主元选择、稀疏存储与迭代法各自解决什么问题 | [13.5](../src/content/book/core/13/exercises.mdx#L74)、[13.7](../src/content/book/core/13/exercises.mdx#L101)、[13.8](../src/content/book/core/13/exercises.mdx#L119)、[13.14](../src/content/book/core/13/exercises.mdx#L193) |

**抽查 [13.11](../src/content/book/core/13/exercises.mdx#L150)**　最低流量为 16/11，计时误差须小于 1/300 分钟。

13.9 和 13.15 都区分没有保证与已经失败，宜要求给出判断依据。

<a id="ch-14"></a>

## [14　综合案例：从测量到决策](../src/content/book/core/14/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能从一个真实测量任务中分出状态、测量与参数 | [14.1](../src/content/book/core/14/exercises.mdx#L25)、[14.9](../src/content/book/core/14/exercises.mdx#L114) |
| 能用最小二乘、伪逆和消元求出估计 | [14.2](../src/content/book/core/14/exercises.mdx#L36)、[14.3](../src/content/book/core/14/exercises.mdx#L48)、[14.4](../src/content/book/core/14/exercises.mdx#L63) |
| 能用残差、条件数与误差预算检查结果 | [14.6](../src/content/book/core/14/exercises.mdx#L88)、[14.10](../src/content/book/core/14/exercises.mdx#L126)、[14.11](../src/content/book/core/14/exercises.mdx#L140)、[14.12](../src/content/book/core/14/exercises.mdx#L148) |
| 能在探头组合、正则化与稳健估计之间做取舍 | [14.5](../src/content/book/core/14/exercises.mdx#L75)、[14.6](../src/content/book/core/14/exercises.mdx#L88)、[14.7](../src/content/book/core/14/exercises.mdx#L96) |
| 能把数据、模型、验证和决策写成一页报告 | [14.10](../src/content/book/core/14/exercises.mdx#L126) |

**抽查 [14.10](../src/content/book/core/14/exercises.mdx#L126)**　三路估计为 (4.95,2.15) 毫米。

14.10 的两种方案都复测，给分时单列证据是否变弱，不宜只看动作。

<a id="ch-a1"></a>

## [A1　矩阵分解的统一视角](../src/content/book/topics/a/01/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能由同一组数据推导 LU、LDLᵀ、乔莱斯基与 QR 之间的联系 | [A1.2](../src/content/book/topics/a/01/exercises.mdx#L38)、[A1.3](../src/content/book/topics/a/01/exercises.mdx#L50)、[A1.11](../src/content/book/topics/a/01/exercises.mdx#L135) |
| 能构造反射和旋转，解释正交消元对残差和数值误差的作用 | [A1.4](../src/content/book/topics/a/01/exercises.mdx#L58)、[A1.13](../src/content/book/topics/a/01/exercises.mdx#L172) |
| 能区分舒尔、若尔当、极分解与奇异值分解所用的基 | [A1.5](../src/content/book/topics/a/01/exercises.mdx#L68)、[A1.6](../src/content/book/topics/a/01/exercises.mdx#L76)、[A1.15](../src/content/book/topics/a/01/exercises.mdx#L199) |
| 能按所求的量、数据精度和规模选择并检查分解 | [A1.7](../src/content/book/topics/a/01/exercises.mdx#L84)、[A1.8](../src/content/book/topics/a/01/exercises.mdx#L96)、[A1.9](../src/content/book/topics/a/01/exercises.mdx#L106) |

**抽查 [A1.9](../src/content/book/topics/a/01/exercises.mdx#L106)**　最小二乘解为 (11.01,−9)。

A1.2 可复习 13.5，A1.10 则追问中途换行。反射构造可直接沿用正文任务。

<a id="ch-a2"></a>

## [A2　结构化矩阵与大规模计算](../src/content/book/topics/a/02/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能由热平衡方程推导稀疏结构并证明解的唯一性 | [A2.10](../src/content/book/topics/a/02/exercises.mdx#L112)、[A2.16](../src/content/book/topics/a/02/exercises.mdx#L178) |
| 能估算稀疏存储、矩阵向量乘和消元填充的代价 | [A2.1](../src/content/book/topics/a/02/exercises.mdx#L25)、[A2.2](../src/content/book/topics/a/02/exercises.mdx#L33)、[A2.4](../src/content/book/topics/a/02/exercises.mdx#L53)、[A2.9](../src/content/book/topics/a/02/exercises.mdx#L100) |
| 能用克雷洛夫子空间解释共轭梯度和预条件 | [A2.5](../src/content/book/topics/a/02/exercises.mdx#L66)、[A2.6](../src/content/book/topics/a/02/exercises.mdx#L74)、[A2.13](../src/content/book/topics/a/02/exercises.mdx#L148) |
| 能用克罗内克积和向量化写出隐式网格运算 | [A2.7](../src/content/book/topics/a/02/exercises.mdx#L82) |
| 能为百万点温度问题给出逐点求解误差保证 | [A2.11](../src/content/book/topics/a/02/exercises.mdx#L121)、[A2.12](../src/content/book/topics/a/02/exercises.mdx#L137)、[A2.14](../src/content/book/topics/a/02/exercises.mdx#L159) |

**抽查 [A2.6](../src/content/book/topics/a/02/exercises.mdx#L74)**　第一步残差为 (96,−24)/65。

A2.7 检查向量化尺寸。若要考查网格实现，再要求把一格非零输入放回网格。

<a id="ch-a3"></a>

## [A3　低秩、压缩与推荐](../src/content/book/topics/a/03/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能用外积描述图样、预测与线性改动的秩限制 | [A3.5](../src/content/book/topics/a/03/exercises.mdx#L61)、[A3.10](../src/content/book/topics/a/03/exercises.mdx#L105)、[A3.14](../src/content/book/topics/a/03/exercises.mdx#L145) |
| 能证明截断奇异值分解的两种最优性并区分其唯一性 | [A3.1](../src/content/book/topics/a/03/exercises.mdx#L24)、[A3.3](../src/content/book/topics/a/03/exercises.mdx#L40) |
| 能把图像误差、辨认要求和实际字节预算放在一起比较 | [A3.4](../src/content/book/topics/a/03/exercises.mdx#L51)、[A3.8](../src/content/book/topics/a/03/exercises.mdx#L85)、[A3.11](../src/content/book/topics/a/03/exercises.mdx#L118) |
| 能判断观测是否足以补全评分，完成一次交替最小二乘更新 | [A3.9](../src/content/book/topics/a/03/exercises.mdx#L97)、[A3.13](../src/content/book/topics/a/03/exercises.mdx#L137) |
| 能说明 LoRA 的表达能力、初始更新与参数开销 | [A3.7](../src/content/book/topics/a/03/exercises.mdx#L77)、[A3.10](../src/content/book/topics/a/03/exercises.mdx#L105)、[A3.15](../src/content/book/topics/a/03/exercises.mdx#L156) |

**抽查 [A3.11](../src/content/book/topics/a/03/exercises.mdx#L118)**　用章首甲图，读取量 20，去灰底误差 200，最佳秩一误差 20。

A3.11 需带上原图。A3.1 适合衔接 12.16，再由 A3.3 推广误差界。

<a id="ch-a4"></a>

## [A4　统计几何与主成分分析](../src/content/book/topics/a/04/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 能把一组数据中心化，并写出协方差矩阵及其对角、非对角含义 | [A4.1](../src/content/book/topics/a/04/exercises.mdx#L25)、[A4.12](../src/content/book/topics/a/04/exercises.mdx#L116) |
| 能用特征值或瑞利商找出最大方差方向，并说明主成分为什么正交 | [A4.2](../src/content/book/topics/a/04/exercises.mdx#L33)、[A4.9](../src/content/book/topics/a/04/exercises.mdx#L89) |
| 能计算主成分得分、解释方差比例与重构误差，按任务选择保留维数 | [A4.3](../src/content/book/topics/a/04/exercises.mdx#L41)、[A4.4](../src/content/book/topics/a/04/exercises.mdx#L49)、[A4.13](../src/content/book/topics/a/04/exercises.mdx#L127) |
| 能用白化把马氏距离变成欧氏距离，并读懂协方差椭圆的轴 | [A4.5](../src/content/book/topics/a/04/exercises.mdx#L57)、[A4.6](../src/content/book/topics/a/04/exercises.mdx#L65)、[A4.14](../src/content/book/topics/a/04/exercises.mdx#L135) |
| 能区分“方差大”和“任务重要”，用得分与残差两类指标做异常检测 | [A4.7](../src/content/book/topics/a/04/exercises.mdx#L73)、[A4.8](../src/content/book/topics/a/04/exercises.mdx#L81)、[A4.16](../src/content/book/topics/a/04/exercises.mdx#L157) |

**抽查 [A4.7](../src/content/book/topics/a/04/exercises.mdx#L73)**　样例第一主成分解释方差比例为 100/101。

抽取 A4.2 至 A4.4 时附上第 1 题的三对观测，避免误用正文的四行巡检表。

<a id="ch-a5"></a>

## [A5　数值稳定性与误差分析](../src/content/book/topics/a/05/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 追踪一项差别在测量、显示与计算中如何丢失 | [A5.13](../src/content/book/topics/a/05/exercises.mdx#L124) |
| 用范数和条件数估计误差，并判断界能否达到 | [A5.2](../src/content/book/topics/a/05/exercises.mdx#L33)、[A5.4](../src/content/book/topics/a/05/exercises.mdx#L49)、[A5.12](../src/content/book/topics/a/05/exercises.mdx#L116) |
| 比较直接反演、岭估计和截断反演的代价 | [A5.7](../src/content/book/topics/a/05/exercises.mdx#L73)、[A5.11](../src/content/book/topics/a/05/exercises.mdx#L105)、[A5.15](../src/content/book/topics/a/05/exercises.mdx#L146) |
| 用后向误差核对计算质量，为探头反演建立误差预算 | [A5.9](../src/content/book/topics/a/05/exercises.mdx#L89)、[A5.14](../src/content/book/topics/a/05/exercises.mdx#L135)、[A5.16](../src/content/book/topics/a/05/exercises.mdx#L157) |

**抽查 [A5.12](../src/content/book/topics/a/05/exercises.mdx#L116)**　两次位移误差为 (−0.1,0.1) 和 (0.0001,0)。

A5.13 是挑战题，初学者可先只算直接相减，再回到等价改写。

<a id="ch-a6"></a>

## [A6　共享单车的周表压缩与小时预测](../src/content/book/topics/a/06/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 以报数时刻为界，区分可用信息与事后记录 | [A6.2](../src/content/book/topics/a/06/exercises.mdx#L33)、[A6.7](../src/content/book/topics/a/06/exercises.mdx#L73) |
| 从最小二乘投影推导时段均值和年份差额 | [A6.6](../src/content/book/topics/a/06/exercises.mdx#L65)、[A6.13](../src/content/book/topics/a/06/exercises.mdx#L133)、[A6.14](../src/content/book/topics/a/06/exercises.mdx#L144) |
| 用同一张周表比较截断重构、主成分分析与预测 | [A6.4](../src/content/book/topics/a/06/exercises.mdx#L49)、[A6.10](../src/content/book/topics/a/06/exercises.mdx#L103)、[A6.11](../src/content/book/topics/a/06/exercises.mdx#L111) |
| 复算留出时段的误差，说明日历模型能区分哪些样本 | [A6.8](../src/content/book/topics/a/06/exercises.mdx#L84)、[A6.9](../src/content/book/topics/a/06/exercises.mdx#L95)、[A6.15](../src/content/book/topics/a/06/exercises.mdx#L155) |

**抽查 [A6.14](../src/content/book/topics/a/06/exercises.mdx#L144)**　共同年份差额 4.5，甲格新年份预测 8。

A6.9 可核对复算约定，真正复现测试误差还应收取 A6.6 的运行记录。

<a id="ch-b1"></a>

## [B1　仿射空间与凸几何](../src/content/book/topics/b/01/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 从地图换原点分辨点与位移的组合规则 | [B1.1](../src/content/book/topics/b/01/exercises.mdx#L24)、[B1.2](../src/content/book/topics/b/01/exercises.mdx#L32) |
| 从权重和不等式两方面刻画可行区域 | [B1.3](../src/content/book/topics/b/01/exercises.mdx#L40)、[B1.9](../src/content/book/topics/b/01/exercises.mdx#L88)、[B1.14](../src/content/book/topics/b/01/exercises.mdx#L137) |
| 用最近点找出分离方向，解释收益的最优边界 | [B1.6](../src/content/book/topics/b/01/exercises.mdx#L64)、[B1.7](../src/content/book/topics/b/01/exercises.mdx#L72)、[B1.8](../src/content/book/topics/b/01/exercises.mdx#L80)、[B1.15](../src/content/book/topics/b/01/exercises.mdx#L148) |

**抽查 [B1.9](../src/content/book/topics/b/01/exercises.mdx#L88)**　甲订单权重为 1/4、5/12、1/3。

B1.9 将可行性、排除证据和最优集合放在一题中，阅卷时分别给分。

<a id="ch-b2"></a>

## [B2　线性规划与对偶](../src/content/book/topics/b/02/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 从资源用量表建立线性规划，说明顶点与基的关系 | [B2.1](../src/content/book/topics/b/02/exercises.mdx#L27)、[B2.2](../src/content/book/topics/b/02/exercises.mdx#L35) |
| 通过消元执行单纯形换基，分清退化、不可行与无界 | [B2.3](../src/content/book/topics/b/02/exercises.mdx#L43)、[B2.7](../src/content/book/topics/b/02/exercises.mdx#L77)、[B2.14](../src/content/book/topics/b/02/exercises.mdx#L148)、[B2.15](../src/content/book/topics/b/02/exercises.mdx#L156) |
| 从最终字典构造对偶解，证明强对偶并检验互补松弛 | [B2.3](../src/content/book/topics/b/02/exercises.mdx#L43)、[B2.4](../src/content/book/topics/b/02/exercises.mdx#L53)、[B2.6](../src/content/book/topics/b/02/exercises.mdx#L69) |
| 用上下界分析混合策略、影子价格和整件交付 | [B2.8](../src/content/book/topics/b/02/exercises.mdx#L87)、[B2.10](../src/content/book/topics/b/02/exercises.mdx#L103)、[B2.16](../src/content/book/topics/b/02/exercises.mdx#L167) |

**抽查 [B2.10](../src/content/book/topics/b/02/exercises.mdx#L103)**　新排程使用工时 (8,6)，价格上界为 22。

B2.3、B2.4 检查具体定价和间隙。若考强对偶的一般证明，还需学生解释从最终字典取价的理由。

<a id="ch-b3"></a>

## [B3　线性动态系统](../src/content/book/topics/b/03/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 选择足以预测下一步的状态，写出转移矩阵与高阶递推 | [B3.1](../src/content/book/topics/b/03/exercises.mdx#L27)、[B3.13](../src/content/book/topics/b/03/exercises.mdx#L130) |
| 由特征方向和若尔当块判断短期变化与长期稳定性 | [B3.2](../src/content/book/topics/b/03/exercises.mdx#L35)、[B3.10](../src/content/book/topics/b/03/exercises.mdx#L103)、[B3.13](../src/content/book/topics/b/03/exercises.mdx#L130) |
| 处理持续输入，区分离散操作、连续流动与数值模拟 | [B3.3](../src/content/book/topics/b/03/exercises.mdx#L43)、[B3.5](../src/content/book/topics/b/03/exercises.mdx#L59)、[B3.14](../src/content/book/topics/b/03/exercises.mdx#L143) |
| 证明有限马尔可夫链的稳态存在性，判断唯一性与收敛 | [B3.6](../src/content/book/topics/b/03/exercises.mdx#L69)、[B3.7](../src/content/book/topics/b/03/exercises.mdx#L77)、[B3.15](../src/content/book/topics/b/03/exercises.mdx#L151)、[B3.17](../src/content/book/topics/b/03/exercises.mdx#L170) |
| 用非负矩阵的主特征向量解释稳定比例，用误差上界核对 PageRank 名次 | [B3.8](../src/content/book/topics/b/03/exercises.mdx#L85)、[B3.16](../src/content/book/topics/b/03/exercises.mdx#L162) |

**抽查 [B3.13](../src/content/book/topics/b/03/exercises.mdx#L130)**　两种规则下前五次下箱记录均为 0、4、4、3、2。

B3.13 是开放的反推题。B3.17 检验特定链的收敛，不能单凭它判断是否会证一般稳态存在性。

<a id="ch-b4"></a>

## [B4　复数空间、傅里叶与信号](../src/content/book/topics/b/04/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 用平面转动解释复数乘法、共轭与相位 | [B4.1](../src/content/book/topics/b/04/exercises.mdx#L27)、[B4.2](../src/content/book/topics/b/04/exercises.mdx#L35) |
| 从复内积推导正交投影、酉换基与复谱定理 | [B4.15](../src/content/book/topics/b/04/exercises.mdx#L165)、[B4.16](../src/content/book/topics/b/04/exercises.mdx#L173) |
| 从同一组实样本换算傅里叶坐标、振幅和相位 | [B4.3](../src/content/book/topics/b/04/exercises.mdx#L43)、[B4.4](../src/content/book/topics/b/04/exercises.mdx#L51)、[B4.10](../src/content/book/topics/b/04/exercises.mdx#L105)、[B4.14](../src/content/book/topics/b/04/exercises.mdx#L151) |
| 用移位的特征向量对角化循环卷积，判断哪些成分可以恢复 | [B4.5](../src/content/book/topics/b/04/exercises.mdx#L59)、[B4.13](../src/content/book/topics/b/04/exercises.mdx#L139)、[B4.17](../src/content/book/topics/b/04/exercises.mdx#L181) |
| 区分采样混叠、有限观察时间和窗口对频谱的影响 | [B4.6](../src/content/book/topics/b/04/exercises.mdx#L69)、[B4.8](../src/content/book/topics/b/04/exercises.mdx#L85)、[B4.9](../src/content/book/topics/b/04/exercises.mdx#L93)、[B4.11](../src/content/book/topics/b/04/exercises.mdx#L115)、[B4.12](../src/content/book/topics/b/04/exercises.mdx#L127) |

**抽查 [B4.16](../src/content/book/topics/b/04/exercises.mdx#L173)**　所给基把矩阵化成对角元 1、−1 的对角阵。

B4.16 可检验正交特征基与反例，若考一般复谱定理，另收归纳论证。

<a id="ch-b5"></a>

## [B5　应用：网络流、投入产出、排期、控制](../src/content/book/topics/b/05/index.md)

| 章首学习目标 | 相关章末题 |
|---|---|
| 从库存变化推出守恒方程，用可行流和割确定最大流 | [B5.1](../src/content/book/topics/b/05/exercises.mdx#L27)、[B5.2](../src/content/book/topics/b/05/exercises.mdx#L39)、[B5.9](../src/content/book/topics/b/05/exercises.mdx#L105) |
| 从最终需求反推总产量和工时，分清整件与先后约束 | [B5.3](../src/content/book/topics/b/05/exercises.mdx#L47)、[B5.4](../src/content/book/topics/b/05/exercises.mdx#L59)、[B5.6](../src/content/book/topics/b/05/exercises.mdx#L77)、[B5.16](../src/content/book/topics/b/05/exercises.mdx#L177) |
| 用可达性、输入限制和反馈分析小车的运动 | [B5.7](../src/content/book/topics/b/05/exercises.mdx#L85)、[B5.8](../src/content/book/topics/b/05/exercises.mdx#L93)、[B5.12](../src/content/book/topics/b/05/exercises.mdx#L135)、[B5.17](../src/content/book/topics/b/05/exercises.mdx#L185) |
| 结合对偶上界和交接时刻比较扩容方案 | [B5.11](../src/content/book/topics/b/05/exercises.mdx#L123)、[B5.13](../src/content/book/topics/b/05/exercises.mdx#L143)、[B5.18](../src/content/book/topics/b/05/exercises.mdx#L197) |

**抽查 [B5.10](../src/content/book/topics/b/05/exercises.mdx#L113)**　按正文 B5.2 追加 162 元，误用习题 B5.3 则为 104.4 元。

B5.10 应写明回到正文模型，保留两种核价算法。

<a id="ch-c1"></a>

## [C1　矩阵微分与迹技巧](../src/content/book/topics/c/01/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 用余项与步长之比判断可微性，说明线性近似的唯一性 | [C1.1](../src/content/book/topics/c/01/exercises.mdx#L27)、[C1.14](../src/content/book/topics/c/01/exercises.mdx#L147) |
| 用梯度比较同样大小的改动，区分一阶不变和预测不变 | [C1.3](../src/content/book/topics/c/01/exercises.mdx#L43)、[C1.12](../src/content/book/topics/c/01/exercises.mdx#L125)、[C1.17](../src/content/book/topics/c/01/exercises.mdx#L179) |
| 从矩阵内积推出迹的写法，核对变量形状与共享参数 | [C1.4](../src/content/book/topics/c/01/exercises.mdx#L55)、[C1.10](../src/content/book/topics/c/01/exercises.mdx#L105) |
| 推导乘积、逆和行列式的微分，求最小二乘与生产费用的梯度 | [C1.5](../src/content/book/topics/c/01/exercises.mdx#L63)、[C1.7](../src/content/book/topics/c/01/exercises.mdx#L79)、[C1.15](../src/content/book/topics/c/01/exercises.mdx#L163)、[C1.18](../src/content/book/topics/c/01/exercises.mdx#L191) |
| 用转置传递两层网络的梯度，用方向差分检查 | [C1.8](../src/content/book/topics/c/01/exercises.mdx#L87)、[C1.9](../src/content/book/topics/c/01/exercises.mdx#L95)、[C1.11](../src/content/book/topics/c/01/exercises.mdx#L113)、[C1.19](../src/content/book/topics/c/01/exercises.mdx#L203) |

**抽查 [C1.11](../src/content/book/topics/c/01/exercises.mdx#L113)**　正文算例的二次项系数为 −6，若套第 8 题则为 −4。

第 10 题查共享参数。第 12 题查补测辨识。第 11 题应明确数据来源。

<a id="ch-c2"></a>

## [C2　自动微分与反向传播](../src/content/book/topics/c/02/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 从输入改动与多项输出写出雅可比矩阵，辨认局部可见的方向 | [C2.1](../src/content/book/topics/c/02/exercises.mdx#L27)、[C2.10](../src/content/book/topics/c/02/exercises.mdx#L101)、[C2.15](../src/content/book/topics/c/02/exercises.mdx#L151) |
| 用海森矩阵解释二阶变化、驻点和步长限制 | [C2.2](../src/content/book/topics/c/02/exercises.mdx#L35)、[C2.17](../src/content/book/topics/c/02/exercises.mdx#L172)、[C2.18](../src/content/book/topics/c/02/exercises.mdx#L184) |
| 从链式法则推导计算图中路径相乘与分支相加的规则 | [C2.3](../src/content/book/topics/c/02/exercises.mdx#L43)、[C2.6](../src/content/book/topics/c/02/exercises.mdx#L67)、[C2.11](../src/content/book/topics/c/02/exercises.mdx#L109) |
| 选择前向或反向模式，用同一笔评分检查 JVP 和 VJP | [C2.4](../src/content/book/topics/c/02/exercises.mdx#L51)、[C2.5](../src/content/book/topics/c/02/exercises.mdx#L59)、[C2.9](../src/content/book/topics/c/02/exercises.mdx#L93)、[C2.10](../src/content/book/topics/c/02/exercises.mdx#L101) |
| 实现一段反向传播程序，核对共享参数并检验一次更新 | [C2.7](../src/content/book/topics/c/02/exercises.mdx#L77)、[C2.8](../src/content/book/topics/c/02/exercises.mdx#L85)、[C2.11](../src/content/book/topics/c/02/exercises.mdx#L109)、[C2.19](../src/content/book/topics/c/02/exercises.mdx#L196) |

**抽查 [C2.8](../src/content/book/topics/c/02/exercises.mdx#L85)**　两种步长的更新后损失分别为 2903.22 和 6.181128。

C2.11 手算共享路径，C2.19 诊断新旧权重混用，可用同一程序验证。

<a id="ch-c3"></a>

## [C3　非线性最小二乘与优化](../src/content/book/topics/c/03/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 区分对损失与对残差的线性近似，选择合适的读数尺度 | [C3.1](../src/content/book/topics/c/03/exercises.mdx#L27)、[C3.13](../src/content/book/topics/c/03/exercises.mdx#L127)、[C3.14](../src/content/book/topics/c/03/exercises.mdx#L135) |
| 从正交投影推导高斯–牛顿步，辨认秩亏和病态的影响 | [C3.2](../src/content/book/topics/c/03/exercises.mdx#L35)、[C3.4](../src/content/book/topics/c/03/exercises.mdx#L51)、[C3.11](../src/content/book/topics/c/03/exercises.mdx#L109) |
| 用阻尼、回溯或信赖域控制步长，核对实际改善 | [C3.3](../src/content/book/topics/c/03/exercises.mdx#L43)、[C3.5](../src/content/book/topics/c/03/exercises.mdx#L59)、[C3.10](../src/content/book/topics/c/03/exercises.mdx#L101)、[C3.17](../src/content/book/topics/c/03/exercises.mdx#L169) |
| 从可行方向理解 KKT 条件，检验最优性和乘子含义 | [C3.8](../src/content/book/topics/c/03/exercises.mdx#L85)、[C3.17](../src/content/book/topics/c/03/exercises.mdx#L169)、[C3.18](../src/content/book/topics/c/03/exercises.mdx#L181) |
| 复现四行数据的拟合，报告参数、逐行残差与外推检验 | [C3.12](../src/content/book/topics/c/03/exercises.mdx#L119)、[C3.13](../src/content/book/topics/c/03/exercises.mdx#L127)、[C3.14](../src/content/book/topics/c/03/exercises.mdx#L135) |

**抽查 [C3.17](../src/content/book/topics/c/03/exercises.mdx#L169)**　约束取等，梯度加四倍候选向量为零。

C3.12 可判断能否区分拟合和预测。独立复现还需重算给定数据。

<a id="ch-c4"></a>

## [C4　三维旋转与 SO(3)](../src/content/book/topics/c/04/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 用基向量的像记录朝向，辨别固定轴与随动轴 | [C4.2](../src/content/book/topics/c/04/exercises.mdx#L35)、[C4.3](../src/content/book/topics/c/04/exercises.mdx#L43)、[C4.4](../src/content/book/topics/c/04/exercises.mdx#L51) |
| 推导旋转矩阵的条件、轴角公式和四元数表示 | [C4.6](../src/content/book/topics/c/04/exercises.mdx#L69)、[C4.7](../src/content/book/topics/c/04/exercises.mdx#L77)、[C4.8](../src/content/book/topics/c/04/exercises.mdx#L85)、[C4.12](../src/content/book/topics/c/04/exercises.mdx#L123) |
| 从相对旋转求误差和中间姿态，说明路径的假设 | [C4.11](../src/content/book/topics/c/04/exercises.mdx#L115)、[C4.13](../src/content/book/topics/c/04/exercises.mdx#L131)、[C4.14](../src/content/book/topics/c/04/exercises.mdx#L139) |
| 用相机标定检验坐标系、旋转次序与观测是否充分 | [C4.16](../src/content/book/topics/c/04/exercises.mdx#L161)、[C4.17](../src/content/book/topics/c/04/exercises.mdx#L169)、[C4.18](../src/content/book/topics/c/04/exercises.mdx#L177)、[C4.20](../src/content/book/topics/c/04/exercises.mdx#L197) |

**抽查 [C4.17](../src/content/book/topics/c/04/exercises.mdx#L169)**　候选矩阵行列式为 1，前两列之和为 (0,1,1)。

C4.17、C4.18 局部未知量与题组已知旋转重名，建议更换字母。

<a id="ch-c5"></a>

## [C5　SE(3)、李群与李代数](../src/content/book/topics/c/05/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 通过同一孔的两组记录区分点与位移，构造齐次变换 | [C5.1](../src/content/book/topics/c/05/exercises.mdx#L27)、[C5.2](../src/content/book/topics/c/05/exercises.mdx#L35)、[C5.5](../src/content/book/topics/c/05/exercises.mdx#L59)、[C5.6](../src/content/book/topics/c/05/exercises.mdx#L67) |
| 用坐标链推导位姿的复合、逆与共轭 | [C5.3](../src/content/book/topics/c/05/exercises.mdx#L43)、[C5.4](../src/content/book/topics/c/05/exercises.mdx#L51)、[C5.10](../src/content/book/topics/c/05/exercises.mdx#L101)、[C5.13](../src/content/book/topics/c/05/exercises.mdx#L129) |
| 从可行速度构造李代数，用指数和对数联系速度与有限运动 | [C5.7](../src/content/book/topics/c/05/exercises.mdx#L77)、[C5.8](../src/content/book/topics/c/05/exercises.mdx#L85)、[C5.11](../src/content/book/topics/c/05/exercises.mdx#L109)、[C5.12](../src/content/book/topics/c/05/exercises.mdx#L117) |
| 由同一次修正推导伴随变换，核对位姿误差、权重与观测 | [C5.14](../src/content/book/topics/c/05/exercises.mdx#L139)、[C5.17](../src/content/book/topics/c/05/exercises.mdx#L163)、[C5.18](../src/content/book/topics/c/05/exercises.mdx#L171)、[C5.19](../src/content/book/topics/c/05/exercises.mdx#L183) |

**抽查 [C5.11](../src/content/book/topics/c/05/exercises.mdx#L109)**　累计量的水平分量为 (π/2,0)，半程位置为 (√2/2,1−√2/2)。

C5.11 从终点恢复半程位置，要求给出轨迹假设，防止直接取直线中点。

<a id="ch-c6"></a>

## [C6　机器人运动学、视觉与综合项目](../src/content/book/topics/c/06/index.mdx)

| 章首学习目标 | 相关章末题 |
|---|---|
| 从纸条的两种摆法区分位置、姿态和瞬时速度 | [C6.1](../src/content/book/topics/c/06/exercises.mdx#L27)、[C6.2](../src/content/book/topics/c/06/exercises.mdx#L35)、[C6.6](../src/content/book/topics/c/06/exercises.mdx#L67) |
| 由雅可比的列、秩与奇异值判断运动能力，处理多解、阻尼和限位 | [C6.7](../src/content/book/topics/c/06/exercises.mdx#L77)、[C6.8](../src/content/book/topics/c/06/exercises.mdx#L85)、[C6.10](../src/content/book/topics/c/06/exercises.mdx#L101)、[C6.11](../src/content/book/topics/c/06/exercises.mdx#L109)、[C6.12](../src/content/book/topics/c/06/exercises.mdx#L121) |
| 把相机投影、手眼标定与关节速度连成同一条计算链 | [C6.16](../src/content/book/topics/c/06/exercises.mdx#L161)、[C6.17](../src/content/book/topics/c/06/exercises.mdx#L169)、[C6.22](../src/content/book/topics/c/06/exercises.mdx#L215) |
| 独立核对定位、路径与误差，区分回代结果和实际抓取证据 | [C6.18](../src/content/book/topics/c/06/exercises.mdx#L183)、[C6.19](../src/content/book/topics/c/06/exercises.mdx#L191)、[C6.20](../src/content/book/topics/c/06/exercises.mdx#L199)、[C6.21](../src/content/book/topics/c/06/exercises.mdx#L207) |

**抽查 [C6.15](../src/content/book/topics/c/06/exercises.mdx#L153)**　第一组深度范围约为 454.55 至 555.56 毫米。

C6.15 至少需带焦距，C6.18 至 C6.22 还要检查是否需要装置参数。
