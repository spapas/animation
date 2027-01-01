import type {CSSProperties, ReactNode} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

type RevealProps = {
  children: ReactNode;
  delay?: number;
  distance?: number;
  scaleFrom?: number;
  style?: CSSProperties;
};

/**
 * Reusable entrance animation: a soft spring fade + rise.
 * `delay` is measured in frames from the start of the current sequence.
 */
export const Reveal = ({
  children,
  delay = 0,
  distance = 24,
  scaleFrom = 1,
  style,
}: RevealProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const localFrame = frame - delay;

  const progress =
    localFrame <= 0
      ? 0
      : spring({
          frame: localFrame,
          fps,
          config: {damping: 200, mass: 0.9, stiffness: 110},
          durationInFrames: 24,
        });

  const clamp = {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
  };

  const opacity =
    localFrame <= 0 ? 0 : interpolate(progress, [0, 0.4], [0, 1], clamp);
  const translateY = interpolate(progress, [0, 1], [distance, 0], clamp);
  const scale = interpolate(progress, [0, 1], [scaleFrom, 1], clamp);

  return (
    <div
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
