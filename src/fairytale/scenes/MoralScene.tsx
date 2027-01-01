import {interpolate, useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Moon, Sky} from '../components/NightSky';
import {FarHills, Ground, MidTrees, SnailHouse, WindingPath} from '../components/Scenery';
import {Snail} from '../components/Snail';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 7: the moral — even the smallest glow can light someone's way. */
export const MoralScene = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);

  const fx = interpolate(p, [0, 1], [820, 900]);
  const fy = interpolate(p, [0, 1], [420, 388]) + Math.sin(frame * 0.09) * 8;

  // Expanding concentric rings of light around the firefly.
  const rings = [0, 1, 2].map((i) => {
    const cycle = ((frame * 0.55 + i * 46) % 138) / 138;
    return {r: 92 + cycle * 300, o: (1 - cycle) * 0.42};
  });

  const conePath = `M ${fx - 28},${fy + 30} L ${fx + 28},${fy + 30} L ${fx + 330},${846} L ${fx - 340},${846} Z`;

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={1510} y={205} r={94} />
      <FarHills />
      <MidTrees skip={[[380, 1560]]} />
      <Ground />
      <WindingPath lit={1} from={[80, 962]} to={[1470, 846]} />
      <ellipse cx={fx + 20} cy={856} rx={430} ry={88} fill="url(#lightPool)" opacity={0.72} />
      <path d={conePath} fill="url(#coneGrad)" opacity={0.5} />

      {rings.map((ring, i) => (
        <circle
          key={i}
          cx={fx}
          cy={fy}
          r={ring.r}
          fill="none"
          stroke="#ffd75e"
          strokeWidth={10}
          opacity={ring.o}
        />
      ))}

      <SnailHouse x={1530} y={858} scale={0.86} />
      <Snail
        x={1325}
        y={842}
        scale={1.08}
        facing={-1}
        mood="happy"
        crawl={0.5}
        phase={0.2}
        look={0.6}
      />

      <Firefly
        x={fx}
        y={fy}
        scale={1.72}
        facing={1}
        glow={1.18}
        wingOpen={1}
        mood="happy"
        bob={10}
        bobSpeed={0.1}
        flutter={0.95}
        phase={0.4}
        look={0.2}
      />
    </SvgCanvas>
  );
};
