import { motion } from 'framer-motion';
import { useT } from '../../i18n';
import { useEffectiveReducedMotion } from '../../store/useAppStore';
import type { YaoValue } from '../../types';

export type HexagramGlyphSize = 'sm' | 'md' | 'lg' | 'xl';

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
  { width: number; stroke: number; gapY: number; dotR: number; dotOffset: number }
> = {
  xl: { width: 200, stroke: 12, gapY: 12, dotR: 4, dotOffset: 14 },
  lg: { width: 160, stroke: 10, gapY: 10, dotR: 3, dotOffset: 12 },
  md: { width: 108, stroke: 8, gapY: 7, dotR: 3, dotOffset: 10 },
  sm: { width: 44, stroke: 4, gapY: 4, dotR: 2, dotOffset: 6 },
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
  const { t } = useT();
  const storeReduced = useEffectiveReducedMotion();
  const reducedMotion = reducedMotionProp ?? storeReduced;

  const metrics = SIZE_METRICS[size];
  const barWidth = metrics.width;
  const rawGap = Math.round(barWidth * 0.18);
  const yinGap =
    (barWidth - rawGap) % 2 === 0
      ? rawGap
      : rawGap + (rawGap < barWidth * 0.18 ? 1 : -1);
  const segmentWidth = (barWidth - yinGap) / 2;
  const rightStart = segmentWidth + yinGap;
  const rowPitch = metrics.stroke + metrics.gapY;
  const totalHeight = 6 * metrics.stroke + 5 * metrics.gapY;
  const svgWidth = barWidth + (showChangingDot ? metrics.dotOffset + metrics.dotR * 2 : 0);

  // Pad to 6 slots bottom-to-top (index 0 = bottom line, index 5 = top line)
  const slots: Array<YaoValue | null> = Array.from({ length: 6 }, (_, i) => lines[i] ?? null);

  return (
    <svg
      width={svgWidth}
      height={totalHeight}
      viewBox={`0 0 ${svgWidth} ${totalHeight}`}
      fill="none"
      role="img"
      aria-label={t.a11y.hexagramLines}
      className={className}
    >
      {slots.map((value, bottomIndex) => {
        // Render top-to-bottom vertically: bottomIndex 5 at y=0, bottomIndex 0 at bottom
        const visualRow = 5 - bottomIndex;
        const y = visualRow * rowPitch;
        const centerY = y + metrics.stroke / 2;

        if (value === null) {
          if (!showEmptyGuides) return null;
          return (
            <line
              key={`guide-${bottomIndex}`}
              x1={0}
              y1={centerY}
              x2={barWidth}
              y2={centerY}
              stroke="var(--ink-3)"
              strokeWidth={1}
              strokeDasharray="3 4"
              opacity={0.45}
              shapeRendering="crispEdges"
            />
          );
        }

        const isYang = value === 7 || value === 9;
        const isChanging = value === 6 || value === 9;

        if (!animated) {
          return (
            <g key={`line-${bottomIndex}-${value}`}>
              {isYang ? (
                <rect
                  x={0}
                  y={y}
                  width={barWidth}
                  height={metrics.stroke}
                  fill="var(--ink)"
                  fillOpacity={0.96}
                  shapeRendering="crispEdges"
                />
              ) : (
                <>
                  <rect
                    x={0}
                    y={y}
                    width={segmentWidth}
                    height={metrics.stroke}
                    fill="var(--ink)"
                    fillOpacity={0.96}
                    shapeRendering="crispEdges"
                  />
                  <rect
                    x={rightStart}
                    y={y}
                    width={segmentWidth}
                    height={metrics.stroke}
                    fill="var(--ink)"
                    fillOpacity={0.96}
                    shapeRendering="crispEdges"
                  />
                </>
              )}

              {showChangingDot && isChanging && (
                <circle
                  cx={barWidth + metrics.dotOffset}
                  cy={centerY}
                  r={metrics.dotR}
                  fill="var(--cinnabar)"
                />
              )}
            </g>
          );
        }

        return (
          <g key={`line-${bottomIndex}-${value}`}>
            {isYang ? (
              <motion.rect
                x={0}
                y={y}
                width={barWidth}
                height={metrics.stroke}
                fill="var(--ink)"
                fillOpacity={0.96}
                shapeRendering="crispEdges"
                style={{ transformOrigin: 'left center', transformBox: 'fill-box' }}
                initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0.6 }}
                animate={reducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0.25 : 0.48, ease: EASE_QUINT }}
              />
            ) : (
              <>
                <motion.rect
                  x={0}
                  y={y}
                  width={segmentWidth}
                  height={metrics.stroke}
                  fill="var(--ink)"
                  fillOpacity={0.96}
                  shapeRendering="crispEdges"
                  style={{ transformOrigin: 'left center', transformBox: 'fill-box' }}
                  initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0.6 }}
                  animate={reducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0.25 : 0.24, ease: EASE_QUINT }}
                />
                <motion.rect
                  x={rightStart}
                  y={y}
                  width={segmentWidth}
                  height={metrics.stroke}
                  fill="var(--ink)"
                  fillOpacity={0.96}
                  shapeRendering="crispEdges"
                  style={{ transformOrigin: 'left center', transformBox: 'fill-box' }}
                  initial={reducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0.6 }}
                  animate={reducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
                  transition={{
                    duration: reducedMotion ? 0.25 : 0.24,
                    delay: reducedMotion ? 0 : 0.22,
                    ease: EASE_QUINT,
                  }}
                />
              </>
            )}

            {showChangingDot && isChanging && (
              <motion.circle
                cx={barWidth + metrics.dotOffset}
                cy={centerY}
                r={metrics.dotR}
                fill="var(--cinnabar)"
                style={{ transformOrigin: `${barWidth + metrics.dotOffset}px ${centerY}px` }}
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
