import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {copy} from '../copy';
import {Reveal} from '../components/Reveal';
import {SceneLayout} from '../components/SceneLayout';
import {colors, fonts} from '../theme';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const ClosingScene = () => {
  const frame = useCurrentFrame();
  const command = copy.closing.command;
  const typedCount = Math.floor(
    interpolate(frame, [26, 46], [0, command.length], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const visibleCommand = command.slice(0, typedCount);
  const typingDone = typedCount >= command.length;
  const cursorVisible = Math.floor(frame / 12) % 2 === 0;
  const outputOpacity = interpolate(frame, [48, 60], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <SceneLayout kicker={copy.closing.kicker} accent={colors.mint}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: -110,
            left: '50%',
            width: 780,
            height: 280,
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse at center, rgba(94, 234, 212, 0.13), rgba(94, 234, 212, 0) 68%)',
          }}
        />

        <Reveal delay={2} distance={24} style={{position: 'relative'}}>
          <h2
            style={{
              margin: 0,
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: '-0.045em',
            }}
          >
            {copy.closing.headlineLead}
            <span
              style={{
                backgroundImage: `linear-gradient(100deg, ${colors.mint}, ${colors.amber})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {copy.closing.headlineAccent}
            </span>
          </h2>
        </Reveal>

        <Reveal delay={10} distance={14}>
          <p
            style={{
              margin: '16px 0 0',
              maxWidth: 720,
              fontSize: 22,
              lineHeight: 1.5,
              color: colors.muted,
            }}
          >
            {copy.closing.body}
          </p>
        </Reveal>

        <Reveal
          delay={16}
          distance={20}
          scaleFrom={0.96}
          style={{
            width: '100%',
            marginTop: 28,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              minWidth: 540,
              maxWidth: 720,
              padding: '16px 20px',
              borderRadius: 18,
              border: `1px solid ${colors.line}`,
              background: 'rgba(11, 19, 36, 0.92)',
              boxShadow: '0 24px 70px rgba(0, 0, 0, 0.38)',
            }}
          >
            <span style={{fontFamily: fonts.mono, fontSize: 20, color: colors.mint}}>
              ›_
            </span>
            <span
              style={{
                flex: 1,
                textAlign: 'left',
                whiteSpace: 'pre',
                fontFamily: fonts.mono,
                fontSize: 21,
                color: colors.ink,
              }}
            >
              {visibleCommand}
              <span
                style={{
                  display: 'inline-block',
                  width: 9,
                  height: 20,
                  marginLeft: 3,
                  verticalAlign: '-3px',
                  background: colors.mint,
                  opacity: typingDone && !cursorVisible ? 0 : 1,
                }}
              />
            </span>
            <span
              style={{
                whiteSpace: 'nowrap',
                fontFamily: fonts.mono,
                fontSize: 12.5,
                color: colors.mint,
                opacity: outputOpacity,
              }}
            >
              {copy.closing.output}
            </span>
          </div>
        </Reveal>

        <div
          style={{
            width: '100%',
            marginTop: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            textAlign: 'left',
          }}
        >
          {copy.closing.steps.map((step, index) => (
            <Reveal
              key={step.label}
              delay={24 + index * 6}
              distance={18}
              style={{height: '100%'}}
            >
              <div
                style={{
                  height: '100%',
                  boxSizing: 'border-box',
                  padding: '15px 17px',
                  borderRadius: 16,
                  border: `1px solid ${colors.line}`,
                  background: 'rgba(255, 255, 255, 0.032)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: 11.5,
                      color: colors.mint,
                    }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    style={{
                      width: 20,
                      height: 1,
                      background: 'rgba(94, 234, 212, 0.45)',
                    }}
                  />
                </div>
                <div
                  style={{
                    marginBottom: 5,
                    fontSize: 15.5,
                    fontWeight: 600,
                    color: colors.ink,
                  }}
                >
                  {step.label}
                </div>
                <div
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: 12.5,
                    color: colors.muted,
                  }}
                >
                  {step.detail}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SceneLayout>
  );
};
