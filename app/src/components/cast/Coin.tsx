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
          /* 乾隆通宝 traditional vertical-first inscriptions */
          <g
            fill="var(--ink)"
            fontSize="6.5"
            fontWeight="600"
            fontFamily="Songti SC, STSong, serif"
            textAnchor="middle"
            dominantBaseline="central"
            opacity="0.9"
          >
            <text x="24" y="11.5">乾</text>
            <text x="24" y="36.5">隆</text>
            <text x="36.5" y="24">通</text>
            <text x="11.5" y="24">宝</text>
          </g>
        ) : (
          /* Stylized Manchu Boo-Ciowan reverse mint marks */
          <g stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.82">
            <path d="M11 16 C12.5 14 14 16 12.5 18 L12.5 31 M12.5 20.5 C8.5 20.5 8.5 25.5 12.5 25.5 M12.5 28.5 L10 32" />
            <path d="M37 16 C35.5 14 34 16 35.5 18 L35.5 31 M35.5 20.5 C39.5 20.5 39.5 25.5 35.5 25.5 M35.5 28.5 L38 32" />
            <circle cx="38.5" cy="24.5" r="0.7" fill="var(--ink)" stroke="none" />
          </g>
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
