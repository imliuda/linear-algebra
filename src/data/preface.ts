import { parts } from './journey';

export const acts = [
  { label: '第一幕', title: '怎样表示一张照片？', short: '表示与组合', recap: '把照片记成一组数，就能把它画成一个点，也能试着用简单的图案拼出它。' },
  { label: '第二幕', title: '照片变了，什么会消失？', short: '变化与信息', recap: '知道机器怎样处理基本成分，就有机会预测整张照片的变化。两张照片也可能变成同一个点。' },
  { label: '第三幕', title: '能从结果找回原图吗？', short: '反推与近似', recap: '从结果往回找，可能只有一个答案，也可能有很多个。找不到时，还可以问哪一个最接近。' },
  { label: '第四幕', title: '能把复杂的事拆简单吗？', short: '分解与重建', recap: '分开看整体亮度和明暗差，就能跳过一百次重复计算。找出重要的基本图案，还能用很少的数重建一幅山水。' },
] as const;

const topics = [
  [0, 'photo', '照片与向量', '一张照片，怎么会是一个点？', ['04']],
  [0, 'span', '拼出一张照片', '只有两张底图，能拼出原图吗？', ['01']],
  [0, 'coordinates', '换一种记法', '同一张照片，能有两份不同的记录吗？', ['05']],
  [1, 'transform', '矩阵与变换', '只试两张底图，就能预测所有照片吗？', ['02']],
  [1, 'loss', '消失的差别', '哪一刻，两张照片变得无法区分？', ['06','07']],
  [2, 'equations', '寻找原图', '只看结果，能找回几张原图？', ['03']],
  [2, 'nearest', '最近的答案', '做不出目标照片，怎样才能最接近？', ['08','09']],
  [3, 'eigen', '重复一百次', '要知道第一百次的结果，得算一百遍吗？', ['10','11']],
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
