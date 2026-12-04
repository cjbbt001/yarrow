import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui';
import { useT } from '../i18n';
import { useAppStore } from '../store/useAppStore';
import type { CastMethod, Locale, Settings } from '../types';

export function SettingsPage() {
  const navigate = useNavigate();
  const { t, locale } = useT();
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetAll = useAppStore((s) => s.resetAll);

  const methods: Array<{
    value: CastMethod;
    label: string;
    detail: string;
    disabled?: boolean;
    note?: string;
  }> = [
    {
      value: 'coins',
      label: t.settings.coinsLabel,
      detail: t.settings.coinsDetail,
    },
    {
      value: 'yarrow',
      label: t.settings.yarrowLabel,
      detail: t.settings.yarrowDetail,
    },
    {
      value: 'manual',
      label: t.settings.manualLabel,
      detail: t.settings.manualDetail,
      disabled: true,
      note: t.settings.comingSoon,
    },
  ];

  const motionModes: Array<{ value: Settings['reducedMotion']; label: string }> = [
    { value: 'system', label: t.settings.motionSystem },
    { value: 'on', label: t.settings.motionOn },
    { value: 'off', label: t.settings.motionOff },
  ];

  const languages: Array<{ value: Locale; label: string }> = [
    { value: 'en', label: t.settings.langEn },
    { value: 'zh', label: t.settings.langZh },
  ];

  const handleReset = () => {
    resetAll();
    navigate('/onboarding');
  };

  return (
    <div className="space-y-8 pb-6">
      <div>
        <p className="type-label text-ink-2">{t.settings.subtitle}</p>
        <h1 className="type-display mt-1">{t.settings.title}</h1>
      </div>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.languageLabel}</h2>
        <div className="grid grid-cols-2 gap-2">
          {languages.map((lang) => {
            const active = locale === lang.value;
            return (
              <button
                key={lang.value}
                type="button"
                onClick={() => updateSettings({ locale: lang.value })}
                className={`border py-2.5 text-xs font-medium tracking-[0.06em] rounded-card ${
                  active ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.castingMethodLabel}</h2>
        <div className="space-y-2">
          {methods.map((m) => {
            const active = settings.castMethod === m.value;
            return (
              <button
                key={m.value}
                type="button"
                disabled={m.disabled}
                onClick={() => !m.disabled && updateSettings({ castMethod: m.value })}
                className={`flex w-full items-center justify-between border px-4 py-3 text-left rounded-card transition-colors ${
                  m.disabled
                    ? 'cursor-not-allowed border-line bg-paper text-ink-3'
                    : active
                    ? 'border-ink bg-paper-2 text-ink'
                    : 'border-line bg-paper text-ink-2 hover:text-ink'
                }`}
              >
                <div>
                  <div className="text-sm font-medium">{m.label}</div>
                  <div className="text-[11px] text-ink-2">{m.detail}</div>
                </div>
                {m.note ? (
                  <span className="type-label text-ink-3">{m.note}</span>
                ) : (
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      active ? 'bg-cinnabar' : 'border border-ink-3'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.reviewLabel}</h2>

        <label className="flex cursor-pointer items-center justify-between border border-line bg-paper-2 px-4 py-3 rounded-card">
          <div>
            <div className="text-sm font-medium text-ink">{t.settings.demoModeTitle}</div>
            <div className="text-xs text-ink-2">{t.settings.demoModeDesc}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.demoMode}
            onChange={(e) => updateSettings({ demoMode: e.target.checked })}
            className="h-4 w-4 accent-ink"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between border border-line bg-paper-2 px-4 py-3 rounded-card">
          <div>
            <div className="text-sm font-medium text-ink">{t.settings.simSubTitle}</div>
            <div className="text-xs text-ink-2">{t.settings.simSubDesc}</div>
          </div>
          <input
            type="checkbox"
            checked={settings.simulateSubscribed}
            onChange={(e) => updateSettings({ simulateSubscribed: e.target.checked })}
            className="h-4 w-4 accent-ink"
          />
        </label>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.reducedMotionLabel}</h2>
        <div className="grid grid-cols-3 gap-2">
          {motionModes.map((mode) => {
            const active = settings.reducedMotion === mode.value;
            return (
              <button
                key={mode.value}
                type="button"
                onClick={() => updateSettings({ reducedMotion: mode.value })}
                className={`border py-2 text-xs font-medium uppercase tracking-[0.08em] rounded-card ${
                  active ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2.5 border-t border-line pt-5">
        <Link to="/onboarding" className="block">
          <Button variant="secondary" size="md" className="w-full">
            {t.settings.replayOnboarding}
          </Button>
        </Link>
        <Link to="/lab" className="block">
          <Button variant="ghost" size="md" className="w-full border border-line">
            {t.settings.openLab}
          </Button>
        </Link>
        <button
          type="button"
          onClick={handleReset}
          className="w-full border border-cinnabar/50 px-4 py-3 text-xs font-medium uppercase tracking-[0.08em] text-cinnabar rounded-card hover:bg-cinnabar/5"
        >
          {t.settings.resetData}
        </button>
      </section>
    </div>
  );
}
