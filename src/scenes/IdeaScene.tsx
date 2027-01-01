import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {copy, type CodeTone} from '../copy';
import {Reveal} from '../components/Reveal';
import {SceneLayout} from '../components/SceneLayout';
import {colors, fonts, radii} from '../theme';

const toneColor: Record<CodeTone, string> = {
  ink: colors.ink,
  muted: colors.muted,
  mint: colors.mint,
  amber: colors.amber,
  lilac: colors.lilac,
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const IdeaScene = () => {
  const frame = useCurrentFrame();
  const cursorOn = Math.floor(frame / 12) % 2 === 0;
  const statusProgress = interpolate(frame, [58, 72], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const lastLineIndex = copy.idea.code.length - 1;

  return (
    <SceneLayout kicker={copy.idea.kicker} accent={colors.lilac}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '460px 1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div>
          <Reveal delay={2} distance={22}>
            <h2
              style={{
                margin: 0,
                fontSize: 50,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: '-0.035em',
              }}
            >
              {copy.idea.headline}
            </h2>
          </Reveal>

          <Reveal delay={8} distance={16}>
            <p
              style={{
                margin: '18px 0 0',
                fontSize: 19.5,
                lineHeight: 1.55,
                color: colors.muted,
              }}
            >
              {copy.idea.body}
            </p>
          </Reveal>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              marginTop: 26,
            }}
          >
            {copy.idea.points.map((point, index) => (
              <Reveal key={point} delay={24 + index * 6} distance={12}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: 16,
                    color: colors.ink,
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      flexShrink: 0,
                      borderRadius: 7,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(167, 139, 250, 0.16)',
                      color: colors.lilac,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    ✓
                  </span>
                  {point}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={8} distance={28} scaleFrom={0.97}>
          <div
            style={{
              overflow: 'hidden',
              borderRadius: radii.card,
              border: `1px solid ${colors.line}`,
              background: 'rgba(11, 19, 36, 0.88)',
              boxShadow: '0 30px 80px rgba(0, 0, 0, 0.35)',
              fontFamily: fonts.mono,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '15px 20px',
                borderBottom: `1px solid ${colors.line}`,
                background: 'rgba(255, 255, 255, 0.025)',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: colors.coral,
                }}
              />
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: colors.amber,
                }}
              />
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: colors.mint,
                }}
              />
              <span
                style={{
                  marginLeft: 10,
                  fontSize: 12.5,
                  color: colors.muted,
                }}
              >
                {copy.idea.codeFile}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                padding: '22px 24px',
              }}
            >
              {copy.idea.code.map((line, index) => {
                const lineStart = 18 + index * 5;
                const progress = interpolate(
                  frame,
                  [lineStart, lineStart + 10],
                  [0, 1],
                  {...clamp, easing: Easing.out(Easing.cubic)},
                );
                const translateX = interpolate(
                  progress,
                  [0, 1],
                  [-10, 0],
                  clamp,
                );
                const indent = line.indent ?? 0;

                return (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      minHeight: 26,
                      opacity: progress,
                      transform: `translateX(${translateX}px)`,
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        textAlign: 'right',
                        fontSize: 12,
                        color: 'rgba(244, 241, 232, 0.22)',
                        userSelect: 'none',
                      }}
                    >
                      {index + 1}
                    </span>
                    <span
                      style={{
                        marginLeft: indent * 18,
                        fontSize: 16.5,
                        lineHeight: 1.55,
                        whiteSpace: 'pre',
                        color: colors.ink,
                      }}
                    >
                      {line.tokens.map((token, tokenIndex) => (
                        <span
                          key={tokenIndex}
                          style={{color: toneColor[token.tone]}}
                        >
                          {token.text}
                        </span>
                      ))}
                      {index === lastLineIndex ? (
                        <span
                          style={{
                            display: 'inline-block',
                            width: 8,
                            height: 17,
                            marginLeft: 4,
                            verticalAlign: '-3px',
                            background: colors.mint,
                            opacity: cursorOn ? 1 : 0,
                          }}
                        />
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '13px 22px',
                borderTop: `1px solid ${colors.line}`,
                background: 'rgba(255, 255, 255, 0.02)',
                fontSize: 12.5,
                color: colors.muted,
              }}
            >
              <span>{copy.idea.statusLeft}</span>
              <span
                style={{
                  color: colors.mint,
                  opacity: statusProgress,
                  transform: `translateX(${interpolate(
                    statusProgress,
                    [0, 1],
                    [8, 0],
                    clamp,
                  )}px)`,
                }}
              >
                {copy.idea.statusRight}
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </SceneLayout>
  );
};
