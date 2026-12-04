import { motion } from 'framer-motion';
import { useEffectiveReducedMotion } from '../../store/useAppStore';

export type BambooTubeState = 'idle' | 'holding' | 'shaking' | 'pouring' | 'short-press';

export interface BambooTubeProps {
  state: BambooTubeState;
  reducedMotion?: boolean;
  className?: string;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function BambooTube({
  state,
  reducedMotion: reducedMotionProp,
  className = '',
}: BambooTubeProps) {
  const storeReduced = useEffectiveReducedMotion();
  const reducedMotion = reducedMotionProp ?? storeReduced;

  const getAnimation = () => {
    if (reducedMotion) {
      return {
        animate: {
          opacity: state === 'shaking' || state === 'holding' ? 0.85 : 1,
          scale: 1,
          x: 0,
          y: 0,
          rotate: 0,
        },
        transition: { duration: 0.25, ease: EASE_QUINT },
      };
    }

    switch (state) {
      case 'holding':
        return {
          animate: { scale: 1.04, x: 0, y: 0, rotate: 0 },
          transition: { duration: 0.15, ease: EASE_QUINT },
        };
      case 'shaking':
        return {
          animate: {
            scale: 1.04,
            rotate: [-6, 6, -6],
            x: [-3, 3, -3],
            y: 0,
          },
          transition: {
            rotate: { duration: 0.12, repeat: Infinity, ease: 'easeInOut' as const },
            x: { duration: 0.12, repeat: Infinity, ease: 'easeInOut' as const },
            scale: { duration: 0.15, ease: EASE_QUINT },
          },
        };
      case 'short-press':
        return {
          animate: { scale: 1, rotate: 0, x: 0, y: 0 },
          transition: { duration: 0.2, ease: EASE_QUINT },
        };
      case 'pouring':
        return {
          animate: { scale: 1, rotate: 25, x: 10, y: 6 },
          transition: { duration: 0.3, ease: EASE_QUINT },
        };
      case 'idle':
      default:
        return {
          animate: { scale: 1, rotate: 0, x: 0, y: [0, -2, 0, 2, 0] },
          transition: {
            y: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
            rotate: { duration: 0.35, ease: EASE_QUINT },
            x: { duration: 0.35, ease: EASE_QUINT },
            scale: { duration: 0.25, ease: EASE_QUINT },
          },
        };
    }
  };

  const { animate, transition } = getAnimation();

  return (
    <motion.div
      animate={animate}
      transition={transition}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ transformOrigin: '50% 60%' }}
    >
      <svg width="96" height="148" viewBox="0 0 96 148" fill="none" aria-hidden="true">
        {/* Coin edge peeking from rim while shaking */}
        {state === 'shaking' && (
          <g>
            <path
              d="M36 22 A11 11 0 0 1 56 19"
              fill="var(--bronze)"
              stroke="var(--ink)"
              strokeWidth="1.25"
            />
          </g>
        )}

        {/* Cylinder body */}
        <path
          d="M25 25 L25 124 C25 130.5 35.3 135 48 135 C60.7 135 71 130.5 71 124 L71 25"
          fill="var(--paper-2)"
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Elliptical mouth */}
        <ellipse
          cx="48"
          cy="25"
          rx="23"
          ry="7"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="1.5"
        />
        <ellipse
          cx="48"
          cy="25.5"
          rx="18.5"
          ry="4.5"
          fill="var(--ink)"
          opacity="0.14"
        />

        {/* Bamboo joint nodes */}
        <path
          d="M25 60 C32 63.5 64 63.5 71 60"
          stroke="var(--ink)"
          strokeWidth="1.25"
          opacity="0.7"
        />
        <path
          d="M25 63.5 C32 66.5 64 66.5 71 63.5"
          stroke="var(--ink)"
          strokeWidth="0.75"
          opacity="0.35"
        />

        <path
          d="M25 99 C32 102.5 64 102.5 71 99"
          stroke="var(--ink)"
          strokeWidth="1.25"
          opacity="0.7"
        />
        <path
          d="M25 102.5 C32 105.5 64 105.5 71 102.5"
          stroke="var(--ink)"
          strokeWidth="0.75"
          opacity="0.35"
        />

        {/* Subtle vertical grain strokes */}
        <line x1="34" y1="36" x2="34" y2="54" stroke="var(--ink)" strokeWidth="0.75" opacity="0.22" />
        <line x1="61" y1="71" x2="61" y2="91" stroke="var(--ink)" strokeWidth="0.75" opacity="0.22" />
        <line x1="39" y1="110" x2="39" y2="126" stroke="var(--ink)" strokeWidth="0.75" opacity="0.22" />
      </svg>
    </motion.div>
  );
}
