import book from './book.json';

const plan = [
  {
    id: 'core', label: '第一篇', title: '向量、线性映射与方程组',
    question: '知道两支箭头的去向，就能画出整个圆的像吗？',
    units: [
      ['01', '为什么两支箭头就够了？'],
      ['02', '知道正方形三个角的去向，能确定第四个角吗？'],
      ['03', '给定终点，哪些起点能到达它？'],
    ],
  },
  {
    id: 'structure', label: '第二篇', title: '向量空间与线性结构',
    question: '换一套坐标，哪些性质仍然不变？',
    units: [
      ['04', '哪些对象可以用坐标表示？加上约束以后还剩多少自由？'],
      ['05', '把两格亮度记成平均与半差，哪一步计算变容易了？'],
      ['06', '有了积分、折分和奖章数，能倒推出答对了几道组合题吗？'],
      ['07', '平面被压到一条直线上时，面积怎样变化？'],
    ],
  },
  {
    id: 'distance', label: '第三篇', title: '正交性与最佳逼近',
    question: '四座积木塔的高度对不上，怎样修正读数才算改得最少？',
    units: [
      ['08', '两个地方都差五毫米，为什么回到原处用的时间不同？'],
      ['09', '第四座积木塔比预计高了半厘米，该改哪次读数？'],
    ],
  },
  {
    id: 'axes', label: '第四篇', title: '特征值与矩阵分解',
    question: '把坐标轴转过一个角度，为什么计算会变简单？',
    units: [
      ['10', '能否直接求出第一百次变换的结果？'],
      ['11', '沿四个方向都是正分，换个方向还会得负分吗？'],
      ['12', '输入有两格，输出却有三格，两边的轴怎样配对？'],
    ],
  },
  {
    id: 'decision', label: '第五篇', title: '数值计算与误差分析',
    question: '算出的位移能解释每个读数，就足以决定怎样分箱吗？',
    units: [
      ['13', '量杯上只差百分之一升，为什么算出的流量少了一半？'],
      ['14', '三只探头中只能保留两只，怎样选？'],
    ],
  },
  {
    id: 'a', label: '专题 A', title: '用有限的计算留住有用的信息',
    question: '减少计算量和存储量时，如何控制误差？',
    units: [
      ['A1', '只改变读数，哪些计算可以重复利用？'],
      ['A2', '一百万个未知数，内存装得下吗？'],
      ['A3', '图像只保留五十项，还能分辨哪些细节？'],
      ['A4', '变化最小的方向，也能用来区分样本吗？'],
      ['A5', '探头的读数很准，为什么推算的位置仍可能有较大偏差？'],
      ['A6', '早上八点，能把哪个数报给调度员？'],
    ],
  },
  {
    id: 'b', label: '专题 B', title: '在约束与变化中寻找规律',
    question: '在既定约束下，哪些结果可以实现？当同一个过程反复进行，哪些性质能长期保持？',
    units: [
      ['B1', '移动坐标原点以后，同一组权重还表示原来的位置吗？'],
      ['B2', '如何证明没有更赚钱的排班？'],
      ['B3', '反复执行同一步，起点还重要吗？'],
      ['B4', '一串读数里混着几种频率，怎样把它们分开？'],
      ['B5', '仓库还有空位，就能再接一单吗？'],
    ],
  },
  {
    id: 'c', label: '专题 C', title: '让非线性的世界局部变直',
    question: '线性近似在多大范围内有效？',
    units: [
      ['C1', '权重改一点，损失会变多少？'],
      ['C2', '只知道最后的得分，怎样查出每个参数的影响？'],
      ['C3', '局部预测失准时，下一步该走多大？'],
      ['C4', '把书转两次，交换次序会怎样？'],
      ['C5', '要把镜头对准一个孔，相机该往哪边移、移多远？'],
      ['C6', '手臂在这个姿态下还能往哪儿动？'],
    ],
  },
  { id: 'appendix', label: '附录', title: '查阅与自测', question: '', units: [['附', '符号、术语、题库与选读路线']] },
];

// Page paths are permanent. Display numbers follow the current table of contents.
export const parts = plan.map(part => {
  const units = part.units.map(([key, question]) => {
    const chapter = book.chapters.find(c => c.label === key);
    if (!chapter) throw new Error('未找到阅读单元 ' + key);
    return { ...chapter, question };
  });
  return { ...part, units, contentsRoute: '/contents/#volume-' + part.id };
});

export const entryChecks: Record<string, [string, string]> = {
  '02': ['matrix', '知道两个点的去向就够了吗？'],
  '03': ['system', '一条线索够找回走法吗？'],
  '09': ['projection', '两端的显示窗本该相同，抄下 2 和 4 怎么办？'],
  '10': ['eigen', '变长的箭头一定沿原方向吗？'],
  '12': ['svd', '哪个单位输入产生的输出最长？'],
  '13': ['error', '读数很准就能放心反推吗？'],
  'B2': ['optimal', '怎样给利润找上界？'],
  'C6': ['camera', '怎样在相机和桌面间换坐标？'],
};

export const trails = [
  {
    name: '两个分项和一个合计', question: '两袋米分开称是 3 千克和 2 千克，一起称却是 6 千克。能查出哪格错了吗？如果三次称量都可能有误，多出的 1 千克怎么分摊？',
    stops: [
      ['只存两格够吗？', 'core/01/05', 'three-fields'], ['查出哪份记录有误', 'core/02/summary', 'three-screen'], ['分清输入与输出', 'core/06/summary', 'which-side'],
      ['沿垂线修正', 'core/09/summary', 'screen-repair'], ['怎样让三项输出合起来最长？', 'core/11/summary', 'screen-score'],
      ['调整两项预测', 'core/12/05', 'screen-return'], ['检验三只探头', 'core/14/04'],
      ['合计有误，为什么传回两个零？', 'topics/c/02/05', 'silent-score'],
    ],
  },
  {
    name: '一张方格纸', question: '在透明纸上画一支箭头。先按住箭头，换掉底下的格纸。再固定格纸，重画箭头。两次改动有什么区别？',
    stops: [
      ['换格纸', 'core/01'], ['补上第四个角', 'core/03/01'], ['压成直线', 'core/03/06', 'investigation'],
      ['从 (8, 7) 倒推原来的点', 'core/02'], ['面积归零', 'core/07/06'], ['找回原来的长度', 'core/08/04'], ['沿尺边找最近点', 'core/09/01'], ['沿两根轴拆开变换', 'core/12/04', 'investigation'],
      ['把平面旋转带到三维', 'topics/c/04'], ['从纸上的点到指尖', 'topics/c/06/summary', 'paper-to-arm'],
    ],
  },
  {
    name: '只看结果，能找回什么？', question: '从重画后的点找回原图，从几座塔的总高度反推每种积木的高度，从指尖速度推算关节怎样转。怎样分辨哪些量能确定，哪些只能估计，哪些还得补测？',
    stops: [
      ['从 (8, 7) 找回原图', 'core/02'], ['压成直线后还剩什么', 'core/06/06', 'investigation'], ['比较两幅压平的图', 'core/09/04', 'machine-comparison'],
      ['找出离原点最近的输入', 'core/12/05'], ['从水量反推泵的流量', 'core/13'], ['分箱前要不要复测', 'core/14/06'],
      ['从指尖速度反推关节速度', 'topics/c/06/02'],
    ],
  },
  {
    name: '一天的租车记录', question: '先把一天分成四段，假设租车次数分别是 4、8、4、0。再换成一周逐小时的真实记录。只用两条曲线还原周表，周一早八点的租车次数会差多少？',
    stops: [
      ['把一天当向量', 'core/04/summary', 'day-vector'], ['拆成底数与起伏', 'core/05', 'four-readings'], ['检验拟合', 'core/09/exercises', 'exercise-9.13'],
      ['保留主要变化', 'core/12/06', 'day-vector'], ['用数据选方向', 'topics/a/04', 'day-vector'], ['核对周一早八点的预报', 'topics/a/06/04'],
      ['改用固定频率', 'topics/b/04/03', 'day-vector'],
    ],
  },
].map(trail => ({
  ...trail,
  stops: trail.stops.map(([task, slug, anchor]) => ({
    task,
    path: '/book/' + slug + '/',
    href: '/book/' + slug + '/' + (anchor ? '#' + anchor : ''),
  })),
}));
