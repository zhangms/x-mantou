import { PAGES } from '@/app/pages';

type PageNavProps = {
  activePage: string;
  onSelect: (id: string) => void;
};

export function PageNav({ activePage, onSelect }: PageNavProps) {
  return (
    <nav className="page-nav" aria-label="页面切换">
      {PAGES.map((page) => {
        const active = activePage === page.id;
        return (
          <button
            key={page.id}
            type="button"
            className={active ? 'is-active' : ''}
            aria-label={`${page.label} ${page.title}`}
            aria-current={active ? 'page' : undefined}
            title={page.title}
            onClick={() => onSelect(page.id)}
          >
            {page.label}
          </button>
        );
      })}
    </nav>
  );
}
