import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {TRANSITION_FRAMES} from '../timeline';

type SceneTransitionProps = {
  children: ReactNode;
  index: number;
};

/**
 * Crossfade between scenes. Sequences overlap by TRANSITION_FRAMES, so the
 * incoming scene fades in over the previous one while it is still opaque.
 */
export const SceneTransition = ({children, index}: SceneTransitionProps) => {
  const frame = useCurrentFrame();

  if (index === 0) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const options = {
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
    easing: Easing.out(Easing.cubic),
  };

  const opacity = interpolate(
    frame,
    [0, TRANSITION_FRAMES],
    [0, 1],
    options,
  );
  const translateY = interpolate(
    frame,
    [0, TRANSITION_FRAMES],
    [22, 0],
    options,
  );

  return (
    <AbsoluteFill
      style={{opacity, transform: `translate3d(0, ${translateY}px, 0)`}}
    >
      {children}
    </AbsoluteFill>
  );
};
