import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees} from '../components/Scenery';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

const SPARKLES = [
  {x: -260, y: -150, s: 18, d: 0},
  {x: 250, y: -175, s: 14, d: 6},
  {x: -300, y: 40, s: 12, d: 10},
  {x: 300, y: 20, s: 20, d: 3},
  {x: -180, y: -260, s: 12, d: 14},
  {x: 170, y: -270, s: 16, d: 9},
  {x: -330, y: -70, s: 9, d: 17},
  {x: 340, y: -90, s: 10, d: 12},
];

/** Scene 5: a deep breath, and he opens his wings. */
export const BraveScene = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const openAt = Math.round(durationInFrames * 0.36);
  const wingOpen = spring({
    frame: frame - openAt,
    fps,
    config: {damping: 11, mass: 0.7, stiffness: 95},
    durationInFrames: Math.round(durationInFrames * 0.5),
  });
  const glow = interpolate(frame, [0, openAt, durationInFrames - 8], [0.34, 0.42, 1.28], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const breathe = interpolate(
    frame,
    [0, openAt * 0.55, openAt, openAt + 18],
    [1, 1.09, 1.02, 1],
    {...clamp, easing: Easing.inOut(Easing.sin)},
  );
  const mood = frame >= openAt ? 'determined' : 'worried';
  const ringP = interpolate(frame, [openAt, openAt + 34], [0, 1], clamp);
  const ringR = 90 + ringP * 300;
  const ringO = (1 - ringP) * 0.55;

  const FIREFLY_Y = 452;
  const sparkleIn = interpolate(frame, [openAt + 8, durationInFrames - 10], [0, 1], clamp);

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={1460} y={245} r={118} />
      <MidTrees skip={[[240, 1680]]} />
      <Ground />
      {/* broad leaf as a stage */}
      <Leaf x={820} y={735} scale={2.35} rotation={93} sway={0.6} phase={0.4} />
      <Leaf x={1620} y={760} scale={1.5} rotation={-48} sway={1.2} phase={1.4} flip />

      {/* expanding halo ring as the glow catches */}
      {ringP > 0 && ringP < 1 ? (
        <circle
          cx={960}
          cy={FIREFLY_Y}
          r={ringR}
          fill="none"
          stroke="#ffe38a"
          strokeWidth={14}
          opacity={ringO}
        />
      ) : null}

      {SPARKLES.map((sp, i) => {
        const tw = 0.5 + 0.5 * Math.sin(frame * 0.22 + i * 1.3);
        const px = 960 + sp.x * 0.8;
        const py = FIREFLY_Y + sp.y * 0.72;
        return (
          <g key={i} transform={`translate(${px} ${py})`} opacity={sparkleIn * tw * 0.9}>
            <path
              d={`M 0,${-sp.s} Q ${sp.s * 0.2},${-sp.s * 0.2} ${sp.s},0 Q ${sp.s * 0.2},${sp.s * 0.2} 0,${sp.s} Q ${-sp.s * 0.2},${sp.s * 0.2} ${-sp.s},0 Q ${-sp.s * 0.2},${-sp.s * 0.2} 0,${-sp.s} Z`}
              fill="#ffec9e"
            />
          </g>
        );
      })}

      <g transform={`translate(960 ${FIREFLY_Y}) scale(1 ${breathe}) translate(-960 ${-FIREFLY_Y})`}>
        <Firefly
          x={960}
          y={FIREFLY_Y}
          scale={2.65}
          facing={1}
          glow={glow}
          wingOpen={Math.min(1, wingOpen)}
          mood={mood}
          bob={5}
          bobSpeed={0.11}
          flutter={0.55 + 0.6 * Math.min(1, wingOpen)}
          phase={0.4}
          breatheAmp={0.045}
          look={0}
        />
      </g>
    </SvgCanvas>
  );
};
