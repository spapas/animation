import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees} from '../components/Scenery';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 3: he whispers his worry — "what if someone can't find their way?" */
export const WhisperScene = (_props: SceneProps) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const bubbleIn = spring({frame: frame - 14, fps, config: {damping: 13, mass: 0.7, stiffness: 110}});
  const float = Math.sin(frame * 0.09) * 5;
  const dotsIn = interpolate(frame, [6, 16], [0, 1], clamp);
  const look = Math.sin(frame * 0.14) * 0.6;

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={310} y={190} r={62} />
      <MidTrees skip={[[150, 1880]]} />
      <Ground />
      <Leaf x={1660} y={300} scale={1.05} rotation={-28} sway={2} phase={0.8} flip />

      {/* Firefly peeks from behind the leaf */}
      <Firefly
        x={835}
        y={505}
        scale={2.0}
        facing={1}
        glow={0.4}
        wingOpen={0.1}
        mood="worried"
        bob={1.8}
        bobSpeed={0.22}
        flutter={0.2}
        phase={0.2}
        look={look}
      />
      <Leaf x={545} y={640} scale={2.95} rotation={-11} sway={1.1} phase={0.2} />

      {/* Thought bubble with a path that disappears into the dark */}
      {bubbleIn > 0.02 ? (
        <g
          transform={`translate(1310 ${372 + float}) scale(${bubbleIn}) translate(-1310 -372)`}
          opacity={Math.min(1, bubbleIn)}
        >
          <circle cx={975} cy={352} r={22} fill="#fff4d6" opacity={0.9 * dotsIn} />
          <circle cx={1042} cy={328} r={34} fill="#fff4d6" opacity={0.92 * dotsIn} />
          <g>
            <ellipse cx={1210} cy={372} rx={126} ry={92} fill="#fff4d6" />
            <ellipse cx={1320} cy={336} rx={140} ry={112} fill="#fff4d6" />
            <ellipse cx={1452} cy={392} rx={118} ry={88} fill="#fff4d6" />
            <ellipse cx={1322} cy={436} rx={185} ry={78} fill="#fff4d6" />
            {/* winding path that fades into darkness */}
            <path
              d="M 1128,432 C 1206,392 1244,462 1318,424 C 1368,398 1398,438 1436,410"
              fill="none"
              stroke="#1c4a63"
              strokeWidth={16}
              strokeLinecap="round"
              strokeDasharray="2 30"
            />
            {/* dark thicket at the end of the path */}
            <path d="M 1430,438 C 1440,386 1486,360 1522,366 C 1534,404 1510,442 1462,454 Z" fill="#12344f" />
            <path d="M 1486,442 C 1496,392 1534,366 1570,370 C 1580,406 1556,446 1514,458 Z" fill="#0b2038" />
            {/* hand-drawn Greek question mark */}
            <g transform="translate(1284 322) rotate(-6)">
              <path
                d="M -30,-22 C -34,-52 22,-64 34,-36 C 42,-16 18,2 2,14"
                fill="none"
                stroke="#12344f"
                strokeWidth={15}
                strokeLinecap="round"
              />
              <circle cx={0} cy={46} r={11} fill="#12344f" />
            </g>
          </g>
        </g>
      ) : null}
    </SvgCanvas>
  );
};
