import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {copy} from '../copy';
import {Reveal} from '../components/Reveal';
import {SceneLayout} from '../components/SceneLayout';
import {colors, fonts, radii} from '../theme';

type BarVariant = 'classic' | 'coded';

const barFill: Record<BarVariant, string> = {
  classic: 'rgba(244, 241, 232, 0.38)',
  coded: `linear-gradient(90deg, ${colors.mint}, ${colors.amber})`,
};

const AnimatedBar = ({
  value,
  max,
  delay,
  variant,
}: {
  value: number;
  max: number;
  delay: number;
  variant: BarVariant;
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const localFrame = Math.max(0, frame - delay);

  const progress = spring({
    frame: localFrame,
    fps,
    config: {damping: 200, mass: 0.9, stiffness: 100},
    durationInFrames: 30,
  });

  const isCoded = variant === 'coded';
  const width = (value / max) * 100 * progress;
  const count = Math.round(value * progress);

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
      <div
        style={{
          flex: 1,
          height: 10,
          borderRadius: 999,
          overflow: 'hidden',
          background: 'rgba(255, 255, 255, 0.065)',
        }}
      >
        <div
          style={{
            width: `${width}%`,
            height: '100%',
            borderRadius: 999,
            background: barFill[variant],
            boxShadow: isCoded
              ? '0 0 16px rgba(251, 191, 36, 0.3)'
              : 'none',
          }}
        />
      </div>
      <div
        style={{
          width: 88,
          textAlign: 'right',
          fontFamily: fonts.mono,
          fontSize: 12.5,
          fontVariantNumeric: 'tabular-nums',
          color: isCoded ? colors.ink : colors.muted,
          opacity: frame < delay ? 0 : 1,
        }}
      >
        {count} {count === 1 ? 'βήμα' : 'βήματα'}
      </div>
    </div>
  );
};

const LegendItem = ({
  variant,
  label,
}: {
  variant: BarVariant;
  label: string;
}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 8}}>
    <span
      style={{
        width: 22,
        height: 6,
        borderRadius: 999,
        background: barFill[variant],
      }}
    />
    {label}
  </span>
);

export const ChartScene = () => {
  const maxValue = Math.max(
    ...copy.chart.bars.map((bar) => Math.max(bar.classic, bar.coded)),
    1,
  );

  return (
    <SceneLayout kicker={copy.chart.kicker} accent={colors.amber}>
      <Reveal delay={2} distance={20}>
        <h2
          style={{
            margin: 0,
            fontSize: 42,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
          }}
        >
          {copy.chart.headline}
        </h2>
      </Reveal>

      <Reveal delay={8} distance={14}>
        <p
          style={{
            margin: '12px 0 0',
            maxWidth: 1000,
            fontSize: 19,
            lineHeight: 1.5,
            color: colors.muted,
          }}
        >
          {copy.chart.body}
        </p>
      </Reveal>

      <Reveal
        delay={14}
        distance={24}
        scaleFrom={0.985}
        style={{marginTop: 24}}
      >
        <div
          style={{
            padding: '24px 28px 20px',
            borderRadius: radii.card,
            border: `1px solid ${colors.line}`,
            background: 'rgba(11, 19, 36, 0.72)',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.28)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: colors.ink,
              }}
            >
              {copy.chart.chartTitle}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                whiteSpace: 'nowrap',
                fontSize: 13,
                color: colors.muted,
              }}
            >
              <LegendItem
                variant="classic"
                label={copy.chart.legend.classic}
              />
              <LegendItem variant="coded" label={copy.chart.legend.coded} />
            </div>
          </div>

          <div style={{display: 'flex', flexDirection: 'column'}}>
            {copy.chart.bars.map((bar, index) => {
              const baseDelay = 22 + index * 12;
              return (
                <div
                  key={bar.label}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '236px 1fr',
                    columnGap: 20,
                    alignItems: 'center',
                    padding: '11px 0',
                    borderTop:
                      index === 0
                        ? 'none'
                        : '1px solid rgba(244, 241, 232, 0.07)',
                  }}
                >
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: colors.ink,
                    }}
                  >
                    {bar.label}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <AnimatedBar
                      value={bar.classic}
                      max={maxValue}
                      delay={baseDelay}
                      variant="classic"
                    />
                    <AnimatedBar
                      value={bar.coded}
                      max={maxValue}
                      delay={baseDelay + 5}
                      variant="coded"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid rgba(244, 241, 232, 0.07)',
              fontFamily: fonts.mono,
              fontSize: 12,
              letterSpacing: '0.02em',
              color: 'rgba(152, 163, 184, 0.85)',
            }}
          >
            {copy.chart.chartNote}
          </div>
        </div>
      </Reveal>
    </SceneLayout>
  );
};
