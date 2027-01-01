import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {copy} from '../copy';
import {colors, fonts} from '../theme';
import {TOTAL_DURATION_IN_FRAMES, formatTimecode} from '../timeline';

/** Persistent top bar and bottom progress line, drawn above all scenes. */
export const Chrome = () => {
  const frame = useCurrentFrame();
  const progress = Math.min(
    1,
    Math.max(0, frame / Math.max(1, TOTAL_DURATION_IN_FRAMES - 1)),
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 84,
          right: 84,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: fonts.mono,
          fontSize: 11.5,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'rgba(244, 241, 232, 0.52)',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: colors.mint,
              boxShadow: `0 0 16px ${colors.mint}`,
            }}
          />
          <span>{copy.brand}</span>
        </div>
        <div style={{fontVariantNumeric: 'tabular-nums'}}>
          {formatTimecode(frame)}{' '}
          <span style={{opacity: 0.45}}>
            / {formatTimecode(TOTAL_DURATION_IN_FRAMES)}
          </span>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          background: 'rgba(255, 255, 255, 0.06)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${colors.mint}, ${colors.amber})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
