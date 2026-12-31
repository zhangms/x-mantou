type Stage = {
  id: string;
  label: string;
  english: string;
  representative: string;
  concepts: string[];
};

const STAGES: Stage[] = [
  {
    id: 'data',
    label: '数据特征',
    english: 'Data',
    representative: 'sample-feature',
    concepts: ['sample-feature', 'data-split', 'data-leakage', 'data-cleaning', 'one-hot', 'tokenization', 'feature-selection', 'data-augmentation', 'shapes'],
  },
  {
    id: 'linear',
    label: '线性运算',
    english: 'Linear Algebra',
    representative: 'matrix-meaning',
    concepts: ['embedding', 'dot', 'distance', 'norm', 'projection', 'matrix-meaning', 'matrix-transform', 'rank', 'basis', 'inverse', 'least-squares', 'eigen', 'svd', 'positive-definite', 'condition-number', 'kernel', 'normalization'],
  },
  {
    id: 'calculus',
    label: '微积分',
    english: 'Calculus',
    representative: 'derivative',
    concepts: ['limit', 'derivative', 'partial-derivative', 'jacobian', 'chain-rule', 'second-derivative', 'taylor', 'lagrange', 'integral'],
  },
  {
    id: 'probability',
    label: '概率建模',
    english: 'Probability',
    representative: 'softmax',
    concepts: ['distribution', 'expectation', 'joint-independent', 'covariance', 'bayes', 'probability', 'softmax', 'gini', 'sampling', 'lln-clt', 'confidence-interval', 'mle', 'em', 'markov'],
  },
  {
    id: 'network',
    label: '网络结构',
    english: 'Network',
    representative: 'activation',
    concepts: ['linear-layer', 'activation', 'decision-boundary', 'feature-crossing', 'normalization-layer', 'convolution', 'pooling', 'sequence-state', 'positional', 'qkv', 'attention', 'attention-mask', 'multi-head', 'feed-forward', 'residual', 'transformer-block', 'sentence-vector', 'autoregressive', 'encoder-decoder'],
  },
  {
    id: 'loss',
    label: '损失目标',
    english: 'Loss',
    representative: 'loss',
    concepts: ['loss'],
  },
  {
    id: 'backprop',
    label: '梯度计算',
    english: 'Backprop',
    representative: 'backprop',
    concepts: ['backprop', 'mini-batch'],
  },
  {
    id: 'optimize',
    label: '参数更新',
    english: 'Optimize',
    representative: 'gradient-descent',
    concepts: ['convexity', 'gradient-descent', 'optimizer', 'lr-schedule', 'gradient-vanishing', 'weight-initialization', 'gradient-clipping'],
  },
  {
    id: 'evaluate',
    label: '泛化评估',
    english: 'Evaluate',
    representative: 'metrics',
    concepts: ['cross-validation', 'hyperparameter', 'overfitting', 'bias-variance', 'ensemble', 'regularization', 'dropout', 'early-stopping', 'metrics', 'class-imbalance', 'roc-auc', 'pr-curve', 'calibration', 'regression-metrics'],
  },
  {
    id: 'rl',
    label: '强化学习',
    english: 'Reinforcement',
    representative: 'rl-loop',
    concepts: ['rl-loop', 'exploration', 'value-bellman', 'q-value', 'policy-gradient', 'on-off-policy', 'actor-critic'],
  },
];

const icon = (id: string) => {
  if (id === 'data') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === 'linear') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 19 L10 5 M9 19 L15 5 M14 19 L20 5" />
        <path d="M4 4 L20 20" />
      </svg>
    );
  }
  if (id === 'probability') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="13" width="4" height="7" rx="1" />
        <rect x="10" y="8" width="4" height="12" rx="1" />
        <rect x="16" y="4" width="4" height="16" rx="1" />
      </svg>
    );
  }
  if (id === 'network') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="5" cy="6" r="2" />
        <circle cx="5" cy="18" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="6" r="2" />
        <circle cx="19" cy="18" r="2" />
        <path d="M7 7 L10 11 M7 17 L10 13 M14 11 L17 7 M14 13 L17 17" />
      </svg>
    );
  }
  if (id === 'loss') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="1" />
      </svg>
    );
  }
  if (id === 'calculus') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 18 C8 18 9 6 13 6 C17 6 18 18 20 18" />
        <path d="M5 7 L19 13" />
      </svg>
    );
  }
  if (id === 'backprop') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 12 H6" />
        <path d="M10 8 L6 12 L10 16" />
        <path d="M14 5 H19 M14 19 H19" />
      </svg>
    );
  }
  if (id === 'data') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M4 10 H20 M9 5 V19 M15 19 V9" />
      </svg>
    );
  }
  if (id === 'rl') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="7" cy="12" r="3" />
        <rect x="14" y="7" width="7" height="10" rx="2" />
        <path d="M10 10 H14 M14 14 H10" />
      </svg>
    );
  }
  if (id === 'optimize') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 18 Q8 4 21 18" />
        <circle cx="10" cy="13" r="2" />
        <path d="M13 16 L18 17" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 10 H20 M10 4 V20" />
    </svg>
  );
};

type BasicsFlowProps = {
  activeConceptId: string;
  onSelectConcept: (conceptId: string) => void;
};

export function BasicsFlow({ activeConceptId, onSelectConcept }: BasicsFlowProps) {
  return (
    <section className="concept-flow-map" aria-label="基础概念学习流程">
      {STAGES.map((stage, index) => (
        <span className="flow-stage-wrap" key={stage.id}>
          <button
            type="button"
            className="flow-stage"
            aria-current={stage.concepts.includes(activeConceptId) ? 'step' : undefined}
            onClick={() => onSelectConcept(stage.representative)}
          >
            <span className="flow-stage-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="flow-stage-icon">{icon(stage.id)}</span>
            <span className="flow-stage-label">{stage.label}</span>
            <span className="flow-stage-english">{stage.english}</span>
          </button>
          {index < STAGES.length - 1 && (
            <span className="flow-stage-arrow" aria-hidden="true">
              →
            </span>
          )}
        </span>
      ))}
    </section>
  );
}
