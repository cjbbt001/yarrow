import { useEffect, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageTransition } from '../ui/PageTransition';
import { PaperTexture } from '../ui/PaperTexture';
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

function resolveHeaderMeta(pathname: string): { title: string; showBack: boolean } {
  if (pathname.startsWith('/today')) {
    const formatted = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());
    return { title: formatted, showBack: false };
  }
  if (pathname === '/journal') return { title: 'Journal', showBack: false };
  if (pathname.startsWith('/journal/')) return { title: 'Journal Entry', showBack: true };
  if (pathname.startsWith('/cast')) return { title: 'Cast', showBack: false };
  if (pathname.startsWith('/reading/')) return { title: 'Reading', showBack: true };
  if (pathname === '/library') return { title: 'Library', showBack: false };
  if (pathname.startsWith('/library/')) return { title: 'Hexagram', showBack: true };
  if (pathname.startsWith('/chart')) return { title: 'Chart', showBack: false };
  if (pathname.startsWith('/settings')) return { title: 'Settings', showBack: true };
  if (pathname.startsWith('/lab')) return { title: 'Design Specimen', showBack: false };
  return { title: 'Yarrow', showBack: false };
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isOnboarding = pathname.startsWith('/onboarding');
  const { title, showBack } = resolveHeaderMeta(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#ECE8E0]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col bg-paper text-ink sm:border-x sm:border-line sm:shadow-[0_0_48px_rgba(28,27,25,0.06)]">
        <PaperTexture />

        {!isOnboarding && (
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-paper/95 px-6 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              {showBack && (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="-ml-1.5 flex h-8 w-8 items-center justify-center text-ink-2 transition-colors hover:text-ink"
                >
                  <BackArrowIcon />
                </button>
              )}
              <span className="type-label text-ink-2">{title}</span>
            </div>

            <Link
              to="/settings"
              aria-label="Settings"
              className={`-mr-1.5 flex h-8 w-8 items-center justify-center transition-colors ${
                pathname.startsWith('/settings')
                  ? 'text-cinnabar'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <GearIcon />
            </Link>
          </header>
        )}

        <main className="relative z-10 flex-1 px-6 py-6">
          <PageTransition routeKey={pathname}>{children}</PageTransition>
        </main>

        {!isOnboarding && <TabBar />}
      </div>
    </div>
  );
}
