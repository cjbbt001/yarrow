import { useMemo, useState } from 'react';
import { Button, Card, Paywall, Tag } from '../components/ui';
import { computeBazi, computeZiWei } from '../engine';
import { localizeBazi, localizeElementName, localizeZiWei, useT } from '../i18n';
import { useAppStore } from '../store/useAppStore';

const ELEMENT_ORDER: Array<'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'> = [
  'Wood',
  'Fire',
  'Earth',
  'Metal',
  'Water',
];

export function ChartPage() {
  const { t, locale } = useT();
  const birthProfile = useAppStore((s) => s.birthProfile);
  const setBirthProfile = useAppStore((s) => s.setBirthProfile);

  const [date, setDate] = useState(birthProfile?.date ?? '1996-08-15');
  const [time, setTime] = useState(birthProfile?.time ?? '10:30');
  const [unknownTime, setUnknownTime] = useState(
    birthProfile ? !birthProfile.time : false,
  );
  const [gender, setGender] = useState<'female' | 'male'>(
    birthProfile?.gender ?? 'female',
  );

  const activeProfile = useMemo(
    () =>
      birthProfile ?? {
        date,
        time: unknownTime ? undefined : time,
        gender,
      },
    [birthProfile, date, gender, time, unknownTime],
  );

  const bazi = useMemo(() => {
    try {
      return localizeBazi(computeBazi(activeProfile), locale);
    } catch {
      return null;
    }
  }, [activeProfile, locale]);

  const ziwei = useMemo(() => {
    try {
      const raw = computeZiWei(activeProfile);
      return raw ? localizeZiWei(raw, locale) : null;
    } catch {
      return null;
    }
  }, [activeProfile, locale]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setBirthProfile({
      date,
      time: unknownTime || !time ? undefined : time,
      gender,
    });
  };

  return (
    <div className="space-y-7 pb-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="type-label text-ink-2">{t.chart.subtitle}</p>
          <h1 className="type-display">{t.chart.title}</h1>
        </div>
        <img
          src="./assets/chart-celestial.jpg"
          alt="Minimalist five-element compass diagram"
          className="h-20 w-20 shrink-0 rounded-full border border-line object-cover mix-blend-multiply"
        />
      </div>

      <Card surface="paper-2">
        <form onSubmit={handleApply} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="type-label text-ink-2">{t.chart.birthDate}</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-line bg-paper px-2.5 py-2 text-xs text-ink rounded-card"
              />
            </label>

            <label className="space-y-1">
              <span className="type-label text-ink-2">{t.chart.birthTime}</span>
              <input
                type="time"
                disabled={unknownTime}
                value={unknownTime ? '' : time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full border border-line bg-paper px-2.5 py-2 text-xs text-ink disabled:opacity-40 rounded-card"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-2">
              <input
                type="checkbox"
                checked={unknownTime}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setUnknownTime(checked);
                  setBirthProfile({
                    date,
                    time: checked ? undefined : time,
                    gender,
                  });
                }}
                className="h-4 w-4 accent-ink"
              />
              <span>{t.chart.unknownTime}</span>
            </label>

            <div className="flex items-center gap-1.5">
              {(['female', 'male'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setBirthProfile({
                      date,
                      time: unknownTime ? undefined : time,
                      gender: g,
                    });
                  }}
                  className={`border px-2.5 py-1 type-label rounded-card ${
                    gender === g
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper text-ink-2'
                  }`}
                >
                  {g === 'female' ? t.chart.female : t.chart.male}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" className="w-full">
            {t.chart.calculateBtn}
          </Button>
        </form>
      </Card>

      {bazi && (
        <section className="space-y-3 border-t border-line pt-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="type-label text-ink-2">{t.chart.baziLabel}</p>
              <h2 className="type-h2 mt-0.5">
                {t.chart.dayMasterPrefix}: {bazi.dayMasterZh} · {bazi.dayMasterLabel}
              </h2>
            </div>
            <Tag tone="cinnabar">
              {bazi.pillars.length === 4 ? t.chart.fourPillars : t.chart.threePillars}
            </Tag>
          </div>

          <div
            className={`grid gap-2 ${
              bazi.pillars.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
            }`}
          >
            {bazi.pillars.map((p) => (
              <Card
                key={p.label}
                surface={p.label === 'Day' ? 'paper-2' : 'paper'}
                className={`space-y-1 p-3 text-center ${
                  p.label === 'Day' ? 'border-cinnabar/50' : ''
                }`}
              >
                <span className="type-label text-ink-3">
                  {t.chart.pillarLabels[p.label]}
                </span>
                <p className="type-zh text-xl text-ink">{p.zh}</p>
                <p className="whitespace-nowrap text-[10.5px] text-ink-2">
                  {p.stemPinyin} {p.branchPinyin}
                </p>
                <p className="text-[10px] text-ink-3">
                  {localizeElementName(
                    p.stemElement as 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water',
                    locale,
                  )}{' '}
                  /{' '}
                  {localizeElementName(
                    p.branchElement as 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water',
                    locale,
                  )}
                </p>
              </Card>
            ))}
          </div>

          <Card surface="paper-2" className="space-y-3">
            <p className="type-body text-ink">{bazi.archetypeSummary}</p>
            <div className="flex flex-wrap gap-2 border-t border-line pt-2.5">
              {ELEMENT_ORDER.map((el) => (
                <span key={el} className="type-label text-ink-2">
                  {localizeElementName(el, locale)} {bazi.elementCounts[el]}
                </span>
              ))}
            </div>
          </Card>
        </section>
      )}

      {ziwei && (
        <section className="space-y-3 border-t border-line pt-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="type-label text-ink-2">{t.chart.ziweiLabel}</p>
              <h2 className="type-h2 mt-0.5">{t.chart.lifePalaceTitle}</h2>
            </div>
            <Tag>{ziwei.fiveElementsClass}</Tag>
          </div>

          <Card surface="paper" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="type-label text-cinnabar">{t.chart.majorStars}</span>
              <span className="type-label text-ink-3">
                {t.chart.bodyLabel}: {ziwei.bodyPalace}
              </span>
            </div>
            <p className="font-serif text-xl text-ink">{ziwei.soulStarsDisplay}</p>
            <p className="type-body text-ink-2">{ziwei.archetypeNote}</p>
          </Card>
        </section>
      )}

      <section className="space-y-3 border-t border-line pt-5">
        <span className="type-label text-ink-2">{t.chart.blueprintSection}</span>
        <Paywall valueNote={t.chart.blueprintPaywallNote}>
          <div className="space-y-2">
            <p className="type-label text-cinnabar">{t.chart.blueprintTitle}</p>
            <p className="type-body text-ink">{t.chart.blueprintPreviewText}</p>
          </div>
        </Paywall>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <span className="type-label text-ink-2">{t.chart.tiersLabel}</span>
        <div className="grid grid-cols-3 gap-2">
          <Card surface="paper" className="space-y-1 p-3">
            <p className="type-label text-ink">{t.chart.freeTier}</p>
            <p className="font-serif text-lg text-ink">$0</p>
            <p className="text-[11px] leading-snug text-ink-2">{t.chart.freeDesc}</p>
          </Card>

          <Card surface="paper-2" className="space-y-1 border-cinnabar/50 p-3">
            <p className="type-label text-cinnabar">{t.chart.plusTier}</p>
            <p className="font-serif text-lg text-ink">$9/mo</p>
            <p className="text-[11px] leading-snug text-ink-2">{t.chart.plusDesc}</p>
          </Card>

          <Card surface="paper" className="space-y-1 p-3">
            <p className="type-label text-ink">{t.chart.blueprintTier}</p>
            <p className="font-serif text-lg text-ink">$19</p>
            <p className="text-[11px] leading-snug text-ink-2">{t.chart.blueprintDesc}</p>
          </Card>
        </div>
      </section>
    </div>
  );
}
