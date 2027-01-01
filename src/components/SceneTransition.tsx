import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {TRANSITION_FRAMES} from '../timeline';

type SceneTransitionProps = {
  children: ReactNode;
  index: number;
  durationInFrames: number;
  isLast: boolean;
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/**
 * Entrance/exit animation for each scene. Neighbouring sequences overlap by
 * TRANSITION_FRAMES (see timeline.ts). The outgoing scene fades out during
 * the first half of that overlap and the incoming scene fades in during the
 * second half, so text never sits on top of text — it dips through the
 * background and comes back in.
 */
export const SceneTransition = ({
  children,
  index,
  durationInFrames,
  isLast,
}: SceneTransitionProps) => {
  const frame = useCurrentFrame();
  const T = TRANSITION_FRAMES;
  const half = T / 2;

  const fadeIn =
    index === 0
      ? 1
      : interpolate(frame, [half, T], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  const fadeOut = isLast
    ? 1
    : interpolate(frame, [durationInFrames - T, durationInFrames - half], [1, 0], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });

  const enterY =
    index === 0
      ? 0
      : interpolate(frame, [half, T], [16, 0], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  const exitY = isLast
    ? 0
    : interpolate(frame, [durationInFrames - T, durationInFrames - half], [0, -12], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn * fadeOut,
        transform: `translate3d(0, ${enterY + exitY}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
