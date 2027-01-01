import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {colors} from '../theme';

/** Persistent, asset-free background: drifting glows, grid and vignette. */
export const Backdrop = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 75) * 2.5;

  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: -120,
          background: `radial-gradient(circle at ${78 + drift}% ${14 + drift * 0.5}%, rgba(94, 234, 212, 0.17) 0%, rgba(94, 234, 212, 0) 38%), radial-gradient(circle at ${8 - drift}% ${88 - drift * 0.4}%, rgba(251, 113, 133, 0.12) 0%, rgba(251, 113, 133, 0) 40%), radial-gradient(circle at 50% 45%, rgba(99, 102, 241, 0.1) 0%, rgba(99, 102, 241, 0) 55%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(244, 241, 232, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(244, 241, 232, 0.055) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          opacity: 0.4,
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 12%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 12%, transparent 78%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(2, 5, 12, 0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
