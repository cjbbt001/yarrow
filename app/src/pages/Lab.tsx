import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BambooTube, Coin, type BambooTubeState } from '../components/cast';
import { HexagramGlyph } from '../components/hexagram';
import { Button, Card, Collapsible, Paywall, Sheet, Tag } from '../components/ui';
import { castCoins, describeYao } from '../engine';
import { useAppStore, useEffectiveReducedMotion } from '../store/useAppStore';
import type { LineCast, YaoValue } from '../types';

const TOKENS = [
  { name: '--paper', hex: '#F7F4EE', note: 'Page background' },
  { name: '--paper-2', hex: '#EFECE4', note: 'Card & sheet surface' },
  { name: '--ink', hex: '#1C1B19', note: 'Primary ink & lines' },
  { name: '--ink-2', hex: '#6B655E', note: 'Secondary text' },
  { name: '--ink-3', hex: '#A8A29A', note: 'Muted & dividers' },
  { name: '--cinnabar', hex: '#B84A39', note: 'Changing line & seal (≤5%)' },
  { name: '--bronze', hex: '#8A7A5C', note: 'Matte coin body' },
];

const SAMPLE_ZHUN: YaoValue[] = [9, 8, 8, 8, 7, 8];

export function LabPage() {
  const reducedMotionSetting = useAppStore((s) => s.settings.reducedMotion);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const reducedMotion = useEffectiveReducedMotion();

  const [tubeState, setTubeState] = useState<BambooTubeState>('idle');
  const [phase, setPhase] = useState<'ready' | 'holding' | 'animating'>('ready');
  const [currentCast, setCurrentCast] = useState<LineCast | null>(null);
  const [showCoins, setShowCoins] = useState(false);
  const [showReadout, setShowReadout] = useState(false);
  const [shortHint, setShortHint] = useState(false);
  const [lines, setLines] = useState<YaoValue[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);

  const pressStartRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (phase === 'animating' || lines.length >= 6) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in automated browsers may not carry an active pointerId
    }

    clearTimers();
    setShortHint(false);
    pressStartRef.current = performance.now();
    setPhase('holding');
    setTubeState('holding');

    schedule(() => {
      setTubeState((curr) => (curr === 'holding' ? 'shaking' : curr));
    }, 150);
  };

  const releaseHold = () => {
    if (pressStartRef.current === null || phase !== 'holding') return;
    const heldMs = performance.now() - pressStartRef.current;
    pressStartRef.current = null;
    clearTimers();

    if (heldMs < 600) {
      setPhase('ready');
      setTubeState('short-press');
      setShortHint(true);
      schedule(() => setTubeState('idle'), 200);
      schedule(() => setShortHint(false), 1400);
      return;
    }

    // Held >= 600ms: trigger coin toss sequence (1.8s total)
    const cast = castCoins();
    setPhase('animating');
    setTubeState('pouring');
    setCurrentCast(cast);
    setShowCoins(true);
    setShowReadout(false);

    const readoutAt = reducedMotion ? 260 : 1000;
    const drawAt = reducedMotion ? 420 : 1300;
    const finishAt = reducedMotion ? 750 : 1800;

    schedule(() => {
      setShowReadout(true);
    }, readoutAt);

    schedule(() => {
      setLines((prev) => (prev.length < 6 ? [...prev, cast.value] : prev));
    }, drawAt);

    schedule(() => {
      setShowCoins(false);
      setTubeState('idle');
      setPhase('ready');
    }, finishAt);
  };

  const resetDemo = () => {
    clearTimers();
    pressStartRef.current = null;
    setTubeState('idle');
    setPhase('ready');
    setCurrentCast(null);
    setShowCoins(false);
    setShowReadout(false);
    setShortHint(false);
    setLines([]);
  };

  const renderReadout = () => {
    if (!currentCast?.coins) return null;
    const nums = currentCast.coins.map((c) => (c === 'inscribed' ? 2 : 3));
    const meta = describeYao(currentCast.value);
    return `${nums.join(' + ')} = ${currentCast.value} · ${meta.label}`;
  };

  return (
    <div className="space-y-10 pb-8">
      {/* Page Title & Motion Switch */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Tag>Stage 1 Specimen</Tag>
          <button
            type="button"
            onClick={() =>
              updateSettings({
                reducedMotion: reducedMotion ? 'off' : 'on',
              })
            }
            className="type-label text-ink-2 underline underline-offset-4 hover:text-ink"
          >
            Motion: {reducedMotion ? 'Reduced' : reducedMotionSetting === 'off' ? 'Full' : 'System'}
          </button>
        </div>
        <h1 className="type-display">Paper, Ink &amp; Bronze</h1>
        <p className="type-body text-ink-2">
          Editorial typography paired with organic SVG ink lines. No gradients, no starfields, cinnabar kept below 5%.
        </p>
      </section>

      {/* Section 1: Interactive Single-Line Cast Demo */}
      <section className="space-y-4 border-t border-line pt-6">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="type-label text-ink-2">Interactive Ritual Demo</p>
            <h2 className="type-h2 mt-1">Single-Line Cast</h2>
          </div>
          <span className="type-label text-ink-2">
            {lines.length} / 6 lines
          </span>
        </div>

        <Card surface="paper-2" className="flex flex-col items-center space-y-5 py-6">
          <button
            type="button"
            aria-label="Hold bamboo tube to shake and cast coins"
            disabled={lines.length >= 6}
            onPointerDown={handlePointerDown}
            onPointerUp={releaseHold}
            onPointerCancel={releaseHold}
            className="touch-none select-none flex flex-col items-center focus:outline-none disabled:opacity-50"
          >
            <BambooTube state={tubeState} reducedMotion={reducedMotion} />
          </button>

          {/* Hold prompt / short press feedback */}
          <div className="min-h-[20px] text-center">
            {lines.length >= 6 && phase === 'ready' ? (
              <span className="type-label text-cinnabar">Hexagram complete · Reset to cast again</span>
            ) : phase === 'animating' ? (
              <span className="type-label text-transparent select-none" aria-hidden="true">
                Casting
              </span>
            ) : (
              <motion.span
                key={shortHint ? 'short' : phase}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: shortHint ? [0.4, 1, 0.4, 1] : 1 }}
                transition={{ duration: 0.25 }}
                className={`type-label ${shortHint ? 'text-cinnabar' : 'text-ink-2'}`}
              >
                {shortHint
                  ? 'Hold at least 600ms to shake'
                  : phase === 'holding'
                  ? 'Keep holding… release to cast'
                  : 'Hold bamboo tube to shake'}
              </motion.span>
            )}
          </div>

          {/* 3 Coins landing strip */}
          <div className="flex min-h-[68px] flex-col items-center justify-center gap-2">
            <AnimatePresence>
              {showCoins && currentCast?.coins && (
                <motion.div
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="flex items-center gap-4">
                    {currentCast.coins.map((face, idx) => (
                      <Coin
                        key={`${lines.length}-${idx}-${face}`}
                        face={face}
                        state="tossing"
                        delay={idx * 0.06}
                        size={42}
                        reducedMotion={reducedMotion}
                      />
                    ))}
                  </div>
                  <div className="min-h-[18px]">
                    {showReadout && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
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

          {/* Ink-drawn hexagram accumulator */}
          <div className="flex w-full items-center justify-between border-t border-line pt-4">
            <div className="space-y-1">
              <p className="type-label text-ink-2">Ink Output</p>
              <p className="text-xs text-ink-2">
                {lines.length === 0
                  ? 'Bottom line draws first'
                  : `Latest: Line ${lines.length} (${describeYao(lines[lines.length - 1]).label})`}
              </p>
            </div>
            <HexagramGlyph
              lines={lines}
              size="md"
              animated
              showEmptyGuides
              reducedMotion={reducedMotion}
            />
          </div>

          {lines.length > 0 && (
            <div className="w-full pt-1">
              <Button variant="secondary" size="sm" onClick={resetDemo} className="w-full">
                Reset Demo Lines
              </Button>
            </div>
          )}
        </Card>
      </section>

      {/* Section 2: Design Tokens & Typography */}
      <section className="space-y-5 border-t border-line pt-6">
        <div>
          <p className="type-label text-ink-2">01 · Foundations</p>
          <h2 className="type-h2 mt-1">Color Tokens &amp; Type Scale</h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {TOKENS.map((t) => (
            <div
              key={t.name}
              className="flex items-center gap-3 border border-line bg-paper p-2.5 rounded-card"
            >
              <span
                className="h-7 w-7 shrink-0 border border-line rounded-card"
                style={{ backgroundColor: t.hex }}
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-ink">{t.name}</div>
                <div className="text-[11px] text-ink-2">{t.hex}</div>
              </div>
            </div>
          ))}
        </div>

        <Card surface="paper" className="space-y-4">
          <div className="border-b border-line pb-3">
            <span className="type-label text-ink-2">Display · Cormorant Garamond 36/40</span>
            <p className="type-display mt-1">Sprouting Through Frost</p>
          </div>
          <div className="border-b border-line pb-3">
            <span className="type-label text-ink-2">H2 · Cormorant Garamond 24/30</span>
            <p className="type-h2 mt-1">Difficulty at the Beginning</p>
          </div>
          <div className="border-b border-line pb-3">
            <span className="type-label text-ink-2">Body · Inter 15/24</span>
            <p className="type-body mt-1 text-ink-2">
              Early friction does not mean you chose wrong. Consolidate small steps before pushing forward.
            </p>
          </div>
          <div className="border-b border-line pb-3">
            <span className="type-label text-ink-2">Label · Inter 11/16 Uppercase +8%</span>
            <p className="type-label mt-1 text-cinnabar">Line 1 Moving · Shifting to 8 Bi</p>
          </div>
          <div>
            <span className="type-label text-ink-2">Chinese Classic · Songti 16/28</span>
            <p className="type-zh mt-1">屯，元亨利貞，勿用有攸往，利建侯。</p>
          </div>
        </Card>
      </section>

      {/* Section 3: Hexagram & Coin Reference */}
      <section className="space-y-5 border-t border-line pt-6">
        <div>
          <p className="type-label text-ink-2">02 · Glyphs &amp; Props</p>
          <h2 className="type-h2 mt-1">Hexagram Sizes &amp; Coin Faces</h2>
        </div>

        <Card surface="paper-2" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="type-label text-ink-2">LG (10px line)</span>
              <HexagramGlyph lines={SAMPLE_ZHUN} size="lg" animated={false} />
            </div>
            <div className="space-y-1.5">
              <span className="type-label text-ink-2">MD</span>
              <HexagramGlyph lines={SAMPLE_ZHUN} size="md" animated={false} />
            </div>
            <div className="space-y-1.5">
              <span className="type-label text-ink-2">SM</span>
              <HexagramGlyph lines={SAMPLE_ZHUN} size="sm" animated={false} />
            </div>
          </div>

          <div className="flex items-center gap-6 border-t border-line pt-4">
            <div className="flex items-center gap-3">
              <Coin face="inscribed" state="settled" size={44} />
              <div>
                <div className="text-xs font-medium text-ink">Inscribed</div>
                <div className="text-[11px] text-ink-2">Value = 2</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Coin face="reverse" state="settled" size={44} />
              <div>
                <div className="text-xs font-medium text-ink">Reverse</div>
                <div className="text-[11px] text-ink-2">Value = 3</div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Section 4: UI Primitives */}
      <section className="space-y-5 border-t border-line pt-6">
        <div>
          <p className="type-label text-ink-2">03 · UI Primitives</p>
          <h2 className="type-h2 mt-1">Controls, Collapsible, Sheet &amp; Paywall</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="pill" size="sm">Scenario Pill</Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Tag>Expand</Tag>
          <Tag>Hold</Tag>
          <Tag>Pivot</Tag>
          <Tag>Rest</Tag>
          <Tag tone="cinnabar">Changing</Tag>
          <Tag tone="ink">Plus</Tag>
        </div>

        <Collapsible title="Eastern Roots" subtitle="Hexagram 3 · Zhun">
          <div className="space-y-3">
            <p className="type-zh">象曰：雲雷，屯；君子以經綸。</p>
            <p className="type-body text-ink-2">
              (The trigram representing) clouds and that of thunder form Zhun. The superior man, in accordance with this, adjusts his measures of government as in sorting the threads of the warp and woof.
            </p>
          </div>
        </Collapsible>

        <Button variant="secondary" className="w-full" onClick={() => setSheetOpen(true)}>
          Open Bottom Sheet Specimen
        </Button>

        <Paywall valueNote="Unlock moving-line nuance and how this hexagram shifts over time.">
          <div className="space-y-2">
            <p className="type-label text-cinnabar">Line 1 Moving</p>
            <p className="type-body text-ink">
              Pause before committing to a single track. Seek grounded allies who share the long view rather than forcing an early breakthrough.
            </p>
          </div>
        </Paywall>
      </section>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Bottom Sheet">
        <div className="space-y-4">
          <h3 className="type-h2">Echo Reminder</h3>
          <p className="type-body text-ink-2">
            Revisit this reading in 7 or 30 days to see what actually shifted once the dust settled.
          </p>
          <Button variant="primary" size="lg" onClick={() => setSheetOpen(false)}>
            Done
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
