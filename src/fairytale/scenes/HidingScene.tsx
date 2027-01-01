import {FairyDefs} from '../components/FairyDefs';
import {Firefly} from '../components/Firefly';
import {Leaf} from '../components/Leaf';
import {Moon, Sky} from '../components/NightSky';
import {Ground, MidTrees, WindingPath} from '../components/Scenery';
import {SvgCanvas, type SceneProps} from '../sceneUtils';

/** Scene 2: Φωτεινούλης is afraid of the dark and hides inside a leaf. */
export const HidingScene = (_props: SceneProps) => {
  return (
    <SvgCanvas>
      <FairyDefs />
      <Sky />
      <Moon x={1500} y={165} r={62} />
      <MidTrees skip={[[360, 1180]]} />
      <Ground />
      <WindingPath lit={0} from={[60, 960]} to={[1470, 840]} />
      <Leaf x={1690} y={330} scale={1.15} rotation={-26} sway={2.4} phase={1.2} flip />
      <Leaf x={250} y={330} scale={0.9} rotation={30} sway={2.4} phase={0.3} />

      {/* Firefly first, then the big leaf covers his left side: he peeks out */}
      <Firefly
        x={885}
        y={505}
        scale={1.6}
        facing={1}
        glow={0.42}
        wingOpen={0.12}
        mood="worried"
        bob={2}
        bobSpeed={0.2}
        flutter={0.25}
        phase={0.4}
        look={0.25}
      />
      <Leaf x={690} y={575} scale={2.35} rotation={-14} sway={1.4} phase={0.2} />
    </SvgCanvas>
  );
};
