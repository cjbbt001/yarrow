import { Component, type ErrorInfo, type ReactNode } from 'react';
import { UI_COPY } from '../i18n';
import { useAppStore } from '../store/useAppStore';
import { reportError } from '../utils/errorReporting';

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    reportError(error, { componentStack: info.componentStack ?? undefined });
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let locale: 'en' | 'zh' = 'en';
    try {
      const storeLocale = useAppStore.getState().settings.locale;
      if (storeLocale === 'zh' || storeLocale === 'en') {
        locale = storeLocale;
      }
    } catch {
      if (typeof document !== 'undefined' && document.documentElement.lang.startsWith('zh')) {
        locale = 'zh';
      }
    }

    const copy = UI_COPY[locale].errorBoundary;

    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-paper px-6 text-ink">
        <div className="w-full max-w-[380px] space-y-5 border border-line bg-paper-2 p-6 text-center rounded-card">
          <div className="mx-auto h-2 w-2 rounded-full bg-cinnabar" />
          <div className="space-y-2">
            <h1 className="type-h2 text-ink">{copy.title}</h1>
            <p className="type-body text-ink-2">{copy.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] w-full rounded-card bg-ink px-5 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-paper"
          >
            {copy.reloadBtn}
          </button>
        </div>
      </div>
    );
  }
}
