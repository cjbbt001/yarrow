import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BambooTube,
  Coin,
  YarrowBundle,
  type BambooTubeState,
} from '../../components/cast';
import { HexagramGlyph } from '../../components/hexagram';
import { castLine, coinsForValue, describeYao } from '../../engine';
import { useAppStore, useEffectiveReducedMotion } from '../../store/useAppStore';
import type { LineCast, YaoValue } from '../../types';

export interface RitualStepProps {
  question: string;
  lines: LineCast[];
  seededValues?: YaoValue[];
  onLineCast: (line: LineCast) => void;
  onComplete: (allLines: LineCast[]) => void;
  onStartOver: () => void;
}

const HOLD_THRESHOLD_MS = 600;
const RING_RADIUS = 84;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function RitualStep({
  question,
  lines,
  seededValues,
  onLineCast,
  onComplete,
  onStartOver,
}: RitualStepProps) {
  const castMethod = useAppStore((s) => s.settings.castMethod);
  const reducedMotion = useEffectiveReducedMotion();
  const isYarrow = castMethod === 'yarrow';

  const [propState, setPropState] = useState<BambooTubeState>('idle');
  const [phase, setPhase] = useState<'ready' | 'holding' | 'animating'>('ready');
  const [holdArmed, setHoldArmed] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [shortHint, setShortHint] = useState(false);
  const [currentCast, setCurrentCast] = useState<LineCast | null>(null);
  const [showCoins, setShowCoins] = useState(false);
  const [showReadout, setShowReadout] = useState(false);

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

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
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

    const lineIndex = linesRef.current.length;
    const nextCast: LineCast = seededValues?.[lineIndex]
      ? {
          value: seededValues[lineIndex],
          coins: isYarrow ? undefined : coinsForValue(seededValues[lineIndex]),
        }
      : castLine(isYarrow ? 'yarrow' : 'coins');

    setPhase('animating');
    setPropState('pouring');
    setCurrentCast(nextCast);
    setShowCoins(!isYarrow);
    setShowReadout(false);

    const readoutAt = reducedMotion ? 220 : isYarrow ? 550 : 1000;
    const drawAt = reducedMotion ? 360 : isYarrow ? 850 : 1300;
    const finishAt = reducedMotion ? 700 : isYarrow ? 1350 : 1800;

    schedule(() => {
      setShowReadout(true);
    }, readoutAt);

    schedule(() => {
      onLineCast(nextCast);
    }, drawAt);

    schedule(() => {
      setShowCoins(false);
      setPropState('idle');
      setPhase('ready');
      const updated = [...linesRef.current];
      if (updated.length >= 6) {
        onComplete(updated);
      }
    }, finishAt);
  };

  const lineNumber = Math.min(6, lines.length + 1);
  const yaoValues = lines.map((l) => l.value);

  const renderReadout = () => {
    if (!currentCast) return null;
    const meta = describeYao(currentCast.value);
    if (currentCast.coins) {
      const nums = currentCast.coins.map((c) => (c === 'inscribed' ? 2 : 3));
      return `${nums.join(' + ')} = ${currentCast.value} · ${meta.label}`;
    }
    return `Stalks divided = ${currentCast.value} · ${meta.label}`;
  };

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] flex-col justify-between gap-4 pb-2">
      {/* Top Question Echo & Progress */}
      <div className="space-y-2 border-b border-line pb-4">
        <div className="flex items-center justify-between">
          <span className="type-label text-cinnabar">Line {lineNumber} of 6</span>
          <button
            type="button"
            onClick={onStartOver}
            className="type-label text-ink-3 hover:text-ink"
          >
            Start over
          </button>
        </div>
        <p className="line-clamp-2 font-serif text-lg leading-snug text-ink">
          “{question}”
        </p>
      </div>

      {/* Center Interactive Prop + Hold Progress Ring */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
        <div className="relative flex items-center justify-center">
          <svg
            width="184"
            height="184"
            viewBox="0 0 184 184"
            className="pointer-events-none absolute"
            aria-hidden="true"
          >
            <circle
              cx="92"
              cy="92"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--line)"
              strokeWidth="1"
            />
            <circle
              cx="92"
              cy="92"
              r={RING_RADIUS}
              fill="none"
              stroke={holdArmed ? 'var(--cinnabar)' : 'var(--ink)'}
              strokeWidth="1.5"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - holdProgress)}
              strokeLinecap="round"
              transform="rotate(-90 92 92)"
              style={{ opacity: phase === 'holding' ? 0.9 : 0 }}
            />
          </svg>

          <button
            type="button"
            aria-label={
              isYarrow
                ? 'Hold yarrow stalks to divide and cast a line'
                : 'Hold bamboo tube to shake and cast coins'
            }
            disabled={phase === 'animating' || lines.length >= 6}
            onPointerDown={handlePointerDown}
            onPointerUp={releaseHold}
            onPointerCancel={releaseHold}
            className="touch-none select-none relative z-10 flex h-44 w-44 items-center justify-center rounded-full focus:outline-none disabled:opacity-60"
          >
            {isYarrow ? (
              <YarrowBundle state={propState} reducedMotion={reducedMotion} />
            ) : (
              <BambooTube state={propState} reducedMotion={reducedMotion} />
            )}
          </button>
        </div>

        {/* Prompt / Short Press Feedback */}
        <div className="min-h-[20px] text-center">
          {phase === 'animating' ? (
            <span className="type-label text-transparent select-none" aria-hidden="true">
              Casting
            </span>
          ) : (
            <motion.span
              key={shortHint ? 'short' : holdArmed ? 'armed' : phase}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: shortHint ? [0.4, 1, 0.4, 1] : 1 }}
              transition={{ duration: 0.2 }}
              className={`type-label ${
                shortHint || holdArmed ? 'text-cinnabar' : 'text-ink-2'
              }`}
            >
              {shortHint
                ? 'Hold to shake (at least 600ms)'
                : holdArmed
                ? 'Release to cast'
                : phase === 'holding'
                ? 'Keep holding…'
                : isYarrow
                ? 'Hold stalks to divide'
                : 'Hold to shake'}
            </motion.span>
          )}
        </div>

        {/* Coin / Readout Strip */}
        <div className="flex min-h-[68px] flex-col items-center justify-center gap-2">
          <AnimatePresence>
            {(showCoins || (isYarrow && showReadout)) && currentCast && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col items-center gap-2"
              >
                {showCoins && currentCast.coins && (
                  <div className="flex items-center gap-4">
                    {currentCast.coins.map((face, idx) => (
                      <Coin
                        key={`${lines.length}-${idx}-${face}`}
                        face={face}
                        state="tossing"
                        delay={idx * 0.06}
                        size={40}
                        reducedMotion={reducedMotion}
                      />
                    ))}
                  </div>
                )}
                <div className="min-h-[18px]">
                  {showReadout && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      className="type-label text-ink"
                    >
                      {renderReadout()}
                    </motion.p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Accumulating Ink Hexagram */}
      <div className="flex items-center justify-between border-t border-line pt-4">
        <div className="space-y-1">
          <p className="type-label text-ink-2">Emerging Hexagram</p>
          <p className="text-xs text-ink-2">
            {lines.length === 0
              ? 'First line rests at the base'
              : `Line ${lines.length}: ${describeYao(lines[lines.length - 1].value).label}`}
          </p>
        </div>
        <HexagramGlyph
          lines={yaoValues}
          size="md"
          animated
          showEmptyGuides
          reducedMotion={reducedMotion}
        />
      </div>
    </div>
  );
}
