export type AnalyticsEvent =
  | 'onboarding_complete'
  | 'cast_start'
  | 'cast_complete'
  | 'reading_view'
  | 'followup_send'
  | 'journal_save'
  | 'echo_complete';

export type AnalyticsProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: AnalyticsProps }) => void;
  }
}

const PLAUSIBLE_SCRIPT_ID = 'yarrow-plausible-script';

/** Fire-and-forget privacy-first event hook; no-op when analytics is not configured. */
export function track(event: AnalyticsEvent, props?: AnalyticsProps): void {
  if (typeof window === 'undefined' || typeof window.plausible !== 'function') {
    return;
  }
  window.plausible(event, props ? { props } : undefined);
}

/** Inject cookie-free Plausible script only when VITE_PLAUSIBLE_DOMAIN is explicitly set. */
export function initAnalytics(): void {
  if (typeof document === 'undefined') return;
  const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim();
  if (!domain || document.getElementById(PLAUSIBLE_SCRIPT_ID)) {
    return;
  }

  const script = document.createElement('script');
  script.id = PLAUSIBLE_SCRIPT_ID;
  script.defer = true;
  script.setAttribute('data-domain', domain);
  script.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(script);
}
