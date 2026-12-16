import { parts } from './journey';

const sections = [
  ['ideas', '对象、变换与几何'],
  ['heights', '三厘米的误差'],
  ['spaces', '四个基本空间'],
  ['lenses', '同一张矩阵的不同分解'],
  ['connections', '相通的数学思想'],
  ['practice', '独立解决一个新问题'],
];
const route = '/review/';
export const review = {
  id: 'review', label: '全书回望', title: '重新认识线性代数', route,
  hasExercises: false, hasSummary: false,
  sections: sections.map(([id, title], i) => ({
    id, title, number: String(i + 1).padStart(2, '0'), route: route + '#' + id,
  })),
};

export const lastCorePart = parts.find(p => p.id === 'decision')!;
const lastCore = lastCorePart.units.at(-1)!;
const firstTopic = parts[parts.indexOf(lastCorePart) + 1].units[0];
export const beforeReview = { route: lastCore.route + 'summary/', title: '第十四章 · 小结与自测' };
export const afterReview = { route: firstTopic.route, title: firstTopic.label + ' · ' + firstTopic.title };
export const reviewLink = { route, title: review.label + ' · ' + review.title };
