import { useEffect, useRef } from 'react';
import { BASIC_GROUPS } from '../basicsConcepts';
import { MODEL_GROUPS } from '../modelGroups';

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  activeGroupId: string;
  activeBasicGroupId: string;
  isBasicsOverview: boolean;
  isBasicsPath: boolean;
  isBasicsQuiz: boolean;
  isBasicsCards: boolean;
  isBasicsCompare: boolean;
  isBasicsGlossary: boolean;
  onSelect: (groupId: string) => void;
  onSelectBasicGroup: (groupId: string) => void;
  onSelectBasicsOverview: () => void;
  onSelectBasicsPath: () => void;
  onSelectBasicsQuiz: () => void;
  onSelectBasicsCards: () => void;
  onSelectBasicsCompare: () => void;
  onSelectBasicsGlossary: () => void;
};

export function Sidebar({
  isOpen,
  onClose,
  activeGroupId,
  activeBasicGroupId,
  isBasicsOverview,
  isBasicsPath,
  isBasicsQuiz,
  isBasicsCards,
  isBasicsCompare,
  isBasicsGlossary,
  onSelect,
  onSelectBasicGroup,
  onSelectBasicsOverview,
  onSelectBasicsPath,
  onSelectBasicsQuiz,
  onSelectBasicsCards,
  onSelectBasicsCompare,
  onSelectBasicsGlossary,
}: SidebarProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  const runAndClose = (action: () => void) => () => {
    action();
    onClose();
  };

  return (
    <>
      <button
        type="button"
        className={isOpen ? 'sidebar-backdrop is-open' : 'sidebar-backdrop'}
        aria-label="关闭导航"
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        onClick={onClose}
      />
      <aside id="app-sidebar" className={isOpen ? 'sidebar is-open' : 'sidebar'} aria-label="模型分类">
        <div className="sidebar-mobile-head">
          <strong>模型实验室</strong>
          <button
            ref={closeRef}
            type="button"
            className="sidebar-close"
            aria-label="关闭导航"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <nav className="sidebar-nav">
        <div className="sidebar-block">
          <h2 className="sidebar-group-title">基础概念</h2>
          <ul className="sidebar-list">
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsOverview ? 'page' : undefined}
                onClick={runAndClose(onSelectBasicsOverview)}
              >
                <span className="sidebar-label">
                  <span>先看全局</span>
                  <span className="sidebar-label-english">Big Picture</span>
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sidebar-link"
                aria-current={isBasicsPath ? 'page' : undefined}
                onClick={runAndClose(onSelectBasicsPath)}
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
                  onClick={runAndClose(() => onSelectBasicGroup(group.id))}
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
                onClick={runAndClose(onSelectBasicsQuiz)}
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
                onClick={runAndClose(onSelectBasicsCards)}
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
                onClick={runAndClose(onSelectBasicsCompare)}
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
                onClick={runAndClose(onSelectBasicsGlossary)}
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
                  onClick={runAndClose(() => onSelect(group.id))}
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
    </>
  );
}
