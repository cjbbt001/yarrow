import type { FullHexagram } from '../../engine';
import { useT } from '../../i18n';
import type { Trigram } from '../../types';
import { Card, Collapsible } from '../ui';

export interface EasternRootsProps {
  hexagram: FullHexagram;
  changingLines?: number[];
  defaultOpen?: boolean;
}

function TrigramMark({ binary }: { binary: string }) {
  const bits = binary.split('').reverse();
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
      {bits.map((bit, row) => {
        const y = row * 7 + 3;
        return bit === '1' ? (
          <line
            key={row}
            x1="1"
            y1={y}
            x2="27"
            y2={y}
            stroke="var(--ink)"
            strokeWidth="2.5"
          />
        ) : (
          <g key={row}>
            <line x1="1" y1={y} x2="11.5" y2={y} stroke="var(--ink)" strokeWidth="2.5" />
            <line x1="16.5" y1={y} x2="27" y2={y} stroke="var(--ink)" strokeWidth="2.5" />
          </g>
        );
      })}
    </svg>
  );
}

function TrigramTile({ label, trigram }: { label: string; trigram: Trigram }) {
  return (
    <Card surface="paper" className="flex items-center justify-between gap-3 p-3.5">
      <div className="space-y-0.5">
        <span className="type-label text-ink-3">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className="type-zh text-base text-ink">{trigram.chineseName}</span>
          <span className="text-xs font-medium text-ink">{trigram.pinyin}</span>
        </div>
        <p className="text-xs text-ink-2">
          {trigram.englishName} · {trigram.image}
        </p>
      </div>
      <TrigramMark binary={trigram.binary} />
    </Card>
  );
}

export function EasternRoots({
  hexagram,
  changingLines = [],
  defaultOpen = false,
}: EasternRootsProps) {
  const { t, locale } = useT();
  const { base, upperTrigram, lowerTrigram } = hexagram;
  const activeClassicalLines = base.lines.filter((l) => changingLines.includes(l.position));

  return (
    <Collapsible
      title={t.reading.easternRootsTitle}
      subtitle={`${base.id} · ${base.chineseName} ${base.pinyin}`}
      defaultOpen={defaultOpen}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2.5">
          <TrigramTile label={t.reading.upperTrigram} trigram={upperTrigram} />
          <TrigramTile label={t.reading.lowerTrigram} trigram={lowerTrigram} />
        </div>

        <div className="space-y-1.5">
          <span className="type-label text-ink-2">{t.reading.judgmentLabel}</span>
          <p className="type-zh text-ink">{base.judgment.zh}</p>
          <p className="type-body text-ink-2">{base.judgment.legge}</p>
        </div>

        <div className="space-y-1.5 border-t border-line pt-4">
          <span className="type-label text-ink-2">{t.reading.imageLabel}</span>
          <p className="type-zh text-ink">{base.image.zh}</p>
          <p className="type-body text-ink-2">{base.image.legge}</p>
        </div>

        {activeClassicalLines.length > 0 && (
          <div className="space-y-3 border-t border-line pt-4">
            <span className="type-label text-cinnabar">{t.reading.movingClassicalLabel}</span>
            {activeClassicalLines.map((line) => (
              <div key={line.position} className="space-y-1">
                <span className="type-label text-ink-2">
                  {locale === 'zh' ? `第 ${line.position} 爻` : `Line ${line.position}`}
                </span>
                <p className="type-zh text-ink">{line.zh}</p>
                <p className="type-body text-ink-2">{line.legge}</p>
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-ink-3">{t.reading.leggeNote}</p>
      </div>
    </Collapsible>
  );
}
