import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees} from '../components/Scenery';
import {fairy, fairyFonts} from '../palette';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';
import {storyTitle} from '../script';

export const TitleCard = (_props: SceneProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = spring({frame, fps, config: {damping: 16, mass: 0.9, stiffness: 90}});
  const subEnter = interpolate(frame, [16, 38], [0, 1], {...clamp});
  const titleScale = interpolate(enter, [0, 1], [0.9, 1]);
  const titleY = interpolate(enter, [0, 1], [26, 0]);

  return (
    <AbsoluteFill>
      <SvgCanvas>
        <FairyDefs />
        <Sky />
        <Moon x={1500} y={210} r={78} />
        <MidTrees skip={[[360, 1560]]} />
        <Ground />
        <Leaf x={250} y={700} scale={1.15} rotation={-24} sway={1.8} phase={0.4} />
        <Leaf x={1700} y={640} scale={0.95} rotation={26} sway={1.8} phase={2} flip />
        <Firefly
          x={960}
          y={292}
          scale={2.05}
          glow={1.12}
          mood="happy"
          wingOpen={1}
          bob={11}
          bobSpeed={0.085}
          flutter={1}
          phase={0.3}
        />
      </SvgCanvas>

      <AbsoluteFill style={{alignItems: 'center', pointerEvents: 'none'}}>
        <div
          style={{
            position: 'absolute',
            top: 548,
            width: '100%',
            textAlign: 'center',
            opacity: enter,
            transform: `translateY(${titleY}px) scale(${titleScale})`,
            fontFamily: fairyFonts.story,
            fontWeight: 700,
            fontSize: 132,
            lineHeight: 1,
            letterSpacing: '-0.01em',
            color: fairy.cream,
            textShadow: '0 6px 0 rgba(6, 16, 31, 0.55), 0 0 42px rgba(255, 215, 94, 0.45)',
          }}
        >
          <span
            style={{
              backgroundImage: 'linear-gradient(180deg, #fff6c2 15%, #ffd75e 90%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 6px 0 rgba(6, 16, 31, 0.55))',
            }}
          >
            {storyTitle.title}
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 760,
            width: '100%',
            textAlign: 'center',
            opacity: subEnter,
            transform: `translateY(${(1 - subEnter) * 14}px)`,
            fontFamily: fairyFonts.story,
            fontSize: 48,
            fontWeight: 600,
            letterSpacing: '0.01em',
            color: fairy.creamDim,
            textShadow: '0 3px 12px rgba(4, 12, 24, 0.8)',
          }}
        >
          {storyTitle.subtitle}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 846,
            width: 360,
            height: 5,
            borderRadius: 999,
            background: `linear-gradient(90deg, rgba(255,215,94,0) 0%, ${fairy.glow} 50%, rgba(255,215,94,0) 100%)`,
            opacity: subEnter * 0.85,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
