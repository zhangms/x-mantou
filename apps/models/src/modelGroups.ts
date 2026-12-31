export type ModelGroup = {
  id: 'supervised' | 'unsupervised' | 'self-supervised' | 'reinforcement' | 'other';
  label: string;
  english: string;
  description: string;
  slugs: string[];
};

export const MODEL_GROUPS: ModelGroup[] = [
  {
    id: 'supervised',
    label: '有监督学习',
    english: 'Supervised Learning',
    description: '训练样本带有标签，模型学习输入到标签的映射，并以预测值与真实标签的误差作为训练目标。',
    slugs: [
      'linear-regression',
      'logistic-regression',
      'mlp',
      'decision-tree',
      'naive-bayes',
      'svm',
      'knn',
      'random-forest',
      'perceptron',
      'lda',
      'gradient-boosting',
      'polynomial-regression',
      'rbf',
      'gaussian-process',
      'lasso',
      'bayesian-regression',
      'elastic-net',
      'autoregression',
      'adaboost',
      'ridge',
      'lvq',
      'crf',
      'cnn',
    ],
  },
  {
    id: 'unsupervised',
    label: '无监督学习',
    english: 'Unsupervised Learning',
    description: '训练样本没有标签，模型直接从数据分布与结构中寻找模式，用于聚类、降维、密度估计等任务。',
    slugs: [
      'kmeans',
      'pca',
      'gmm',
      'autoencoder',
      'dbscan',
      'apriori',
      'spectral-clustering',
      'isolation-forest',
      'kde',
      'som',
      'hopfield',
      'vae',
      'hierarchical-clustering',
      'topic-model',
      'kernel-pca',
      'matrix-factorization',
    ],
  },
  {
    id: 'self-supervised',
    label: '自监督学习',
    english: 'Self-Supervised Learning',
    description: '不依赖人工标注，从数据自身构造监督信号（如用上文预测下一个词），常用来学习表示或训练生成模型。',
    slugs: ['word2vec', 'rnn', 'transformer'],
  },
  {
    id: 'reinforcement',
    label: '强化学习',
    english: 'Reinforcement Learning',
    description: '智能体在环境中观察状态并执行动作，从奖励信号中学习最大化长期累积回报的策略，不依赖预先标注的正确动作。',
    slugs: ['q-learning', 'bandit', 'sarsa', 'reinforce', 'actor-critic', 'value-iteration', 'rlhf'],
  },
  {
    id: 'other',
    label: '其他模型',
    english: 'Other Models',
    description: '不属于上述分类的方法，包括图算法、概率图模型与状态估计等。',
    slugs: ['pagerank', 'hmm', 'kalman-filter', 'bayesian-network'],
  },
];
