import { parts } from './journey';

export const acts = [
  { label: '第一幕', title: '怎样表示一张照片？', short: '表示与组合', recap: '左右两格的亮度、纸上一个点的坐标、两张底图的份数，都可以用一对数表示。' },
  { label: '第二幕', title: '变换以后，还能分清原来的点吗？', short: '变化与信息', recap: '知道横、竖两步的去向，就能按线性规则重画整幅图。如果不同的点重合了，只看新图就分不清它们原来的位置。' },
  { label: '第三幕', title: '能从结果找回原图吗？', short: '反推与近似', recap: '同一张结果图可能对应一张原图，也可能对应许多张。如果目标图无法精确得到，还可以寻找最接近它的结果。' },
  { label: '第四幕', title: '换一组方向，计算能简化多少？', short: '分解与重建', recap: '改用总和与差，一百次混合就可以一次算完。选好重建图像的基本图案，只用几层就能画出山水的轮廓。' },
] as const;

const topics = [
  [0, 'photo', '照片与向量', '一张照片，怎么会是一个点？', ['04']],
  [0, 'span', '拼出一张照片', '只有两张底图，能拼出原图吗？', ['01']],
  [0, 'coordinates', '换一种记法', '同一张照片，能有两份不同的记录吗？', ['05']],
  [1, 'transform', '矩阵与变换', '知道横、竖两步变成什么，就能重画整幅图吗？', ['02']],
  [1, 'loss', '消失的差别', '哪一刻，两张照片变得无法区分？', ['06','07']],
  [2, 'equations', '寻找原图', '只看结果，能找回几张原图？', ['03']],
  [2, 'nearest', '最近的答案', '做不出目标照片，怎样才能最接近？', ['08','09']],
  [3, 'eigen', '重复一百次', '重复一百次，两格会一样亮吗？', ['10','11']],
  [3, 'compression', '分解与压缩', '只留下几层，还认得这幅山水吗？', ['12','A3']],
] as const;

const chapters = parts.flatMap(part => part.units);
export const preface = {
  id: 'preface',
  label: '前言',
  route: '/preface/',
  title: '线性代数研究什么？',
  hasSummary: false,
  hasExercises: false,
  sections: topics.map(([act, id, title, question, labels], index) => ({
    act: acts[act],
    startsAct: index === 0 || topics[index-1][0] !== act,
    id, title, question,
    route: '/preface/#' + id,
    number: String(index + 1).padStart(2, '0'),
    chapters: labels.map(label => {
      const chapter = chapters.find(ch => ch.label === label);
      if (!chapter) throw new Error('前言找不到章节 ' + label);
      return chapter;
    }),
  })),
};
