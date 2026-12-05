import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { RouteSkeleton } from './components/ui';
import { JournalPage } from './pages/Journal';
import { JournalDetailPage } from './pages/Journal/Detail';
import { LibraryPage } from './pages/Library';
import { LibraryDetailPage } from './pages/Library/Detail';
import { OnboardingPage } from './pages/Onboarding';
import { PrivacyPage } from './pages/Privacy';
import { ReadingPage } from './pages/Reading';
import { SettingsPage } from './pages/Settings';
import { TermsPage } from './pages/Terms';
import { TodayPage } from './pages/Today';
import { useAppStore } from './store/useAppStore';

const CastPage = lazy(() =>
  import('./pages/Cast').then((m) => ({ default: m.CastPage })),
);
const ChartPage = lazy(() =>
  import('./pages/Chart').then((m) => ({ default: m.ChartPage })),
);
const ShowcasePage = lazy(() =>
  import('./pages/Showcase').then((m) => ({ default: m.ShowcasePage })),
);

function useIsDesktop(): boolean {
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

  return isDesktop;
}

function RootEntry() {
  const onboarded = useAppStore((s) => s.settings.onboarded);
  const isDesktop = useIsDesktop();
  if (isDesktop) {
    return <ShowcasePage />;
  }
  return <Navigate to={onboarded ? '/today' : '/onboarding'} replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            <Route path="/" element={<RootEntry />} />
            <Route path="/today" element={<TodayPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/journal/:id" element={<JournalDetailPage />} />
            <Route path="/cast" element={<CastPage />} />
            <Route path="/reading/:id" element={<ReadingPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/library/:id" element={<LibraryDetailPage />} />
            <Route path="/chart" element={<ChartPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/showcase" element={<ShowcasePage />} />
            <Route path="*" element={<Navigate to="/today" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
