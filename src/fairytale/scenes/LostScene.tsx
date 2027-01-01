import {interpolate, useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {BigPine, FarHills, Ground, MidTrees, WindingPath} from '../components/Scenery';
import {Snail} from '../components/Snail';
import {clamp, SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 4: a little snail loses its way under the big pine. */
export const LostScene = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], clamp);

  const snailX = interpolate(p, [0, 1], [500, 720]);
  const snailY = interpolate(p, [0, 1], [886, 856]) + Math.sin(p * Math.PI * 3) * 5;
  const look = Math.sin(frame * 0.16) * 1;

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={640} y={168} r={72} />
      <FarHills />
      <MidTrees skip={[[360, 1500]]} />
      <BigPine x={1280} y={930} scale={1.14} />
      <Ground />
      <WindingPath lit={0} from={[60, 962]} to={[1430, 848]} />

      {/* Φωτεινούλης watches from a leaf, still dim and worried */}
      <Leaf x={300} y={300} scale={1.05} rotation={12} sway={1.6} phase={0.5} />
      <Firefly
        x={310}
        y={262}
        scale={1.12}
        glow={0.48}
        wingOpen={0.25}
        mood="worried"
        bob={3}
        bobSpeed={0.14}
        flutter={0.4}
        phase={1.1}
        look={0.7}
      />

      <Snail
        x={snailX}
        y={snailY}
        scale={1.34}
        facing={1}
        mood="sad"
        crawl={1}
        phase={0.4}
        look={look}
        sweat={1}
      />
    </SvgCanvas>
  );
};
