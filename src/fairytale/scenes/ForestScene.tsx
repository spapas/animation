import {interpolate, useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {FarHills, Ground, MidTrees, WindingPath} from '../components/Scenery';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 1: the quiet forest where Φωτεινούλης lives; he flits across it. */
export const ForestScene = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);

  const fx = interpolate(p, [0, 1], [360, 1290]);
  const fy = 585 - 118 * Math.sin(p * Math.PI) + 24 * Math.sin(p * Math.PI * 2.2);

  // Soft glowing trail dots left behind his flight.
  const trail = [0.03, 0.06, 0.09, 0.12].map((lag) => {
    const tp = Math.max(0, p - lag);
    return {
      x: interpolate(tp, [0, 1], [360, 1290]),
      y: 585 - 118 * Math.sin(tp * Math.PI) + 24 * Math.sin(tp * Math.PI * 2.2),
      o: (1 - lag / 0.14) * 0.5,
    };
  });

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={1500} y={195} r={80} />
      <FarHills />
      <MidTrees skip={[[330, 1480]]} />
      <Ground />
      <WindingPath lit={0} from={[60, 960]} to={[1470, 840]} />
      <Leaf x={205} y={240} scale={0.9} rotation={38} sway={2.2} phase={0.2} />
      <Leaf x={1745} y={250} scale={0.85} rotation={-34} sway={2.2} phase={1.4} flip />

      {trail.map((t, i) => (
        <circle key={i} cx={t.x} cy={t.y} r={13 - i * 2} fill="#ffe38a" opacity={t.o} />
      ))}
      <Firefly
        x={fx}
        y={fy}
        scale={1.85}
        glow={1.05}
        mood="happy"
        wingOpen={1}
        bob={9}
        bobSpeed={0.14}
        flutter={1}
        phase={0.6}
        look={0.5}
      />
    </SvgCanvas>
  );
};
