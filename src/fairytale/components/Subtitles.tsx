import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fairy, fairyFonts} from '../palette';
import type {SubtitleCue} from '../script';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

/** Burned-in Greek captions: one cue at a time, soft dark backing. */
export const Subtitles = ({cues}: {cues: SubtitleCue[]}) => {
  const frame = useCurrentFrame();
  const active = cues.find(
    (c) => frame >= c.from && frame < c.from + c.durationInFrames,
  );
  if (!active) {
    return null;
  }
  const local = frame - active.from;
  const fadeIn = interpolate(local, [0, 6], [0, 1], clamp);
  const fadeOut = interpolate(
    local,
    [Math.max(0, active.durationInFrames - 5), active.durationInFrames],
    [1, 0],
    clamp,
  );
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 42,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${(1 - opacity) * 8}px)`,
          maxWidth: 1640,
          backgroundColor: fairy.captionBg,
          border: `2px solid ${fairy.captionBorder}`,
          borderRadius: 26,
          padding: '15px 42px 18px',
          color: fairy.cream,
          fontFamily: fairyFonts.caption,
          fontSize: 52,
          fontWeight: 600,
          lineHeight: 1.24,
          letterSpacing: '0.005em',
          textAlign: 'center',
          textShadow: '0 3px 10px rgba(0, 0, 0, 0.6)',
          boxShadow: '0 12px 34px rgba(0, 0, 0, 0.38)',
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};
