import {Composition, registerRoot} from 'remotion';
import {Explainer} from './Explainer';
import {FairyTale} from './fairytale/FairyTale';
import {
  FAIRY_FPS,
  FAIRY_HEIGHT,
  FAIRY_TOTAL_FRAMES,
  FAIRY_WIDTH,
} from './fairytale/script';
import {
  FPS,
  HEIGHT,
  TOTAL_DURATION_IN_FRAMES,
  WIDTH,
} from './timeline';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="Explainer"
        component={Explainer}
        durationInFrames={TOTAL_DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="FairyTale"
        component={FairyTale}
        durationInFrames={FAIRY_TOTAL_FRAMES}
        fps={FAIRY_FPS}
        width={FAIRY_WIDTH}
        height={FAIRY_HEIGHT}
      />
    </>
  );
};

registerRoot(RemotionRoot);
