import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Coin,
  YarrowBundle,
  type BambooTubeState,
} from '../../components/cast';
import { HexagramGlyph } from '../../components/hexagram';
import { BronzeCoinsStage, InkWashCanvas } from '../../components/webgl';
import { castLine, coinsToValue, describeYao } from '../../engine';
import { localizeYaoLabel, useT } from '../../i18n';
import { useAppStore, useEffectiveReducedMotion } from '../../store/useAppStore';
import type { CoinFace, LineCast } from '../../types';

export interface RitualStepProps {
  question: string;
  lines: LineCast[];
  onLineCast: (line: LineCast) => void;
  onComplete: (allLines: LineCast[]) => void;
  onStartOver: () => void;
}

const HOLD_THRESHOLD_MS = 600;

export function RitualStep({
  question,
  lines,
  onLineCast,
  onComplete,
  onStartOver,
}: RitualStepProps) {
  const { t, locale } = useT();
  const castMethod = useAppStore((s) => s.settings.castMethod);
  const reducedMotion = useEffectiveReducedMotion();
  const isYarrow = castMethod === 'yarrow';
  const isManual = castMethod === 'manual';

  const [manualCoins, setManualCoins] = useState<[CoinFace, CoinFace, CoinFace]>([
    'inscribed',
    'inscribed',
    'reverse',
  ]);
  const [manualPending, setManualPending] = useState(false);

  const [propState, setPropState] = useState<BambooTubeState>('idle');
  const [phase, setPhase] = useState<'ready' | 'holding' | 'animating'>('ready');
  const [holdArmed, setHoldArmed] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [shortHint, setShortHint] = useState(false);
  const [currentCast, setCurrentCast] = useState<LineCast | null>(null);
  const [throwId, setThrowId] = useState(0);
  const [showReadout, setShowReadout] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });

  const pressStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (phase === 'animating' || linesRef.current.length >= 6) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback for synthetic pointer events
    }

    clearTimers();
    setShortHint(false);
    setHoldArmed(false);
    setHoldProgress(0);
    const start = performance.now();
    pressStartRef.current = start;
    setPhase('holding');
    setPropState('holding');

    const tickProgress = () => {
      if (pressStartRef.current === null) return;
      const elapsed = performance.now() - pressStartRef.current;
      const ratio = Math.min(1, elapsed / HOLD_THRESHOLD_MS);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        setHoldArmed((wasArmed) => {
          if (!wasArmed && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(10);
            } catch {
              // Ignore unsupported vibration
            }
          }
          return true;
        });
      }
      if (ratio < 1) {
        rafRef.current = requestAnimationFrame(tickProgress);
      }
    };
    rafRef.current = requestAnimationFrame(tickProgress);

    schedule(() => {
      setPropState((curr) => (curr === 'holding' ? 'shaking' : curr));
    }, 150);
  };

  const releaseHold = () => {
    if (pressStartRef.current === null || phase !== 'holding') return;
    const heldMs = performance.now() - pressStartRef.current;
    pressStartRef.current = null;
    clearTimers();
    setHoldProgress(0);
    setHoldArmed(false);

    if (heldMs < HOLD_THRESHOLD_MS) {
      setPhase('ready');
      setPropState('short-press');
      setShortHint(true);
      schedule(() => setPropState('idle'), 200);
      schedule(() => setShortHint(false), 1400);
      return;
    }

    const nextCast: LineCast = castLine(isYarrow ? 'yarrow' : 'coins');

    setPhase('animating');
    setPropState('pouring');
    setCurrentCast(nextCast);
    setThrowId((n) => n + 1);
    setShowReadout(false);

    const readoutAt = reducedMotion ? 200 : isYarrow ? 550 : 950;
    const drawAt = reducedMotion ? 360 : isYarrow ? 850 : 1250;
    const finishAt = reducedMotion ? 680 : isYarrow ? 1300 : 1650;

    schedule(() => {
      setShowReadout(true);
    }, readoutAt);

    schedule(() => {
      onLineCast(nextCast);
    }, drawAt);

    schedule(() => {
      setPropState('idle');
      setPhase('ready');
      const updated = [...linesRef.current];
      if (updated.length >= 6) {
        onComplete(updated);
      }
    }, finishAt);
  };

  const manualValue = coinsToValue(manualCoins);
  const manualMeta = describeYao(manualValue);
  const manualLabel = localizeYaoLabel(manualValue, manualMeta.label, locale);
  const isManualMoving = manualValue === 6 || manualValue === 9;

  const toggleManualCoin = (idx: number) => {
    if (manualPending || lines.length >= 6) return;
    setManualCoins((prev) => {
      const next = [...prev] as [CoinFace, CoinFace, CoinFace];
      next[idx] = next[idx] === 'inscribed' ? 'reverse' : 'inscribed';
      return next;
    });
  };

  const handleRecordManual = () => {
    if (manualPending || linesRef.current.length >= 6) return;
    const coinsCopy = [...manualCoins] as [CoinFace, CoinFace, CoinFace];
    const nextCast: LineCast = {
      value: coinsToValue(coinsCopy),
      coins: coinsCopy,
    };
    const isSixth = linesRef.current.length + 1 >= 6;
    onLineCast(nextCast);
    if (isSixth) {
      setManualPending(true);
      schedule(() => {
        onComplete([...linesRef.current]);
      }, reducedMotion ? 150 : 400);
    }
  };

  const renderManualReadout = () => {
    const nums = manualCoins.map((c) => (c === 'inscribed' ? 2 : 3));
    return `${nums.join(' + ')} = ${manualValue} · ${manualLabel}`;
  };

  const lineNumber = Math.min(6, lines.length + 1);
  const yaoValues = lines.map((l) => l.value);

  const renderReadout = () => {
    if (!currentCast) return null;
    const meta = describeYao(currentCast.value);
    const label = localizeYaoLabel(currentCast.value, meta.label, locale);
    if (currentCast.coins) {
      const nums = currentCast.coins.map((c) => (c === 'inscribed' ? 2 : 3));
      return `${nums.join(' + ')} = ${currentCast.value} · ${label}`;
    }
    return locale === 'zh'
      ? `蓍草成数 ${currentCast.value} · ${label}`
      : `Stalks divided = ${currentCast.value} · ${label}`;
  };

  const isCurrentMoving = currentCast ? currentCast.value === 6 || currentCast.value === 9 : false;

  const latestLabel =
    lines.length > 0
      ? localizeYaoLabel(
          lines[lines.length - 1].value,
          describeYao(lines[lines.length - 1].value).label,
          locale,
        )
      : '';

  const buttonText = shortHint
    ? t.cast.shortHint
    : holdArmed
    ? t.cast.holdArmed
    : phase === 'holding'
    ? t.cast.keepHolding
    : isYarrow
    ? t.cast.holdYarrow
    : t.cast.holdCoins;

  const coinStagePhase: 'idle' | 'holding' | 'tossing' | 'settled' =
    phase === 'holding'
      ? 'holding'
      : phase === 'animating'
      ? 'tossing'
      : throwId > 0
      ? 'settled'
      : 'idle';

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] flex-col justify-between gap-4 pb-2">
      <div className="space-y-2 border-b border-line pb-4">
        <div className="flex items-center justify-between">
          <span className="type-label text-cinnabar">
            {locale === 'zh' ? `第 ${lineNumber} / 6 爻` : `Line ${lineNumber} of 6`}
          </span>
          <button
            type="button"
            onClick={onStartOver}
            className="type-label text-ink-3 hover:text-ink"
          >
            {t.cast.startOver}
          </button>
        </div>
        <p className="line-clamp-2 font-serif text-lg leading-snug text-ink">
          “{question}”
        </p>
      </div>

      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPointer({
            x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(rect.width, 1))),
            y: Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / Math.max(rect.height, 1))),
          });
        }}
        className="surface-silk relative flex min-h-[348px] flex-1 flex-col overflow-hidden rounded-[4px] border border-line"
      >
        <div className="pointer-events-none absolute inset-0">
          <InkWashCanvas
            intensity={0.9}
            pulse={phase === 'holding' ? holdProgress : phase === 'animating' ? 0.8 : 0.1}
            pointer={pointer}
            reducedMotion={reducedMotion}
          />
        </div>

        {isManual ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-[112px] pt-4">
            <p className="type-label text-ink-2">{t.cast.manualTapHint}</p>
            <div className="flex items-center justify-center gap-4">
              {manualCoins.map((face, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={face === 'inscribed'}
                  onClick={() => toggleManualCoin(idx)}
                  disabled={manualPending || lines.length >= 6}
                  className="flex min-h-[44px] min-w-[44px] flex-col items-center gap-2 rounded-card border border-line bg-paper/90 px-3 py-3 transition-colors hover:border-ink focus:outline-none disabled:opacity-60"
                >
                  <Coin face={face} state="settled" size={56} reducedMotion={reducedMotion} />
                  <span className="text-[11px] font-medium text-ink">
                    {face === 'inscribed' ? t.cast.coinInscribed : t.cast.coinReverse}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : isYarrow ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center pb-[120px]">
            <YarrowBundle state={propState} reducedMotion={reducedMotion} />
          </div>
        ) : (
          <div className="absolute inset-0 z-10">
            <BronzeCoinsStage
              phase={coinStagePhase}
              holdProgress={holdProgress}
              holdArmed={holdArmed}
              faces={currentCast?.coins}
              throwId={throwId}
              bottomInsetPx={120}
              reducedMotion={reducedMotion}
            />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 px-4 pb-5 pt-2">
          <div className="min-h-[18px] text-center">
            {isManual ? (
              <p className={`type-label ${isManualMoving ? 'text-cinnabar' : 'text-ink'}`}>
                {renderManualReadout()}
              </p>
            ) : (
              showReadout &&
              currentCast && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.22 }}
                  className={`type-label ${isCurrentMoving ? 'text-cinnabar' : 'text-ink'}`}
                >
                  {renderReadout()}
                </motion.p>
              )
            )}
          </div>

          {isManual ? (
            <button
              type="button"
              disabled={manualPending || lines.length >= 6}
              onClick={handleRecordManual}
              className="pointer-events-auto min-h-[44px] rounded-card border border-ink bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.06em] text-paper transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {t.cast.recordLine}
            </button>
          ) : (
            <button
              type="button"
              aria-label={
                isYarrow
                  ? 'Hold yarrow stalks to divide and cast a line'
                  : 'Hold to shake and cast bronze coins'
              }
              disabled={phase === 'animating' || lines.length >= 6}
              onPointerDown={handlePointerDown}
              onPointerUp={releaseHold}
              onPointerCancel={releaseHold}
              className={`pointer-events-auto touch-none select-none relative overflow-hidden rounded-card border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.06em] transition-all duration-150 focus:outline-none disabled:opacity-60 ${
                holdArmed
                  ? 'border-cinnabar bg-cinnabar text-paper'
                  : shortHint
                  ? 'border-cinnabar bg-paper text-cinnabar'
                  : 'border-ink bg-ink text-paper active:scale-[0.98]'
              }`}
            >
              {phase === 'holding' && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-cinnabar/30"
                  style={{ width: `${Math.round(holdProgress * 100)}%` }}
                />
              )}
              <span className="relative z-10">{buttonText}</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-[4px] border border-line bg-paper p-4">
        <div className="space-y-1">
          <p className="type-label text-ink-3">{t.cast.emergingHexagram}</p>
          <p className="text-sm font-medium text-ink">
            {lines.length === 0
              ? t.cast.firstLineHint
              : locale === 'zh'
              ? `第 ${lines.length} 爻 · ${latestLabel}`
              : `Line ${lines.length} · ${latestLabel}`}
          </p>
          <p className="text-[11px] text-ink-3">
            {locale === 'zh' ? `已成 ${lines.length} / 6 爻` : `${lines.length} of 6 lines cast`}
          </p>
        </div>
        <HexagramGlyph
          lines={yaoValues}
          size="md"
          animated
          showEmptyGuides
          reducedMotion={reducedMotion}
          className="shrink-0"
        />
      </div>
    </div>
  );
}
