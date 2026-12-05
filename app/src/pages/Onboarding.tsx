import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { track } from '../analytics';
import { Button, Card } from '../components/ui';
import { useT } from '../i18n';
import { useAppStore, useEffectiveReducedMotion, useLocale } from '../store/useAppStore';
import type { Scenario } from '../types';

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function OnboardingPage() {
  const navigate = useNavigate();
  const { t } = useT();
  const { locale, toggleLocale } = useLocale();
  const reducedMotion = useEffectiveReducedMotion();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const setBirthProfile = useAppStore((s) => s.setBirthProfile);

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [topic, setTopic] = useState<Scenario['category']>('study_ai');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [unknownTime, setUnknownTime] = useState(false);

  const finish = (saveBirth: boolean) => {
    if (saveBirth && birthDate) {
      setBirthProfile({
        date: birthDate,
        time: unknownTime || !birthTime ? undefined : birthTime,
        gender: 'female',
      });
    }
    updateSettings({
      focusTopic: topic,
      onboarded: true,
    });
    track('onboarding_complete', { topic, hasBirthProfile: saveBirth && Boolean(birthDate) });
    navigate('/today');
  };

  return (
    <div
      className="flex min-h-[calc(100dvh-3rem)] flex-col justify-between py-4"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1 transition-all ${
                i === step ? 'w-6 bg-cinnabar' : 'w-2 bg-line'
              }`}
            />
          ))}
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
          <button
            type="button"
            onClick={() => finish(false)}
            className="type-label inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-ink-2 hover:text-ink"
          >
            {t.onboarding.skip}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step-0"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_QUINT }}
            className="my-auto space-y-6 py-6"
          >
            <div className="flex justify-center">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/assets/onboarding-mirror-400.avif 400w, /assets/onboarding-mirror-800.avif 800w"
                  sizes="176px"
                />
                <source
                  type="image/webp"
                  srcSet="/assets/onboarding-mirror-400.webp 400w, /assets/onboarding-mirror-800.webp 800w"
                  sizes="176px"
                />
                <img
                  src="/assets/onboarding-mirror.jpg"
                  alt={t.onboarding.heroAlt}
                  width={176}
                  height={176}
                  decoding="async"
                  className="h-44 w-44 rounded-full border border-line object-cover mix-blend-multiply"
                />
              </picture>
            </div>

            <div className="space-y-3 text-center">
              <p className="type-label text-cinnabar">{t.onboarding.brandBadge}</p>
              <h1 className="type-display">{t.onboarding.step1Title}</h1>
              <p className="type-body text-ink-2">{t.onboarding.step1Desc}</p>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step-1"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_QUINT }}
            className="my-auto space-y-5 py-6"
          >
            <div className="space-y-2">
              <p className="type-label text-ink-2">{t.onboarding.step2Label}</p>
              <h1 className="type-display">{t.onboarding.step2Title}</h1>
              <p className="type-body text-ink-2">{t.onboarding.step2Desc}</p>
            </div>

            <div className="space-y-2.5">
              {t.onboarding.topics.map((item) => {
                const active = topic === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setTopic(item.value)}
                    className={`w-full border p-4 text-left transition-colors rounded-card ${
                      active
                        ? 'border-ink bg-paper-2'
                        : 'border-line bg-paper hover:border-ink-2'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ink">{item.title}</span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-cinnabar' : 'border border-ink-3'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-ink-2">{item.note}</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_QUINT }}
            className="my-auto space-y-5 py-6"
          >
            <div className="space-y-2">
              <p className="type-label text-ink-2">{t.onboarding.step3Label}</p>
              <h1 className="type-display">{t.onboarding.step3Title}</h1>
              <p className="type-body text-ink-2">{t.onboarding.step3Desc}</p>
            </div>

            <Card surface="paper-2" className="space-y-4">
              <label className="block space-y-1.5">
                <span className="type-label text-ink-2">{t.onboarding.birthDate}</span>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-card border border-line bg-paper px-3 py-2.5 text-base text-ink"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="type-label text-ink-2">{t.onboarding.birthTime}</span>
                <input
                  type="time"
                  disabled={unknownTime}
                  value={unknownTime ? '' : birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="min-h-[44px] w-full rounded-card border border-line bg-paper px-3 py-2.5 text-base text-ink disabled:opacity-40"
                />
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs text-ink-2">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="h-4 w-4 accent-ink"
                />
                <span>{t.onboarding.unknownTime}</span>
              </label>
            </Card>

            <p className="text-[11px] leading-relaxed text-ink-3">{t.common.disclaimer}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {step < 2 ? (
          <Button
            variant="primary"
            size="lg"
            onClick={() => setStep((s) => (s + 1) as 0 | 1 | 2)}
          >
            {t.onboarding.continueBtn}
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            onClick={() => finish(true)}
          >
            {birthDate ? t.onboarding.saveEnterBtn : t.onboarding.enterBtn}
          </Button>
        )}
      </div>
    </div>
  );
}
