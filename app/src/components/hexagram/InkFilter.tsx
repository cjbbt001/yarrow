export interface InkFilterProps {
  settledId: string;
  wetId: string;
  width: number;
  height: number;
}

export function InkFilter({ settledId, wetId, width, height }: InkFilterProps) {
  return (
    <defs>
      <filter
        id={settledId}
        filterUnits="userSpaceOnUse"
        x={-16}
        y={-16}
        width={width + 32}
        height={height + 32}
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.05 0.14"
          numOctaves="2"
          seed="7"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="2"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>

      <filter
        id={wetId}
        filterUnits="userSpaceOnUse"
        x={-16}
        y={-16}
        width={width + 32}
        height={height + 32}
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.05 0.14"
          numOctaves="2"
          seed="7"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="5"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  );
}
