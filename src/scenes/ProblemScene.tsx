import {Fragment} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {copy} from '../copy';
import {Reveal} from '../components/Reveal';
import {SceneLayout} from '../components/SceneLayout';
import {colors, fonts, radii} from '../theme';

const Connector = ({delay}: {delay: number}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        opacity: progress,
      }}
    >
      <div
        style={{
          flex: 1,
          height: 1,
          background: `linear-gradient(90deg, rgba(251, 113, 133, 0.25), ${colors.coral})`,
          transformOrigin: 'left center',
          transform: `scaleX(${progress})`,
        }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          marginLeft: -1,
          borderTop: '5px solid transparent',
          borderBottom: '5px solid transparent',
          borderLeft: `7px solid ${colors.coral}`,
        }}
      />
    </div>
  );
};

export const ProblemScene = () => {
  return (
    <SceneLayout kicker={copy.problem.kicker} accent={colors.coral}>
      <Reveal delay={2} distance={22}>
        <h2
          style={{
            margin: 0,
            fontSize: 50,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.035em',
          }}
        >
          {copy.problem.headline}
        </h2>
      </Reveal>

      <Reveal delay={8} distance={18}>
        <p
          style={{
            margin: '16px 0 0',
            maxWidth: 980,
            fontSize: 20,
            lineHeight: 1.55,
            color: colors.muted,
          }}
        >
          {copy.problem.body}
        </p>
      </Reveal>

      <div style={{display: 'flex', alignItems: 'stretch', marginTop: 34}}>
        {copy.problem.steps.map((step, index) => (
          <Fragment key={step.label}>
            {index > 0 ? <Connector delay={16 + index * 8} /> : null}
            <Reveal
              delay={12 + index * 8}
              distance={24}
              style={{flex: 1, display: 'flex'}}
            >
              <div
                style={{
                  flex: 1,
                  minHeight: 182,
                  boxSizing: 'border-box',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '22px 24px',
                  borderRadius: radii.card,
                  border: `1px solid ${colors.line}`,
                  background:
                    'linear-gradient(155deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.02))',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 24,
                    right: 24,
                    height: 2,
                    background: `linear-gradient(90deg, ${colors.coral}, transparent)`,
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: 12.5,
                      letterSpacing: '0.14em',
                      color: colors.coral,
                    }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    style={{
                      width: 25,
                      height: 25,
                      borderRadius: '50%',
                      border: '1px solid rgba(251, 113, 133, 0.4)',
                      color: colors.coral,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </span>
                </div>
                <div>
                  <div
                    style={{
                      marginBottom: 8,
                      fontSize: 22,
                      fontWeight: 700,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {step.label}
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      lineHeight: 1.45,
                      color: colors.muted,
                    }}
                  >
                    {step.detail}
                  </div>
                </div>
              </div>
            </Reveal>
          </Fragment>
        ))}
      </div>

      <Reveal delay={42} distance={12}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginTop: 24,
            fontSize: 15.5,
            color: colors.muted,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: colors.coral,
              boxShadow: '0 0 12px rgba(251, 113, 133, 0.5)',
            }}
          />
          {copy.problem.footer}
        </div>
      </Reveal>
    </SceneLayout>
  );
};
