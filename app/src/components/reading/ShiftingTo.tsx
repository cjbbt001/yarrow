import { useState } from 'react';
import { motion } from 'framer-motion';
import { kingWenToBinary, type FullHexagram } from '../../engine';
import { useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { YaoValue } from '../../types';
import { HexagramGlyph } from '../hexagram';
import { Card, Paywall, Tag } from '../ui';

export interface ShiftingToProps {
  primary: FullHexagram;
  relating: FullHexagram;
  lines: YaoValue[];
  changingLines: number[];
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

function splitFirstSentence(text: string): { first: string; rest: string } {
  const match = text.match(/^(.+?[。.!?])(\s*[\s\S]+)$/);
  if (!match) return { first: text, rest: '' };
  return { first: match[1], rest: match[2].trim() };
}

export function ShiftingTo({
  primary,
  relating,
  lines,
  changingLines,
}: ShiftingToProps) {
  const { t, locale } = useT();
  const reducedMotion = useEffectiveReducedMotion();
  const [shiftRun, setShiftRun] = useState(0);

  const relatingBits = kingWenToBinary(relating.base.id)
    .split('')
    .map((b) => (b === '1' ? 7 : 8) as YaoValue);

  const lineNotes = changingLines.map((pos) => {
    const curatedLine = primary.modern.lines?.find((l) => l.position === pos);
    const classicalLine = primary.base.lines.find((l) => l.position === pos);
    const text = curatedLine?.modern || classicalLine?.legge || '';
    const { first, rest } = splitFirstSentence(text);
    return { pos, first, rest, fullText: text };
  });

  const primaryHeadline = lineNotes[0];

  return (
    <section className="space-y-4 border-t border-line pt-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="type-label text-cinnabar">{t.reading.shiftingLabel}</p>
          <h2 className="type-h2 mt-1">
            {primary.base.id} {locale === 'zh' ? primary.base.chineseName : primary.base.pinyin} →{' '}
            {relating.base.id} {locale === 'zh' ? relating.base.chineseName : relating.base.pinyin}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShiftRun((n) => n + 1)}
          className="type-label text-ink-2 underline underline-offset-4 hover:text-ink"
        >
          {t.reading.replayShift}
        </button>
      </div>

      <Card surface="paper-2" className="space-y-4 px-3.5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
            <HexagramGlyph lines={lines} size="md" animated={false} className="shrink-0" />
            <div>
              <p className="type-label text-ink-2">{t.reading.present}</p>
              <p className="text-xs font-medium text-ink">
                {primary.modern.modernTitle}
              </p>
            </div>
          </div>

          <div className="flex w-10 shrink-0 flex-col items-center gap-1 text-center text-ink-2" aria-hidden="true">
            <svg width="28" height="14" viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth="1.25">
              <line x1="2" y1="7" x2="25" y2="7" />
              <polyline points="20 2 25 7 20 12" />
            </svg>
            <span className="type-label text-[9px] leading-tight text-cinnabar">
              {locale === 'zh'
                ? `${changingLines.join(', ')} 爻动`
                : `Line ${changingLines.join(', ')}`}
            </span>
          </div>

          <motion.div
            key={shiftRun}
            initial={reducedMotion ? { opacity: 0.4 } : { opacity: 0.25, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: reducedMotion ? 0.25 : 0.8,
              delay: reducedMotion ? 0 : 0.12,
              ease: EASE_QUINT,
            }}
            className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
          >
            <HexagramGlyph
              lines={relatingBits}
              size="md"
              animated={!reducedMotion}
              showChangingDot={false}
              reducedMotion={reducedMotion}
              className="shrink-0"
            />
            <div>
              <p className="type-label text-cinnabar">{t.reading.shiftingTo}</p>
              <p className="text-xs font-medium text-ink">
                {relating.modern.modernTitle}
              </p>
            </div>
          </motion.div>
        </div>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-2">
          <span className="font-medium text-ink">{t.reading.trajectory}</span>
          {relating.modern.oneLiner}
        </p>
      </Card>

      {primaryHeadline && (
        <div className="space-y-3">
          <Card surface="paper" className="space-y-2">
            <div className="flex items-center gap-2">
              <Tag tone="cinnabar">
                {locale === 'zh'
                  ? `第 ${primaryHeadline.pos} 爻动`
                  : `${t.reading.movingLine} ${primaryHeadline.pos}`}
              </Tag>
            </div>
            <p className="type-body text-ink">{primaryHeadline.first}</p>
          </Card>

          <Paywall valueNote={t.reading.shiftingPaywallNote}>
            <div className="space-y-3">
              {lineNotes.map((note) => (
                <div key={note.pos} className="space-y-1">
                  <span className="type-label text-cinnabar">
                    {locale === 'zh'
                      ? `第 ${note.pos} 爻${t.reading.movingLineNuance}`
                      : `Line ${note.pos} ${t.reading.movingLineNuance}`}
                  </span>
                  <p className="type-body text-ink">
                    {note.rest || note.fullText}
                  </p>
                </div>
              ))}
              {relating.modern.modernSummary && (
                <div className="border-t border-line pt-3">
                  <span className="type-label text-ink-2">
                    {relating.base.id}{' '}
                    {locale === 'zh' ? relating.base.chineseName : relating.base.pinyin} ·{' '}
                    {t.reading.whereLeads}
                  </span>
                  <p className="type-body mt-1 text-ink-2">
                    {relating.modern.modernSummary}
                  </p>
                </div>
              )}
            </div>
          </Paywall>
        </div>
      )}
    </section>
  );
}
