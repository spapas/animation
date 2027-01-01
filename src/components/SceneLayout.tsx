import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {fonts} from '../theme';
import {Reveal} from './Reveal';

type SceneLayoutProps = {
  kicker: string;
  accent: string;
  children: ReactNode;
};

/**
 * Shared frame for every scene: a chapter kicker at the top and a
 * vertically centered content area with consistent safe margins.
 */
export const SceneLayout = ({kicker, accent, children}: SceneLayoutProps) => {
  return (
    <AbsoluteFill
      style={{
        padding: '86px 84px 78px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Reveal distance={10}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <span
            style={{
              width: 28,
              height: 2,
              borderRadius: 2,
              background: accent,
            }}
          />
          <span
            style={{
              fontFamily: fonts.mono,
              fontSize: 12.5,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: accent,
            }}
          >
            {kicker}
          </span>
        </div>
      </Reveal>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
