import {useCurrentFrame} from 'remotion';
import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees} from '../components/Scenery';
import {Snail} from '../components/Snail';
import {SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 8: good night — Φωτεινούλης sleeps on his leaf, glowing softly. */
export const GoodnightScene = (_props: SceneProps) => {
  const frame = useCurrentFrame();
  const zFloat = (offset: number) => Math.sin(frame * 0.08 + offset) * 6;

  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={1380} y={235} r={104} />
      <MidTrees skip={[[220, 1660]]} />
      <Ground />

      <Leaf x={800} y={672} scale={2.55} rotation={92} sway={0.5} phase={0.6} />
      <Firefly
        x={800}
        y={555}
        scale={2.0}
        facing={1}
        glow={0.82}
        wingOpen={0.32}
        mood="sleepy"
        bob={2}
        bobSpeed={0.08}
        flutter={0.2}
        phase={0.2}
        breatheAmp={0.03}
      />
      {/* sleepy little ζζζ above him */}
      {[
        {x: 1010, y: 420, s: 44, o: 0.45 + 0.35 * Math.sin(frame * 0.14)},
        {x: 1066, y: 366, s: 56, o: 0.38 + 0.35 * Math.sin(frame * 0.14 + 1.1)},
        {x: 1136, y: 304, s: 70, o: 0.3 + 0.35 * Math.sin(frame * 0.14 + 2.2)},
      ].map((z, i) => (
        <text
          key={i}
          x={z.x}
          y={z.y + zFloat(i * 1.2)}
          fontFamily="'Trebuchet MS', 'Segoe UI', sans-serif"
          fontWeight={700}
          fontSize={z.s}
          fill="#fff4d6"
          opacity={z.o}
        >
          ζ
        </text>
      ))}

      <Snail x={1290} y={862} scale={1.12} facing={-1} mood="happy" crawl={0} look={0.2} />
    </SvgCanvas>
  );
};
