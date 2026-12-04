import { HexagramGlyph } from '../hexagram';
import { Card, Tag } from '../ui';
import type { FullHexagram } from '../../engine';
import type { YaoValue } from '../../types';

export interface ReadingHeaderProps {
  hexagram: FullHexagram;
  lines: YaoValue[];
  question?: string;
}

export function ReadingHeader({ hexagram, lines, question }: ReadingHeaderProps) {
  const { base, modern } = hexagram;

  return (
    <section className="space-y-5">
      {question && (
        <p className="border-l-2 border-line pl-3 font-serif text-base italic text-ink-2">
          “{question}”
        </p>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="type-label text-ink-2">Hexagram {base.id}</span>
            <span className="inline-flex items-center border border-cinnabar/60 px-1.5 py-0.5 type-zh text-sm leading-none text-cinnabar">
              {base.chineseName}
            </span>
            <span className="type-label text-ink-2">{base.pinyin}</span>
          </div>

          <h1 className="type-display text-ink">{modern.modernTitle}</h1>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Tag tone="ink">{modern.energyTag}</Tag>
            {!modern.curated && (
              <Tag>Full modern reading coming soon</Tag>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center border-y border-line py-5">
        <HexagramGlyph lines={lines} size="lg" animated={false} />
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
          <p className="text-xs text-ink-2">
            Full modern reading coming soon. Open Eastern Roots below for the classical text and Legge translation.
          </p>
        </Card>
      )}
    </section>
  );
}
