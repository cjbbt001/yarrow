import type { FullHexagram } from '../../engine';
import { localizeEnergyTag, useT } from '../../i18n';
import type { YaoValue } from '../../types';
import { HexagramGlyph } from '../hexagram';
import { Card, Tag } from '../ui';

export interface ReadingHeaderProps {
  hexagram: FullHexagram;
  lines: YaoValue[];
  question?: string;
}

export function ReadingHeader({ hexagram, lines, question }: ReadingHeaderProps) {
  const { t, locale } = useT();
  const { base, modern } = hexagram;

  return (
    <section className="space-y-5">
      {question && (
        <p className="border-l-2 border-line pl-3 font-serif text-base italic text-ink-2">
          “{question}”
        </p>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="type-label text-cinnabar">
              {locale === 'zh' ? `第 ${base.id} 卦` : `Hexagram ${base.id}`}
            </span>
            <span className="type-label text-ink-2">{base.pinyin}</span>
          </div>

          <h1 className="type-display text-ink">{modern.modernTitle}</h1>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Tag tone="ink">{localizeEnergyTag(modern.energyTag, locale)}</Tag>
            {!modern.curated && <Tag>{t.reading.comingSoonBadge}</Tag>}
          </div>
        </div>

        <span
          className={`inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-card border border-cinnabar type-zh font-semibold leading-none text-cinnabar ${
            base.chineseName.length > 1 ? 'min-w-8 px-2 text-sm' : 'w-8 text-base'
          }`}
        >
          {base.chineseName}
        </span>
      </div>

      <div className="flex justify-center border-y border-line py-5">
        <HexagramGlyph lines={lines} size="lg" animated={false} className="shrink-0" />
      </div>

      {modern.curated && modern.reassurance ? (
        <Card surface="paper-2" className="space-y-3">
          <p className="font-serif text-lg leading-snug text-ink">
            {modern.reassurance}
          </p>
          {modern.modernSummary && (
            <p className="type-body text-ink-2">{modern.modernSummary}</p>
          )}
        </Card>
      ) : (
        <Card surface="paper-2" className="space-y-2">
          <p className="type-body text-ink">{modern.oneLiner}</p>
          <p className="text-xs text-ink-2">{t.reading.comingSoonNote}</p>
        </Card>
      )}
    </section>
  );
}
