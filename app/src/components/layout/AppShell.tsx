import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useT } from '../../i18n';
import { useLocale } from '../../store/useAppStore';
import { PageTransition } from '../ui/PageTransition';
import { PaperTexture } from '../ui/PaperTexture';
import { PwaUpdateToast } from '../ui/PwaUpdateToast';
import { TabBar } from '../ui/TabBar';

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function BackArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t, locale } = useT();
  const { toggleLocale } = useLocale();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isOnboarding = pathname.startsWith('/onboarding');
  const isShowcase =
    pathname.startsWith('/showcase') || (pathname === '/' && isDesktop);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
  }, [locale]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  if (isShowcase) {
    return (
      <div className="relative min-h-[100dvh] w-full bg-paper text-ink">
        <PaperTexture />
        <PwaUpdateToast />
        {children}
      </div>
    );
  }

  const resolveHeaderMeta = (): { title: string; showBack: boolean } => {
    if (pathname.startsWith('/today')) {
      const formatted = new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date());
      return { title: formatted, showBack: false };
    }
    if (pathname === '/journal') return { title: t.header.journal, showBack: false };
    if (pathname.startsWith('/journal/')) return { title: t.header.journalEntry, showBack: true };
    if (pathname.startsWith('/cast')) return { title: t.header.cast, showBack: false };
    if (pathname.startsWith('/reading/')) return { title: t.header.reading, showBack: true };
    if (pathname === '/library') return { title: t.header.library, showBack: false };
    if (pathname.startsWith('/library/')) return { title: t.header.hexagram, showBack: true };
    if (pathname.startsWith('/chart')) return { title: t.header.chart, showBack: false };
    if (pathname.startsWith('/settings')) return { title: t.header.settings, showBack: true };
    if (pathname.startsWith('/privacy')) return { title: t.header.privacy, showBack: true };
    if (pathname.startsWith('/terms')) return { title: t.header.terms, showBack: true };
    return { title: t.header.brand, showBack: false };
  };

  const { title, showBack } = resolveHeaderMeta();

  return (
    <div className="surface-bamboo min-h-[100dvh] w-full">
      <div className="hidden border-b border-line bg-paper/80 backdrop-blur-sm lg:block">
        <div className="mx-auto flex h-11 max-w-[1200px] items-center justify-between px-8 text-xs text-ink-2">
          <Link to="/showcase" className="inline-flex items-center gap-2 font-medium text-ink">
            <span>Yarrow</span>
            <span className="h-1.5 w-1.5 rounded-full bg-cinnabar" />
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/showcase" className="hover:text-ink">
              {t.nav.overview}
            </Link>
            <Link to="/today" className="hover:text-ink">
              {t.nav.today}
            </Link>
            <Link to="/cast" className="hover:text-ink">
              {t.nav.cast}
            </Link>
            <Link to="/library" className="hover:text-ink">
              {t.nav.library}
            </Link>
            <Link to="/chart" className="hover:text-ink">
              {t.nav.chart}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col bg-paper text-ink sm:border-x sm:border-line sm:shadow-[0_0_40px_rgba(20,20,19,0.05)] lg:my-6 lg:min-h-[calc(100dvh-5.75rem)] lg:rounded-[4px] lg:border-y">
        <PaperTexture />

        {!isOnboarding && (
          <header
            className="sticky top-0 z-20 flex min-h-14 items-center justify-between border-b border-line bg-paper/95 px-6 backdrop-blur-sm"
            style={{
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingLeft: 'max(1.5rem, env(safe-area-inset-left, 0px))',
              paddingRight: 'max(1.5rem, env(safe-area-inset-right, 0px))',
            }}
          >
            <div className="flex items-center gap-2">
              {showBack && (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label={t.header.goBack}
                  className="-ml-3 flex h-11 w-11 items-center justify-center text-ink-2 transition-colors hover:text-ink"
                >
                  <BackArrowIcon />
                </button>
              )}
              <span className="type-label text-ink-2">{title}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={`${locale === 'en' ? '中文' : 'EN'} (${t.a11y.switchLanguage})`}
                className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <span className="rounded-pill border border-line bg-paper-2 px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-ink-2 transition-colors group-hover:border-ink group-hover:text-ink">
                  {locale === 'en' ? '中文' : 'EN'}
                </span>
              </button>

              <Link
                to="/settings"
                aria-label={t.header.settings}
                className={`-mr-3 flex h-11 w-11 items-center justify-center transition-colors ${
                  pathname.startsWith('/settings')
                    ? 'text-cinnabar'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                <GearIcon />
              </Link>
            </div>
          </header>
        )}

        <main className="relative z-10 flex-1 px-6 py-6">
          <PageTransition routeKey={pathname}>{children}</PageTransition>
        </main>

        {!isOnboarding && <TabBar />}
        <PwaUpdateToast />
      </div>

      <footer className="hidden mx-auto max-w-[1200px] items-center justify-between px-8 pb-6 text-xs text-ink-3 lg:flex">
        <span>Yarrow — A Calm Mirror</span>
        <div className="flex items-center gap-6">
          <Link
            to="/privacy"
            className="inline-flex min-h-[44px] items-center transition-colors hover:text-ink"
          >
            {t.header.privacy}
          </Link>
          <Link
            to="/terms"
            className="inline-flex min-h-[44px] items-center transition-colors hover:text-ink"
          >
            {t.header.terms}
          </Link>
        </div>
      </footer>
    </div>
  );
}
