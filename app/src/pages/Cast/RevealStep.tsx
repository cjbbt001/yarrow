import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { HexagramGlyph } from '../../components/hexagram';
import { getHexagramById } from '../../engine';
import { localizeHexagram, useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { YaoValue } from '../../types';

export interface RevealStepProps {
  lines: YaoValue[];
  hexagramId: number;
  onFinish: () => void;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function RevealStep({ lines, hexagramId, onFinish }: RevealStepProps) {
  const { t, locale } = useT();
  const reducedMotion = useEffectiveReducedMotion();
  const rawHex = getHexagramById(hexagramId);
  const hex = rawHex ? localizeHexagram(rawHex, locale) : undefined;
  const [showTitle, setShowTitle] = useState(reducedMotion);

  useEffect(() => {
    const titleTimer = window.setTimeout(
      () => setShowTitle(true),
      reducedMotion ? 100 : 600,
    );
    const doneTimer = window.setTimeout(
      onFinish,
      reducedMotion ? 900 : 2100,
    );
    return () => {
      window.clearTimeout(titleTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish, reducedMotion]);

  const titleChars = (hex?.modern.modernTitle ?? '').split('');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onFinish}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onFinish();
      }}
      className="flex min-h-[calc(100dvh-10rem)] cursor-pointer flex-col items-center justify-center gap-8 text-center"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { y: 48, scale: 0.9, opacity: 0.6 }}
        animate={reducedMotion ? { opacity: 1 } : { y: 0, scale: 1.25, opacity: 1 }}
        transition={{ duration: reducedMotion ? 0.25 : 0.6, ease: EASE_QUINT }}
      >
        <HexagramGlyph
          lines={lines}
          size="lg"
          animated={false}
          reducedMotion={reducedMotion}
        />
      </motion.div>

      <div className="min-h-[112px] space-y-3 pt-4">
        {showTitle && hex && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-2.5"
          >
            <div className="flex items-center justify-center gap-2.5">
              <span className="type-label text-ink-2">
                {locale === 'zh' ? `第 ${hex.base.id} 卦` : `Hexagram ${hex.base.id}`}
              </span>
              <span className="inline-flex items-center border border-cinnabar/60 px-1.5 py-0.5 type-zh text-sm leading-none text-cinnabar">
                {hex.base.chineseName}
              </span>
              <span className="type-label text-ink-2">{hex.base.pinyin}</span>
            </div>

            <h1 className="type-display text-ink" aria-label={hex.modern.modernTitle}>
              {reducedMotion
                ? hex.modern.modernTitle
                : titleChars.map((ch, idx) => (
                    <motion.span
                      key={`${idx}-${ch}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(idx * 0.016, 0.35),
                      }}
                    >
                      {ch}
                    </motion.span>
                  ))}
            </h1>
          </motion.div>
        )}
      </div>

      <span className="type-label text-ink-3">{t.cast.tapToContinue}</span>
    </div>
  );
}
