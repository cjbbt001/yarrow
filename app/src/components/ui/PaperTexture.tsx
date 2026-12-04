export function PaperTexture() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.035]"
      style={{ mixBlendMode: 'multiply' }}
    >
      <filter id="yarrow-paper-noise">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#yarrow-paper-noise)" />
    </svg>
  );
}
