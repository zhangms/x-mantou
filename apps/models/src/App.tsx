import { useEffect, useState, type ComponentType } from 'react';
import { MODEL_CATALOG } from './modelCatalog';
import { BASIC_CONCEPTS, BASIC_GROUPS } from './basicsConcepts';
import { MODEL_GROUPS } from './modelGroups';
import { Sidebar } from './components/Sidebar';
import { BasicsCategoryPage } from './pages/BasicsCategoryPage';
import { BasicsOverviewPage } from './pages/BasicsOverviewPage';
import { BasicsComparePage } from './pages/BasicsComparePage';
import { BasicsPage } from './pages/BasicsPage';
import { BasicsFlashcardsPage } from './pages/BasicsFlashcardsPage';
import { BasicsGlossaryPage } from './pages/BasicsGlossaryPage';
import { BasicsPathPage } from './pages/BasicsPathPage';
import { BasicsQuizPage } from './pages/BasicsQuizPage';
import { CategoryPage } from './pages/CategoryPage';
import { AdaBoostPage } from './pages/AdaBoostPage';
import { ActorCriticPage } from './pages/ActorCriticPage';
import { AprioriPage } from './pages/AprioriPage';
import { AutoregressivePage } from './pages/AutoregressivePage';
import { AutoencoderPage } from './pages/AutoencoderPage';
import { BanditPage } from './pages/BanditPage';
import { BayesianNetworkPage } from './pages/BayesianNetworkPage';
import { BayesianRegressionPage } from './pages/BayesianRegressionPage';
import { CnnPage } from './pages/CnnPage';
import { CrfPage } from './pages/CrfPage';
import { DbscanPage } from './pages/DbscanPage';
import { DecisionTreePage } from './pages/DecisionTreePage';
import { KMeansPage } from './pages/KMeansPage';
import { LinearRegressionPage } from './pages/LinearRegressionPage';
import { LogisticRegressionPage } from './pages/LogisticRegressionPage';
import { MlpPage } from './pages/MlpPage';
import { GaussianProcessPage } from './pages/GaussianProcessPage';
import { ElasticNetPage } from './pages/ElasticNetPage';
import { GmmPage } from './pages/GmmPage';
import { HierarchicalClusteringPage } from './pages/HierarchicalClusteringPage';
import { HmmPage } from './pages/HmmPage';
import { HopfieldPage } from './pages/HopfieldPage';
import { GradientBoostingPage } from './pages/GradientBoostingPage';
import { IsolationForestPage } from './pages/IsolationForestPage';
import { LdaPage } from './pages/LdaPage';
import { KalmanPage } from './pages/KalmanPage';
import { KdePage } from './pages/KdePage';
import { KernelPcaPage } from './pages/KernelPcaPage';
import { KnnPage } from './pages/KnnPage';
import { LassoPage } from './pages/LassoPage';
import { LvqPage } from './pages/LvqPage';
import { MatrixFactorizationPage } from './pages/MatrixFactorizationPage';
import { NaiveBayesPage } from './pages/NaiveBayesPage';
import { PageRankPage } from './pages/PageRankPage';
import { PerceptronPage } from './pages/PerceptronPage';
import { PolynomialRegressionPage } from './pages/PolynomialRegressionPage';
import { PcaPage } from './pages/PcaPage';
import { QLearningPage } from './pages/QLearningPage';
import { RandomForestPage } from './pages/RandomForestPage';
import { RbfPage } from './pages/RbfPage';
import { RidgePage } from './pages/RidgePage';
import { RlhfPage } from './pages/RlhfPage';
import { ReinforcePage } from './pages/ReinforcePage';
import { RnnPage } from './pages/RnnPage';
import { SarsaPage } from './pages/SarsaPage';
import { SpectralClusteringPage } from './pages/SpectralClusteringPage';
import { SomPage } from './pages/SomPage';
import { TopicModelPage } from './pages/TopicModelPage';
import { TransformerPage } from './pages/TransformerPage';
import { SvmPage } from './pages/SvmPage';
import { VaePage } from './pages/VaePage';
import { ValueIterationPage } from './pages/ValueIterationPage';
import { Word2VecPage } from './pages/Word2VecPage';

const PAGE_COMPONENTS: Record<string, ComponentType> = {
  'linear-regression': LinearRegressionPage,
  'logistic-regression': LogisticRegressionPage,
  mlp: MlpPage,
  kmeans: KMeansPage,
  'decision-tree': DecisionTreePage,
  'naive-bayes': NaiveBayesPage,
  svm: SvmPage,
  pca: PcaPage,
  knn: KnnPage,
  'random-forest': RandomForestPage,
  'q-learning': QLearningPage,
  perceptron: PerceptronPage,
  gmm: GmmPage,
  'matrix-factorization': MatrixFactorizationPage,
  autoencoder: AutoencoderPage,
  lda: LdaPage,
  dbscan: DbscanPage,
  'gradient-boosting': GradientBoostingPage,
  'polynomial-regression': PolynomialRegressionPage,
  apriori: AprioriPage,
  rbf: RbfPage,
  pagerank: PageRankPage,
  hmm: HmmPage,
  'kalman-filter': KalmanPage,
  word2vec: Word2VecPage,
  'gaussian-process': GaussianProcessPage,
  'spectral-clustering': SpectralClusteringPage,
  'isolation-forest': IsolationForestPage,
  lasso: LassoPage,
  'bayesian-regression': BayesianRegressionPage,
  kde: KdePage,
  bandit: BanditPage,
  rnn: RnnPage,
  som: SomPage,
  'bayesian-network': BayesianNetworkPage,
  cnn: CnnPage,
  'elastic-net': ElasticNetPage,
  autoregression: AutoregressivePage,
  hopfield: HopfieldPage,
  adaboost: AdaBoostPage,
  vae: VaePage,
  'hierarchical-clustering': HierarchicalClusteringPage,
  'topic-model': TopicModelPage,
  'kernel-pca': KernelPcaPage,
  ridge: RidgePage,
  lvq: LvqPage,
  crf: CrfPage,
  transformer: TransformerPage,
  sarsa: SarsaPage,
  reinforce: ReinforcePage,
  'actor-critic': ActorCriticPage,
  'value-iteration': ValueIterationPage,
  rlhf: RlhfPage,
};

type View =
  | { kind: 'model'; page: number }
  | { kind: 'group'; id: string }
  | { kind: 'basics'; id: string }
  | { kind: 'basic-group'; id: string }
  | { kind: 'basics-overview' }
  | { kind: 'basics-path' }
  | { kind: 'basics-quiz' }
  | { kind: 'basics-cards' }
  | { kind: 'basics-compare' }
  | { kind: 'basics-glossary' };

const readViewFromUrl = (): View => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('basicOverview') === '1') {
    return { kind: 'basics-overview' };
  }
  if (params.get('basicPath') === '1') {
    return { kind: 'basics-path' };
  }
  if (params.get('basicQuiz') === '1') {
    return { kind: 'basics-quiz' };
  }
  if (params.get('basicCards') === '1') {
    return { kind: 'basics-cards' };
  }
  if (params.get('basicCompare') === '1') {
    return { kind: 'basics-compare' };
  }
  if (params.get('basicGlossary') === '1') {
    return { kind: 'basics-glossary' };
  }
  const basicGroupId = params.get('basicGroup');
  if (basicGroupId) {
    const group = BASIC_GROUPS.some((item) => item.id === basicGroupId)
      ? basicGroupId
      : BASIC_GROUPS[0].id;
    return { kind: 'basic-group', id: group };
  }
  const basicsId = params.get('basics');
  if (basicsId) {
    const concept = BASIC_CONCEPTS.some((item) => item.slug === basicsId)
      ? basicsId
      : BASIC_CONCEPTS[0].slug;
    return { kind: 'basics', id: concept };
  }
  const groupId = params.get('group');
  if (groupId && MODEL_GROUPS.some((group) => group.id === groupId)) {
    return { kind: 'group', id: groupId };
  }
  const pageParam = params.get('page');
  const requested = pageParam === null ? Number.NaN : Number(pageParam);
  if (!Number.isInteger(requested)) {
    return { kind: 'basics-path' };
  }
  return {
    kind: 'model',
    page: Math.min(MODEL_CATALOG.length, Math.max(1, requested)),
  };
};

type Theme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'models.theme.v1';

const readTheme = (): Theme => {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

const pushUrl = (url: URL) => {
  try {
    window.history.pushState({}, '', url);
  } catch {
    // Some mobile browsers reject History API updates for local file:// HTML.
    // Keep navigation working with in-memory view state.
  }
};

export function App() {
  const [view, setView] = useState<View>(readViewFromUrl);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [navOpen, setNavOpen] = useState(false);
  const meta = view.kind === 'model' ? MODEL_CATALOG[view.page - 1] : null;
  const activeGroup =
    view.kind === 'group'
      ? MODEL_GROUPS.find((group) => group.id === view.id) ?? MODEL_GROUPS[0]
      : MODEL_GROUPS.find((group) => group.slugs.includes(meta?.slug ?? '')) ?? MODEL_GROUPS[0];
  const activeBasicGroup =
    view.kind === 'basic-group'
      ? BASIC_GROUPS.find((group) => group.id === view.id) ?? BASIC_GROUPS[0]
      : view.kind === 'basics'
        ? BASIC_GROUPS.find((group) => group.concepts.includes(view.id)) ?? BASIC_GROUPS[0]
        : null;
  const PageComponent = meta ? PAGE_COMPONENTS[meta.slug] : null;

  useEffect(() => {
    const onPopState = () => setView(readViewFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      return;
    }
  }, [theme]);

  useEffect(() => {
    if (!navOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNavOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 901px)');
    const onChange = () => {
      if (desktopQuery.matches) {
        setNavOpen(false);
      }
    };
    desktopQuery.addEventListener('change', onChange);
    return () => desktopQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const concept =
      view.kind === 'basics'
        ? BASIC_CONCEPTS.find((item) => item.slug === view.id)
        : null;
    const title =
      view.kind === 'basics-overview'
        ? '先看全局'
        : view.kind === 'basics-path'
        ? '学习路线'
        : view.kind === 'basics-quiz'
          ? '基础小测'
          : view.kind === 'basics-cards'
            ? '闪卡复习'
            : view.kind === 'basics-compare'
              ? '易混对比'
              : view.kind === 'basics-glossary'
                ? '术语速查'
                : view.kind === 'basics'
          ? concept?.title ?? '基础概念'
          : view.kind === 'basic-group'
            ? activeBasicGroup?.label ?? '基础概念'
            : view.kind === 'model' && meta
              ? meta.title
              : activeGroup.label;
    document.title = `${title} · 模型实验室`;
  }, [view, meta, activeGroup.label, activeBasicGroup]);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > MODEL_CATALOG.length) {
      return;
    }
    if (view.kind === 'model' && nextPage === view.page) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    if (nextPage === 1) {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', String(nextPage));
    }
    pushUrl(url);
    setView({ kind: 'model', page: nextPage });
    window.scrollTo(0, 0);
  };

  const goToGroup = (groupId: string) => {
    if (view.kind === 'group' && view.id === groupId) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('group', groupId);
    pushUrl(url);
    setView({ kind: 'group', id: groupId });
    window.scrollTo(0, 0);
  };

  const goToBasics = (conceptId: string) => {
    if (view.kind === 'basics' && view.id === conceptId) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basics', conceptId);
    pushUrl(url);
    setView({ kind: 'basics', id: conceptId });
    window.scrollTo(0, 0);
  };

  const goToBasicGroup = (groupId: string) => {
    if (view.kind === 'basic-group' && view.id === groupId) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basicGroup', groupId);
    pushUrl(url);
    setView({ kind: 'basic-group', id: groupId });
    window.scrollTo(0, 0);
  };

  const goToBasicsOverview = () => {
    if (view.kind === 'basics-overview') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basicOverview', '1');
    pushUrl(url);
    setView({ kind: 'basics-overview' });
    window.scrollTo(0, 0);
  };

  const goToBasicsPath = () => {
    if (view.kind === 'basics-path') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.delete('basicOverview');
    url.searchParams.set('basicPath', '1');
    pushUrl(url);
    setView({ kind: 'basics-path' });
    window.scrollTo(0, 0);
  };

  const goToBasicsQuiz = () => {
    if (view.kind === 'basics-quiz') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basicQuiz', '1');
    pushUrl(url);
    setView({ kind: 'basics-quiz' });
    window.scrollTo(0, 0);
  };

  const goToBasicsCards = () => {
    if (view.kind === 'basics-cards') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCompare');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basicCards', '1');
    pushUrl(url);
    setView({ kind: 'basics-cards' });
    window.scrollTo(0, 0);
  };

  const goToBasicsCompare = () => {
    if (view.kind === 'basics-compare') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicGlossary');
    url.searchParams.set('basicCompare', '1');
    pushUrl(url);
    setView({ kind: 'basics-compare' });
    window.scrollTo(0, 0);
  };

  const goToBasicsGlossary = () => {
    if (view.kind === 'basics-glossary') {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    url.searchParams.delete('group');
    url.searchParams.delete('basics');
    url.searchParams.delete('basicGroup');
    url.searchParams.delete('basicPath');
    url.searchParams.delete('basicOverview');
    url.searchParams.delete('basicQuiz');
    url.searchParams.delete('basicCards');
    url.searchParams.delete('basicCompare');
    url.searchParams.set('basicGlossary', '1');
    pushUrl(url);
    setView({ kind: 'basics-glossary' });
    window.scrollTo(0, 0);
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <button
              type="button"
              className="nav-toggle"
              aria-label="打开导航"
              aria-expanded={navOpen}
              aria-controls="app-sidebar"
              onClick={() => setNavOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div className="brand-copy">
              <strong>模型实验室</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="theme-toggle"
              aria-label={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
              title={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
              onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>
      <div className="layout">
        <Sidebar
          isOpen={navOpen}
          onClose={() => setNavOpen(false)}
          activeGroupId={
            view.kind === 'basics' ||
            view.kind === 'basic-group' ||
            view.kind === 'basics-overview' ||
            view.kind === 'basics-path' ||
            view.kind === 'basics-quiz' ||
            view.kind === 'basics-cards' ||
            view.kind === 'basics-compare' ||
            view.kind === 'basics-glossary'
              ? ''
              : activeGroup.id
          }
          activeBasicGroupId={activeBasicGroup?.id ?? ''}
          isBasicsOverview={view.kind === 'basics-overview'}
          isBasicsPath={view.kind === 'basics-path'}
          isBasicsQuiz={view.kind === 'basics-quiz'}
          isBasicsCards={view.kind === 'basics-cards'}
          isBasicsCompare={view.kind === 'basics-compare'}
          isBasicsGlossary={view.kind === 'basics-glossary'}
          onSelect={goToGroup}
          onSelectBasicGroup={goToBasicGroup}
          onSelectBasicsOverview={goToBasicsOverview}
          onSelectBasicsPath={goToBasicsPath}
          onSelectBasicsQuiz={goToBasicsQuiz}
          onSelectBasicsCards={goToBasicsCards}
          onSelectBasicsCompare={goToBasicsCompare}
          onSelectBasicsGlossary={goToBasicsGlossary}
        />
        <main className="main">
          {view.kind === 'basics-overview' ? (
            <BasicsOverviewPage onStartPath={goToBasicsPath} />
          ) : view.kind === 'basics-path' ? (
            <BasicsPathPage
              onSelectConcept={goToBasics}
              onSelectOverview={goToBasicsOverview}
            />
          ) : view.kind === 'basics-quiz' ? (
            <BasicsQuizPage onSelectConcept={goToBasics} />
          ) : view.kind === 'basics-cards' ? (
            <BasicsFlashcardsPage onSelectConcept={goToBasics} />
          ) : view.kind === 'basics-compare' ? (
            <BasicsComparePage />
          ) : view.kind === 'basics-glossary' ? (
            <BasicsGlossaryPage onSelectConcept={goToBasics} />
          ) : view.kind === 'basics' ? (
            <BasicsPage
              key={view.id}
              conceptId={view.id}
              onSelectConcept={goToBasics}
              onSelectModel={goToPage}
            />
          ) : view.kind === 'basic-group' ? (
            <BasicsCategoryPage
              group={activeBasicGroup ?? BASIC_GROUPS[0]}
              onSelectConcept={goToBasics}
            />
          ) : view.kind === 'model' && meta && PageComponent ? (
            <PageComponent key={meta.slug} />
          ) : (
            <CategoryPage group={activeGroup} onSelectModel={goToPage} />
          )}
        </main>
      </div>
    </div>
  );
}
