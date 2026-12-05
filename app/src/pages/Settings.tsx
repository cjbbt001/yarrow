import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearByokConfig } from '../ai';
import { ByokConfigCard } from '../components/ai/ByokConfigCard';
import { Button, Sheet } from '../components/ui';
import { useT } from '../i18n';
import {
  mergeJournalRecords,
  parseJournalImport,
  serializeJournalExport,
} from '../store/journalTransfer';
import { useAppStore } from '../store/useAppStore';
import type { CastMethod, DivinationRecord, Locale, Settings } from '../types';

export function SettingsPage() {
  const navigate = useNavigate();
  const { t, locale } = useT();
  const settings = useAppStore((s) => s.settings);
  const journal = useAppStore((s) => s.journal);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const importJournalRecords = useAppStore((s) => s.importJournalRecords);
  const resetAll = useAppStore((s) => s.resetAll);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [transferFeedback, setTransferFeedback] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    records: DivinationRecord[];
    added: number;
    updated: number;
    kept: number;
  } | null>(null);

  const methods: Array<{
    value: CastMethod;
    label: string;
    detail: string;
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
    clearByokConfig();
    resetAll();
    navigate('/onboarding');
  };

  const handleExport = () => {
    const json = serializeJournalExport(journal);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `yarrow-journal-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setTransferFeedback({ tone: 'ok', text: t.settings.exportDone });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const raw = await file.text();
    const parsed = parseJournalImport(raw);
    if (!parsed.ok) {
      setTransferFeedback({
        tone: 'error',
        text:
          parsed.error === 'invalid_json'
            ? t.settings.importInvalidJson
            : t.settings.importInvalidSchema,
      });
      return;
    }

    const preview = mergeJournalRecords(journal, parsed.records);
    setTransferFeedback(null);
    setPendingImport({
      records: parsed.records,
      added: preview.added,
      updated: preview.updated,
      kept: preview.kept,
    });
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    const summary = importJournalRecords(pendingImport.records);
    setPendingImport(null);
    setTransferFeedback({
      tone: 'ok',
      text: t.settings.importSuccess(summary.added, summary.updated, summary.kept),
    });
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
                className={`min-h-[44px] rounded-card border py-2.5 text-xs font-medium tracking-[0.06em] ${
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
                onClick={() => updateSettings({ castMethod: m.value })}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-card border px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-ink bg-paper-2 text-ink'
                    : 'border-line bg-paper text-ink-2 hover:text-ink'
                }`}
              >
                <div>
                  <div className="text-sm font-medium">{m.label}</div>
                  <div className="text-[11px] text-ink-2">{m.detail}</div>
                </div>
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    active ? 'bg-cinnabar' : 'border border-ink-3'
                  }`}
                />
              </button>
            );
          })}
        </div>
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
                className={`min-h-[44px] rounded-card border py-2 text-xs font-medium uppercase tracking-[0.08em] ${
                  active ? 'border-ink bg-ink text-paper' : 'border-line text-ink-2'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.aiKeyLabel}</h2>
        <ByokConfigCard />
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="type-label text-ink-2">{t.settings.backupLabel}</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" size="md" onClick={handleExport}>
            {t.settings.exportBtn}
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => fileInputRef.current?.click()}
          >
            {t.settings.importBtn}
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          aria-label={t.settings.importBtn}
          onChange={handleFileSelected}
          className="hidden"
        />
        {transferFeedback && (
          <p
            className={`text-xs ${
              transferFeedback.tone === 'error' ? 'text-cinnabar' : 'text-ink-2'
            }`}
          >
            {transferFeedback.text}
          </p>
        )}
      </section>

      <section className="space-y-2.5 border-t border-line pt-5">
        <Link to="/onboarding" className="block">
          <Button variant="secondary" size="md" className="w-full">
            {t.settings.replayOnboarding}
          </Button>
        </Link>
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] w-full rounded-card border border-cinnabar/50 px-4 py-3 text-xs font-medium uppercase tracking-[0.08em] text-cinnabar hover:bg-cinnabar/5"
        >
          {t.settings.resetData}
        </button>
      </section>

      <div className="space-y-2 border-t border-line pt-5">
        <p className="text-[11px] leading-relaxed text-ink-3">{t.common.disclaimer}</p>
        <div className="flex items-center gap-5">
          <Link
            to="/privacy"
            className="type-label inline-flex min-h-[44px] items-center text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {t.header.privacy}
          </Link>
          <Link
            to="/terms"
            className="type-label inline-flex min-h-[44px] items-center text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            {t.header.terms}
          </Link>
        </div>
      </div>

      <Sheet
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title={t.settings.importSheetTitle}
      >
        {pendingImport && (
          <div className="space-y-4">
            <p className="type-body text-ink-2">
              {t.settings.importSheetDesc(
                pendingImport.records.length,
                pendingImport.added,
                pendingImport.updated,
                pendingImport.kept,
              )}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="secondary" size="md" onClick={() => setPendingImport(null)}>
                {t.settings.importCancelBtn}
              </Button>
              <Button variant="primary" size="md" onClick={handleConfirmImport}>
                {t.settings.importConfirmBtn}
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
