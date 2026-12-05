import { Link } from 'react-router-dom';
import { Button } from '../components/ui';
import { ShowcaseStage3D } from '../components/webgl';
import { useT } from '../i18n';
import { useEffectiveReducedMotion, useLocale } from '../store/useAppStore';

export function ShowcasePage() {
  const { t } = useT();
  const { locale, toggleLocale } = useLocale();
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <div className="min-h-[100dvh] w-full bg-paper text-ink">
      <header
        className="mx-auto flex min-h-[72px] w-full max-w-[1440px] items-center justify-between border-b border-line px-6 lg:px-12"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <Link to="/showcase" className="inline-flex items-center gap-2.5">
          <span className="text-[18px] font-semibold tracking-[-0.01em] text-ink">
            Yarrow
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-cinnabar" />
        </Link>

        <nav
          aria-label={t.a11y.showcaseNav}
          className="hidden items-center gap-8 text-[13px] font-medium text-ink-2 md:flex"
        >
          <Link to="/today" className="transition-colors hover:text-ink">
            {t.nav.today}
          </Link>
          <Link to="/cast" className="transition-colors hover:text-ink">
            {t.nav.cast}
          </Link>
          <Link to="/library" className="transition-colors hover:text-ink">
            {t.nav.library}
          </Link>
          <Link to="/chart" className="transition-colors hover:text-ink">
            {t.nav.chart}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={`${locale === 'en' ? '中文' : 'EN'} (${t.a11y.switchLanguage})`}
            className="group inline-flex min-h-[44px] min-w-[44px] items-center justify-center"
          >
            <span className="rounded-pill border border-line bg-paper px-3 py-1 text-[11px] font-medium tracking-[0.06em] text-ink-2 transition-colors group-hover:border-ink group-hover:text-ink">
              {locale === 'en' ? '中文' : 'EN'}
            </span>
          </button>
          <Link to="/today">
            <Button variant="primary" size="sm" className="px-4 py-2">
              {t.showcase.beginNav}
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1440px] grid-cols-1 lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[680px_1fr]">
        <section className="flex flex-col justify-between border-b border-line px-6 py-12 lg:border-b-0 lg:border-r lg:px-12 lg:py-16">
          <div className="my-auto max-w-[540px] space-y-8 py-6">
            <p className="type-label text-cinnabar">{t.showcase.overline}</p>

            <h1 className="font-serif text-[42px] font-medium leading-[1.08] tracking-[-0.02em] text-ink sm:text-[52px]">
              {t.showcase.titleLine1}
              <br />
              {t.showcase.titleLine2}
            </h1>

            <p className="max-w-[460px] text-[16px] leading-[1.65] text-ink-2">
              {t.showcase.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/cast">
                <Button variant="primary" className="h-12 px-7 text-xs">
                  {t.showcase.beginCast}
                </Button>
              </Link>
              <Link to="/library">
                <Button variant="secondary" className="h-12 bg-paper px-6 text-xs">
                  {t.showcase.browseLibrary}
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-3">
            {t.showcase.strip.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <p className="text-[10px] font-semibold tracking-[0.08em] text-ink-3">
                  {item.key}
                </p>
                <p className="text-[13px] font-medium text-ink">{item.val}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center p-6 lg:p-12">
          <ShowcaseStage3D
            captionText={t.showcase.stageCaption}
            reducedMotion={reducedMotion}
          />
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-line px-6 py-2 text-xs text-ink-3 lg:px-12">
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
