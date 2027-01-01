import type {ReactNode} from 'react';

export const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export type SceneProps = {
  durationInFrames: number;
};

export const SvgCanvas = ({children}: {children: ReactNode}) => {
  return (
    <svg
      viewBox="0 0 1920 1080"
      width={1920}
      height={1080}
      style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden'}}
    >
      {children}
    </svg>
  );
};
