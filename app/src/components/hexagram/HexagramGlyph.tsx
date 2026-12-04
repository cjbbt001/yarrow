import { useId } from 'react';
import { motion } from 'framer-motion';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { YaoValue } from '../../types';
import { InkFilter } from './InkFilter';

export type HexagramGlyphSize = 'sm' | 'md' | 'lg';

export interface HexagramGlyphProps {
  lines: Array<YaoValue | null>;
  size?: HexagramGlyphSize;
  animated?: boolean;
  showChangingDot?: boolean;
  showEmptyGuides?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const;

const SIZE_METRICS: Record<
  HexagramGlyphSize,
  { width: number; stroke: number; gapY: number; dotRadius: number; dotOffset: number }
> = {
  lg: { width: 160, stroke: 10, gapY: 10, dotRadius: 3, dotOffset: 12 },
  md: { width: 108, stroke: 7, gapY: 7, dotRadius: 2.5, dotOffset: 9 },
  sm: { width: 44, stroke: 3.5, gapY: 3.5, dotRadius: 1.5, dotOffset: 5 },
};

export function HexagramGlyph({
  lines,
  size = 'lg',
  animated = true,
  showChangingDot = true,
  showEmptyGuides = false,
  reducedMotion: reducedMotionProp,
  className = '',
}: HexagramGlyphProps) {
  const storeReduced = useEffectiveReducedMotion();
  const reducedMotion = reducedMotionProp ?? storeReduced;
  const uid = useId().replace(/:/g, '');
  const settledFilterId = `ink-settled-${uid}`;
  const wetFilterId = `ink-wet-${uid}`;

  const metrics = SIZE_METRICS[size];
  const barWidth = metrics.width;
  const yinGap = barWidth * 0.18;
  const segmentWidth = (barWidth - yinGap) / 2;
  const rightStart = segmentWidth + yinGap;
  const rowPitch = metrics.stroke + metrics.gapY;
  const totalHeight = 6 * metrics.stroke + 5 * metrics.gapY;
  const svgWidth = barWidth + (showChangingDot ? metrics.dotOffset + metrics.dotRadius * 2 + 2 : 0);

  // Pad to 6 slots bottom-to-top (index 0 = bottom line, index 5 = top line)
  const slots: Array<YaoValue | null> = Array.from({ length: 6 }, (_, i) => lines[i] ?? null);

  return (
    <svg
      width={svgWidth}
      height={totalHeight}
      viewBox={`0 0 ${svgWidth} ${totalHeight}`}
      fill="none"
      role="img"
      aria-label="Hexagram lines"
      className={className}
    >
      <InkFilter
        settledId={settledFilterId}
        wetId={wetFilterId}
        width={svgWidth}
        height={totalHeight}
      />

      {slots.map((value, bottomIndex) => {
        // Render top-to-bottom vertically: bottomIndex 5 at y=0, bottomIndex 0 at bottom
        const visualRow = 5 - bottomIndex;
        const y = visualRow * rowPitch + metrics.stroke / 2;

        if (value === null) {
          if (!showEmptyGuides) return null;
          return (
            <line
              key={`guide-${bottomIndex}`}
              x1={0}
              y1={y}
              x2={barWidth}
              y2={y}
              stroke="var(--ink-3)"
              strokeWidth={1}
              strokeDasharray="3 4"
              opacity={0.45}
            />
          );
        }

        const isYang = value === 7 || value === 9;
        const isChanging = value === 6 || value === 9;
        const useFilter = size !== 'sm' ? `url(#${settledFilterId})` : undefined;

        if (!animated) {
          return (
            <g key={`line-${bottomIndex}-${value}`}>
              <g filter={useFilter}>
                {isYang ? (
                  <line
                    x1={0}
                    y1={y}
                    x2={barWidth}
                    y2={y}
                    stroke="var(--ink)"
                    strokeWidth={metrics.stroke}
                    strokeLinecap="butt"
                  />
                ) : (
                  <>
                    <line
                      x1={0}
                      y1={y}
                      x2={segmentWidth}
                      y2={y}
                      stroke="var(--ink)"
                      strokeWidth={metrics.stroke}
                      strokeLinecap="butt"
                    />
                    <line
                      x1={rightStart}
                      y1={y}
                      x2={barWidth}
                      y2={y}
                      stroke="var(--ink)"
                      strokeWidth={metrics.stroke}
                      strokeLinecap="butt"
                    />
                  </>
                )}
              </g>

              {showChangingDot && isChanging && (
                <circle
                  cx={barWidth + metrics.dotOffset}
                  cy={y}
                  r={metrics.dotRadius}
                  fill="var(--cinnabar)"
                />
              )}
            </g>
          );
        }

        return (
          <g key={`line-${bottomIndex}-${value}`}>
            <motion.g
              filter={useFilter}
              initial={{ opacity: reducedMotion ? 0 : 0.6 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0.25 : 0.5, ease: EASE_QUINT }}
            >
              {isYang ? (
                <motion.path
                  d={`M 0 ${y} L ${barWidth} ${y}`}
                  stroke="var(--ink)"
                  strokeWidth={metrics.stroke}
                  strokeLinecap="butt"
                  strokeDasharray={barWidth}
                  initial={
                    reducedMotion
                      ? { strokeDashoffset: 0 }
                      : { strokeDashoffset: barWidth }
                  }
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: reducedMotion ? 0.25 : 0.48, ease: EASE_QUINT }}
                />
              ) : (
                <>
                  <motion.path
                    d={`M 0 ${y} L ${segmentWidth} ${y}`}
                    stroke="var(--ink)"
                    strokeWidth={metrics.stroke}
                    strokeLinecap="butt"
                    strokeDasharray={segmentWidth}
                    initial={
                      reducedMotion
                        ? { strokeDashoffset: 0 }
                        : { strokeDashoffset: segmentWidth }
                    }
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: reducedMotion ? 0.25 : 0.24, ease: EASE_QUINT }}
                  />
                  <motion.path
                    d={`M ${rightStart} ${y} L ${barWidth} ${y}`}
                    stroke="var(--ink)"
                    strokeWidth={metrics.stroke}
                    strokeLinecap="butt"
                    strokeDasharray={segmentWidth}
                    initial={
                      reducedMotion
                        ? { strokeDashoffset: 0 }
                        : { strokeDashoffset: segmentWidth }
                    }
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.25 : 0.24,
                      delay: reducedMotion ? 0 : 0.22,
                      ease: EASE_QUINT,
                    }}
                  />
                </>
              )}
            </motion.g>

            {showChangingDot && isChanging && (
              <motion.circle
                cx={barWidth + metrics.dotOffset}
                cy={y}
                r={metrics.dotRadius}
                fill="var(--cinnabar)"
                style={{ transformOrigin: `${barWidth + metrics.dotOffset}px ${y}px` }}
                initial={reducedMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : { scale: [0, 1.2, 1], opacity: 1 }
                }
                transition={{
                  duration: reducedMotion ? 0.25 : 0.3,
                  delay: reducedMotion ? 0 : 0.42,
                  ease: EASE_QUINT,
                }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
