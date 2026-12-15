import book from './book.json';

const plan = [
  {
    id: 'core', label: '第一篇', title: '从两步到整张纸',
    question: '两支箭头的去向，凭什么决定无穷多个点的去向？',
    units: [
      ['01', '为什么两支箭头就够了？'],
      ['02', '两张试画单能预言多少？'],
      ['03', '只看见终点，怎样找回走法？'],
    ],
  },
  {
    id: 'structure', label: '第二篇', title: '坐标变了，什么还在',
    question: '两张不同的记录，怎样分清是换了写法，还是丢了信息？',
    units: [
      ['04', '一条曲线为什么也能当作向量？'],
      ['05', '左右两格换成平均与半差，哪一步变容易了？'],
      ['06', '有三块表，就有三条独立线索吗？'],
      ['07', '纸被压平的那一刻，面积告诉了我们什么？'],
    ],
  },
  {
    id: 'distance', label: '第三篇', title: '当四份记录互相矛盾',
    question: '没有交点时，怎样证明自己的估计已经尽可能接近？',
    units: [
      ['08', '同一支箭头，怎么量出了两个长度？'],
      ['09', '四张收成单差了半斗，应该改哪一张？'],
    ],
  },
  {
    id: 'axes', label: '第四篇', title: '把变换拆开看',
    question: '一台机器能否拆成几条各自独立伸缩的通道？',
    units: [
      ['10', '怎样跳过中间九十九步？'],
      ['11', '同样长的两步，代价为何相差三倍？'],
      ['12', '找不到足够的特征方向，还能拆开机器吗？'],
    ],
  },
  {
    id: 'decision', label: '第五篇', title: '把答案带回现场',
    question: '纸上有唯一解，手里的仪器就一定分得清吗？',
    units: [
      ['13', '量杯只偏一点，为什么算出的流量能差一倍？'],
      ['14', '明天要拆一只探头，你会留下哪两只？'],
    ],
  },
  {
    id: 'a', label: '专题 A', title: '用有限的计算留住有用的信息',
    question: '从一张反复求解的表，到一周的真实车流，怎样衡量省下的计算和值得保留的细节？',
    units: [
      ['A1', '明天换一批读数，今天的计算能留下多少？'],
      ['A2', '一百万个未知数，内存装得下吗？'],
      ['A3', '照片只传五十项，你肯舍掉哪些细节？'],
      ['A4', '起伏最小的方向，会藏着最有用的线索吗？'],
      ['A5', '误差来自读数，还是计算过程？'],
      ['A6', '早上八点，能把哪个数报给调度员？'],
    ],
  },
  {
    id: 'b', label: '专题 B', title: '在约束与变化中寻找规律',
    question: '给定可行的动作和每一步的规则，哪些目标能达到，哪些结果能长久维持？',
    units: [
      ['B1', '搬动原点，约好的位置会改变吗？'],
      ['B2', '如何证明没有更赚钱的排班？'],
      ['B3', '反复执行同一步，起点还重要吗？'],
      ['B4', '一串读数里能分出几种频率？'],
      ['B5', '仓库还有空位，就能再接一单吗？'],
    ],
  },
  {
    id: 'c', label: '专题 C', title: '让非线性的世界局部变直',
    question: '从一次参数更新到一只机械臂的动作，一小步线性预测能带我们走多远？',
    units: [
      ['C1', '权重改一点，损失会变多少？'],
      ['C2', '只知道最终得分，怎样逐层追查影响？'],
      ['C3', '局部预测失准时，下一步该走多大？'],
      ['C4', '把书转两次，交换次序会怎样？'],
      ['C5', '相机和工作台怎样说清同一次移动？'],
      ['C6', '手臂在这个姿态下还能往哪儿动？'],
    ],
  },
  { id: 'appendix', label: '附录', title: '查阅与自测', question: '', units: [['附', '符号、术语、题库与选读路线']] },
];

// Page paths are permanent. Display numbers follow the current table of contents.
export const parts = plan.map(part => ({
  ...part,
  units: part.units.map(([key, question]) => {
    const chapter = book.chapters.find(c => c.label === key);
    if (!chapter) throw new Error('未找到阅读单元 ' + key);
    return { ...chapter, question };
  }),
}));

export const entryChecks: Record<string, [string, string]> = {
  '02': ['matrix', '两张试画单够用吗？'],
  '03': ['system', '一条线索够找回走法吗？'],
  '09': ['projection', '三只表互相矛盾怎么办？'],
  '10': ['eigen', '变长的箭头一定沿原方向吗？'],
  '12': ['svd', '三个读数里哪个输入最显眼？'],
  '13': ['error', '读数很准就能放心反推吗？'],
  'B2': ['optimal', '怎样给利润找上界？'],
  'C6': ['camera', '怎样在相机和桌面间换坐标？'],
};

export const trails = [
  {
    name: '一块三格屏幕', question: '消元留下的三个数，为什么还能修正照片、检验误差和解释反向传播？',
    stops: [
      ['找出假照片', 'core/02/summary', 'three-screen'], ['分清输入与输出', 'core/06/summary', 'which-side'],
      ['沿垂线修正', 'core/09/summary', 'screen-repair'], ['认出原来的绘图仪', 'core/11/summary', 'screen-score'],
      ['亲手调两个按钮', 'core/12/05', 'screen-return'], ['检验三只探头', 'core/14/04'],
      ['识别传不回去的评分', 'topics/c/02/05', 'silent-score'],
    ],
  },
  {
    name: '一张方格纸', question: '想看懂矩阵怎样改变空间',
    stops: [
      ['换格纸', 'core/01'], ['试画两步', 'core/03/01'], ['压成直线', 'core/03/06', 'investigation'],
      ['面积归零', 'core/07/06'], ['找回原来的长度', 'core/08/04'], ['沿两根轴拆开变换', 'core/12/04', 'investigation'],
      ['把平面旋转带到三维', 'topics/c/04'],
    ],
  },
  {
    name: '一台测量仪', question: '想知道哪些未知量能找回来',
    stops: [
      ['从记录反推', 'core/02'], ['找出看不见的改动', 'core/06/06', 'investigation'], ['核对第四份收成', 'core/09/04', 'machine-comparison'],
      ['在所有解中选一个', 'core/12/05'], ['估计误差', 'core/13'], ['决定是否复测', 'core/14/06'],
      ['检查机械臂的盲区', 'topics/c/06/02'],
    ],
  },
  {
    name: '一天的车流', question: '想用少量数字还原一条曲线',
    stops: [
      ['把一天当向量', 'core/04/summary', 'day-vector'], ['拆成底数与起伏', 'core/05', 'four-readings'], ['检验拟合', 'core/09/exercises', 'exercise-9.13'],
      ['保留主要变化', 'core/12/06', 'day-vector'], ['用数据选方向', 'topics/a/04'], ['核对早高峰', 'topics/a/06/04'],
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
