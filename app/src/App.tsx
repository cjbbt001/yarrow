import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { CastPage } from './pages/Cast';
import { ChartPage } from './pages/Chart';
import { JournalPage } from './pages/Journal';
import { JournalDetailPage } from './pages/Journal/Detail';
import { LabPage } from './pages/Lab';
import { LibraryPage } from './pages/Library';
import { LibraryDetailPage } from './pages/Library/Detail';
import { OnboardingPage } from './pages/Onboarding';
import { ReadingPage } from './pages/Reading';
import { SettingsPage } from './pages/Settings';
import { ShowcasePage } from './pages/Showcase';
import { TodayPage } from './pages/Today';
import { useAppStore } from './store/useAppStore';

function RootRedirect() {
  const onboarded = useAppStore((s) => s.settings.onboarded);
  return <Navigate to={onboarded ? '/today' : '/onboarding'} replace />;
}

export function App() {
  return (
    <HashRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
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
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route path="/lab" element={<LabPage />} />
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Routes>
      </AppShell>
    </HashRouter>
  );
}

export default App;
