import { BASIC_GROUPS } from '../basicsConcepts';
import { MODEL_GROUPS } from '../modelGroups';

type SidebarProps = {
  activeGroupId: string;
  activeBasicGroupId: string;
  isBasicsPath: boolean;
  isBasicsQuiz: boolean;
  isBasicsCards: boolean;
  isBasicsCompare: boolean;
  isBasicsGlossary: boolean;
  onSelect: (groupId: string) => void;
  onSelectBasicGroup: (groupId: string) => void;
  onSelectBasicsPath: () => void;
  onSelectBasicsQuiz: () => void;
  onSelectBasicsCards: () => void;
  onSelectBasicsCompare: () => void;
  onSelectBasicsGlossary: () => void;
};

export function Sidebar({
  activeGroupId,
  activeBasicGroupId,
  isBasicsPath,
  isBasicsQuiz,
  isBasicsCards,
  isBasicsCompare,
  isBasicsGlossary,
  onSelect,
  onSelectBasicGroup,
  onSelectBasicsPath,
  onSelectBasicsQuiz,
  onSelectBasicsCards,
  onSelectBasicsCompare,
  onSelectBasicsGlossary,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="模型分类">
      <nav className="sidebar-nav">
        <div className="sidebar-block">
          <h2 className="sidebar-group-title">基础概念</h2>
          <ul className="sidebar-list">
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsPath ? 'page' : undefined}
                onClick={onSelectBasicsPath}
              >
                <span className="sidebar-label">
                  <span>学习路线</span>
                  <span className="sidebar-label-english">Beginner Path</span>
                </span>
              </button>
            </li>
            {BASIC_GROUPS.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  className="sidebar-link"
                  aria-current={group.id === activeBasicGroupId ? 'page' : undefined}
                  onClick={() => onSelectBasicGroup(group.id)}
                >
                  <span className="sidebar-label">
                    <span>{group.label}</span>
                    <span className="sidebar-label-english">{group.english}</span>
                  </span>
                  <span className="sidebar-count">{group.concepts.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="sidebar-block">
          <h2 className="sidebar-group-title">复习与测验</h2>
          <ul className="sidebar-list">
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsQuiz ? 'page' : undefined}
                onClick={onSelectBasicsQuiz}
              >
                <span className="sidebar-label">
                  <span>基础小测</span>
                  <span className="sidebar-label-english">Quick Quiz</span>
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsCards ? 'page' : undefined}
                onClick={onSelectBasicsCards}
              >
                <span className="sidebar-label">
                  <span>闪卡复习</span>
                  <span className="sidebar-label-english">Flashcards</span>
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsCompare ? 'page' : undefined}
                onClick={onSelectBasicsCompare}
              >
                <span className="sidebar-label">
                  <span>易混对比</span>
                  <span className="sidebar-label-english">Compare</span>
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsGlossary ? 'page' : undefined}
                onClick={onSelectBasicsGlossary}
              >
                <span className="sidebar-label">
                  <span>术语速查</span>
                  <span className="sidebar-label-english">Glossary</span>
                </span>
              </button>
            </li>
          </ul>
        </div>
        <div className="sidebar-block">
          <h2 className="sidebar-group-title">模型分类</h2>
          <ul className="sidebar-list">
            {MODEL_GROUPS.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  className="sidebar-link"
                  aria-current={group.id === activeGroupId ? 'page' : undefined}
                  onClick={() => onSelect(group.id)}
                >
                  <span className="sidebar-label">
                    <span>{group.label}</span>
                    <span className="sidebar-label-english">{group.english}</span>
                  </span>
                  <span className="sidebar-count">{group.slugs.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
