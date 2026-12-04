import { useState, type ReactNode } from 'react';
import { useT } from '../../i18n';
import { useAppStore } from '../../store/useAppStore';
import { Button } from './Button';
import { Tag } from './Tag';

export interface PaywallProps {
  valueNote: string;
  children: ReactNode;
  onUnlockClick?: () => void;
  className?: string;
}

export function Paywall({
  valueNote,
  children,
  onUnlockClick,
  className = '',
}: PaywallProps) {
  const { t } = useT();
  const simulateSubscribed = useAppStore((s) => s.settings.simulateSubscribed);
  const [previewUnlocked, setPreviewUnlocked] = useState(false);

  const isUnlocked = simulateSubscribed || previewUnlocked;

  if (isUnlocked) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`relative overflow-hidden rounded-card border border-line ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none p-5 blur-[6px] opacity-60"
      >
        {children}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(247,244,238,0.35) 0%, rgba(247,244,238,0.88) 70%, rgba(247,244,238,0.96) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-start gap-3 border-t border-line bg-paper-2/95 p-5">
        <div className="flex items-center gap-2">
          <Tag tone="cinnabar">{t.paywall.plus}</Tag>
          <span className="type-label text-ink-2">{t.paywall.deeperLayer}</span>
        </div>
        <p className="type-body text-ink">{valueNote}</p>
        <div className="flex w-full flex-wrap items-center gap-2 pt-1">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (onUnlockClick) onUnlockClick();
            }}
          >
            {t.paywall.unlockBtn}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="border border-line text-ink-2"
            onClick={() => setPreviewUnlocked(true)}
          >
            {t.paywall.demoUnlockBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}
