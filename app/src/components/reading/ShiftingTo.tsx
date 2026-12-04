import { useState } from 'react';
import { motion } from 'framer-motion';
import { kingWenToBinary, type FullHexagram } from '../../engine';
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
  const match = text.match(/^(.+?[.!?])(\s+[\s\S]+)$/);
  if (!match) return { first: text, rest: '' };
  return { first: match[1], rest: match[2].trim() };
}

export function ShiftingTo({
  primary,
  relating,
  lines,
  changingLines,
}: ShiftingToProps) {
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
          <p className="type-label text-cinnabar">Present → Shifting To</p>
          <h2 className="type-h2 mt-1">
            {primary.base.id} {primary.base.pinyin} → {relating.base.id} {relating.base.pinyin}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShiftRun((n) => n + 1)}
          className="type-label text-ink-2 underline underline-offset-4 hover:text-ink"
        >
          Replay shift
        </button>
      </div>

      <Card surface="paper-2" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-1 flex-col items-center gap-2 text-center">
            <HexagramGlyph lines={lines} size="md" animated={false} />
            <div>
              <p className="type-label text-ink-2">Present</p>
              <p className="text-xs font-medium text-ink">
                {primary.modern.modernTitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1 px-1 text-ink-2" aria-hidden="true">
            <svg width="28" height="14" viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth="1.25">
              <line x1="2" y1="7" x2="25" y2="7" />
              <polyline points="20 2 25 7 20 12" />
            </svg>
            <span className="type-label text-[9px] text-cinnabar">
              Line {changingLines.join(', ')}
            </span>
          </div>

          <motion.div
            key={shiftRun}
            initial={reducedMotion ? { opacity: 0.4 } : { opacity: 0.25, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: reducedMotion ? 0.25 : 0.8,
              delay: reducedMotion ? 0 : 0.12,
              ease: EASE_QUINT,
            }}
            className="flex flex-1 flex-col items-center gap-2 text-center"
          >
            <HexagramGlyph
              lines={relatingBits}
              size="md"
              animated={!reducedMotion}
              showChangingDot={false}
              reducedMotion={reducedMotion}
            />
            <div>
              <p className="type-label text-cinnabar">Shifting To</p>
              <p className="text-xs font-medium text-ink">
                {relating.modern.modernTitle}
              </p>
            </div>
          </motion.div>
        </div>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-2">
          <span className="font-medium text-ink">Trajectory: </span>
          {relating.modern.oneLiner}
        </p>
      </Card>

      {primaryHeadline && (
        <div className="space-y-3">
          <Card surface="paper" className="space-y-2">
            <div className="flex items-center gap-2">
              <Tag tone="cinnabar">Moving Line {primaryHeadline.pos}</Tag>
            </div>
            <p className="type-body text-ink">{primaryHeadline.first}</p>
          </Card>

          <Paywall valueNote="Unlock full moving-line counsel and how this transition unfolds.">
            <div className="space-y-3">
              {lineNotes.map((note) => (
                <div key={note.pos} className="space-y-1">
                  <span className="type-label text-cinnabar">Line {note.pos} Nuance</span>
                  <p className="type-body text-ink">
                    {note.rest || note.fullText}
                  </p>
                </div>
              ))}
              {relating.modern.modernSummary && (
                <div className="border-t border-line pt-3">
                  <span className="type-label text-ink-2">
                    Where {relating.base.id} {relating.base.pinyin} Leads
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
