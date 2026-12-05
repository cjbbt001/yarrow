import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../../i18n';

export function PwaUpdateToast() {
  const { t } = useT();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-50 mx-auto w-[calc(100%-2rem)] max-w-[400px] rounded-card border border-line bg-paper px-4 py-3 shadow-[0_8px_24px_rgba(20,20,19,0.12)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-cinnabar" aria-hidden="true" />
          <p className="text-xs leading-snug text-ink">{t.pwa.updateAvailable}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-2 transition-colors hover:text-ink"
          >
            {t.pwa.dismissBtn}
          </button>
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-card border border-ink bg-ink px-3 text-[11px] font-medium uppercase tracking-[0.06em] text-paper transition-colors hover:bg-ink/90"
          >
            {t.pwa.reloadBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
