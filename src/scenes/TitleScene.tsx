import {useCurrentFrame} from 'remotion';
import {copy} from '../copy';
import {Reveal} from '../components/Reveal';
import {SceneLayout} from '../components/SceneLayout';
import {colors, fonts, radii} from '../theme';

export const TitleScene = () => {
  const frame = useCurrentFrame();
  const cursorVisible = Math.floor(frame / 15) % 2 === 0;

  return (
    <SceneLayout kicker={copy.title.kicker} accent={colors.mint}>
      <div style={{position: 'relative', maxWidth: 1050}}>
        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: 20,
            top: -110,
            fontFamily: fonts.mono,
            fontSize: 240,
            fontWeight: 700,
            letterSpacing: '-0.08em',
            lineHeight: 1,
            color: 'rgba(244, 241, 232, 0.035)',
            userSelect: 'none',
          }}
        >
          {'</>'}
        </div>

        <Reveal delay={2} distance={26}>
          <div
            style={{
              fontSize: 80,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: '-0.045em',
            }}
          >
            {copy.title.headlineTop}
          </div>
        </Reveal>

        <Reveal delay={10} distance={30}>
          <div style={{display: 'flex', alignItems: 'baseline', marginTop: 2}}>
            <span
              style={{
                fontSize: 80,
                fontWeight: 800,
                lineHeight: 1.06,
                letterSpacing: '-0.045em',
                paddingBottom: 8,
                backgroundImage: `linear-gradient(100deg, ${colors.ink} 0%, ${colors.mint} 50%, ${colors.amber} 100%)`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {copy.title.headlineAccent}
            </span>
            <span
              style={{
                display: 'inline-block',
                width: 12,
                height: 60,
                marginLeft: 14,
                borderRadius: 3,
                background: colors.mint,
                opacity: cursorVisible ? 1 : 0,
                boxShadow: '0 0 24px rgba(94, 234, 212, 0.55)',
              }}
            />
          </div>
        </Reveal>

        <Reveal delay={20} distance={16}>
          <div
            style={{
              height: 3,
              width: 148,
              marginTop: 18,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${colors.mint}, ${colors.amber})`,
              boxShadow: '0 0 18px rgba(94, 234, 212, 0.35)',
            }}
          />
        </Reveal>

        <Reveal delay={26} distance={18}>
          <p
            style={{
              margin: '24px 0 0',
              maxWidth: 760,
              fontSize: 25,
              lineHeight: 1.5,
              color: colors.muted,
            }}
          >
            {copy.title.subline}
          </p>
        </Reveal>

        <Reveal delay={36} distance={14}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              marginTop: 32,
            }}
          >
            {copy.title.badges.map((badge, index) => (
              <div
                key={badge}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 15px',
                  borderRadius: radii.pill,
                  border: `1px solid ${colors.line}`,
                  background: 'rgba(255, 255, 255, 0.04)',
                  fontFamily: fonts.mono,
                  fontSize: 13,
                  letterSpacing: '0.04em',
                  color: index === 0 ? colors.ink : colors.muted,
                }}
              >
                {index === 0 ? (
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: colors.mint,
                    }}
                  />
                ) : null}
                {badge}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </SceneLayout>
  );
};
