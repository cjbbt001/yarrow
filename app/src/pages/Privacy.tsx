import { Link } from 'react-router-dom';
import { useT } from '../i18n';

export function PrivacyPage() {
  const { t } = useT();

  return (
    <div className="space-y-7 pb-6">
      <div className="space-y-1.5 border-b border-line pb-5">
        <p className="type-label text-cinnabar">{t.legal.privacyLabel}</p>
        <h1 className="type-display">{t.legal.privacyTitle}</h1>
        <p className="text-xs text-ink-3">{t.legal.updatedLabel}</p>
      </div>

      <div className="space-y-6">
        {t.legal.privacySections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="type-h2 text-ink">{sec.heading}</h2>
            <p className="type-body text-ink-2">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <Link
          to="/terms"
          className="type-label inline-flex min-h-[44px] items-center text-ink-2 underline underline-offset-4 hover:text-ink"
        >
          {t.header.terms}
        </Link>
        <Link
          to="/settings"
          className="type-label inline-flex min-h-[44px] items-center text-ink-2 underline underline-offset-4 hover:text-ink"
        >
          {t.header.settings}
        </Link>
      </div>
    </div>
  );
}
