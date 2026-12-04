import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Button, Card } from '../components/ui';
import { useAppStore, useEffectiveReducedMotion } from '../store/useAppStore';
import type { Scenario } from '../types';

const TOPICS: Array<{
  value: Scenario['category'];
  title: string;
  note: string;
}> = [
  {
    value: 'study_ai',
    title: 'Study & AI Shifts',
    note: 'Job freezes, learning paths, navigating fast-moving change',
  },
  {
    value: 'career',
    title: 'Career & Transitions',
    note: 'Leaving a role, mid-career pivots, timing tough conversations',
  },
  {
    value: 'relationship',
    title: 'Relationships & Boundaries',
    note: 'Distance, closeness, deciding when to speak or step back',
  },
  {
    value: 'inner_calm',
    title: 'Inner Calm & Sleep',
    note: 'Overthinking at night, emotional grounding, slowing down',
  },
];

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function OnboardingPage() {
  const navigate = useNavigate();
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
    navigate('/today');
  };

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col justify-between py-4">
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
        <button
          type="button"
          onClick={() => finish(false)}
          className="type-label text-ink-2 hover:text-ink"
        >
          Skip
        </button>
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
              <img
                src="./assets/onboarding-mirror.jpg"
                alt="Minimalist concentric ink circle"
                className="h-44 w-44 rounded-full border border-line object-cover mix-blend-multiply"
              />
            </div>

            <div className="space-y-3 text-center">
              <p className="type-label text-cinnabar">Yarrow · Modern I Ching</p>
              <h1 className="type-display">A calm mirror for uncertain times.</h1>
              <p className="type-body text-ink-2">
                No fatalistic predictions. Cast with bronze coins or yarrow stalks, see how your situation shifts, and revisit choices with clear hindsight.
              </p>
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
              <p className="type-label text-ink-2">Step 2 of 3</p>
              <h1 className="type-display">What weighs on your mind most?</h1>
              <p className="type-body text-ink-2">
                We will prioritize matching prompts when you open Cast.
              </p>
            </div>

            <div className="space-y-2.5">
              {TOPICS.map((t) => {
                const active = topic === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTopic(t.value)}
                    className={`w-full border p-4 text-left transition-colors rounded-card ${
                      active
                        ? 'border-ink bg-paper-2'
                        : 'border-line bg-paper hover:border-ink-2'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ink">{t.title}</span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-cinnabar' : 'border border-ink-3'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-ink-2">{t.note}</p>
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
              <p className="type-label text-ink-2">Optional · Step 3 of 3</p>
              <h1 className="type-display">Your Elemental Baseline</h1>
              <p className="type-body text-ink-2">
                Stored only on your device for Four Pillars (BaZi) &amp; Zi Wei natal context in Chart.
              </p>
            </div>

            <Card surface="paper-2" className="space-y-4">
              <label className="block space-y-1.5">
                <span className="type-label text-ink-2">Birth Date</span>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink rounded-card"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="type-label text-ink-2">Birth Time</span>
                <input
                  type="time"
                  disabled={unknownTime}
                  value={unknownTime ? '' : birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink disabled:opacity-40 rounded-card"
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-ink-2">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="h-4 w-4 accent-ink"
                />
                <span>I don’t know my birth time</span>
              </label>
            </Card>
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
            Continue
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            onClick={() => finish(true)}
          >
            {birthDate ? 'Save & Enter Today' : 'Enter Today'}
          </Button>
        )}
      </div>
    </div>
  );
}
