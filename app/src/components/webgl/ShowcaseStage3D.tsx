import { useState } from 'react';
import { HexagramGlyph } from '../hexagram';
import type { CoinFace, YaoValue } from '../../types';
import { BronzeCoinsStage } from './BronzeCoinsStage';
import { InkWashCanvas } from './InkWashCanvas';

const SHOWCASE_LINES: YaoValue[] = [9, 8, 9, 7, 7, 8];
// Reading bottom-to-top for 49 Ge (101110) with Line 3 moving -> [7, 8, 9, 7, 7, 8]
const GE_49_LINES: YaoValue[] = [7, 8, 9, 7, 7, 8];
void SHOWCASE_LINES;

export interface ShowcaseStage3DProps {
  captionText: string;
  reducedMotion?: boolean;
}

/** Interactive Rauno-inspired desktop Silk showcase stage combining WebGL ink wash, 49 Ge glyph, and 3D bronze coins. */
export function ShowcaseStage3D({
  captionText,
  reducedMotion = false,
}: ShowcaseStage3DProps) {
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });
  const [throwId, setThrowId] = useState(0);
  const [faces, setFaces] = useState<[CoinFace, CoinFace, CoinFace]>([
    'reverse',
    'inscribed',
    'reverse',
  ]);

  const handleFlipPreview = () => {
    setFaces((prev) =>
      prev.map((f, idx) =>
        idx === throwId % 3 ? (f === 'inscribed' ? 'reverse' : 'inscribed') : f,
      ) as [CoinFace, CoinFace, CoinFace],
    );
    setThrowId((id) => id + 1);
  };

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPointer({
          x: Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(rect.width, 1))),
          y: Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / Math.max(rect.height, 1))),
        });
      }}
      onPointerLeave={() => setPointer({ x: 0.5, y: 0.5 })}
      onClick={handleFlipPreview}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleFlipPreview();
        }
      }}
      aria-label={captionText}
      className="surface-silk relative flex h-full min-h-[540px] w-full cursor-pointer select-none flex-col items-center justify-between overflow-hidden rounded-[4px] border border-line p-8 lg:min-h-[680px]"
    >
      <div className="pointer-events-none absolute inset-0">
        <InkWashCanvas
          intensity={0.95}
          pulse={throwId > 0 ? 0.55 : 0.15}
          pointer={pointer}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="relative z-10 mt-10 flex flex-col items-center">
        <HexagramGlyph
          lines={GE_49_LINES}
          size="lg"
          animated={!reducedMotion}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="relative z-10 h-[250px] w-full max-w-[440px]">
        <BronzeCoinsStage
          phase={throwId === 0 ? 'idle' : 'tossing'}
          holdProgress={0}
          holdArmed={false}
          faces={faces}
          throwId={throwId}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="relative z-10 inline-flex items-center gap-2.5 rounded-pill border border-line bg-paper px-4 py-2 shadow-[0_2px_12px_rgba(20,20,19,0.04)]">
        <span className="h-1.5 w-1.5 rounded-full bg-cinnabar" />
        <span className="text-xs font-medium tracking-[0.02em] text-ink">
          {captionText}
        </span>
      </div>
    </div>
  );
}
