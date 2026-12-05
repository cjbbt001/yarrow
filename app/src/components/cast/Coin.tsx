import { motion } from 'framer-motion';
import { useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { CoinFace } from '../../types';

export interface CoinProps {
  face: CoinFace;
  state?: 'idle' | 'tossing' | 'settled';
  delay?: number;
  size?: number;
  reducedMotion?: boolean;
  className?: string;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

export function Coin({
  face,
  state = 'settled',
  delay = 0,
  size = 44,
  reducedMotion: reducedMotionProp,
  className = '',
}: CoinProps) {
  const { t } = useT();
  const storeReduced = useEffectiveReducedMotion();
  const reducedMotion = reducedMotionProp ?? storeReduced;

  const isTossing = state === 'tossing';

  const animateProps = reducedMotion
    ? { opacity: 1, y: 0, scaleX: 1, scale: 1 }
    : isTossing
    ? {
        opacity: [0, 1, 1, 1, 1],
        y: [-28, -36, 4, -2, 0],
        scaleX: [1, -1, 1, -1, 1],
        scale: [0.85, 1.04, 0.98, 1.02, 1],
      }
    : { opacity: 1, y: 0, scaleX: 1, scale: 1 };

  const initialProps = reducedMotion
    ? { opacity: state === 'tossing' ? 0 : 1 }
    : isTossing
    ? { opacity: 0, y: -28, scaleX: 1, scale: 0.85 }
    : { opacity: 1, y: 0, scaleX: 1, scale: 1 };

  return (
    <motion.div
      className={`inline-flex items-center justify-center ${className}`}
      initial={initialProps}
      animate={animateProps}
      transition={{
        duration: reducedMotion ? 0.25 : isTossing ? 0.7 : 0.2,
        delay: isTossing ? delay : 0,
        ease: EASE_QUINT,
      }}
      aria-label={face === 'inscribed' ? t.a11y.coinInscribedAria : t.a11y.coinReverseAria}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        {/* Matte bronze body */}
        <circle
          cx="24"
          cy="24"
          r="21"
          fill="var(--bronze)"
          stroke="var(--ink)"
          strokeWidth="1.5"
        />

        {/* Outer rim hairline */}
        <circle
          cx="24"
          cy="24"
          r="17.5"
          stroke="var(--ink)"
          strokeWidth="0.75"
          opacity="0.45"
        />

        {face === 'inscribed' ? (
          /* Minimalist 4 abstract character strokes around the square hole */
          <g stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" opacity="0.88">
            {/* Top */}
            <path d="M20.5 10.5 H27.5 M24 9.5 V13" />
            {/* Bottom */}
            <path d="M20 35.5 H28 M22 38 H26" />
            {/* Left */}
            <path d="M10.5 20.5 V27.5 M9 24 H13" />
            {/* Right */}
            <path d="M35.5 21 V27 M38 20.5 L35.5 24 L38 27.5" />
          </g>
        ) : (
          /* Clean reverse face with fine concentric ring */
          <circle
            cx="24"
            cy="24"
            r="13.5"
            stroke="var(--ink)"
            strokeWidth="0.9"
            strokeDasharray="2 2.5"
            opacity="0.55"
          />
        )}

        {/* Square center hole cut out in paper color */}
        <rect
          x="18.5"
          y="18.5"
          width="11"
          height="11"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="1.5"
        />
      </svg>
    </motion.div>
  );
}
