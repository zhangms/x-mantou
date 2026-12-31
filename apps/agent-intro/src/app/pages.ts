export type PageMeta = {
  id: string;
  label: string;
  title: string;
};

export const PAGES: PageMeta[] = [
  { id: 'top', label: '01', title: '第一页：Personal Agent 介绍' },
  { id: 'compare', label: '02', title: '第二页：Personal Agent 和其他 Agent 有什么区别' },
  { id: 'overview', label: '03', title: '第三页：共同内核：感知、决策、行动' },
  { id: 'architecture', label: '04', title: '第四页：架构分化：同一内核，不同设计' },
  { id: 'input-layer', label: '05', title: '第五页：感知层对比' },
  { id: 'memory', label: '06', title: '第六页：决策层：记忆对比' },
  { id: 'runtime', label: '07', title: '第七页：行动层对比' },
  { id: 'overall', label: '08', title: '第八页：总简要架构' },
  { id: 'evolution', label: '09', title: '第九页：从专业工具到大众 Agent' },
  { id: 'thanks', label: '10', title: '第十页：致谢' },
];
