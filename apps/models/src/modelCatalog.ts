import linearSource from './models/linearRegression.ts?raw';
import logisticSource from './models/logisticRegression.ts?raw';
import mlpSource from './models/mlp.ts?raw';
import kmeansSource from './models/kmeans.ts?raw';
import decisionTreeSource from './models/decisionTree.ts?raw';
import naiveBayesSource from './models/naiveBayes.ts?raw';
import svmSource from './models/svm.ts?raw';
import pcaSource from './models/pca.ts?raw';
import knnSource from './models/knn.ts?raw';
import randomForestSource from './models/randomForest.ts?raw';
import qLearningSource from './models/qlearning.ts?raw';
import perceptronSource from './models/perceptron.ts?raw';
import gmmSource from './models/gmm.ts?raw';
import matrixFactorizationSource from './models/matrixFactorization.ts?raw';
import autoencoderSource from './models/autoencoder.ts?raw';
import ldaSource from './models/lda.ts?raw';
import dbscanSource from './models/dbscan.ts?raw';
import gradientBoostingSource from './models/gradientBoosting.ts?raw';
import polynomialRegressionSource from './models/polynomialRegression.ts?raw';
import aprioriSource from './models/apriori.ts?raw';
import rbfSource from './models/rbf.ts?raw';
import pagerankSource from './models/pagerank.ts?raw';
import hmmSource from './models/hmm.ts?raw';
import kalmanSource from './models/kalman.ts?raw';
import word2vecSource from './models/word2vec.ts?raw';
import gaussianProcessSource from './models/gaussianProcess.ts?raw';
import spectralClusteringSource from './models/spectralClustering.ts?raw';
import isolationForestSource from './models/isolationForest.ts?raw';
import lassoSource from './models/lasso.ts?raw';
import bayesianRegressionSource from './models/bayesianRegression.ts?raw';
import kdeSource from './models/kde.ts?raw';
import banditSource from './models/bandit.ts?raw';
import rnnSource from './models/rnn.ts?raw';
import somSource from './models/som.ts?raw';
import bayesianNetworkSource from './models/bayesianNetwork.ts?raw';
import cnnSource from './models/cnn.ts?raw';
import elasticNetSource from './models/elasticNet.ts?raw';
import autoregressiveSource from './models/autoregressive.ts?raw';
import hopfieldSource from './models/hopfield.ts?raw';
import adaboostSource from './models/adaboost.ts?raw';
import vaeSource from './models/vae.ts?raw';
import hierarchicalClusteringSource from './models/hierarchicalClustering.ts?raw';
import topicModelSource from './models/topicModel.ts?raw';
import kernelPcaSource from './models/kernelPca.ts?raw';
import ridgeSource from './models/ridge.ts?raw';
import lvqSource from './models/lvq.ts?raw';
import crfSource from './models/crf.ts?raw';
import transformerSource from './models/transformer.ts?raw';
import sarsaSource from './models/sarsa.ts?raw';
import reinforceSource from './models/reinforce.ts?raw';
import actorCriticSource from './models/actorCritic.ts?raw';
import valueIterationSource from './models/valueIteration.ts?raw';
import rlhfSource from './models/rlhf.ts?raw';

export type PrincipleItem = {
  title: string;
  body: string;
  formula?: string;
};

export type DatasetColumn = {
  key: string;
  label: string;
};

export type ModelMeta = {
  slug: string;
  title: string;
  english: string;
  category: string;
  tagline: string;
  intro: string;
  principles: PrincipleItem[];
  datasetFile: string;
  datasetName: string;
  datasetDescription: string;
  datasetColumns: DatasetColumn[];
  source: string;
  codeFile: string;
  accent: string;
};

export type DatasetFile<Row> = {
  name: string;
  description: string;
  columns: DatasetColumn[];
  rows: Row[];
};

export const MODEL_CATALOG: ModelMeta[] = [
  {
    slug: 'linear-regression',
    title: '线性回归',
    english: 'Linear Regression',
    category: '监督学习 · 回归',
    tagline: '用一条直线拟合连续目标，是理解参数学习与梯度下降的最小模型。',
    intro:
      '给定特征 x 与连续目标 y，线性回归假设二者近似满足 y = wx + b。训练就是在样本上寻找让均方误差最小的权重 w 和偏置 b；推理时把新样本代入同一条直线即可得到预测值。',
    principles: [
      {
        title: '核心思想',
        body: '把输入特征按权重线性组合，再加上偏置，得到对连续数值的预测。模型只有两个参数，却能清楚展示“定义损失 → 计算梯度 → 更新参数”的完整训练闭环。',
        formula: 'ŷ = w · x + b',
      },
      {
        title: '损失函数',
        body: '均方误差（MSE）衡量预测值与真实值的平均平方偏差。平方会放大较大误差，让模型优先修正离群较远的位置。',
        formula: 'L = (1 / n) · Σ (ŷᵢ - yᵢ)²',
      },
      {
        title: '梯度下降',
        body: '对 w 和 b 求偏导得到每个样本的误差方向，按学习率反向更新。学习率决定每次迈步的大小，迭代轮数决定训练多久。',
        formula: 'w ← w - η · ∂L/∂w，b ← b - η · ∂L/∂b',
      },
      {
        title: '推理方式',
        body: '训练完成后只保留 w 与 b。推理不涉及再次优化，直接把输入代入线性方程，计算量与输入维度成正比。',
        formula: 'predict(x) = w · x + b',
      },
    ],
    datasetFile: 'linear-regression.json',
    datasetName: '房屋面积与价格样本',
    datasetDescription: '60 条单特征样本，x 为面积，y 为价格，近似线性并带随机噪声。',
    datasetColumns: [
      { key: 'x', label: '面积 x' },
      { key: 'y', label: '价格 y' },
    ],
    source: linearSource,
    codeFile: 'linearRegression.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'logistic-regression',
    title: '逻辑回归',
    english: 'Logistic Regression',
    category: '监督学习 · 二分类',
    tagline: '在线性打分外套一层 Sigmoid，把连续输出变成 0 到 1 之间的概率。',
    intro:
      '逻辑回归先计算特征的线性组合 z = w₁x₁ + w₂x₂ + b，再用 Sigmoid 把 z 压缩为概率 p = σ(z)，最后以 0.5 为阈值判定类别。它是分类任务中最常见的可解释基线模型。',
    principles: [
      {
        title: '核心思想',
        body: '把分类看成“样本属于正类的概率估计”。线性部分负责划出方向，Sigmoid 负责把任意实数打分映射到 (0, 1) 区间。',
        formula: 'p = σ(w₁·x₁ + w₂·x₂ + b)',
      },
      {
        title: 'Sigmoid 函数',
        body: 'σ(z) = 1 / (1 + e⁻ᶻ)。z 越大输出越接近 1，越小越接近 0，z = 0 时输出恰好为 0.5。',
        formula: 'σ(z) = 1 / (1 + e⁻ᶻ)',
      },
      {
        title: '交叉熵损失',
        body: '二元交叉熵对“高置信度却预测错误”施加强惩罚，梯度形式非常简洁：每个样本的误差乘以对应特征。',
        formula: 'L = -(1/n) Σ [y·log(p) + (1-y)·log(1-p)]',
      },
      {
        title: '决策边界',
        body: '当 w₁x₁ + w₂x₂ + b = 0 时概率恰为 0.5，这条直线就是两类之间的决策边界；特征变为更多维时，边界是一个超平面。',
        formula: 'w₁·x₁ + w₂·x₂ + b = 0',
      },
    ],
    datasetFile: 'logistic-regression.json',
    datasetName: '双特征二分类样本',
    datasetDescription: '90 条二维样本，两个特征线性组合后决定正负类别，带少量噪声。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: logisticSource,
    codeFile: 'logisticRegression.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'mlp',
    title: '多层感知机',
    english: 'Multilayer Perceptron',
    category: '神经网络 · 非线性分类',
    tagline: '隐藏层配合非线性激活，让模型学会弯曲的决策边界。',
    intro:
      '多层感知机把输入先映射到隐藏层，再映射到输出。隐藏层中的 tanh 激活让多层线性变换叠加出非线性表达能力；训练通过反向传播把输出误差逐层传回，更新每个连接权重。',
    principles: [
      {
        title: '前向传播',
        body: '输入经隐藏层线性变换后通过 tanh 激活，再由输出层线性组合并经过 Sigmoid 得到概率。隐藏层相当于自动学习出的非线性特征。',
        formula: 'h = tanh(W₁x + b₁)，p = σ(w₂ᵀh + b₂)',
      },
      {
        title: '非线性激活',
        body: '如果没有激活函数，多层线性变换仍等价于一层线性模型。tanh 把隐藏单元压缩到 (-1, 1)，为模型引入弯曲与饱和特性。',
        formula: 'tanh(z) = (eᶻ - e⁻ᶻ) / (eᶻ + e⁻ᶻ)',
      },
      {
        title: '反向传播',
        body: '输出层误差先乘以输出权重回传到隐藏层，再乘以 tanh 导数，得到每个隐藏单元对误差的贡献，最后按梯度更新全部权重和偏置。',
        formula: 'δ_out = p - y，δ_hidden = (W₂ᵀδ_out) ⊙ (1 - h²)',
      },
      {
        title: '为什么能分开双月',
        body: '双月形数据无法用一条直线分开。隐藏层把平面折叠成新的特征空间，输出层在新空间里划线，回到原空间就是一条弯曲边界。',
        formula: 'decision(x) = σ(w₂ᵀ tanh(W₁x + b₁) + b₂) ≥ 0.5',
      },
    ],
    datasetFile: 'mlp-two-moons.json',
    datasetName: '双月形分类样本',
    datasetDescription: '140 条交错月牙形样本，两个类别非线性可分，用来对比线性模型与神经网络。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: mlpSource,
    codeFile: 'mlp.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'kmeans',
    title: 'K-Means 聚类',
    english: 'K-Means Clustering',
    category: '无监督学习 · 聚类',
    tagline: '没有标签也能发现分组：反复执行“分配样本”和“移动中心”。',
    intro:
      'K-Means 把数据划分到 K 个簇。每轮先把每个样本分给最近的中心，再让每个中心移动到簇内样本的均值位置；不断重复直到中心几乎不再移动。训练过程本身就是一次迭代求解。',
    principles: [
      {
        title: '核心思想',
        body: '用 K 个中心点代表 K 个簇，每个样本只属于距离最近的中心。目标是最小化所有样本到所属中心的平方距离之和（簇内平方和）。',
        formula: 'J = Σ ‖xᵢ - μ_c(i)‖²',
      },
      {
        title: '初始化策略',
        body: '初始中心会明显影响结果。这里使用最远点初始化：先取第一个样本，之后每次选择距离已有中心最远的样本作为新中心，减少撞到同一簇的概率。',
        formula: 'next = argmaxₓ min_c ‖x - μ_c‖²',
      },
      {
        title: '迭代更新',
        body: '分配步骤固定中心、更新每个样本的簇标记；更新步骤固定簇标记、把中心移到簇内样本均值。每一步都会让目标函数不增加。',
        formula: 'μ_c = (1 / |C_c|) Σ xᵢ，xᵢ ∈ C_c',
      },
      {
        title: '推理方式',
        body: '训练结束后保留 K 个中心。推理只需要计算新样本到各中心的距离，返回最近中心的编号及距离。',
        formula: 'cluster = argmin_c ‖x - μ_c‖',
      },
    ],
    datasetFile: 'kmeans-blobs.json',
    datasetName: '三簇二维点集',
    datasetDescription: '96 条二维样本，自然分布在三个聚类中心附近，训练时不使用标签列。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '占位' },
    ],
    source: kmeansSource,
    codeFile: 'kmeans.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'decision-tree',
    title: '决策树',
    english: 'Decision Tree',
    category: '监督学习 · 可解释分类',
    tagline: '用一串特征阈值问题把特征空间切成长方体区域。',
    intro:
      '决策树从根节点开始，每次选择一个特征和阈值把样本切成左右两部分，递归生长直到满足停止条件。预测就是从根节点按条件一路走到叶子，用叶子里占多数的类别作为结果。',
    principles: [
      {
        title: '核心思想',
        body: '每次只做一个可解释的判断，例如“x1 ≤ 4.8 吗？”。把样本空间按轴对齐的超平面逐步细分，每个叶子对应一个区域和该区域里的多数类别。',
        formula: 'if x_j ≤ t then go left else go right',
      },
      {
        title: '基尼不纯度',
        body: '衡量一个节点里类别是否混杂。只有单一类别时 Gini = 0；类别越均匀不纯度越高。划分的目标是让左右子节点的加权不纯度最小。',
        formula: 'Gini = 1 - Σ p_k²',
      },
      {
        title: '寻找最优划分',
        body: '枚举每个特征的候选阈值（排序后相邻值的重点），计算切分后的加权基尼不纯度，选择下降最多的那个特征和阈值。',
        formula: 'score = (n_L/n)·Gini_L + (n_R/n)·Gini_R',
      },
      {
        title: '剪枝与停止',
        body: '不限制深度会记住噪声。最大深度与最小分裂样本数限制树的复杂度；样本不足、纯度已为零或无法继续降低不纯度时停止分裂。',
        formula: 'stop if depth ≥ max_depth or |S| < min_samples',
      },
    ],
    datasetFile: 'decision-tree.json',
    datasetName: '三区域分类样本',
    datasetDescription: '108 条二维三分类样本，三个类别分别聚集在平面不同区域。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: decisionTreeSource,
    codeFile: 'decisionTree.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'naive-bayes',
    title: '朴素贝叶斯',
    english: 'Gaussian Naive Bayes',
    category: '概率模型 · 多分类',
    tagline: '用先验概率与高斯条件概率，快速算出每个类别的后验概率。',
    intro:
      '朴素贝叶斯假设各个特征在给定类别下相互独立，并为每个类别分别估计特征的均值和方差。训练只需要统计各类样本的先验、均值与方差；推理时用贝叶斯公式合并各特征的条件概率，选择后验概率最大的类别。',
    principles: [
      {
        title: '贝叶斯定理',
        body: '分类器先计算“在类别 c 下观察到 x 的概率”乘以“类别 c 的先验概率”，再归一化成后验概率。样本最终属于后验概率最大的类别。',
        formula: 'P(c | x) ∝ P(c) · P(x | c)',
      },
      {
        title: '条件独立假设',
        body: '“朴素”指假设给定类别后各特征相互独立，于是联合概率可以拆成每个特征概率的乘积。这把高维联合分布估计简化为逐个特征估计。',
        formula: 'P(x₁, x₂ | c) = P(x₁ | c) · P(x₂ | c)',
      },
      {
        title: '高斯连续特征',
        body: '连续特征使用高斯分布建模：每个类别为每个特征保存均值和方差，训练就是按类别分组求样本均值和方差；加入方差平滑避免概率为零或过小。',
        formula: 'P(x | c) = N(μ_c, σ²_c)',
      },
      {
        title: '对数空间推理',
        body: '连续连乘容易下溢，推理时改为对概率取对数再相加，最后用 Softmax 转回各类后验概率。',
        formula: 'log P(c | x) = log P(c) + Σ log N(xⱼ; μ_cj, σ²_cj)',
      },
    ],
    datasetFile: 'naive-bayes.json',
    datasetName: '三类别高斯簇样本',
    datasetDescription: '120 条二维三分类样本，三个类别具有不同均值与方差。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: naiveBayesSource,
    codeFile: 'naiveBayes.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'svm',
    title: '支持向量机',
    english: 'Linear SVM',
    category: '监督学习 · 间隔分类',
    tagline: '不只想分开类别，还希望两类之间的间隔尽可能宽。',
    intro:
      '线性支持向量机寻找一个分类超平面，使离边界最近的样本到边界的间隔最大化。这里使用合页损失加 L2 正则化，通过次梯度下降训练；推理只需计算样本到超平面的符号距离。',
    principles: [
      {
        title: '最大间隔思想',
        body: '在所有能分开两类的直线中，SVM 选择与最近样本距离最大的那条。最大化间隔等价于最小化权重平方和，让决策边界尽量远离两类样本。',
        formula: 'min ½‖w‖² s.t. yᵢ(w·xᵢ + b) ≥ 1',
      },
      {
        title: '合页损失',
        body: '当样本被正确分类且间隔大于等于 1 时损失为 0；否则损失为 1 - y(w·x + b)。只有间隔内或分错的样本会产生梯度，它们就是“支持向量”的候选。',
        formula: 'L = ½λ‖w‖² + (1/n) Σ max(0, 1 - yᵢ(w·xᵢ + b))',
      },
      {
        title: '次梯度下降',
        body: '合页损失在间隔为 1 处不可导，但使用次梯度即可更新：违规样本把权重往正确方向推，同时 L2 正则化持续收缩权重。',
        formula: 'w ← w - η(λw - Σ yᵢxᵢ · I[yᵢscoreᵢ < 1]/n)',
      },
      {
        title: '推理与间隔',
        body: '推理计算 score = w·x + b，正数判为正类、负数判为负类；score 的绝对值表示样本离决策边界的距离，越大越有把握。',
        formula: 'ŷ = sign(w·x + b)',
      },
    ],
    datasetFile: 'svm.json',
    datasetName: '线性间隔分类样本',
    datasetDescription: '100 条二维二分类样本，线性可分且边界附近带少量噪声。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: svmSource,
    codeFile: 'svm.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'pca',
    title: '主成分分析',
    english: 'Principal Component Analysis',
    category: '无监督学习 · 降维',
    tagline: '找到数据方差最大的方向，用更少维度保留尽可能多的信息。',
    intro:
      'PCA 先对数据去中心化，再计算协方差矩阵的特征值与特征向量。最大特征值对应的方向就是第一主成分，也就是数据投影后方差最大的方向；把样本投影到主成分上就完成降维，反向投影还能重构原坐标。',
    principles: [
      {
        title: '中心化',
        body: 'PCA 关心样本之间的差异，因此先减去每个特征的均值，把点云平移到原点。均值本身不携带方差信息。',
        formula: 'x̃ = x - μ',
      },
      {
        title: '协方差矩阵',
        body: '协方差矩阵描述两个特征各自方差以及它们共同变化的程度。对角线是方差，非对角线是协方差，它完全概括了二维线性相关的结构。',
        formula: 'Σ = (1/n) Σ (xᵢ - μ)(xᵢ - μ)ᵀ',
      },
      {
        title: '特征分解',
        body: '协方差矩阵的特征向量给出正交方向，特征值表示数据在该方向上的方差。二维情况下可直接求出两个特征值与两个互相垂直的单位方向。',
        formula: 'Σv = λv',
      },
      {
        title: '解释方差与重构',
        body: '特征值占比 λᵢ / Σλ 表示该主成分保留的方差比例。新样本减去均值后与主成分做点积得到投影坐标，再乘回主成分加均值即可重构。',
        formula: 'z = (x - μ)·v₁，x̂ = μ + z·v₁',
      },
    ],
    datasetFile: 'pca.json',
    datasetName: '相关二维点云样本',
    datasetDescription: '110 条二维样本，两个特征高度相关，点云沿对角线方向延伸。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
    ],
    source: pcaSource,
    codeFile: 'pca.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'knn',
    title: 'K 近邻',
    english: 'K-Nearest Neighbors',
    category: '监督学习 · 实例学习',
    tagline: '没有显式训练过程：推理时直接在新样本周围找最近的 K 个邻居投票。',
    intro:
      'K 近邻是一种懒惰学习算法。训练阶段只保存带标签的样本；推理阶段计算新样本到所有训练样本的距离，选出最近的 K 个邻居，按它们的类别投票决定预测结果。K 值决定模型在平滑与细节之间的取舍。',
    principles: [
      {
        title: '懒惰学习',
        body: 'KNN 不在训练阶段拟合参数，而是把训练样本原样保留。所有计算推迟到推理时进行，因此新增样本不需要重新训练。',
        formula: 'train(D) = D',
      },
      {
        title: '距离度量',
        body: '对连续特征通常使用欧氏距离。样本越接近，被认为越可能属于同一类别；特征量纲差异大时需要先做标准化。',
        formula: 'd(x, q) = √((x₁ - q₁)² + (x₂ - q₂)²)',
      },
      {
        title: '多数投票',
        body: '取距离最小的 K 个样本，统计每个类别出现次数，票数最高的类别作为预测结果；置信度就是获胜类别票数占 K 的比例。',
        formula: 'ŷ = argmax_c Σ I[yᵢ = c]',
      },
      {
        title: 'K 值的影响',
        body: 'K 太小会受噪声点影响，决策边界破碎；K 太大会过度平滑边界。实际中通过验证集或交叉验证选择 K。',
        formula: 'small K → high variance，large K → high bias',
      },
    ],
    datasetFile: 'knn.json',
    datasetName: '三类别近邻样本',
    datasetDescription: '120 条二维三分类样本，三个类别在平面上交错分布。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: knnSource,
    codeFile: 'knn.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'random-forest',
    title: '随机森林',
    english: 'Random Forest',
    category: '集成学习 · 分类',
    tagline: '用自助采样训练多棵决策树，再让它们投票，降低单棵树的方差。',
    intro:
      '随机森林并行训练多棵决策树。每棵树使用有放回自助采样得到的不同训练子集，因此会看到略有差异的数据并长出不同结构；预测时所有树投票，多数票获胜。未被某棵树抽到的样本称为袋外（OOB）样本，可以用来估计泛化误差。',
    principles: [
      {
        title: 'Bagging 自助采样',
        body: '从原始数据集中有放回地抽取与原始数量相同的样本，组成每棵树的训练集。约 36.8% 的样本不会被抽到，这些袋外样本可用于免费验证。',
        formula: 'D_b = sample(D, n, replace = true)',
      },
      {
        title: '基学习器多样性',
        body: '每棵树在不同数据子集上独立生长，切分特征与阈值因此不同。组合多个高方差低偏差的树，可以显著降低整体预测方差。',
        formula: 'T₁, T₂, …, T_B 独立训练',
      },
      {
        title: '集成投票',
        body: '分类时每棵树给出一个类别，森林取票数最多的类别；某类票数占树总数的比例可作为集成置信度。',
        formula: 'ŷ = argmax_c Σ I[T_b(x) = c]',
      },
      {
        title: '袋外误差',
        body: '对每个样本，只使用没在训练集中抽到它的那些树做预测，再统计正确率，得到不需要单独验证集的 OOB 误差估计。',
        formula: 'OOB error = mean(yᵢ ≠ T_b(xᵢ)), i ∉ D_b',
      },
    ],
    datasetFile: 'random-forest.json',
    datasetName: '带噪声的三区域样本',
    datasetDescription: '150 条二维三分类样本，类别区域存在重叠，适合对比单棵树与集成效果。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: randomForestSource,
    codeFile: 'randomForest.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'q-learning',
    title: 'Q-Learning',
    english: 'Tabular Q-Learning',
    category: '强化学习 · 价值迭代',
    tagline: '在网格世界里试错，用奖励信号直接学习每个状态下动作的价值。',
    intro:
      'Q-Learning 让智能体在环境中不断尝试动作，观察即时奖励和下一个状态，然后用时序差分公式更新状态-动作价值表 Q(s, a)。训练时使用 ε-贪心策略探索未知动作；训练完成后选择 Q 值最大的动作即可得到贪心策略。',
    principles: [
      {
        title: '马尔可夫决策过程',
        body: '智能体在状态 s 选择动作 a，获得奖励 r 并转移到状态 s\'。目标是找到一个策略，使从起点出发的长期累计折扣奖励最大。',
        formula: 'state s → action a → reward r, next state s\'',
      },
      {
        title: 'Q 表与贝尔曼方程',
        body: 'Q(s, a) 表示在状态 s 执行动作 a 后的预期长期回报。它应该等于即时奖励加上下一状态最优动作价值按折扣因子 γ 衰减后的结果。',
        formula: 'Q*(s, a) = r + γ · max_a\' Q*(s\', a\')',
      },
      {
        title: '时序差分更新',
        body: '每走一步都用“实际奖励 + 下一状态最大 Q 值”作为目标，把当前 Q 值向目标移动学习率 α 倍。不需要知道环境转移概率，只需要不断采样轨迹。',
        formula: 'Q(s,a) ← Q(s,a) + α(r + γ max Q(s\',a\') - Q(s,a))',
      },
      {
        title: '探索与利用',
        body: '训练时以 ε 概率随机选动作探索环境，以 1-ε 概率选当前最优动作；ε 随着训练推进逐渐衰减。推理时关闭探索，完全按最大 Q 值行动。',
        formula: 'a = random if u < ε else argmax_a Q(s, a)',
      },
    ],
    datasetFile: 'q-learning.json',
    datasetName: '6×6 网格世界',
    datasetDescription: '包含起点、终点、墙壁与陷阱的网格地图，用于训练 Q-Learning 智能体。',
    datasetColumns: [
      { key: 'kind', label: '类型' },
      { key: 'row', label: '行' },
      { key: 'col', label: '列' },
    ],
    source: qLearningSource,
    codeFile: 'qlearning.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'perceptron',
    title: '感知机',
    english: 'Perceptron',
    category: '监督学习 · 线性分类',
    tagline: '错分样本把权重往正确方向推，线性可分数据保证有限步收敛。',
    intro:
      '感知机是最早的神经网络模型之一。它对样本计算线性打分并取符号作为类别；若预测与实际标签不一致，就用学习率把权重向错误样本的反方向修正。反复遍历训练集直到没有错分样本，就得到一条分离两类的超平面。',
    principles: [
      {
        title: '线性神经元',
        body: '把输入特征乘以权重求和并加上偏置，得到带符号的分数；正数判为正类，负数判为负类，分数绝对值表示样本离决策边界的距离。',
        formula: 'f(x) = sign(w₁x₁ + w₂x₂ + b)',
      },
      {
        title: '学习规则',
        body: '只关心误分类样本：当 y·(w·x + b) ≤ 0 时，按学习率 η 更新权重和偏置。正确分类的样本不会改变参数。',
        formula: 'w ← w + η·y·x，b ← b + η·y（仅误分类时）',
      },
      {
        title: '收敛性质',
        body: '如果两类数据线性可分，感知机学习规则保证在有限次更新后找到某个分离超平面；但如果数据不可分，权重会不断震荡，需要限制迭代轮数。',
        formula: 'linearly separable ⇒ finite convergence',
      },
      {
        title: '推理方式',
        body: '推理只需要一次线性打分并取符号，计算复杂度与特征维度成正比；与逻辑回归不同，感知机输出硬类别而不是概率。',
        formula: 'ŷ = 1 if w·x + b ≥ 0 else 0',
      },
    ],
    datasetFile: 'perceptron.json',
    datasetName: '线性可分二分类样本',
    datasetDescription: '90 条二维二分类样本，存在清晰间隔，确保感知机在线更新收敛。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: perceptronSource,
    codeFile: 'perceptron.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'gmm',
    title: '高斯混合模型',
    english: 'Gaussian Mixture Model',
    category: '无监督学习 · 概率聚类',
    tagline: '用多个高斯分布的加权组合描述数据，用 EM 算法迭代估计参数。',
    intro:
      '高斯混合模型假设数据由 K 个高斯分布混合生成，每个分量有权重、均值向量和协方差矩阵。训练使用 EM 算法：E 步计算每个样本属于各分量的后验概率（软分配），M 步用这些概率加权更新分量参数；推理时返回概率最高的分量及其后验概率。',
    principles: [
      {
        title: '混合分布',
        body: '每个样本的概率是 K 个高斯分布密度的加权和。与 K-Means 的硬分配不同，GMM 给出每个样本属于各分量的概率，能表达不确定性与不同形状的簇。',
        formula: 'P(x) = Σ πₖ · N(x; μₖ, Σₖ)',
      },
      {
        title: 'E 步： Responsibilities',
        body: '固定当前参数，用贝叶斯公式计算每个样本属于每个分量的后验概率（责任度）。所有责任度之和为 1，表示软聚类归属。',
        formula: 'rᵢₖ = πₖ N(xᵢ; μₖ, Σₖ) / Σⱼ πⱼ N(xᵢ; μⱼ, Σⱼ)',
      },
      {
        title: 'M 步：参数更新',
        body: '把责任度当作样本权重，更新每个分量的权重、均值和协方差。每轮 EM 都会让对数似然不下降，直到似然变化很小。',
        formula: 'μₖ = Σ rᵢₖxᵢ / Σ rᵢₖ',
      },
      {
        title: '推理方式',
        body: '训练完成后保留各分量参数。推理对新样本计算各分量的加权密度并归一化，输出后验概率最大的簇编号与概率。',
        formula: 'cluster = argmaxₖ P(k | x)',
      },
    ],
    datasetFile: 'gmm.json',
    datasetName: '三高斯簇点集',
    datasetDescription: '120 条二维样本，来自三个不同位置与形状的高斯簇，用于 EM 软聚类。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '占位' },
    ],
    source: gmmSource,
    codeFile: 'gmm.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'matrix-factorization',
    title: '矩阵分解',
    english: 'Matrix Factorization',
    category: '推荐系统 · 协同过滤',
    tagline: '把稀疏评分矩阵拆成用户与物品的隐因子向量，预测缺失评分。',
    intro:
      '协同过滤中大量用户-物品评分是缺失的。矩阵分解为每个用户和物品学习一个低维隐因子向量，用全局均值、用户偏置、物品偏置以及两个向量的点积来预测评分；训练使用随机梯度下降最小化观测评分的平方误差，推理时对任意用户-物品对给出预测分数。',
    principles: [
      {
        title: '隐因子模型',
        body: '假设用户偏好和物品属性都可以压缩到同一个低维空间。用户向量与物品向量的点积越大，表示匹配度越高；维度称为因子数量。',
        formula: 'r̂_ui ≈ μ + b_u + b_i + p_uᵀ q_i',
      },
      {
        title: '偏置项',
        body: '有些用户倾向给高分，有些物品普遍受欢迎。全局均值加上用户偏置和物品偏置先捕捉这些系统差异，剩余部分交给隐因子交互。',
        formula: 'μ = mean(rating)，b_u, b_i 学习得到',
      },
      {
        title: '随机梯度下降',
        body: '逐个观测评分计算误差 e = r - r̂，沿误差方向更新用户/物品偏置与隐因子，并用 L2 正则约束权重不要过大。',
        formula: 'p_u ← p_u + η(e·q_i - λp_u)',
      },
      {
        title: '推荐推理',
        body: '训练完成后只需保存隐因子与偏置。对目标用户和每个候选物品计算预测评分并排序，即可生成推荐列表；评分被限制在 1 到 5 之间。',
        formula: 'top-k = argsortᵢ r̂_ui',
      },
    ],
    datasetFile: 'matrix-factorization.json',
    datasetName: '用户-物品评分矩阵',
    datasetDescription: '6 位用户对 6 个物品的 26 条显式评分（1–5 分），用于协同过滤训练与预测。',
    datasetColumns: [
      { key: 'user', label: '用户' },
      { key: 'item', label: '物品' },
      { key: 'rating', label: '评分' },
    ],
    source: matrixFactorizationSource,
    codeFile: 'matrixFactorization.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'autoencoder',
    title: '自编码器',
    english: 'Autoencoder',
    category: '神经网络 · 无监督降维',
    tagline: '让神经网络把输入压缩到瓶颈层，再尽可能原样重构回来。',
    intro:
      '自编码器由编码器、瓶颈层和解码器组成。编码器把高维输入压缩成低维表示，解码器再把它还原成输入。训练目标是最小化重构误差，没有任何标签；瓶颈层被迫学习数据中最关键的压缩特征，推理时既可提取瓶颈表示，也可观察重构效果。',
    principles: [
      {
        title: '编码与解码',
        body: '编码器把输入映射到隐藏层，瓶颈层进一步压缩为低维向量 z，解码器再从 z 还原输入。隐藏层使用 tanh 激活提供非线性。',
        formula: 'z = encoder(x)，x̂ = decoder(z)',
      },
      {
        title: '瓶颈约束',
        body: '瓶颈维度小于输入维度，强迫网络丢弃次要信息、保留数据的主要结构。若瓶颈是线性且没有隐藏层，它等价于 PCA；加入非线性激活后可以学习弯曲流形。',
        formula: 'dim(z) < dim(x)',
      },
      {
        title: '重构损失',
        body: '损失函数计算输入与重构输出的差异。对连续二维数据使用均方误差，让每个样本的重建点尽量贴近原始点。',
        formula: 'L = (1/n) Σ ‖xᵢ - x̂ᵢ‖²',
      },
      {
        title: '反向传播',
        body: '误差从输出层逐层传回编码器，链式法则更新每一个权重和偏置。训练完成后推理只需一次前向传播。',
        formula: 'θ ← θ - η · ∂L/∂θ',
      },
    ],
    datasetFile: 'autoencoder.json',
    datasetName: '曲线流形二维样本',
    datasetDescription: '120 条二维样本，分布在弯曲的一维流形附近，带少量噪声。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '占位' },
    ],
    source: autoencoderSource,
    codeFile: 'autoencoder.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'lda',
    title: '线性判别分析',
    english: 'Linear Discriminant Analysis',
    category: '监督学习 · 线性判别',
    tagline: '假设各类共享协方差，寻找让类别分离度最大的线性判别方向。',
    intro:
      '线性判别分析同时使用类内散布和类间差异。它假设所有类别共享同一个协方差矩阵，估计出池化协方差后，为每个类别构造线性判别函数；推理时计算各类得分并取最大值，得到线性决策边界与后验概率。',
    principles: [
      {
        title: '类内与类间',
        body: '好的判别方向应该让同类样本尽量紧凑（类内散度小），同时让不同类的均值尽量分开（类间差异大）。LDA 正是沿着这两个指标的比值寻找方向。',
        formula: 'maximize (类间散度) / (类内散度)',
      },
      {
        title: '池化协方差',
        body: '假设所有类别共享同一个协方差矩阵，用每个样本减去所属类别均值后的外积求平均，得到池化协方差 Σ，再求逆用于线性判别函数。',
        formula: 'Σ = (1/n) Σ (xᵢ - μ_yᵢ)(xᵢ - μ_yᵢ)ᵀ',
      },
      {
        title: '线性判别函数',
        body: '对每个类别 c 计算权重向量 w_c = Σ⁻¹μ_c 和截距项，把二次项用共享协方差消掉后得到关于 x 的线性打分，因此类别之间是直线边界。',
        formula: 'score_c(x) = w_cᵀx + b_c，w_c = Σ⁻¹μ_c',
      },
      {
        title: '后验概率',
        body: '对各类得分做 Softmax 即可得到后验概率；得分最高的类别作为预测结果，概率差越大说明分类越有把握。',
        formula: 'P(c | x) = softmax(score_c(x))',
      },
    ],
    datasetFile: 'lda.json',
    datasetName: '三类别同协方差样本',
    datasetDescription: '120 条二维三分类样本，各类均值不同但协方差相近。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: ldaSource,
    codeFile: 'lda.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'dbscan',
    title: 'DBSCAN',
    english: 'Density-Based Clustering',
    category: '无监督学习 · 密度聚类',
    tagline: '按邻域密度把点连成簇，能发现任意形状的簇并识别噪声点。',
    intro:
      'DBSCAN 通过邻域半径 ε 和最少点数 minPts 定义密度。邻域内点足够多的样本是核心点；从核心点出发把密度可达的点不断加入同一簇；既不是核心点也不在任何核心点邻域内的点被标记为噪声。它不需要预先指定簇数量，也能处理弯月形等非凸簇。',
    principles: [
      {
        title: '邻域与核心点',
        body: '对每个样本统计半径 ε 内的样本数量（包含自身）。若数量不少于 minPts，该点就是核心点；否则可能是边界点或噪声点。',
        formula: '|N_ε(x)| ≥ minPts',
      },
      {
        title: '密度可达与边界点',
        body: '如果点 q 在核心点 p 的 ε 邻域内，则 q 密度直达于 p；通过一串核心点相连可以到达更远的点。落在核心点邻域内但自身不是核心点的样本是边界点。',
        formula: 'q ∈ N_ε(p) 且 p 是核心点 ⇒ p → q',
      },
      {
        title: '簇扩展过程',
        body: '遍历样本，遇到未访问的核心点就创建新簇，用队列不断取出邻域点扩展，直到没有新的密度可达点；无法扩展开的非核心点最终成为噪声。',
        formula: 'cluster = 所有密度可达样本的连通分量',
      },
      {
        title: '推理与噪声',
        body: '训练后保存每个样本的簇标记。推理时找到距离新样本最近的已有点：若在 ε 范围内则继承其簇标记，否则判定为噪声。',
        formula: 'dist(x, nearest) ≤ ε ? cluster(nearest) : noise',
      },
    ],
    datasetFile: 'dbscan.json',
    datasetName: '双月弧与噪声点集',
    datasetDescription: '两个弯月形簇加少量随机噪声点，用于演示密度聚类与噪声识别。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '占位' },
    ],
    source: dbscanSource,
    codeFile: 'dbscan.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'gradient-boosting',
    title: '梯度提升树',
    english: 'Gradient Boosting',
    category: '集成学习 · 回归',
    tagline: '每一棵新树都拟合上一轮的残差，逐步把预测误差压到最小。',
    intro:
      '梯度提升树以常数预测作为起点，然后依次训练回归树去拟合当前模型的残差（梯度负方向）。每棵新树只贡献一小步，乘以学习率后累加到已有预测上；多轮叠加后，弱学习器组合成强回归模型，能拟合复杂非线性曲线。',
    principles: [
      {
        title: '加法模型',
        body: '最终预测是所有树输出的加权和，再加上初始常数预测。每棵树只学习当前预测与真实值之间的残差，逐步修正已有误差。',
        formula: 'F_M(x) = F₀ + η Σ h_m(x)',
      },
      {
        title: '拟合残差',
        body: '对平方损失，负梯度就是当前残差 y - F(x)。第 m 轮用回归树 h_m 去拟合残差，让树在残差大的区域继续分裂。',
        formula: 'rᵢ = yᵢ - F_{m-1}(xᵢ)',
      },
      {
        title: '收缩与深度',
        body: '学习率 η 控制每棵树的影响：越小越稳但需要更多树。树深度限制单棵树的复杂度，浅树作弱学习器避免过拟合。',
        formula: 'F_m(x) = F_{m-1}(x) + η · h_m(x)',
      },
      {
        title: '推理方式',
        body: '推理只需把样本依次送入每棵树，将所有预测值乘以学习率求和再加上基准值，计算量随树数量线性增长。',
        formula: 'predict(x) = F₀ + η Σ h_m(x)',
      },
    ],
    datasetFile: 'gradient-boosting.json',
    datasetName: '带起伏的一维回归样本',
    datasetDescription: '60 条一维回归样本，包含二次趋势与正弦起伏，适合树模型分段逼近。',
    datasetColumns: [
      { key: 'x', label: '输入 x' },
      { key: 'y', label: '目标 y' },
    ],
    source: gradientBoostingSource,
    codeFile: 'gradientBoosting.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'polynomial-regression',
    title: '多项式回归',
    english: 'Polynomial Regression',
    category: '监督学习 · 非线性回归',
    tagline: '把输入扩展成幂次特征后仍用线性回归求解，得到弯曲的拟合曲线。',
    intro:
      '多项式回归把单个特征 x 扩展为 [1, x, x², …, x^d] 的基函数向量，再对这些新特征做线性组合。模型对参数仍然是线性的，因此可以用梯度下降训练；通过选择多项式阶数，可以在欠拟合与过拟合之间调节曲线复杂度。',
    principles: [
      {
        title: '特征扩展',
        body: '线性模型只能画直线。把输入扩展为不同幂次的基函数后，线性组合就变成关于原始 x 的多项式曲线，阶数 d 决定曲线的弯曲程度。',
        formula: 'ŷ = w₀ + w₁x + w₂x² + … + w_dx^d',
      },
      {
        title: '特征归一化',
        body: '高次幂会让数值范围急剧放大，导致梯度不稳定。训练前先将 x 标准化为均值 0、标准差 1，再计算基函数，预测时用同一组均值和标准差变换新输入。',
        formula: 'z = (x - μ) / σ',
      },
      {
        title: '梯度下降',
        body: '对平方损失求关于每个系数的梯度，按学习率迭代更新。阶数越高参数越多，拟合能力越强，但高噪声下容易把噪声也学进曲线。',
        formula: 'wⱼ ← wⱼ - η · ∂L/∂wⱼ',
      },
      {
        title: '推理方式',
        body: '推理把新输入先做同样标准化，再计算各阶幂次并乘以系数求和，得到预测值；计算量与阶数成正比。',
        formula: 'predict(x) = Σⱼ wⱼ · zʲ',
      },
    ],
    datasetFile: 'polynomial-regression.json',
    datasetName: '三次多项式趋势样本',
    datasetDescription: '70 条一维回归样本，目标近似三次函数并带随机噪声。',
    datasetColumns: [
      { key: 'x', label: '输入 x' },
      { key: 'y', label: '目标 y' },
    ],
    source: polynomialRegressionSource,
    codeFile: 'polynomialRegression.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'apriori',
    title: 'Apriori 关联规则',
    english: 'Apriori Association Rules',
    category: '无监督学习 · 频繁模式挖掘',
    tagline: '从购物篮中挖掘“买了 A 的人往往也会买 B”的频繁项集与关联规则。',
    intro:
      'Apriori 从单个商品开始，逐层生成候选组合并统计支持度，只保留频繁项集；利用频繁项集的所有子集也必须频繁这一性质剪枝。随后对每个频繁项集拆分前件和后件，计算置信度与提升度，得到可解释的关联规则。',
    principles: [
      {
        title: '支持度',
        body: '支持度是包含某个项集的事务占总事务的比例，衡量项集出现的普遍程度。低于最小支持度阈值的项集会被剪掉。',
        formula: 'support(X) = count(X) / N',
      },
      {
        title: 'Apriori 剪枝',
        body: '如果某个项集是频繁的，那么它所有子集都必然频繁；反之，包含非频繁子集的候选集可以直接丢弃。算法按项数逐层扩展，避免枚举全部组合。',
        formula: 'X ⊆ Y 且 Y 频繁 ⇒ X 频繁',
      },
      {
        title: '置信度与提升度',
        body: '置信度表示前件出现时后件出现的条件概率；提升度比较置信度与后件基础概率，大于 1 说明前件确实提高了后件出现的可能。',
        formula: 'confidence(A→B) = support(A∪B) / support(A)',
      },
      {
        title: '推荐推理',
        body: '给定用户已选商品集合，找出所有前件被该集合包含的规则，按置信度与提升度综合排序后推荐后件商品，并展示命中的规则。',
        formula: 'lift(A→B) = confidence(A→B) / support(B)',
      },
    ],
    datasetFile: 'apriori.json',
    datasetName: '购物篮交易样本',
    datasetDescription: '30 条购物篮交易记录，包含牛奶、面包、鸡蛋、苹果、咖啡与茶叶等商品。',
    datasetColumns: [
      { key: 'id', label: '交易编号' },
      { key: 'items', label: '商品列表' },
    ],
    source: aprioriSource,
    codeFile: 'apriori.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'rbf',
    title: '径向基函数网络',
    english: 'Radial Basis Function Network',
    category: '神经网络 · 非线性分类',
    tagline: '用一组径向基函数覆盖特征空间，再线性组合输出类别概率。',
    intro:
      '径向基函数（RBF）网络在隐藏层放置若干中心点，每个隐藏单元输出输入到中心距离的指数衰减值。距离越近激活越强，多个局部感受野经线性加权求和后通过 Sigmoid 输出概率；这种结构适合学习同心圆等局部非线性区域。',
    principles: [
      {
        title: '径向基函数',
        body: '每个隐藏单元对应一个中心 c 和宽度 σ，输出只依赖输入到中心的欧氏距离。距离为 0 时激活最大，远离中心后迅速衰减到 0。',
        formula: 'φⱼ(x) = exp(-‖x - cⱼ‖² / 2σ²)',
      },
      {
        title: '中心选择',
        body: '中心决定局部感受野的位置。这里用最远点采样从训练样本中挑选中心：先取第一个样本，之后每次选择离已有中心最远的样本，让中心尽量覆盖整个输入空间。',
        formula: 'c_next = argmaxₓ minⱼ ‖x - cⱼ‖²',
      },
      {
        title: '线性输出层',
        body: '隐藏层输出经过 Sigmoid 映射为概率：对径向基激活做线性组合并加偏置。训练使用交叉熵损失，按梯度下降更新输出权重与偏置，中心固定不动。',
        formula: 'p = σ(b + Σ wⱼ φⱼ(x))',
      },
      {
        title: '推理方式',
        body: '推理时计算输入到每个中心的距离并得到激活值，一次线性组合即可输出概率与类别。宽度越小区域越局部，越大越平滑。',
        formula: 'ŷ = 1 if p ≥ 0.5 else 0',
      },
    ],
    datasetFile: 'rbf.json',
    datasetName: '同心圆环二分类样本',
    datasetDescription: '160 条二维样本，外圈为负类、内圈为正类，属于非线性可分数据。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: rbfSource,
    codeFile: 'rbf.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'pagerank',
    title: 'PageRank',
    english: 'PageRank',
    category: '图算法 · 网络排序',
    tagline: '每个页面的重要性等于指向它的页面重要性之和，通过幂迭代求解。',
    intro:
      'PageRank 把网页看成有向图：页面把自身分值按出度平分给自己链接的页面，同时每个页面获得一份来自阻尼系数的均匀基础分。反复迭代这一更新直到分值收敛，就得到所有节点的全局重要性排序；悬挂节点（没有出边）的分值被平均分给全图。',
    principles: [
      {
        title: '随机游走模型',
        body: '想象一个随机点击链接的用户：以概率 d 点击当前页面上的任意链接，以概率 1-d 随机跳到任意页面。长期停留在每个页面上的概率分布就是 PageRank 分值。',
        formula: 'π = (1-d)/N · 1 + d · Pᵀπ',
      },
      {
        title: '按出度分摊',
        body: '节点 i 把自己的当前分值平均分给它的每一个出邻居：如果指向 j，就给 j 贡献 d·πᵢ/deg(i)。入链越多、来源越重要的节点分值越高。',
        formula: 'contrib(i → j) = d · πᵢ / out_degree(i)',
      },
      {
        title: '悬挂节点处理',
        body: '没有出边的节点无法分配分值，会把它的贡献平均分给所有节点，避免总概率质量流失。',
        formula: 'dangling_share = d · Σ π_dangling / N',
      },
      {
        title: '幂迭代收敛',
        body: '从均匀分布开始反复应用更新公式，记录每轮前后分值的 L1 残差；残差足够小即收敛。推理直接读取收敛后的分值并给出排名。',
        formula: 'residual = Σ |π_new - π_old|',
      },
    ],
    datasetFile: 'pagerank.json',
    datasetName: '有向网页链接图',
    datasetDescription: '8 个节点与 18 条有向边组成的小型链接图，用于演示节点重要性迭代计算。',
    datasetColumns: [
      { key: 'from', label: '起点' },
      { key: 'to', label: '终点' },
    ],
    source: pagerankSource,
    codeFile: 'pagerank.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'hmm',
    title: '隐马尔可夫模型',
    english: 'Hidden Markov Model',
    category: '概率模型 · 序列标注',
    tagline: '观测背后藏着看不见的状态链，用转移概率与发射概率还原最可能路径。',
    intro:
      '隐马尔可夫模型描述一条离散隐状态序列和由它生成的观测序列：隐藏状态按转移矩阵变化，每个状态按发射分布产生观测。给定带隐状态标注的训练序列，可以直接统计初始、转移和发射概率；推理时使用维特比动态规划找出与观测序列最匹配的隐状态路径。',
    principles: [
      {
        title: '状态与观测',
        body: '系统在任意时刻处于某个隐藏状态（如晴天/雨天），状态本身不可直接观测；我们只能看到由状态按发射概率生成的外在观测（如散步/购物/打扫）。',
        formula: '隐状态 sₜ → 发射概率 → 观测 oₜ',
      },
      {
        title: '马尔可夫与发射假设',
        body: '下一时刻状态只依赖当前状态，当前观测只依赖当前状态。完整模型由初始分布 π、转移矩阵 A 和发射矩阵 B 三组参数描述。',
        formula: 'A[s,s\'] = P(s_{t+1}=s\' | s_t=s)',
      },
      {
        title: '参数估计',
        body: '有标注数据时用频率估计参数：统计初始状态、相邻状态转移、状态对应观测次数，加上平滑量后归一化，避免未出现事件概率为 0。',
        formula: 'P̂(x) = (count(x) + α) / (Σ count + α·|X|)',
      },
      {
        title: '维特比解码',
        body: '对观测序列逐步计算“以状态 s 结尾的最可能路径对数概率”，记录每一步的最优前驱状态，最后回溯得到整条最可能隐状态路径。',
        formula: 'δₜ(s) = max_s\' [δ_{t-1}(s\') + log A(s\',s)] + log B(s,oₜ)',
      },
    ],
    datasetFile: 'hmm.json',
    datasetName: '天气与活动观测序列',
    datasetDescription: '60 天连续序列，隐状态 0=晴、1=雨，观测 0=散步、1=购物、2=打扫。',
    datasetColumns: [
      { key: 'step', label: '时间步' },
      { key: 'state', label: '隐状态' },
      { key: 'observation', label: '观测' },
    ],
    source: hmmSource,
    codeFile: 'hmm.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'kalman-filter',
    title: '卡尔曼滤波',
    english: 'Kalman Filter',
    category: '状态估计 · 滤波',
    tagline: '在带噪观测中递推估计真实状态，同时给出不确定度。',
    intro:
      '卡尔曼滤波用一个线性运动模型描述位置与速度，每一步先根据上一时刻状态预测当前位置，再用新的带噪观测修正预测。它同时维护状态协方差，因此输出不仅有估计值，还有表示可信程度的标准差；调整过程噪声 Q 与观测噪声 R 可以看到滤波器在“相信模型”与“相信观测”之间的权衡。',
    principles: [
      {
        title: '状态空间模型',
        body: '真实系统由隐藏状态向量描述（这里包括位置与速度），状态按线性转移矩阵演化，并受到过程噪声扰动；观测只包含位置并叠加测量噪声。',
        formula: 'xₜ = F·xₜ₋₁ + wₜ，zₜ = H·xₜ + vₜ',
      },
      {
        title: '预测步',
        body: '用上一时刻的后验状态通过运动模型外推当前先验状态，同时用 FPFᵀ+Q 传播协方差：过程噪声越大，预测的不确定度增长越快。',
        formula: 'x̂⁻ₜ = F·x̂ₜ₋₁，P⁻ₜ = F·Pₜ₋₁·Fᵀ + Q',
      },
      {
        title: '更新步',
        body: '把观测与预测之差（新息）乘以卡尔曼增益来修正状态。增益自动权衡预测协方差与观测噪声协方差，得到比原始观测更接近真实轨迹的估计。',
        formula: 'Kₜ = P⁻ₜHᵀ(H·P⁻ₜ·Hᵀ + R)⁻¹',
      },
      {
        title: '噪声权衡',
        body: 'Q 越大曲线越相信观测、跟随抖动；R 越大曲线越平滑、更依赖模型外推。阴影区间由协方差给出，观测稀疏或噪声大时自动变宽。',
        formula: 'x̂ₜ = x̂⁻ₜ + Kₜ(zₜ - H·x̂⁻ₜ)',
      },
    ],
    datasetFile: 'kalman-filter.json',
    datasetName: '带噪位置轨迹',
    datasetDescription: '90 步一维目标运动轨迹，包含真实位置与带高斯噪声的观测位置（观测噪声标准差约 0.9）。',
    datasetColumns: [
      { key: 'step', label: '时间步' },
      { key: 'truePosition', label: '真实位置' },
      { key: 'measurement', label: '观测位置' },
    ],
    source: kalmanSource,
    codeFile: 'kalman.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'word2vec',
    title: 'Word2Vec 词向量',
    english: 'Skip-gram Word2Vec',
    category: '表示学习 · 词嵌入',
    tagline: '用中心词预测上下文，把语义相似的词映射到相近向量。',
    intro:
      'Word2Vec 把每个词表示成一个低维稠密向量，让在相似语境中出现的词彼此靠近。这里实现 Skip-gram 模型：从句子中取中心词，预测窗口内每个上下文词的概率，通过随机梯度下降不断调整输入向量与输出向量。训练完成后，用余弦相似度即可找到最近邻词，并可在二维平面上直接观察动物、水果与动词形成的语义簇。',
    principles: [
      {
        title: '分布假设',
        body: '语言学中的分布假设认为：经常出现在相同上下文里的词，含义也相近。词向量的任务就是把“上下文可预测性”压缩进低维连续向量。',
        formula: 'P(w_context | w_center)',
      },
      {
        title: 'Skip-gram 目标',
        body: '对语料中每个中心词，把窗口内的上下文词视为正样本，用中心词向量与上下文词向量点积做 Softmax，最大化这些上下文词的对数概率。',
        formula: 'max Σ log exp(v_c·u_o) / Σₖ exp(v_c·u_k)',
      },
      {
        title: '随机梯度更新',
        body: '每处理一个词对，计算 Softmax 概率与目标 one-hot 的差，按学习率同时更新中心词输入向量与所有输出词向量，使真实上下文词的概率上升。',
        formula: 'v_c ← v_c + η Σ (yₖ - pₖ) uₖ',
      },
      {
        title: '余弦相似度推理',
        body: '训练后只使用输入词向量。查询某个词时，计算它与其余词向量的余弦相似度并排序，即可得到语义或语法上最相近的词。',
        formula: 'cos(a, b) = (a·b) / (‖a‖·‖b‖)',
      },
    ],
    datasetFile: 'word2vec.json',
    datasetName: '小型中文词序列语料',
    datasetDescription: '30 句以空格分词的合成语料，包含动物、水果与常用动词共 12 个词，用于演示 Skip-gram 词向量训练。',
    datasetColumns: [
      { key: 'id', label: '句子编号' },
      { key: 'text', label: '分词文本' },
    ],
    source: word2vecSource,
    codeFile: 'word2vec.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'gaussian-process',
    title: '高斯过程回归',
    english: 'Gaussian Process Regression',
    category: '贝叶斯 · 回归',
    tagline: '用核函数定义样本相关性，给出预测均值与可信区间。',
    intro:
      '高斯过程回归不把模型限制为某一条参数曲线，而是直接在函数空间上定义先验：任意有限个输入点上的函数值服从联合高斯分布，核函数决定距离越近的点相关性越强。用训练样本对联合分布做条件化，就得到任意新输入处的后验均值和标准差。通过最大化边缘对数似然，可以自动选择长度尺度与噪声水平。',
    principles: [
      {
        title: '函数空间先验',
        body: '把未知函数 f 看作高斯过程的采样，均值函数给出中心趋势，核函数决定任意两点函数值的协方差；有限个观测点上的联合分布因此是一个多元高斯分布。',
        formula: 'f(x) ~ GP(m(x), k(x, x\'))',
      },
      {
        title: 'RBF 核函数',
        body: '径向基核让相距越近的输入相关性越强：长度尺度 l 控制变化快慢，信号方差 σ² 控制函数振幅。l 小则曲线灵活，l 大则更平滑。',
        formula: 'k(x, x\') = σ² exp(-(x - x\')² / (2l²))',
      },
      {
        title: '后验预测',
        body: '把训练点与新输入组成联合协方差矩阵，对训练观测做条件化，得到新点的后验均值和方差。新输入离训练样本越远，方差越大，阴影区间也越宽。',
        formula: 'μ(x*) = k*ᵀ(K + σₙ²I)⁻¹y',
      },
      {
        title: '超参数训练',
        body: '长度尺度与噪声通过最大化边缘对数似然选择。本页默认在当前取值附近做网格搜索，找到使数据出现概率最大的组合，再用 Cholesky 分解求解线性方程组。',
        formula: 'log p(y|X) = -½ yᵀK⁻¹y - ½ log|K| - n/2·log 2π',
      },
    ],
    datasetFile: 'gp-regression.json',
    datasetName: '带噪正弦曲线样本',
    datasetDescription: '28 个一维回归样本，真实函数为 y = sin(1.3x)，叠加小幅高斯噪声，用于演示高斯过程后验不确定性。',
    datasetColumns: [
      { key: 'x', label: '输入 x' },
      { key: 'y', label: '目标 y' },
    ],
    source: gaussianProcessSource,
    codeFile: 'gaussianProcess.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'spectral-clustering',
    title: '谱聚类',
    english: 'Spectral Clustering',
    category: '无监督学习 · 图聚类',
    tagline: '把样本看成图中的点，用拉普拉斯特征向量切分出非凸簇。',
    intro:
      '谱聚类先把样本构造成一张相似度图：距离越近的点之间边权越大。接着计算归一化图拉普拉斯的特征向量，把每个样本映射到低维谱空间，再在谱空间里做普通聚类。这样即使两个簇交错成半月形、无法用直线分开，也能通过图的最小割找到正确分组。',
    principles: [
      {
        title: '相似度图构建',
        body: '把每个样本看作图的顶点，两两之间用径向基函数定义边权：距离越近权重越接近 1，距离越远越接近 0。γ 控制“多近才算相邻”。',
        formula: 'W_ij = exp(-γ·‖x_i - x_j‖²)',
      },
      {
        title: '归一化拉普拉斯',
        body: '用度矩阵 D 对相似度矩阵做对称归一化，得到归一化拉普拉斯矩阵。它把问题从数据空间转换到图结构，只看点与点之间的连接关系。',
        formula: 'L_sym = I - D^(-1/2)·W·D^(-1/2)',
      },
      {
        title: '谱嵌入与切分',
        body: '最小特征值对应全常数向量；第二个最小特征值对应的特征向量（Fiedler 向量）给出最平滑的二分切分。按样本在该向量上的一维取值做 k-means，就得到图的低代价割。',
        formula: 'x_i ↦ u₂(i)',
      },
      {
        title: '在线推理',
        body: '谱聚类不保留显式预测函数。本页用最近训练样本的簇标记作为新输入归属，并展示到最近样本的距离。',
        formula: 'cluster(x) = cluster(argmin_i ‖x - x_i‖)',
      },
    ],
    datasetFile: 'spectral-clustering.json',
    datasetName: '双月形二维样本',
    datasetDescription: '70 个二维样本组成两个交错的半月形簇，用于演示基于图拉普拉斯谱分解的非凸聚类。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '真实类别' },
    ],
    source: spectralClusteringSource,
    codeFile: 'spectralClustering.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'isolation-forest',
    title: '孤立森林',
    english: 'Isolation Forest',
    category: '异常检测 · 集成树',
    tagline: '用随机切分把离群点更早隔离，以平均路径长度衡量异常程度。',
    intro:
      '孤立森林是一组随机二叉切分树的集成：每棵树只随机选取部分样本，再随机挑一个特征并在取值范围内随机切分，直到样本被分到叶子。离群点远离密集区域，通常几步就会被单独切开；正常点混杂在一起需要更深才能隔离。推理时统计样本在多棵树中的平均路径长度，换算成 0 到 1 的异常分数。',
    principles: [
      {
        title: '隔离思想',
        body: '异常点数量少且远离多数样本，随机选择一个维度切分时更容易把它们单独分到一边；密集区域的正常点需要很多次切分才能彼此分开。',
        formula: '异常 ⇔ 被隔离所需的切分次数更少',
      },
      {
        title: '随机切分树',
        body: '每棵树随机抽取 ψ 个样本作为子样本，在最大深度 ⌈log₂ψ⌉ 限制内递归切分：随机选一个特征，在当前样本该特征的最小值与最大值之间随机取阈值。',
        formula: 'maxDepth = ⌈log₂ ψ⌉',
      },
      {
        title: '路径长度与异常分数',
        body: '样本落到叶子时，用当前深度加上叶子大小的平均路径长度修正 c(n)，对多棵树取平均后换算为分数 s。分数越接近 1 越异常，通常以 0.6 左右作为阈值。',
        formula: 's(x, n) = 2^(-E[h(x)] / c(n))',
      },
      {
        title: '集成与推理',
        body: '森林中每棵树独立采样独立切分，平均后降低方差；推理只需让输入依次穿过每棵树并累加路径深度，无需保存训练样本。',
        formula: 'c(n) = 2H(n-1) - 2(n-1)/n',
      },
    ],
    datasetFile: 'isolation-forest.json',
    datasetName: '二维异常检测样本',
    datasetDescription: '92 个二维样本：82 个集中在中心区域的高斯分布正常点，10 个散布在外围的异常点（label=1）。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '真实标签' },
    ],
    source: isolationForestSource,
    codeFile: 'isolationForest.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'lasso',
    title: 'Lasso 回归',
    english: 'Lasso Regression',
    category: '监督学习 · 稀疏回归',
    tagline: '在均方误差上加 L1 正则，自动把无用特征的系数压缩为 0。',
    intro:
      'Lasso 回归在线性回归的平方误差损失上加入系数绝对值之和的惩罚项。由于 L1 惩罚在零点不可导，最优解常常正好落在坐标轴上，因此它既能防止过拟合，又能自动完成特征选择。这里用坐标下降逐特征求解，并把标准化后的权重还原到原始尺度，最终可以直接观察到无关特征的系数被收缩为 0。',
    principles: [
      {
        title: 'L1 正则目标',
        body: '目标函数由两部分组成：数据拟合的均方误差，以及系数绝对值之和乘以正则强度 α。α 越大，对权重大小的惩罚越强，模型越稀疏。',
        formula: 'J(w) = 1/(2n) Σ (y_i - x_i·w)² + α Σ |w_j|',
      },
      {
        title: '软阈值更新',
        body: '固定其他特征时，当前特征的最优系数是偏相关 ρ_j 的软阈值函数：|ρ_j| 不超过 α 就精确变为 0，超过则向零收缩 α。这是 Lasso 产生稀疏解的关键。',
        formula: 'w_j = soft(ρ_j, α) = sign(ρ_j)·max(|ρ_j| - α, 0)',
      },
      {
        title: '坐标下降训练',
        body: '每次只优化一个坐标并循环所有特征，目标函数单调下降直到收敛。训练前对特征做标准化让惩罚公平，训练完成后再把权重除以标准差还原到原始尺度。',
        formula: 'β_j = w_j / std(x_j)',
      },
      {
        title: '稀疏推理',
        body: '推理就是一次线性组合：截距加上非零系数与对应特征的乘积。被压成 0 的系数意味着该特征不参与预测，可直接从模型中移除。',
        formula: 'ŷ = β₀ + Σ β_j · x_j',
      },
    ],
    datasetFile: 'lasso.json',
    datasetName: '三特征稀疏线性回归样本',
    datasetDescription: '60 条样本，真实关系为 y = 1.5 + 2x₁ - 1.5x₂ + 噪声，第三个特征 x₃ 与目标无关，用于观察 L1 正则把无关特征权重压到 0。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'x3', label: '特征 x3' },
      { key: 'y', label: '目标 y' },
    ],
    source: lassoSource,
    codeFile: 'lasso.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'bayesian-regression',
    title: '贝叶斯线性回归',
    english: 'Bayesian Linear Regression',
    category: '贝叶斯统计 · 回归',
    tagline: '不只看一条最优直线，用后验分布量化斜率与截距的不确定性。',
    intro:
      '普通线性回归给出单个最优参数，而贝叶斯线性回归把斜率和截距看作随机变量，在观测数据后得到它们的后验分布。这里使用 Metropolis-Hastings 采样算法：从当前参数随机提议新参数，根据后验概率密度之比决定接受或拒绝，预热后保留的样本描绘出整族可能的直线。预测时对所有后验样本取分位数，就得到带可信区间的结果。',
    principles: [
      {
        title: '从点估计到分布',
        body: '贝叶斯方法先给参数一个先验分布，再结合观测数据的似然函数得到后验分布。后验分布不只是一个点，而是告诉我们在数据约束下参数可能取值的范围与概率。',
        formula: 'p(w, b | D) ∝ p(D | w, b) · p(w, b)',
      },
      {
        title: '似然函数',
        body: '假设观测噪声服从已知标准差 σ 的高斯分布，给定参数 (w, b) 时所有样本同时出现的概率是各个高斯密度乘积，取对数后正比于负平方误差。',
        formula: 'p(D | w, b) = ∏ N(y_i | w·x_i + b, σ²)',
      },
      {
        title: 'Metropolis-Hastings 采样',
        body: '每一步在当前参数附近按提议标准差生成候选参数，计算后验密度之比；比值为正时以该比值概率接受候选，否则保留原参数。接受率过低说明步长太大，过高说明步长太小。',
        formula: 'α = min(1, p(θ* | D) / p(θ | D))',
      },
      {
        title: '后验预测与可信区间',
        body: '推理时把输入 x 代入每一个保留的后验样本得到一组预测值，均值作为点预测，2.5% 与 97.5% 分位数构成 95% 可信区间。样本越集中，区间越窄。',
        formula: '区间 = [q₂.₅%(ŷ), q₉₇.₅%(ŷ)]',
      },
    ],
    datasetFile: 'bayesian-regression.json',
    datasetName: '带噪线性回归样本',
    datasetDescription: '50 个一维样本，真实关系为 y = 1.5 + 0.9x + 高斯噪声（σ=0.55），用于演示贝叶斯后验采样。',
    datasetColumns: [
      { key: 'x', label: '输入 x' },
      { key: 'y', label: '目标 y' },
    ],
    source: bayesianRegressionSource,
    codeFile: 'bayesianRegression.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'kde',
    title: '核密度估计',
    english: 'Kernel Density Estimation',
    category: '概率估计 · 非参数',
    tagline: '在每个样本上放一个高斯核并平均，得到任意位置的概率密度。',
    intro:
      '核密度估计是一种非参数概率密度估计方法：它不对数据分布做参数假设，而是在每个训练样本处放置一个以该样本为中心的高斯核，把所有核叠起来再除以样本数，得到一条平滑的密度曲线。带宽 h 决定每个核的宽窄，过小会产生尖峰、过大会过度平滑；本页用留一法交叉验证的对数似然自动选择带宽。',
    principles: [
      {
        title: '从直方图到核密度',
        body: '直方图把数据分箱计数，结果不连续且受分箱边界影响。核密度在每个样本位置放一个连续平滑的核函数并平均，相当于让每个样本对附近所有位置贡献一小份概率质量。',
        formula: 'f̂(x) = 1/(n·h) · Σ φ((x - x_i) / h)',
      },
      {
        title: '带宽权衡',
        body: '带宽 h 越小，核越窄、曲线越尖锐，容易记住训练样本噪声；h 越大，核越宽、曲线越平滑，也可能抹掉双峰结构。本页在当前带宽附近做网格搜索，选择留一法对数似然最大的 h。',
        formula: 'h* = argmax_h Σ log f̂₋ᵢ(x_i; h)',
      },
      {
        title: '高斯核函数',
        body: '核函数 φ 本身是一个均值为 0、方差为 1 的概率密度；除以 h 并缩放后，每个样本贡献一个以 x_i 为中心、标准差为 h 的高斯分布。',
        formula: 'φ(u) = exp(-u² / 2) / √(2π)',
      },
      {
        title: '密度查询推理',
        body: '推理就是直接代入公式：对查询位置 x 计算所有训练样本的高斯核贡献并取平均。密度越高说明该位置附近样本越密集。',
        formula: 'f̂(x) = (1/n) · Σ (1/h)·φ((x - x_i)/h)',
      },
    ],
    datasetFile: 'kde.json',
    datasetName: '双峰一维密度样本',
    datasetDescription: '90 个一维样本，来自两个不同中心和方差的高斯分布混合，用于演示核密度估计与留一法带宽选择。',
    datasetColumns: [
      { key: 'x', label: '样本值 x' },
    ],
    source: kdeSource,
    codeFile: 'kde.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'bandit',
    title: '多臂老虎机',
    english: 'Multi-Armed Bandit',
    category: '强化学习 · 探索与利用',
    tagline: '在拉动次数有限时，用置信上界平衡探索新拉杆与利用高奖励拉杆。',
    intro:
      '多臂老虎机描述一个经典的权衡问题：每次从多台拉杆中选一台拉动并获得随机奖励，应该继续拉动目前表现最好的拉杆，还是尝试拉得少、不确定但可能更优的拉杆？UCB1 算法给每个拉杆的估计均值加上一个随拉动次数减少而缩小的置信上界，既记录经验收益，也自动给探索不足的拉杆机会。',
    principles: [
      {
        title: '探索与利用',
        body: '只利用当前最高均值的拉杆可能永远错过真正的更优臂；只探索就会反复尝试低奖励臂。UCB 通过“估计均值 + 不确定性奖励”在选择时自动平衡两者。',
        formula: '选择 = argmax_i [ μ̂_i + c·√(ln t / n_i) ]',
      },
      {
        title: '置信上界',
        body: '某个拉杆被拉取的次数 n_i 越少，ln t / n_i 越大，上界越宽，算法更倾向于再去尝试它；随着次数增加，不确定项逐渐缩小，选择顺序重新回到高均值拉杆。',
        formula: 'bonus_i = c · √(ln t / n_i)',
      },
      {
        title: '在线均值更新',
        body: '每次获得奖励后不需要保存全部历史，只需用增量式公式更新该拉杆的平均奖励与拉动次数，空间复杂度是拉杆数量线性级别。',
        formula: 'μ̂_i ← μ̂_i + (r_i - μ̂_i) / n_i',
      },
      {
        title: '遗憾与下一步推理',
        body: '遗憾度量本策略与始终选择真实最优拉杆的差距：每轮用真实最优均值减去所选拉杆的真实均值，再累加。推理时给定探索系数，计算当前各臂的 UCB 分数并返回下一轮应拉动的拉杆。',
        formula: 'regret = Σ (μ* - μ_{a_t})',
      },
    ],
    datasetFile: 'bandit.json',
    datasetName: '五臂老虎机奖励分布',
    datasetDescription: '5 台拉杆的奖励分布参数：mean 为真实平均奖励，std 为每次拉动奖励的高斯波动标准差，arm=3 为最优拉杆。',
    datasetColumns: [
      { key: 'arm', label: '拉杆编号' },
      { key: 'mean', label: '真实平均奖励' },
      { key: 'std', label: '奖励标准差' },
    ],
    source: banditSource,
    codeFile: 'bandit.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'rnn',
    title: '循环神经网络',
    english: 'Recurrent Neural Network',
    category: '深度学习 · 序列建模',
    tagline: '用隐藏状态记住上文，逐词预测序列中的下一个符号。',
    intro:
      '前面的前馈网络每次输入相互独立，而序列数据的关键在上下文：要判断 A 后面是 B 还是 C，必须知道前面出现过的是哪种模式。循环神经网络在每个时间步把当前输入与上一时刻的隐藏状态一起送入 tanh 层，更新后的隐藏状态既包含当前符号，也携带历史信息，再通过输出层预测下一个符号。训练时把序列按时间展开，用反向传播（BPTT）同时更新所有时间步共享的权重。',
    principles: [
      {
        title: '循环隐藏状态',
        body: '每个时间步接收当前符号的独热向量与上一时刻隐藏状态，线性组合后经过 tanh 激活，得到新的隐藏状态。权重在所有时间步共享，使模型能处理任意长度的序列。',
        formula: 'hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + bₕ)',
      },
      {
        title: '输出与概率',
        body: '输出层把隐藏状态映射为词表大小的 logits，再经过 Softmax 变成下一个符号的概率分布；训练目标是最小化真实下一个符号的负对数概率。',
        formula: 'P(yₜ | hₜ) = softmax(W_y·hₜ + b_y)',
      },
      {
        title: '随时间反向传播',
        body: '损失沿时间反向传播：每一步的梯度既回传到当前输出权重，也顺着隐藏状态传回更早的时间步。所有时间步的梯度累加后一次性更新共享参数，这就是 BPTT。',
        formula: '∂L/∂Wₕ = Σₜ ∂Lₜ/∂hₜ · hₜ₋₁ᵀ',
      },
      {
        title: '推理与生成',
        body: '推理时先用种子序列更新隐藏状态，再取概率最大的符号作为下一步输出，并把该输出继续送回网络形成自回归生成；换成随机采样即可得到不同续写。',
        formula: 'ŷₜ = argmax P(y | hₜ)',
      },
    ],
    datasetFile: 'rnn.json',
    datasetName: '双模式循环序列',
    datasetDescription: '8 条由两个不同循环模式（A→B→C→D 与 A→C→B→D）和不同起点生成的 9 词序列，用于演示循环神经网络按上下文记住当前模式。',
    datasetColumns: [
      { key: 'id', label: '序列编号' },
      { key: 'text', label: '符号序列' },
    ],
    source: rnnSource,
    codeFile: 'rnn.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'som',
    title: '自组织映射',
    english: 'Self-Organizing Map',
    category: '无监督学习 · 拓扑映射',
    tagline: '让二维神经元网格竞争拟合样本，保持数据邻近关系。',
    intro:
      '自组织映射是一种无监督神经网络：输出层是一张二维神经元网格，每个神经元持有一个与输入同维的原型向量。训练时每个样本先找到距离最近的原型作为获胜神经元（BMU），再通过高斯邻域函数同时拉动获胜神经元和它附近的神经元向样本靠拢。随着学习率和邻域半径衰减，网格逐渐铺开并保持输入空间的拓扑结构，可用于降维可视化与聚类。',
    principles: [
      {
        title: '竞争学习',
        body: '每个神经元代表一个原型向量。输入样本到来时，所有神经元竞争成为最佳匹配单元：计算输入与每个原型的欧氏距离，距离最小者获胜。',
        formula: 'bmu(x) = argmin_j ‖x - w_j‖',
      },
      {
        title: '邻域协作更新',
        body: '不是只更新获胜神经元，而是按网格距离对邻域神经元分配高斯权重：越靠近获胜神经元更新幅度越大，较远神经元几乎不动，从而使相邻神经元在输出空间保持相近。',
        formula: 'h(t) = exp(-‖r - r_bmu‖² / (2σ(t)²))',
      },
      {
        title: '学习率与半径衰减',
        body: '训练初期学习率与邻域半径较大，让整张网格快速覆盖数据分布；随迭代推进二者逐渐衰减，后期只做局部微调，帮助神经元原型稳定下来。',
        formula: 'w_j ← w_j + η(t)·h_j(t)·(x - w_j)',
      },
      {
        title: '拓扑映射与推理',
        body: '训练完成后，相似样本会落在网格上相邻的神经元；推理输入新样本时返回最近的获胜神经元及其原型坐标，即可得到网格位置与量化误差。',
        formula: 'r_pred = argmin_j ‖x - w_j‖',
      },
    ],
    datasetFile: 'som.json',
    datasetName: '三簇二维样本',
    datasetDescription: '90 个二维样本分布在三个高斯簇中，用于演示自组织映射把高维样本投影到二维神经元网格。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
    ],
    source: somSource,
    codeFile: 'som.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'bayesian-network',
    title: '贝叶斯网络',
    english: 'Bayesian Network',
    category: '概率图模型 · 证据推理',
    tagline: '用有向无环图表达变量依赖，结合条件概率表回答证据推理。',
    intro:
      '贝叶斯网络用有向无环图表示一组随机变量之间的条件依赖关系：每个节点附带一张条件概率表，描述在父节点取值已知时该节点的概率分布。所有节点的条件概率表相乘就定义了整个联合分布。本页从观测样本中估计这些条件概率表，并在给定部分证据时，通过枚举所有可能取值来计算未观测节点的后验概率。',
    principles: [
      {
        title: '图结构与条件概率表',
        body: '节点表示随机变量，有向边从父节点指向子节点；每个节点只需给出在父节点取值条件下的概率分布。这里包含多云、下雨、洒水、草地湿四个二值变量。',
        formula: '多云 → 下雨, 多云 → 洒水, 下雨/洒水 → 草地湿',
      },
      {
        title: '联合分布分解',
        body: '贝叶斯网络的核心假设是每个变量只依赖其父节点。因此整体联合概率可以分解为所有节点条件概率的乘积，参数数量远少于完整联合分布表。',
        formula: 'P(X₁,…,Xₙ) = Πᵢ P(Xᵢ | parents(Xᵢ))',
      },
      {
        title: '参数估计',
        body: '有完整观测数据时，按父节点组合统计子节点各取值的频率，加上平滑量后归一化即可得到条件概率表；平滑避免某个组合从未出现时概率恰好为 0。',
        formula: 'P̂(x | pa) = (count(x, pa) + α) / Σ (count + α)',
      },
      {
        title: '证据推理与枚举',
        body: '给定证据 E 时，枚举未观测变量的所有取值组合，累加完整联合概率，再对查询变量归一化。网络只有 4 个二值节点，16 种组合即可精确完成推理。',
        formula: 'P(Q = q | E) ∝ Σ_hidden P(Q=q, hidden, E)',
      },
    ],
    datasetFile: 'bayesian-network.json',
    datasetName: '天气与草地湿润网络样本',
    datasetDescription: '160 条二值观测样本，变量顺序为 cloudy、rain、sprinkler、wet，用于从数据估计有向无环图的条件概率表并做证据推理。',
    datasetColumns: [
      { key: 'cloudy', label: '多云 cloudy' },
      { key: 'rain', label: '下雨 rain' },
      { key: 'sprinkler', label: '洒水 sprinkler' },
      { key: 'wet', label: '草地湿 wet' },
    ],
    source: bayesianNetworkSource,
    codeFile: 'bayesianNetwork.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'cnn',
    title: '卷积神经网络',
    english: 'Convolutional Neural Network',
    category: '深度学习 · 图像识别',
    tagline: '用局部卷积核提取线条特征，再经全连接层完成分类。',
    intro:
      '卷积神经网络专为图像设计：它不使用全连接层直接读取所有像素，而是让一个小尺寸卷积核在图像上滑动，检测局部边缘与方向特征。同一组卷积核权重在所有位置共享，既大幅减少参数，又让模型对目标的平移保持稳定。本页先用 3×3 卷积核把 8×8 图像变成特征图，经 ReLU 与展平后送入全连接 Softmax 分类器，完整反向传播更新卷积核与分类层权重，识别横线、竖线与斜线三类图像。',
    principles: [
      {
        title: '局部卷积',
        body: '卷积核在输入图像上从左到右、从上到下逐位置滑动，每个位置把核权重与对应 3×3 像素区域做加权求和并加偏置，再经过 ReLU 得到特征图上的一个响应值。',
        formula: 'F_{r,c} = ReLU(Σ K_{i,j}·X_{r+i,c+j} + b)',
      },
      {
        title: '权重共享与多核',
        body: '同一个卷积核在整张图上复用，参数量与图像尺寸无关，并且能检测出现在任意位置的相同图案。多个卷积核分别学习不同方向的边缘检测器，这里同时使用多个 3×3 核提取水平、竖直与斜向特征。',
        formula: '共享核 K ∈ ℝ^(3×3) → 6×6 特征图',
      },
      {
        title: '展平与 Softmax 分类',
        body: '所有卷积核的输出特征图拼接展平成一维向量，再通过全连接权重映射到三个类别的 logits，经过 Softmax 变成类别概率；训练目标是最小化真实类别概率的负对数。',
        formula: 'P(y | X) = softmax(W·flatten(F) + b)',
      },
      {
        title: '反向传播训练',
        body: '误差从 Softmax 层回传到全连接权重，再还原成特征图梯度；经过 ReLU 门控后，把梯度分配到卷积核每个位置并累加对应输入像素，即可同时更新卷积核与分类层。推理只需一次前向传播。',
        formula: '∂L/∂K_{i,j} = Σ_{r,c} ∂L/∂F_{r,c} · X_{r+i,c+j}',
      },
    ],
    datasetFile: 'cnn.json',
    datasetName: '8×8 线条图像分类样本',
    datasetDescription: '45 张 8×8 二值图像，每类 15 张：label=0 为横线，label=1 为竖线，label=2 为斜线；线条位置有随机偏移，并加入少量像素噪声。pixels 为按行展开的 64 位 0/1 字符串。',
    datasetColumns: [
      { key: 'id', label: '图像编号' },
      { key: 'label', label: '真实类别' },
      { key: 'pixels', label: '64 位像素串' },
    ],
    source: cnnSource,
    codeFile: 'cnn.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'elastic-net',
    title: '弹性网络回归',
    english: 'Elastic Net Regression',
    category: '监督学习 · 正则化回归',
    tagline: '同时结合 L1 与 L2 正则，在稀疏选择与相关特征稳定之间取舍。',
    intro:
      '弹性网络回归在线性回归的平方误差损失上同时加入 L1 与 L2 两种惩罚：L1 项倾向把系数压到 0，产生稀疏特征选择；L2 项则让系数整体平滑收缩，并在多个特征相关时把权重均匀分摊。正则强度 α 控制总体惩罚力度，L1 比例 ρ 控制两种惩罚的配比——ρ=1 退化为 Lasso，ρ=0 退化为岭回归。本页使用坐标下降求解，并展示不同配比下各特征系数的变化。',
    principles: [
      {
        title: '组合正则目标',
        body: '目标函数由三部分组成：数据拟合的均方误差、系数绝对值之和的 L1 惩罚、系数平方和的 L2 惩罚。α 控制总体正则强度，ρ 决定 L1 占比、(1-ρ) 决定 L2 占比。',
        formula: 'J(w) = 1/(2n)·Σ(y_i - X_i·w)² + α(ρΣ|w_j| + (1-ρ)/2·Σw_j²)',
      },
      {
        title: 'L1 与 L2 的分工',
        body: 'L1 惩罚在零点形成“尖角”，容易把无关特征系数精确压为 0，实现稀疏；L2 惩罚均匀缩小所有系数，能稳定相关特征并保留小幅权重。ρ 在两者之间连续调节。',
        formula: 'ρ = 1 → Lasso，ρ = 0 → Ridge',
      },
      {
        title: '坐标下降软阈值',
        body: '固定其他特征时，当前特征的更新是“偏相关先做 L1 软阈值，再除以 L2 缩放因子”。软阈值负责把小幅相关直接截断为零，分母则对留下的系数额外收缩。',
        formula: 'w_j ← soft(ρ_j, α·ρ) / (1 + α·(1-ρ))',
      },
      {
        title: '标准化与推理',
        body: '训练前对特征做标准化使惩罚公平，坐标下降完成后把系数除以标准差还原原始尺度并计算截距；推理就是一次线性组合，被压为零的特征不参与预测。',
        formula: 'ŷ = β₀ + Σ β_j·x_j',
      },
    ],
    datasetFile: 'elastic-net.json',
    datasetName: '四特征线性回归样本',
    datasetDescription: '70 条样本，真实关系为 y = 1.2 + 2.2x₁ - 1.6x₂ + 0.8x₃ + 噪声，第四个特征 x₄ 与目标无关，用于比较 L1 与 L2 正则的收缩与稀疏效果。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'x3', label: '特征 x3' },
      { key: 'x4', label: '特征 x4' },
      { key: 'y', label: '目标 y' },
    ],
    source: elasticNetSource,
    codeFile: 'elasticNet.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'autoregression',
    title: '自回归模型',
    english: 'Autoregressive Model',
    category: '时间序列 · 线性预测',
    tagline: '用过去 p 个时刻的观测值线性预测下一时刻。',
    intro:
      '自回归模型假设当前时刻的值可以由过去若干时刻的值线性组合得到：阶数 p 表示模型回看多少个滞后项。训练时把时间序列整理成监督学习样本——每一行用前 p 个观测值作为特征、当前值作为标签——再通过最小二乘正规方程一次性求出自回归系数与截距。预测时把每一步输出重新追加到历史窗口，递推得到未来多步走势；对具有周期结构的时间序列，合适的阶数可以直接捕捉其振荡规律。',
    principles: [
      {
        title: 'AR(p) 滞后建模',
        body: '当前值由常数项、前 p 个历史值加权和以及随机误差构成。模型只有 p+1 个参数，却可以通过滞后结构表达自相关与周期振荡。',
        formula: 'y_t = c + φ₁·y_{t-1} + … + φ_p·y_{t-p} + ε_t',
      },
      {
        title: '最小二乘求解',
        body: '把每个时间步构造成一行特征 [1, y_{t-1}, …, y_{t-p}] 和目标 y_t，最小化平方误差的正规方程可以用高斯消元直接求解，不需要梯度下降迭代。',
        formula: 'β̂ = (XᵀX)⁻¹·Xᵀy',
      },
      {
        title: '多步递推预测',
        body: '单步模型每次只预测下一个值。多步预测时把已预测出的值依次追加到历史窗口末尾，再继续套用同一回归公式，误差会随步数逐步累积。',
        formula: 'ŷ_{T+h} = c + Σ φ_i·ŷ_{T+h-i}',
      },
      {
        title: '阶数权衡',
        body: '阶数太低会欠拟合周期与自相关，阶数太高则拟合噪声并放大递推误差。自回归模型依赖序列的平稳或周期结构，适合有规律的时间序列预测。',
        formula: '选择 p 平衡训练误差与预测稳定性',
      },
    ],
    datasetFile: 'autoregression.json',
    datasetName: '周期时间序列样本',
    datasetDescription: '72 个按时间步排列的一维序列点，由周期为 12 的正弦与余弦叠加并加入小幅噪声形成，用于演示自回归模型的滞后特征拟合与多步预测。',
    datasetColumns: [
      { key: 'step', label: '时间步' },
      { key: 'value', label: '观测值' },
    ],
    source: autoregressiveSource,
    codeFile: 'autoregressive.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'hopfield',
    title: 'Hopfield 网络',
    english: 'Hopfield Network',
    category: '联想记忆 · 能量模型',
    tagline: '用 Hebb 规则存储点阵模式，从带噪输入迭代收敛到记忆中的原型。',
    intro:
      'Hopfield 网络是一种全连接递归神经网络，也是最经典的联想记忆模型。它把每个二值像素作为一个神经元，用 Hebb 规则把所有存储模式的外积累加成对称权重矩阵（对角线为 0）。当给入一个有噪声甚至残缺的模式时，网络逐神经元异步更新，使系统能量不断下降，最终收敛到某个能量局部极小点——通常是记忆中对应的原型模式。',
    principles: [
      {
        title: 'Hebb 规则存储',
        body: '每个存储模式表示成 ±1 向量。对任意两个不同神经元 i 与 j，把它们在所有模式上的乘积求和再除以神经元数量，就得到对称权重；对角线设为 0 避免神经元自我强化。',
        formula: 'w_ij = (1/N)·Σ_p ξ_i^p·ξ_j^p（i ≠ j）',
      },
      {
        title: '异步状态更新',
        body: '推理时逐个神经元计算它收到的加权输入总和，用符号函数更新为 +1 或 -1；一轮扫描中只要没有神经元改变，网络就达到稳定状态。',
        formula: 's_i ← sign(Σ_j w_ij·s_j)',
      },
      {
        title: '能量递减',
        body: 'Hopfield 网络定义了一个标量能量函数。由于权重对称且对角线为 0，每次合法更新都不会增加能量，因此网络不会振荡，一定会收敛到局部最小点（存储模式或伪吸引子）。',
        formula: 'E(s) = -½·Σ_i Σ_j w_ij·s_i·s_j',
      },
      {
        title: '联想召回与容量',
        body: '存储模式就是能量的极小点，带噪输入会沿着能量斜坡滑到最近的原型；但网络容量有限，大约只能稳定存储 0.138N 个随机模式，模式之间太相似时可能产生伪吸引子。',
        formula: '容量 ≈ 0.138·N（这里 N=64）',
      },
    ],
    datasetFile: 'hopfield.json',
    datasetName: '8×8 字符点阵模式',
    datasetDescription: '4 个 8×8 二值点阵模式（X、O 框、T、L），作为 Hopfield 网络的联想记忆存储样本；pixels 为按行展开的 64 位 0/1 字符串。',
    datasetColumns: [
      { key: 'id', label: '模式编号' },
      { key: 'name', label: '模式名称' },
      { key: 'pixels', label: '64 位点阵串' },
    ],
    source: hopfieldSource,
    codeFile: 'hopfield.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'adaboost',
    title: 'AdaBoost',
    english: 'Adaptive Boosting',
    category: '集成学习 · 提升方法',
    tagline: '每轮提高被错误分类样本的权重，把弱分类器组合成强分类器。',
    intro:
      'AdaBoost 把许多“比随机猜稍好”的弱学习器逐步组合成强分类器。每一轮它都在当前样本权重下寻找错误率最低的弱分类器（这里使用单层决策树桩），给错误率低的分类器更高的话语权，并提高被它分错样本的权重，使下一轮分类器更关注这些难例。最终所有弱分类器按权重投票，决策边界经过多轮叠加后变得复杂，可以处理单个树桩无法完成的非线性分类。',
    principles: [
      {
        title: '加权错误与弱学习器',
        body: '每轮当前样本带有权重分布 w_i。弱学习器只需在二维特征里选一个特征和一个阈值，把一侧判为正类、另一侧判为负类（决策树桩），以加权错误率最低者作为本轮分类器。',
        formula: 'ε_t = Σ_{i: h_t(x_i) ≠ y_i} w_i',
      },
      {
        title: '分类器权重',
        body: '加权错误越小，说明该弱分类器越可靠，给它越大的投票权重 α_t；错误率等于 0.5 时权重为 0，超过 0.5 则停止训练。',
        formula: 'α_t = ½·ln((1-ε_t) / ε_t)',
      },
      {
        title: '样本权重更新',
        body: '被当前分类器分错的样本权重乘以较大的因子，分对的样本权重相对下降，然后重新归一化。下一轮弱学习器被迫聚焦在前几轮一直分错的难例上。',
        formula: 'w_i ← w_i·exp(-α_t·y_i·h_t(x_i)) / Z_t',
      },
      {
        title: '加权投票推理',
        body: '推理时所有弱分类器各自给出 ±1 票，按 α_t 加权求和，符号决定最终类别；绝对得分相对权重总和的比例可以反映置信度。',
        formula: 'H(x) = sign(Σ_t α_t·h_t(x))',
      },
    ],
    datasetFile: 'adaboost.json',
    datasetName: '第一象限“与”分类样本',
    datasetDescription: '100 个二维样本：50 个正类点集中在第一象限 (+,+)，50 个负类点分布在其余三个象限；单个决策树桩无法隔离第一象限，AdaBoost 组合多个树桩后可取得高准确率。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: adaboostSource,
    codeFile: 'adaboost.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'vae',
    title: '变分自编码器',
    english: 'Variational Autoencoder',
    category: '生成模型 · 隐变量',
    tagline: '用编码器输出隐变量分布，通过重参数化采样并重构输入。',
    intro:
      '变分自编码器在普通自编码器的基础上引入概率建模：编码器不再只输出一个隐向量，而是输出隐变量的均值 μ 与对数方差 log σ²，表示一个高斯分布；训练时从该分布中重参数化采样得到 z，再交给解码器重构输入。损失函数同时包含重构误差与 KL 散度：前者让重构接近原数据，后者把隐空间拉向标准正态分布。这样训练完成后，隐空间更加平滑连续，既能压缩表示，也能通过采样解码生成新样本。',
    principles: [
      {
        title: '编码器输出分布',
        body: '编码器把输入映射为隐变量的高斯分布参数：均值向量 μ 与每个维度的对数方差 log σ²。输出对数方差而不是方差本身，可以保证方差始终为正并更好优化。',
        formula: 'q(z | x) = N(μ(x), diag(σ²(x)))',
      },
      {
        title: '重参数化技巧',
        body: '直接从 N(μ, σ²) 采样会阻断梯度回传到 μ 和 σ。重参数化把随机性转移到独立标准正态噪声 ε：先采样 ε~N(0,1)，再计算 z = μ + σ·ε，这样采样结果对 μ、σ 可导。',
        formula: 'z = μ + σ ⊙ ε，ε ~ N(0, I)',
      },
      {
        title: 'ELBO 损失',
        body: '训练目标由两项组成：重构项衡量解码器输出与原始输入的平方误差；KL 项衡量编码得到的后验分布与标准正态先验的差距。β 控制两者权重，β 过大容易导致后验坍塌。',
        formula: 'L = ½‖x - x̂‖² + β·KL(q(z|x) ‖ p(z))',
      },
      {
        title: 'KL 正则与隐空间',
        body: 'KL 项把 μ 拉向 0、把 σ 拉向 1，让不同样本的隐编码自然铺开在原点附近，而不是彼此远离成孤岛。推理时取均值 μ 作为确定性编码，解码器即可从隐向量重构数据；采样任意 z 解码也能生成新样本。',
        formula: 'KL = ½·Σ_j (μ_j² + σ_j² - 1 - log σ_j²)',
      },
    ],
    datasetFile: 'vae.json',
    datasetName: '环形流形二维样本',
    datasetDescription: '100 个二维样本分布在半径约 1.15 的圆环上并带少量径向噪声，用于演示变分自编码器的隐空间学习与重构。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
    ],
    source: vaeSource,
    codeFile: 'vae.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'hierarchical-clustering',
    title: '层次聚类',
    english: 'Hierarchical Clustering',
    category: '无监督学习 · 层次合并',
    tagline: '从每个样本独立成簇开始，反复合并最近的两个簇形成树状结构。',
    intro:
      '凝聚层次聚类采用自底向上的策略：一开始把每个样本都看作一个独立簇，每一步在所有簇对中找到距离最近的一对并合并成一个新簇，直到剩下指定数量的簇。把整个合并过程画成树状图，就可以直观看到哪些样本最相似、哪些簇最后才合并；在树状图的任意高度横切，都能得到一种聚类划分。',
    principles: [
      {
        title: '自底向上合并',
        body: '初始有 n 个单点簇，每次计算所有活跃簇两两之间的距离，选择最小者在历史中记录一次合并并生成父节点，重复直到剩余簇数等于目标值。',
        formula: '每次合并 argmin_{A,B} d(A, B)',
      },
      {
        title: '三种链接方式',
        body: '簇间距离有三种常见定义：单链接取两簇最近点距离，容易形成长条链；全链接取最远点距离，倾向于紧凑球形簇；平均链接取所有点对平均距离，介于两者之间更稳健。',
        formula: 'd_single=min · d_complete=max · d_average=mean',
      },
      {
        title: '树状图与切分',
        body: '每次合并记录子节点与合并高度（距离），最终形成一棵（或切分后多棵）树。横切树状图即可读出簇划分，合并高度越大说明两个簇差异越明显。',
        formula: 'h(A ∪ B) = d(A, B)',
      },
      {
        title: '在线推理',
        body: '层次聚类本身输出的是树结构与叶子簇标记；对新样本可把它归到最近训练样本所属的簇，或重新计算它与各簇的距离再决定合并位置。',
        formula: 'cluster(x) = cluster(argmin_i ‖x - x_i‖)',
      },
    ],
    datasetFile: 'hierarchical-clustering.json',
    datasetName: '三簇二维层次聚类样本',
    datasetDescription: '42 个二维样本分布在三个高斯簇中（每簇 14 个），用于演示凝聚层次聚类的合并过程与树状图。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '真实类别' },
    ],
    source: hierarchicalClusteringSource,
    codeFile: 'hierarchicalClustering.ts',
    accent: 'var(--c1)',
  },
  {
    slug: 'topic-model',
    title: '主题模型 LDA',
    english: 'Latent Dirichlet Allocation',
    category: '概率模型 · 文本主题',
    tagline: '把文档看成多个主题的混合，用 Gibbs 采样同时还原主题与词分布。',
    intro:
      '主题模型 LDA 是一种生成式文本模型：它假设每篇文档由 K 个潜在主题按一定比例混合而成，每个主题又是词表上的一个概率分布。观测到的词由“先选主题、再从该主题抽词”两步生成。训练时使用折叠 Gibbs 采样，反复重新分配每个词的主题归属，直到主题与词表之间的对应关系稳定下来；训练完成后既能查看每个主题的高频词，也能推断新文档的主题比例。',
    principles: [
      {
        title: '三层生成结构',
        body: '每篇文档有一个主题比例向量，每个词位置先从该文档的主题分布中抽取一个主题，再从该主题的词分布中抽取具体单词。文档中的共现模式因此能被少量主题解释。',
        formula: 'θ_d ~ Dir(α)，z ~ Mult(θ_d)，w ~ Mult(φ_z)',
      },
      {
        title: 'Dirichlet 平滑',
        body: '主题比例和主题-词分布都使用 Dirichlet 先验，对应的计数平滑参数是 α 与 β；它们避免零概率，也让先验偏好更稀疏或更集中，对应代码中加 α、β 后进行归一化。',
        formula: 'P(w | k) = (n_kw + β) / (n_k + V·β)',
      },
      {
        title: '折叠 Gibbs 采样',
        body: '固定其他词的主题分配，只考虑当前词 w 属于主题 k 的条件概率：它正比于“该文档里属于 k 的次数 + α”乘以“主题 k 生成 w 的次数 + β 除以主题 k 总词数 + Vβ”。按该概率抽样新主题并更新计数。',
        formula: 'P(z_i=k | w, z_{-i}) ∝ (n_dk + α)·(n_kw + β)/(n_k + Vβ)',
      },
      {
        title: '主题分布与文档推理',
        body: '采样结束后统计每个主题的词分布和每篇文档的主题比例。对新文档，用学到的主题-词分布计算各主题的文档似然并归一化，得到它属于每个主题的比例。',
        formula: 'P(主题 k | 文档) ∝ Π_{w∈doc} P(w | k)',
      },
    ],
    datasetFile: 'topic-model.json',
    datasetName: '三主题中文短文档',
    datasetDescription: '18 篇以空格分词的中文短文档，每篇 8 个词，分别以体育、科技、美食 6 个核心词为主并混入少量其他主题词，用于演示 LDA 主题模型。',
    datasetColumns: [
      { key: 'id', label: '文档编号' },
      { key: 'text', label: '分词文本' },
    ],
    source: topicModelSource,
    codeFile: 'topicModel.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'kernel-pca',
    title: '核主成分分析',
    english: 'Kernel PCA',
    category: '无监督学习 · 核方法降维',
    tagline: '用核函数隐式映射到高维空间，再做线性主成分分析提取非线性结构。',
    intro:
      '核主成分分析是线性 PCA 的非线性扩展：它通过核函数隐式计算高维特征空间中的内积，而不需要显式写出高维坐标。在高维空间中做中心化与主成分分解，再把样本投影到前几个主成分上，就能提取数据中的非线性结构。同心圆数据在线性空间里无法用一条直线分开，但在合适的 RBF 核主成分空间中，内外圈会沿第一主成分被拉开。',
    principles: [
      {
        title: '核技巧',
        body: '许多非线性映射 φ(x) 的显式维数极高甚至无限，但特征空间中的内积可以用核函数直接计算。RBF 核让距离越近的样本在特征空间中内积越接近 1。',
        formula: 'K(x, x\') = ⟨φ(x), φ(x\')\⟩ = exp(-γ·‖x - x\'‖²)',
      },
      {
        title: '核矩阵中心化',
        body: '高维特征空间中的均值对应核矩阵行均值，需要把核矩阵双向中心化：减去每行均值、每列均值，再加回总均值，得到零均值特征空间中的协方差核矩阵。',
        formula: 'K_c = K - 1K/n - K1/n + 1ᵀK1/n²',
      },
      {
        title: '特征分解与投影',
        body: '对中心化核矩阵做特征分解，取最大特征值对应的特征向量并除以 √λ 归一化，就是第一核主成分方向；样本在该方向上的投影坐标由中心化核矩阵行与特征向量点积得到。',
        formula: '投影_i = (K_c v)ᵢ / √λ',
      },
      {
        title: '新样本投影与 γ 选择',
        body: '新样本先计算与所有训练样本的核向量，按同样方式减去均值与行列均值后投影到主成分方向。γ 控制相似度的衰减速度：太小接近线性 PCA，太大会只记住近邻，需按数据尺度选择。',
        formula: 'k_c(x)_j = k(x,x_j) - mean(k) - rowMean_j + globalMean',
      },
    ],
    datasetFile: 'kernel-pca.json',
    datasetName: '同心圆二维样本',
    datasetDescription: '80 个二维样本组成内圈（label=0，半径约 0.65）与外圈（label=1，半径约 1.75）两个同心圆，并带少量径向噪声，线性 PCA 无法分离，需要核主成分分析。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '真实类别' },
    ],
    source: kernelPcaSource,
    codeFile: 'kernelPca.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'ridge',
    title: '岭回归',
    english: 'Ridge Regression',
    category: '监督学习 · 正则化回归',
    tagline: '用 L2 正则把系数整体压小，闭式求解并缓解共线性。',
    intro:
      '岭回归在线性回归的平方误差损失上加入系数 L2 范数的平方作为惩罚。它不会像 Lasso 那样把系数压到精确为 0，而是把所有系数一起向原点收缩，因此当特征之间存在共线性、或样本量不足以唯一确定最小二乘解时，岭回归能显著降低方差并给出稳定解。由于目标函数处处可导且是二次型，最优系数可以用正规方程加阻尼项一次性闭式求解。',
    principles: [
      {
        title: 'L2 正则目标',
        body: '在均方误差之外加上系数平方和的惩罚项，α 控制惩罚力度。α=0 时退化为普通最小二乘；α 增大时偏差变大但方差下降，需要权衡。',
        formula: 'J(β) = 1/(2n)·‖y - Xβ‖² + (α/2)·‖β‖₂²',
      },
      {
        title: '闭式解',
        body: '对目标函数求导令其为零，得到正规方程。在矩阵对角线上加 n·α 的阻尼项后，即使 XᵀX 不可逆也能稳定求逆，一次高斯消元即可得到最优系数。',
        formula: 'β̂ = (XᵀX + n·α·I)⁻¹·Xᵀy',
      },
      {
        title: '与 Lasso 的区别',
        body: 'L2 惩罚对系数连续平滑收缩，所有系数按比例缩小但不产生稀疏解；L1 惩罚有零点尖角，会把无关特征压到 0。岭回归更适合特征相关性强、需要稳定的场景。',
        formula: 'L2：全部收缩 · L1：稀疏选择',
      },
      {
        title: '标准化与推理',
        body: '训练前把特征标准化使惩罚公平，求出标准化权重后再除以标准差并还原截距到原始尺度；推理就是一次线性加权求和。',
        formula: 'ŷ = β₀ + Σ βⱼ·xⱼ',
      },
    ],
    datasetFile: 'ridge.json',
    datasetName: '四特征线性回归样本',
    datasetDescription: '70 条样本，真实关系为 y = 1.5 + 2x₁ - 1.5x₂ + 0.8x₃ + 噪声，第四个特征 x₄ 与目标无关，用于观察 L2 正则如何整体缩小系数并缓解共线性。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'x3', label: '特征 x3' },
      { key: 'x4', label: '特征 x4' },
      { key: 'y', label: '目标 y' },
    ],
    source: ridgeSource,
    codeFile: 'ridge.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'lvq',
    title: '学习矢量量化',
    english: 'Learning Vector Quantization',
    category: '监督学习 · 原型分类',
    tagline: '让带标签的原型向同类样本靠拢、远离异类样本，用最近原型完成分类。',
    intro:
      '学习矢量量化（LVQ）是一种基于原型的监督分类方法：模型为每个类别维护若干带标签的原型向量。训练时每次取出一个样本，在全部原型中找到距离最近的胜出原型；如果胜出原型与样本同类，就把它向样本拉近，如果不同类则把它向远离样本的方向推。与 K 均值不同，LVQ 的更新利用了标签信息，学习率随训练逐步衰减，最终每个原型落在其类别区域的代表位置。',
    principles: [
      {
        title: '带标签原型',
        body: '每个类别拥有一个或多个原型向量，原型本身携带类别标签。对任意输入样本，所有原型竞争成为最近邻，胜出原型的标签就是预测类别。',
        formula: 'ŷ = label(argmin_j ‖x - w_j‖)',
      },
      {
        title: '受监督竞争更新',
        body: '找到胜出原型后按标签决定更新方向：若预测正确就把原型拉向样本，使其更接近本类中心；若预测错误就把原型推离样本，让类边界更清晰。',
        formula: '正确：w ← w + η(x - w)；错误：w ← w - η(x - w)',
      },
      {
        title: '学习率衰减',
        body: '学习率随迭代轮数线性衰减。训练初期步长大，原型快速移动到类别区域附近；后期步长变小，只在原型附近做微调，避免来回震荡。',
        formula: 'η(t) = η₀·(1 - t/T)',
      },
      {
        title: '推理与原型数量',
        body: '推理只需一次最近邻搜索。每个类别的原型越多，能拟合的类区域越复杂；原型过少可能欠拟合，过多则可能过拟合，并可能产生远离数据的孤立原型。',
        formula: '距离 = ‖x - w_j‖₂',
      },
    ],
    datasetFile: 'lvq.json',
    datasetName: '二类重叠高斯样本',
    datasetDescription: '100 个二维样本来自两个中心相距 2、标准差约 0.65 的高斯分布（每类 50 个），两类边界存在重叠，用于演示学习矢量量化用受监督原型拟合分类边界。',
    datasetColumns: [
      { key: 'x1', label: '特征 x1' },
      { key: 'x2', label: '特征 x2' },
      { key: 'label', label: '类别' },
    ],
    source: lvqSource,
    codeFile: 'lvq.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'crf',
    title: '条件随机场',
    english: 'Conditional Random Field',
    category: '概率图模型 · 序列标注',
    tagline: '直接建模标签序列的条件概率，用转移权重与发射权重做判别式序列标注。',
    intro:
      '条件随机场（CRF）是一种判别式序列标注模型。与隐马尔可夫模型对观测与状态联合分布建模不同，CRF 直接对给定观测序列时的标签序列条件概率建模：整条标签路径的得分由每个位置的发射权重与相邻标签的转移权重之和构成，再对所有可能路径做全局归一化得到概率。训练时使用前向-后向算法计算边际概率并最大化对数似然；推理时使用维特比算法找出得分最高的标签路径。',
    principles: [
      {
        title: '条件概率与全局归一化',
        body: 'CRF 不建模观测本身如何生成，只对条件概率 P(y|x) 建模。所有标签路径共享线性得分函数，分母 Z(x) 对所有可能路径求和，保证整条序列的概率归一化。',
        formula: 'P(y | x) = exp(score(x, y)) / Z(x)',
      },
      {
        title: '线性链特征',
        body: '在线性链 CRF 中，路径得分由两类权重组成：当前位置观测与标签组合的发射权重，以及前一个标签到当前标签的转移权重，权重在所有时间步共享。',
        formula: 'score = Σₜ θ_emit[xₜ, yₜ] + Σₜ θ_trans[yₜ₋₁, yₜ]',
      },
      {
        title: '前向-后向训练',
        body: '前向递推得到每个位置的累积路径得分与最终配分函数，后向递推得到后缀得分；两者结合可算出每个位置/转移的边际概率。对数似然对参数的梯度等于经验特征计数减去期望特征计数。',
        formula: '∂L/∂θ = E_data[feature] - E_model[feature]',
      },
      {
        title: '维特比解码推理',
        body: '推理时不需要计算配分函数：动态规划保留到每个标签为止的最优得分与前驱标签，最后从末端最优标签回溯，即可得到整条序列得分最高的标签路径。',
        formula: 'δₜ(tag) = max_prev δₜ₋₁(prev) + θ_trans[prev, tag] + θ_emit[xₜ, tag]',
      },
    ],
    datasetFile: 'crf.json',
    datasetName: '二标签序列标注样本',
    datasetDescription: '24 条长度 7 的观测-标签序列：标签 0 倾向发出观测 0，标签 1 倾向发出观测 2，观测 1 对两者都有噪声；标签链有 75% 概率保持不变。用于演示线性链条件随机场。',
    datasetColumns: [
      { key: 'id', label: '序列编号' },
      { key: 'observations', label: '观测序列' },
      { key: 'tags', label: '真实标签' },
    ],
    source: crfSource,
    codeFile: 'crf.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'transformer',
    title: 'Transformer 自注意力',
    english: 'Transformer Self-Attention',
    category: '深度学习 · 注意力机制',
    tagline: '用查询-键-值注意力让每个位置直接挑选要关注的历史符号，并以因果掩码做自回归预测。',
    intro:
      'Transformer 放弃了循环结构，改用自注意力在序列内部直接建立联系：每个位置的表示会投影成查询 Q、键 K 和值 V，当前位置用查询与所有历史位置（经因果掩码允许的范围）的键做点积并按 √dₖ 缩放，再经 Softmax 得到注意力权重，对值加权求和作为新的表示。多头注意力把表示分成若干子空间并行计算，让不同的头捕捉不同的依赖关系。本页实现一个极简 decoder-only Transformer：词嵌入加位置编码、单层多头因果自注意力、残差前馈网络和输出头，全部参数都用全批量梯度下降在浏览器本地训练。',
    principles: [
      {
        title: '查询、键与值',
        body: '序列中每个位置的输入向量分别乘以三个投影矩阵得到 Q、K、V。查询代表当前位置想找什么，键代表每个位置能提供什么，值代表被选中后实际取回的内容。',
        formula: 'Q = X·Wq，K = X·Wk，V = X·Wv',
      },
      {
        title: '缩放点积注意力',
        body: '查询与每个键做点积得到打分，除以 √dₖ 防止维度变大后 Softmax 过于尖锐，再在允许的位置上做 Softmax 归一化，最后用权重对值加权求和。',
        formula: 'Attention(Q, K, V) = softmax(Q·Kᵀ / √dₖ) · V',
      },
      {
        title: '因果掩码与多头',
        body: '自回归语言模型预测位置 t 的下一个符号时不能偷看未来，因此把 t 之后位置的打分设为负无穷，注意力上三角恒为 0。多头注意力把 Q、K、V 拆成多个子空间并行计算，再拼接回原维度。',
        formula: 'Aᵢⱼ = 0 (j > i)',
      },
      {
        title: '残差、前馈与反向传播',
        body: '注意力输出与输入做残差相加，再经过两层带 ReLU 的前馈网络并再次残差相加，最后通过输出头得到词表概率。训练时手写完整反向传播：输出头 → 前馈网络 → 残差的注意力支路 → Softmax 梯度 → Q/K/V 投影与嵌入，全部累积后一次更新。',
        formula: 'H = X + Attention(X) + FFN(X + Attention(X))',
      },
    ],
    datasetFile: 'transformer.json',
    datasetName: '双模式注意力序列',
    datasetDescription: '8 条由两个不同循环模式（A→B→C→D 与 A→C→B→D）和不同起点生成的 9 词序列，用于演示因果自注意力按上下文选择要关注的历史位置。',
    datasetColumns: [
      { key: 'id', label: '序列编号' },
      { key: 'text', label: '符号序列' },
    ],
    source: transformerSource,
    codeFile: 'transformer.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'sarsa',
    title: 'SARSA',
    english: 'State-Action-Reward-State-Action',
    category: '强化学习 · 时序差分控制',
    tagline: '用实际执行的下一动作更新 Q 值，学习更保守的 on-policy 策略。',
    intro:
      'SARSA 与 Q-Learning 同属表格型时序差分控制，但更新目标使用的是下一步真正采取的动作：智能体从当前状态选择动作 A，执行后到达 S′ 并拿到奖励 R，再按当前探索策略选出下一个动作 A′，用 R + γ Q(S′, A′) 作为目标更新 Q(S, A)。因为采样和目标都来自同一个 ε-贪心策略，SARSA 属于 on-policy 方法，会更谨慎地避开靠近陷阱的路径。',
    principles: [
      {
        title: '同策略更新目标',
        body: '每一步都用实际选出的下一个动作 A′ 的价值作为 bootstrap 目标，而不是对下一状态所有动作取最大值，因此评估与行为保持一致。',
        formula: 'Q(S,A) ← Q(S,A) + α[R + γQ(S′,A′) - Q(S,A)]',
      },
      {
        title: 'ε-贪心行为策略',
        body: '训练时以一定概率随机探索、否则选择当前最大 Q 值动作；ε 随训练轮数线性衰减，保证前期探索、后期稳定利用。',
        formula: 'A = argmax Q (1-ε) / 随机动作 ε',
      },
      {
        title: '与 Q-Learning 的区别',
        body: 'Q-Learning 使用 maxₐ Q(S′,a) 作为目标，属于 off-policy；SARSA 使用下一实际动作的 Q 值，属于 on-policy，在陷阱附近学到的策略通常更保守。',
        formula: 'TD 目标：Q-Learning = maxₐQ(S′,a)；SARSA = Q(S′,A′)',
      },
      {
        title: '推理方式',
        body: '推理时不再探索，直接从每个状态的最大 Q 值动作贪心前进，得到最终策略路径。',
        formula: 'π(S) = argmaxₐ Q(S,a)',
      },
    ],
    datasetFile: 'rl-grid.json',
    datasetName: '6×6 网格世界',
    datasetDescription: '起点、终点、墙壁与陷阱组成的网格地图，智能体通过与环境交互学习安全到达终点的策略。',
    datasetColumns: [
      { key: 'kind', label: '类型' },
      { key: 'row', label: '行' },
      { key: 'col', label: '列' },
    ],
    source: sarsaSource,
    codeFile: 'sarsa.ts',
    accent: 'var(--c2)',
  },
  {
    slug: 'reinforce',
    title: 'REINFORCE 策略梯度',
    english: 'Policy Gradient',
    category: '强化学习 · 策略梯度',
    tagline: '直接对策略分布做梯度上升，用完整轨迹的折扣回报更新动作概率。',
    intro:
      'REINFORCE 不学习 Q 表，而是把策略参数化为每个状态下动作的 Softmax 概率分布。每一轮从起点随机采样一条完整轨迹，计算每个时间步的折扣回报 Gₜ，再按策略梯度定理提升带来正优势动作的对数概率、降低带来负优势动作的概率。为了减小方差，实现中使用一个随回报更新的移动平均基线。',
    principles: [
      {
        title: '随机策略参数化',
        body: '每个状态保存一组 logits，经过 Softmax 得到动作概率；采样动作时按概率抽取，使探索自然发生。',
        formula: 'π(a|s) = exp(zₛₐ) / Σ exp(zₛb)',
      },
      {
        title: '轨迹回报',
        body: '一条轨迹结束后，从后往前计算每个时间步的折扣回报，作为该动作优劣的评估信号。',
        formula: 'Gₜ = Σₖ≥ₜ γᵏ⁻ᵗ Rₖ',
      },
      {
        title: '策略梯度与基线',
        body: '优势 Gₜ - b 越大，越鼓励该动作；减去与动作无关的基线 b 不改变期望梯度，却能显著降低方差。',
        formula: 'zₛₐ ← zₛₐ + η (Gₜ - b) (1ₐ - π(a|s))',
      },
      {
        title: '推理方式',
        body: '推理时关闭采样，直接取每个状态概率最大的动作得到贪心策略路径。',
        formula: 'π*(s) = argmaxₐ π(a|s)',
      },
    ],
    datasetFile: 'rl-grid.json',
    datasetName: '6×6 网格世界',
    datasetDescription: '起点、终点、墙壁与陷阱组成的网格地图，智能体通过与环境交互学习安全到达终点的策略。',
    datasetColumns: [
      { key: 'kind', label: '类型' },
      { key: 'row', label: '行' },
      { key: 'col', label: '列' },
    ],
    source: reinforceSource,
    codeFile: 'reinforce.ts',
    accent: 'var(--c3)',
  },
  {
    slug: 'actor-critic',
    title: 'Actor-Critic',
    english: 'Actor-Critic',
    category: '强化学习 · 策略优化',
    tagline: 'Actor 选择动作，Critic 估计状态价值，用时序差分误差同时更新两者。',
    intro:
      'Actor-Critic 把策略梯度和价值函数结合起来：Actor 维护每个状态的动作概率分布，Critic 维护状态价值 V(s) 的估计。每一步采样动作后，Critic 用 R + γV(s′) 与 V(s) 的差计算时序差分误差 δ，用 δ 更新状态价值，同时用 δ 作为优势信号更新 Actor 的 logits。相比 REINFORCE，每一步都能在线更新，方差更低。',
    principles: [
      {
        title: 'Actor 与 Critic 分工',
        body: 'Actor 负责产生动作概率，Critic 负责评价当前状态好不好；Critic 的价值估计充当策略梯度的基线。',
        formula: 'Actor: π(a|s)；Critic: V(s)',
      },
      {
        title: '时序差分误差',
        body: 'Critic 用一步自举目标估计优势：奖励加下一状态折扣价值减去当前状态价值。',
        formula: 'δ = R + γV(s′) - V(s)',
      },
      {
        title: '同时更新策略与价值',
        body: 'Critic 朝 δ 方向更新 V(s)，Actor 按 δ 增大所选动作 logit 并压低未选动作 logit。',
        formula: 'V(s) ← V(s) + α_c δ；zₛₐ ← zₛₐ + α_a δ(1ₐ - π(a|s))',
      },
      {
        title: '推理方式',
        body: '推理只需读取 Actor 的 Softmax 概率，选择概率最大的动作，并可用 V(s) 查看状态价值。',
        formula: 'π*(s) = argmaxₐ π(a|s)',
      },
    ],
    datasetFile: 'rl-grid.json',
    datasetName: '6×6 网格世界',
    datasetDescription: '起点、终点、墙壁与陷阱组成的网格地图，智能体通过与环境交互学习安全到达终点的策略。',
    datasetColumns: [
      { key: 'kind', label: '类型' },
      { key: 'row', label: '行' },
      { key: 'col', label: '列' },
    ],
    source: actorCriticSource,
    codeFile: 'actorCritic.ts',
    accent: 'var(--c4)',
  },
  {
    slug: 'value-iteration',
    title: '价值迭代',
    english: 'Value Iteration',
    category: '强化学习 · 动态规划',
    tagline: '用贝尔曼最优方程反复更新状态价值，直接求出确定性最优策略。',
    intro:
      '价值迭代是模型已知时的动态规划方法：假设转移和奖励已知，不需要与环境交互采样，直接反复应用贝尔曼最优方程更新每个状态的价值。每一轮扫描全部非终止状态，对每个动作计算 r + γV(s′)，取最大值作为新的状态价值；当相邻两轮的最大变化小于阈值时收敛，再按同样公式导出最优动作与路径。',
    principles: [
      {
        title: '贝尔曼最优方程',
        body: '最优状态价值等于所有动作中 “即时奖励 + 折扣后的下一状态价值” 的最大值。',
        formula: 'V*(s) = maxₐ [R(s,a) + γ V*(s′)]',
      },
      {
        title: '同步迭代更新',
        body: '每轮基于上一轮的状态价值同时更新所有状态，并用本轮最大变化量衡量收敛程度。',
        formula: 'Vₖ₊₁(s) = maxₐ [R(s,a) + γ Vₖ(s′)]',
      },
      {
        title: '导出最优策略',
        body: '价值收敛后，对每个状态选择能取得最大 r + γV*(s′) 的动作，即为确定性最优策略。',
        formula: 'π*(s) = argmaxₐ [R(s,a) + γ V*(s′)]',
      },
      {
        title: '与采样型方法的区别',
        body: '价值迭代不需要探索率、学习率或随机采样，结果精确稳定；但需要知道环境模型，状态空间大时每轮需遍历全部状态。',
        formula: '无需采样，遍历全部状态',
      },
    ],
    datasetFile: 'rl-grid.json',
    datasetName: '6×6 网格世界',
    datasetDescription: '起点、终点、墙壁与陷阱组成的网格地图，智能体通过与环境交互学习安全到达终点的策略。',
    datasetColumns: [
      { key: 'kind', label: '类型' },
      { key: 'row', label: '行' },
      { key: 'col', label: '列' },
    ],
    source: valueIterationSource,
    codeFile: 'valueIteration.ts',
    accent: 'var(--c5)',
  },
  {
    slug: 'rlhf',
    title: 'RLHF 人类反馈强化学习',
    english: 'Reinforcement Learning from Human Feedback',
    category: '强化学习 · 大模型对齐',
    tagline: '用人类偏好训练奖励模型，再用 PPO 与 KL 约束把大模型策略对齐到人类偏好。',
    intro:
      'RLHF 是训练大型语言模型对齐人类偏好的常用流程。第一步通常先用示范数据做监督微调，得到参考模型；第二步收集人类对同一问题的多个回答的偏好对比，训练一个奖励模型来预测哪个回答更好；第三步把语言模型当作策略，用强化学习（常见是 PPO）最大化奖励模型的打分，同时用 KL 散度约束策略不要偏离参考模型太远。本页用“四种回答风格 + 偏好对比”演示这个流程：先用 Bradley-Terry 损失训练奖励模型，再用带裁剪和 KL 惩罚的 PPO 目标优化策略分布。',
    principles: [
      {
        title: '三个阶段',
        body: 'RLHF 通常包含监督微调、训练奖励模型和在奖励模型上做强化学习微调三步；参考模型提供 KL 约束的基准，避免策略为了刷高分而输出不自然的文本。',
        formula: 'SFT → Reward Model → PPO / RL 对齐',
      },
      {
        title: '偏好奖励模型',
        body: '人类只标注两个回答哪个更好，奖励模型用 Bradley-Terry 模型把两个回答的标量得分差变成偏好概率，并用成对偏好损失训练。',
        formula: 'P(y_w ≻ y_l | x) = σ(r(x,y_w) - r(x,y_l))',
      },
      {
        title: 'PPO 裁剪目标',
        body: 'PPO 用新旧策略概率比 ρ 构造裁剪目标，限制单次更新幅度；优势为正时比上限截断，优势为负时比下限截断，避免策略更新过猛。',
        formula: 'L_PPO = E[min(ρA, clip(ρ,1-ε,1+ε)A)]',
      },
      {
        title: 'KL 惩罚与对齐',
        body: '最终奖励是奖励模型得分减去 β 倍当前策略与参考策略的 KL 散度，既追求人类偏好又防止模型漂移、语言退化或利用奖励模型漏洞。',
        formula: 'maximize E[r(x,y)] - β·KL(π_θ ‖ π_ref)',
      },
    ],
    datasetFile: 'rlhf.json',
    datasetName: '人类偏好对比数据',
    datasetDescription: '10 条回答风格对比样本：每条给出同一问题下人类更喜欢的回答风格与被拒绝的回答风格，用于训练奖励模型并做策略对齐。',
    datasetColumns: [
      { key: 'id', label: '编号' },
      { key: 'prompt', label: '问题' },
      { key: 'chosen', label: '偏好回答风格' },
      { key: 'rejected', label: '被拒回答风格' },
    ],
    source: rlhfSource,
    codeFile: 'rlhf.ts',
    accent: 'var(--c1)',
  },
];
