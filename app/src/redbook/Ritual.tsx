import { Back, Tool } from './Controls';
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import Stage from './Stage';
import { beijing, labels, names, toss, type Draft, type Line } from './model';
import { haptic, preview } from './platform';
import obverse from './scene/obverse.webp';
import reverse from './scene/reverse.webp';
import { createSound, shake } from './scene/sound';
import release from './scene/release.mp3';
import closerRelease from './scene/release-close.mp3';
import { HOLD_MS, inputTime, RETURN_MS, ThrowClock } from './scene/timing';
import { coinFlight } from './scene/coinFlight';
import { layersAvailable, primeLayers, projectPour } from './scene/projection';

declare const __CLOSEUP__: boolean;
const nearMode = typeof __CLOSEUP__ !== 'undefined' && __CLOSEUP__;
// Avoid synchronous WebGL compilation in the input path of touch WebViews.
const touchScene = nearMode &&
  (!preview || navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches);
if (nearMode) primeLayers();

export function Glyph({ lines, changedFrom }: { lines: Line[]; changedFrom?: Line[] }) {
  return (
    <div className="glyph" role="img" aria-label={'自下而上 ' + lines.map((l) => l.value).join(' ')}>
      {names.map((name, i) => {
        const n = lines[i]?.value;
        const before = changedFrom?.[i]?.value;
        const turning = before === 6 || before === 9;
        return (
          <i
            key={name}
            className={(!n ? 'vacant' : n % 2 ? 'yang' : 'yin') + (turning ? ' turning' : '')}
          >
            {(n === 6 || n === 9) && <em />}
          </i>
        );
      })}
    </div>
  );
}
type Phase = 'idle' | 'hold' | 'throw' | 'reset';
export function Ritual({
  initial,
  name,
  commit,
  reveal,
  leave,
}: {
  initial: Draft;
  name?: string;
  commit: (d: Draft) => void;
  reveal: () => void;
  leave: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [phase, setPhase] = useState<Phase>('idle');
  const [count, setCount] = useState(initial.lines.length);
  const [ready, setReady] = useState(false);
  const [done, complete] = useState(false);
  const [hint, say] = useState('');
  const [sound, setSound] = useState(true);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const closeup = nearMode && !reduced;
  const returnMs = closeup ? RETURN_MS : 0;
  const [simple, simplify] = useState(reduced || touchScene);
  const press = useRef<{ start: number; id: number } | null>(null);
  const timers = useRef<number[]>([]);
  const lock = useRef(false);
  const marker = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!done || !marker.current || !center.current) return;
    const origin = marker.current.getBoundingClientRect();
    const dest = center.current.getBoundingClientRect();
    center.current.style.setProperty(
      '--dx',
      origin.left + origin.width / 2 - dest.left - dest.width / 2 + 'px',
    );
    center.current.style.setProperty(
      '--dy',
      origin.top + origin.height / 2 - dest.top - dest.height / 2 + 'px',
    );
    center.current.style.setProperty('--scale', String(origin.width / dest.width));
  }, [done]);
  const releasedAt = useRef(0);
  const flight = useRef<ThrowClock>();
  const landedOnce = useRef(false);
  const flat = useRef<HTMLSpanElement>(null);
  const round = phase === 'throw' || phase === 'reset' ? draft.lines.length - 1 : count;
  const paths = useMemo(() => simple && closeup
    ? [0, 1, 2].map(i => coinFlight(round, i)) : [], [simple, closeup, round]);
  // WebGL can be lost halfway through a throw. Seek the CSS motion to that same instant.
  useLayoutEffect(() => {
    const el = flat.current;
    if (!el || !simple) return;
    if (closeup) el.style.setProperty('--return', returnMs + 'ms');
    const start =
      phase === 'throw' ? releasedAt.current : phase === 'hold' ? press.current?.start : undefined;
    el.style.setProperty(
      '--offset',
      (phase === 'throw' ? -(flight.current?.elapsed ?? 0)
        : start === undefined ? 0 : Math.min(0, start - performance.now())) + 'ms',
    );
  }, [simple, phase, closeup, returnMs]);
  const rattle = useRef<HTMLAudioElement>(null),
    drop = useRef<HTMLAudioElement>(null);
  const effects = useRef<ReturnType<typeof createSound>>();
  const latest = draft.lines[draft.lines.length - 1];
  const landed = (phase === 'throw' || phase === 'reset') && count === draft.lines.length;
  function after(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }
  function stop() {
    effects.current?.stop();
    rattle.current?.pause();
    drop.current?.pause();
  }
  function cancel() {
    if (!press.current) return;
    press.current = null;
    setPhase('idle');
    setReady(false);
    stop();
  }
  useEffect(() => {
    const a = rattle.current,
      b = drop.current;
    if (closeup && typeof AudioContext !== 'undefined') {
      try {
        effects.current = createSound();
      } catch {
        // A host that disallows Web Audio can still play the bundled media.
      }
    }
    function hide() {
      if (document.hidden) {
        cancel();
        stop();
      }
    }
    window.addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', hide);
    return () => {
      effects.current?.dispose();
      effects.current = undefined;
      a?.pause();
      b?.pause();
      timers.current.forEach((t) => clearTimeout(t));
      window.removeEventListener('blur', cancel);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  function play(a: HTMLAudioElement | null) {
    if (!a || !sound) return;
    if (a.currentTime > 0) a.currentTime = 0;
    void a.play().catch(() => {});
  }
  function down(id: number, stamp: number) {
    if (lock.current || press.current || phase !== 'idle') return;
    const p = { start: inputTime(stamp), id };
    press.current = p;
    setPhase('hold');
    say('');
    setReady(false);
    if (sound && !effects.current?.hold()) play(rattle.current);
    after(() => {
      if (press.current === p) {
        setReady(true);
        haptic();
      }
    }, Math.max(0, HOLD_MS - (performance.now() - p.start)));
  }
  function up(id: number, stamp: number) {
    const p = press.current;
    if (!p || p.id !== id || lock.current) return;
    const now = performance.now();
    if (inputTime(stamp, now) - p.start < HOLD_MS) {
      cancel();
      say('请长按竹筒');
      return;
    }
    if (closeup && flat.current) {
      // Finish the actual shake pose instead of snapping upright at release.
      const tube = flat.current.querySelector('.tube');
      if (tube) flat.current.style.setProperty('--pose', getComputedStyle(tube).transform);
    }
    press.current = null;
    lock.current = true;
    stop();
    releasedAt.current = now;
    flight.current = new ThrowClock(now);
    landedOnce.current = false;
    if (sound && !effects.current?.release()) play(drop.current);
    const d = { ...draft, at: draft.at || beijing(), lines: [...draft.lines, toss()] };
    // Fix and persist the outcome once, before the animation. A lost GL context never rerolls.
    commit(d);
    setDraft(d);
    setPhase('throw');
  }
  useLayoutEffect(() => {
    const clock = flight.current;
    if (phase !== 'throw' || !clock) return;
    const el = flat.current;
    const n = draft.lines.length;
    const projection = el && paths.length && latest?.faces && layersAvailable()
      ? projectPour(el, paths, latest.faces) : null;
    el?.classList.toggle('relief', !!projection);
    if (el && projection) {
      el.classList.add('projected');
      projection.draw(clock.elapsed);
    }
    let frame = 0, lastCheck = -200;
    const tick = (now: number) => {
      if (document.hidden) {
        frame = requestAnimationFrame(tick);
        return;
      }
      clock.step(now);
      const elapsed = clock.elapsed;
      projection?.draw(elapsed);
      effects.current?.step(elapsed);
      const audio = drop.current;
      if (audio && !audio.paused && !audio.seeking && audio.readyState >= 2 && elapsed - lastCheck >= 160) {
        lastCheck = elapsed;
        if (Math.abs(audio.currentTime * 1000 - elapsed) > 90 && elapsed < audio.duration * 1000) {
          audio.currentTime = elapsed / 1000;
        }
      }
      const pour = elapsed - returnMs;
      if (pour >= 1980 && !landedOnce.current) {
        landedOnce.current = true;
        setCount(n);
      }
      if (pour < (n === 6 ? 2490 : 2820)) frame = requestAnimationFrame(tick);
      else if (n === 6) complete(true);
      else {
        setPhase('reset');
        after(() => {
          setPhase('idle');
          lock.current = false;
        }, 425);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      projection?.clear();
      el?.classList.remove('projected');
    };
  }, [phase, draft.lines.length, latest?.faces, returnMs, paths]);
  // Give the name its full display time even when a slower device falls back from WebGL.
  const showReading = useRef(reveal);
  useLayoutEffect(() => {
    showReading.current = reveal;
  }, [reveal]);
  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => showReading.current(), reduced ? 1470 : 2730);
    return () => window.clearTimeout(timer);
  }, [done, reduced]);
  const faces = latest?.faces || [];
  const action =
    phase === 'hold'
      ? ready
        ? '松手出爻'
        : '摇卦中'
      : phase === 'throw' || phase === 'reset'
        ? landed
          ? labels[latest.value - 6]
          : ''
        : hint || (count ? '长按再摇' : '长按竹筒');
  return (
    <>
      <header className="top">
        <Back onClick={leave} disabled={phase !== 'idle'} />
        <div className="navTitle round">
          {names[round]}
          <span>{round + 1} / 6</span>
        </div>
        <Tool
          icon={sound ? 'loud' : 'mute'}
          label={sound ? '静音' : '开启声音'}
          aria-pressed={sound}
          onClick={() => {
            stop();
            setSound(!sound);
          }}
        />
      </header>
      {draft.question && !draft.hidden && <h2 className="question">{draft.question}</h2>}
      <button
        className={'ritualControl ' + phase + (closeup ? ' closeup' : '') + (done ? ' revealing' : '')}
        aria-label="长按竹筒"
        aria-pressed={phase === 'hold'}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button === 0 && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId);
            down(e.pointerId, e.timeStamp);
          }
        }}
        onPointerUp={(e) => up(e.pointerId, e.timeStamp)}
        onPointerCancel={(e) => {
          if (press.current?.id === e.pointerId) cancel();
        }}
        onLostPointerCapture={(e) => {
          if (press.current?.id === e.pointerId) cancel();
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat) down(-1, e.timeStamp);
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            up(-1, e.timeStamp);
          }
        }}
        onBlur={cancel}
      >
        <div className="stage">
          {simple ? (
            <span ref={flat} className="flat">
              <span className="tray" />
              {closeup ? (
                <span className="lift">
                  <span className="tube" />
                </span>
              ) : (
                <span className="tube" />
              )}
              {closeup && <span className="pour"><span className="strip" /></span>}
              {faces.map((x, i) => <img key={i} src={x === 2 ? obverse : reverse} alt="" />)}
              {closeup && [0, 1, 2].map(i => (
                <canvas key={i} width="256" height="256" className="castCoin" aria-hidden="true" />
              ))}
            </span>
          ) : (
            <Stage
              closeup={closeup}
              startedAt={phase === 'hold' ? press.current?.start : phase === 'throw' ? releasedAt.current : undefined}
              phase={phase}
              clock={phase === 'throw' ? flight.current : undefined}
              faces={faces}
              round={round}
              onFail={() => simplify(true)}
            />
          )}
        </div>
        <div className="status" aria-live="polite">
          <div ref={marker}>
            <Glyph lines={draft.lines.slice(0, count)} />
          </div>
          <div
            className={
              'holdButton ' + (ready && phase === 'hold' ? 'ready' : '') + (hint ? ' nudge' : '')
            }
          >
            {phase === 'throw' || phase === 'reset' ? (
              landed ? (
                <span className="landing">{faces.map((x) => (x === 2 ? '字' : '背')).join(' · ')}</span>
              ) : (
                <span className="falling" role="img" aria-label="落钱中">
                  <i />
                  <i />
                  <i />
                </span>
              )
            ) : (
              <span className="pulse">
                <i />
              </span>
            )}
            {action}
          </div>
        </div>
      </button>
      {done && name && (
        <div className="reveal" role="status" aria-label={name}>
          <div className="reveal-paper" />
          <div className="oracle">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="115" />
              <circle cx="120" cy="120" r="109" />
            </svg>
            <div ref={center} className="journey">
              <Glyph lines={draft.lines} />
            </div>
          </div>
          <h1>
            {Array.from(name).map((char, i) => (
              <span key={i} style={{ animationDelay: 0.62 + i * 0.13 + 's' }}>
                {char}
              </span>
            ))}
          </h1>
        </div>
      )}
      <audio ref={rattle} loop preload="auto" src={shake} />
      <audio ref={drop} preload="auto" src={closeup ? closerRelease : release} />
    </>
  );
}
