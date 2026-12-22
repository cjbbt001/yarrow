import { useLayoutEffect, useRef } from 'react';
import { createStudio, type FrameState } from './scene/studio';

interface StageProps extends FrameState {
  onFail: () => void;
}

/** The parent owns gesture state, timing, audio and the already drawn coin faces.
 * Switching to a fallback can never trigger another toss. */
export default function Stage({ phase, faces, round, closeup, startedAt, clock, onFail }: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const studio = useRef<ReturnType<typeof createStudio>>();
  const fail = useRef(onFail);
  useLayoutEffect(() => {
    fail.current = onFail;
  }, [onFail]);

  useLayoutEffect(() => {
    const el = canvas.current!;
    let failed = false;
    const fallback = () => {
      if (!failed) {
        failed = true;
        fail.current();
      }
    };
    el.addEventListener('webglcontextlost', fallback);
    try {
      studio.current = createStudio(el, fallback);
    } catch {
      fallback();
    }
    return () => {
      el.removeEventListener('webglcontextlost', fallback);
      studio.current?.dispose();
      studio.current = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    studio.current?.update({ phase, faces, round, closeup, startedAt, clock });
  }, [phase, faces, round, closeup, startedAt, clock]);

  return (
    <div
      aria-hidden="true"
      style={{ position: 'relative', width: '100%', aspectRatio: '1', pointerEvents: 'none' }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '43% 4% 8% 5%',
          borderRadius: '30% / 38%',
          background: '#47260644',
          filter: 'blur(8px)',
        }}
      />
      <canvas
        ref={canvas}
        style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  );
}
