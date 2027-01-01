import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Moon, Sky} from '../components/NightSky';
import {BigPine, FarHills, Ground, MidTrees, SnailHouse, WindingPath} from '../components/Scenery';
import {Snail} from '../components/Snail';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

const MOTES = [
  {dx: -170, d: 60, r: 5, phase: 0.2},
  {dx: -90, d: 150, r: 4, phase: 1.4},
  {dx: -20, d: 90, r: 6, phase: 2.2},
  {dx: 60, d: 190, r: 4, phase: 0.9},
  {dx: 120, d: 70, r: 5, phase: 3.0},
  {dx: 190, d: 130, r: 4, phase: 1.9},
  {dx: -130, d: 210, r: 3.5, phase: 2.7},
  {dx: 30, d: 250, r: 3.5, phase: 0.5},
];

/** Scene 6: his small light is enough — the cone grows and the snail finds home. */
export const ShiningScene = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);

  const cone = interpolate(frame, [6, durationInFrames * 0.52], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Snail crawls along the path towards its house.
  const snailX = interpolate(p, [0, 0.92], [500, 1235], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const pathY = (x: number) => {
    const t = (x - 500) / (1235 - 500);
    return 900 - 58 * t + Math.sin(t * Math.PI * 2) * 4;
  };
  const snailY = pathY(snailX);

  // Firefly hovers above, drifting towards the snail and house.
  const fx = interpolate(p, [0, 1], [700, 960]);
  const fy = interpolate(p, [0, 0.5, 1], [430, 355, 390]);
  const glow = interpolate(frame, [0, 30, durationInFrames - 10], [0.8, 1.12, 1.32], clamp);

  const coneTopY = fy + 36;
  const groundY = 862;
  const conePath = `M ${fx - 30},${coneTopY} L ${fx + 30},${coneTopY} L ${fx + 330},${groundY} L ${fx - 380},${groundY} Z`;
  const poolX = fx + 20;

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={320} y={190} r={68} />
      <FarHills />
      <MidTrees skip={[[180, 1680]]} />
      <BigPine x={140} y={930} scale={0.98} />
      <Ground />
      <WindingPath lit={cone} from={[80, 962]} to={[1470, 846]} />

      {/* warm light pool on the ground */}
      <ellipse cx={poolX} cy={groundY + 8} rx={420} ry={92} fill="url(#lightPool)" opacity={cone * 0.95} />

      <SnailHouse x={1610} y={868} scale={0.92} />

      {/* light cone from the firefly down to the path */}
      <path d={conePath} fill="url(#coneGrad)" opacity={cone * 0.9} />
      {MOTES.map((m, i) => {
        const my = coneTopY + ((frame * 0.45 + m.d) % 260);
        const mx = fx + m.dx * (0.4 + (my - coneTopY) / 420) + Math.sin(frame * 0.06 + m.phase) * 14;
        return (
          <circle
            key={i}
            cx={mx}
            cy={my}
            r={m.r}
            fill="#fff1b0"
            opacity={cone * 0.55 * (0.6 + 0.4 * Math.sin(frame * 0.18 + m.phase))}
          />
        );
      })}

      <Snail
        x={snailX}
        y={snailY}
        scale={1.34}
        facing={1}
        mood={p > 0.55 ? 'happy' : 'neutral'}
        crawl={1}
        phase={0.3}
        look={0.5}
        sweat={Math.max(0, 1 - p * 2.2)}
      />

      <Firefly
        x={fx}
        y={fy}
        scale={1.85}
        facing={1}
        glow={glow}
        wingOpen={1}
        mood="happy"
        bob={9}
        bobSpeed={0.13}
        flutter={1.1}
        phase={0.7}
        look={0.35}
      />
    </SvgCanvas>
  );
};
