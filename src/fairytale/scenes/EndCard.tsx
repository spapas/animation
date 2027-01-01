import {interpolate, useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees, SnailHouse} from '../components/Scenery';
import {Snail} from '../components/Snail';
import {fairy, fairyFonts} from '../palette';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';
import {storyEnding} from '../script';

export const EndCard = (_props: SceneProps) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [6, 26], [0, 1], clamp);
  const enterMoral = interpolate(frame, [22, 44], [0, 1], clamp);

  return (
    <>
      <SvgCanvas>
        <FairyDefs />
        <Sky />
        <Moon x={350} y={205} r={76} />
        <MidTrees skip={[[420, 1560]]} />
        <Ground />

        <Leaf x={250} y={790} scale={1.45} rotation={-10} sway={1.4} phase={0.3} />
        <SnailHouse x={1690} y={858} scale={0.64} />
        <Snail x={1430} y={862} scale={0.95} facing={-1} mood="happy" crawl={0.15} look={0.2} />

        <Firefly
          x={960}
          y={196}
          scale={1.4}
          glow={0.95}
          wingOpen={0.55}
          mood="sleepy"
          bob={5}
          bobSpeed={0.08}
          flutter={0.25}
          phase={0.5}
        />
      </SvgCanvas>

      <div
        style={{
          position: 'absolute',
          top: 382,
          width: '100%',
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 18}px)`,
          fontFamily: fairyFonts.story,
          fontWeight: 700,
          fontSize: 152,
          lineHeight: 1,
          letterSpacing: '-0.01em',
          color: fairy.cream,
          textShadow: '0 6px 0 rgba(6, 16, 31, 0.55), 0 0 40px rgba(255, 215, 94, 0.4)',
        }}
      >
        {storyEnding.title}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 560,
          left: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: enterMoral,
          transform: `translateY(${(1 - enterMoral) * 14}px)`,
          gap: 22,
        }}
      >
        <div
          style={{
            width: 300,
            height: 5,
            borderRadius: 999,
            background: `linear-gradient(90deg, rgba(255,215,94,0) 0%, ${fairy.glow} 50%, rgba(255,215,94,0) 100%)`,
          }}
        />
        <div
          style={{
            maxWidth: 1180,
            textAlign: 'center',
            fontFamily: fairyFonts.story,
            fontSize: 50,
            fontWeight: 600,
            lineHeight: 1.34,
            color: fairy.creamDim,
            textShadow: '0 3px 12px rgba(4, 12, 24, 0.85)',
          }}
        >
          {storyEnding.moral}
        </div>
      </div>
    </>
  );
};
