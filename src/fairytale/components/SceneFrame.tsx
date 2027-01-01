import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {FAIRY_TRANSITION} from '../script';

export type CameraMove = {
  fromScale: number;
  toScale: number;
  fromX: number;
  toX: number;
  fromY: number;
  toY: number;
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

type SceneFrameProps = {
  children: ReactNode;
  durationInFrames: number;
  index: number;
  isLast: boolean;
  camera: CameraMove;
};

/**
 * Per-scene wrapper: dip-to-sky crossfade (like the Explainer's
 * SceneTransition) plus a slow Ken Burns camera move on the illustration.
 */
export const SceneFrame = ({
  children,
  durationInFrames,
  index,
  isLast,
  camera,
}: SceneFrameProps) => {
  const frame = useCurrentFrame();
  const T = FAIRY_TRANSITION;
  const half = T / 2;

  const fadeIn =
    index === 0
      ? 1
      : interpolate(frame, [half, T], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  const fadeOut = isLast
    ? interpolate(frame, [durationInFrames - 16, durationInFrames - 1], [1, 0], clamp)
    : interpolate(frame, [durationInFrames - T, durationInFrames - half], [1, 0], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], clamp);
  const eased = Easing.inOut(Easing.sin)(progress);

  const scale = interpolate(eased, [0, 1], [camera.fromScale, camera.toScale]);
  const tx = interpolate(eased, [0, 1], [camera.fromX, camera.toX]);
  const ty = interpolate(eased, [0, 1], [camera.fromY, camera.toY]);

  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: '960px 540px',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
