import { motion } from 'framer-motion';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { BambooTubeState } from './BambooTube';

export interface YarrowBundleProps {
  state: BambooTubeState;
  reducedMotion?: boolean;
  className?: string;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;
const STALKS = Array.from({ length: 15 }, (_, i) => i);

export function YarrowBundle({
  state,
  reducedMotion: reducedMotionProp,
  className = '',
}: YarrowBundleProps) {
  const storeReduced = useEffectiveReducedMotion();
  const reducedMotion = reducedMotionProp ?? storeReduced;

  const isSplitting = state === 'pouring';
  const isShaking = state === 'shaking' || state === 'holding';

  return (
    <motion.div
      animate={
        reducedMotion
          ? { opacity: isShaking ? 0.8 : 1 }
          : state === 'idle'
          ? { y: [0, -2, 0, 2, 0], x: 0 }
          : state === 'holding'
          ? { scale: 1.04, x: 0, y: 0 }
          : state === 'shaking'
          ? { scale: 1.04, x: [-2.5, 2.5, -2.5], rotate: [-2.5, 2.5, -2.5] }
          : { scale: 1, x: 0, y: 0, rotate: 0 }
      }
      transition={
        state === 'shaking' && !reducedMotion
          ? {
              x: { duration: 0.12, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 0.12, repeat: Infinity, ease: 'easeInOut' },
            }
          : state === 'idle' && !reducedMotion
          ? { y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }
          : { duration: 0.2, ease: EASE_QUINT }
      }
      className={`inline-flex items-center justify-center select-none ${className}`}
    >
      <svg width="112" height="148" viewBox="0 0 112 148" fill="none" aria-hidden="true">
        {STALKS.map((idx) => {
          const offsetFromCenter = idx - 7;
          const baseX = 56 + offsetFromCenter * 2.2;
          const topX = 56 + offsetFromCenter * 3.1;
          const isLeftPile = idx < 7;
          const splitShift = isSplitting && !reducedMotion ? (isLeftPile ? -16 : 16) : 0;
          const splitAngle = isSplitting && !reducedMotion ? (isLeftPile ? -10 : 10) : 0;

          return (
            <motion.line
              key={idx}
              x1={topX}
              y1={16}
              x2={baseX}
              y2={132}
              stroke="var(--ink)"
              strokeWidth={idx % 3 === 0 ? 1.5 : 1.1}
              strokeLinecap="round"
              opacity={idx % 2 === 0 ? 0.92 : 0.65}
              style={{ transformOrigin: '56px 128px' }}
              animate={{
                x: splitShift,
                rotate: splitAngle,
              }}
              transition={{ duration: reducedMotion ? 0.2 : 0.4, ease: EASE_QUINT }}
            />
          );
        })}

        {/* Minimal twine binding near base when bundled */}
        <motion.path
          d="M36 96 C46 99, 66 99, 76 96"
          stroke="var(--cinnabar)"
          strokeWidth="1.25"
          animate={{ opacity: isSplitting ? 0 : 0.85 }}
          transition={{ duration: 0.2 }}
        />
      </svg>
    </motion.div>
  );
}
