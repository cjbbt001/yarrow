import { Link, useLocation } from 'react-router-dom';
import { useT } from '../../i18n';

function TodayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.5" />
      <line x1="12" y1="2.5" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="21.5" />
      <line x1="2.5" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="21.5" y2="12" />
      <line x1="5.3" y1="5.3" x2="7.1" y2="7.1" />
      <line x1="16.9" y1="16.9" x2="18.7" y2="18.7" />
      <line x1="18.7" y1="5.3" x2="16.9" y2="7.1" />
      <line x1="7.1" y1="16.9" x2="5.3" y2="18.7" />
    </svg>
  );
}

function JournalIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="3.5" width="14" height="17" rx="1" />
      <line x1="9" y1="8.5" x2="15" y2="8.5" />
      <line x1="9" y1="12.5" x2="15" y2="12.5" />
      <line x1="9" y1="16.5" x2="13" y2="16.5" />
    </svg>
  );
}

function TrigramIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
      <line x1="4" y1="6.5" x2="20" y2="6.5" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17.5" x2="20" y2="17.5" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="6.5" height="6.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.5" />
      <line x1="12" y1="3.5" x2="12" y2="9.5" />
      <line x1="14.2" y1="13.2" x2="19.3" y2="16.2" />
    </svg>
  );
}

interface NavItem {
  to: string;
  label: string;
  matchPrefix: string;
  icon: () => JSX.Element;
}

export function TabBar() {
  const { pathname } = useLocation();
  const { t } = useT();

  const leftItems: NavItem[] = [
    { to: '/today', label: t.nav.today, matchPrefix: '/today', icon: TodayIcon },
    { to: '/journal', label: t.nav.journal, matchPrefix: '/journal', icon: JournalIcon },
  ];

  const rightItems: NavItem[] = [
    { to: '/library', label: t.nav.library, matchPrefix: '/library', icon: LibraryIcon },
    { to: '/chart', label: t.nav.chart, matchPrefix: '/chart', icon: ChartIcon },
  ];

  const renderTab = (item: NavItem) => {
    const active = pathname === item.to || pathname.startsWith(`${item.matchPrefix}/`);
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 py-1.5 transition-colors ${
          active ? 'text-cinnabar' : 'text-ink-2 hover:text-ink'
        }`}
      >
        <Icon />
        <span className="text-[11px] font-medium leading-none tracking-[0.04em]">
          {item.label}
        </span>
      </Link>
    );
  };

  const castActive = pathname === '/cast' || pathname.startsWith('/reading/');

  return (
    <nav
      aria-label={t.a11y.primaryNav}
      className="sticky bottom-0 z-30 w-full overflow-visible border-t border-line bg-paper/95 backdrop-blur-sm"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      <div className="grid h-16 grid-cols-5 items-center overflow-visible px-2">
        {leftItems.map(renderTab)}

        <div className="flex flex-col items-center justify-center overflow-visible">
          <Link
            to="/cast"
            aria-label={t.nav.cast}
            className={`-mt-3 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-ink text-paper shadow-[0_2px_10px_rgba(20,20,19,0.12)] transition-transform active:scale-95 ${
              castActive ? 'ring-2 ring-cinnabar ring-offset-2 ring-offset-paper' : ''
            }`}
          >
            <TrigramIcon />
          </Link>
        </div>

        {rightItems.map(renderTab)}
      </div>
    </nav>
  );
}
