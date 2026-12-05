import { useState } from 'react';
import {
  BYOK_PRESETS,
  DEFAULT_BYOK_CONFIG,
  clearByokConfig,
  loadByokConfig,
  saveByokConfig,
  type ByokPreset,
} from '../../ai';
import { useT } from '../../i18n';
import { Button, Card } from '../ui';

export interface ByokConfigCardProps {
  compact?: boolean;
  onChange?: (hasKey: boolean) => void;
}

export function ByokConfigCard({ compact = false, onChange }: ByokConfigCardProps) {
  const { t } = useT();
  const initial = loadByokConfig();

  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [baseUrl, setBaseUrl] = useState(initial.baseUrl);
  const [model, setModel] = useState(initial.model);
  const [showKey, setShowKey] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);

  const applyPreset = (preset: ByokPreset) => {
    setBaseUrl(preset.baseUrl);
    setModel(preset.model);
    setStatusText(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveByokConfig({ apiKey, baseUrl, model });
    setApiKey(saved.apiKey);
    setBaseUrl(saved.baseUrl);
    setModel(saved.model);
    setStatusText(t.settings.aiKeySaved);
    onChange?.(saved.apiKey.trim().length > 0);
  };

  const handleClear = () => {
    clearByokConfig();
    setApiKey('');
    setBaseUrl(DEFAULT_BYOK_CONFIG.baseUrl);
    setModel(DEFAULT_BYOK_CONFIG.model);
    setStatusText(t.settings.aiKeyCleared);
    onChange?.(false);
  };

  return (
    <Card surface={compact ? 'paper' : 'paper-2'} className="space-y-3.5 p-4">
      {!compact && (
        <p className="text-xs leading-relaxed text-ink-2">{t.settings.aiKeySubtitle}</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {BYOK_PRESETS.map((preset) => {
          const active = baseUrl.trim().replace(/\/+$/, '') === preset.baseUrl;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`min-h-[44px] rounded-pill border px-3 text-xs font-medium transition-colors ${
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-paper text-ink-2 hover:border-ink hover:text-ink'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="space-y-1">
          <label htmlFor={compact ? 'byok-key-inline' : 'byok-key'} className="type-label text-ink-2">
            {t.settings.aiKeyApiKeyLabel}
          </label>
          <div className="flex gap-2">
            <input
              id={compact ? 'byok-key-inline' : 'byok-key'}
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              autoComplete="off"
              onChange={(e) => {
                setApiKey(e.target.value);
                setStatusText(null);
              }}
              placeholder={t.settings.aiKeyApiKeyPlaceholder}
              className="min-h-[44px] min-w-0 flex-1 rounded-card border border-line bg-paper px-3 py-2 text-base text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-card border border-line bg-paper px-3 text-xs font-medium text-ink-2 transition-colors hover:border-ink hover:text-ink"
            >
              {showKey ? t.settings.aiKeyHide : t.settings.aiKeyShow}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor={compact ? 'byok-url-inline' : 'byok-url'} className="type-label text-ink-2">
              {t.settings.aiKeyBaseUrlLabel}
            </label>
            <input
              id={compact ? 'byok-url-inline' : 'byok-url'}
              type="url"
              value={baseUrl}
              onChange={(e) => {
                setBaseUrl(e.target.value);
                setStatusText(null);
              }}
              className="min-h-[44px] w-full rounded-card border border-line bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={compact ? 'byok-model-inline' : 'byok-model'} className="type-label text-ink-2">
              {t.settings.aiKeyModelLabel}
            </label>
            <input
              id={compact ? 'byok-model-inline' : 'byok-model'}
              type="text"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setStatusText(null);
              }}
              className="min-h-[44px] w-full rounded-card border border-line bg-paper px-3 py-2 text-base text-ink focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button type="submit" variant="primary" size="md">
            {t.settings.aiKeySaveBtn}
          </Button>
          <Button type="button" variant="secondary" size="md" onClick={handleClear}>
            {t.settings.aiKeyClearBtn}
          </Button>
          {statusText && <span className="text-xs text-cinnabar">{statusText}</span>}
        </div>
      </form>

      <p className="text-[11px] leading-relaxed text-ink-3">{t.settings.aiKeyPrivacyNote}</p>
    </Card>
  );
}
