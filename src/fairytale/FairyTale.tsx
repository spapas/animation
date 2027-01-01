import type {ComponentType} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {SceneFrame, type CameraMove} from './components/SceneFrame';
import {Subtitles} from './components/Subtitles';
import {fairy} from './palette';
import {BraveScene} from './scenes/BraveScene';
import {EndCard} from './scenes/EndCard';
import {ForestScene} from './scenes/ForestScene';
import {GoodnightScene} from './scenes/GoodnightScene';
import {HidingScene} from './scenes/HidingScene';
import {LostScene} from './scenes/LostScene';
import {MoralScene} from './scenes/MoralScene';
import {ShiningScene} from './scenes/ShiningScene';
import {TitleCard} from './scenes/TitleCard';
import {WhisperScene} from './scenes/WhisperScene';
import {
  END_SCENE_ID,
  FAIRY_CUES,
  FAIRY_TIMELINE,
  TITLE_SCENE_ID,
  type FairySceneTimeline,
} from './script';
import type {SceneProps} from './sceneUtils';

const SCENE_COMPONENTS: Record<string, ComponentType<SceneProps>> = {
  [TITLE_SCENE_ID]: TitleCard,
  forest: ForestScene,
  hiding: HidingScene,
  whisper: WhisperScene,
  lost: LostScene,
  brave: BraveScene,
  shining: ShiningScene,
  moral: MoralScene,
  goodnight: GoodnightScene,
  [END_SCENE_ID]: EndCard,
};

/** Slow Ken Burns move per scene (all centered on the 1920x1080 canvas). */
const CAMERAS: Record<string, CameraMove> = {
  [TITLE_SCENE_ID]: {fromScale: 1.02, toScale: 1.09, fromX: 0, toX: 0, fromY: 0, toY: -8},
  forest: {fromScale: 1.02, toScale: 1.08, fromX: -34, toX: 34, fromY: 0, toY: -6},
  hiding: {fromScale: 1.0, toScale: 1.14, fromX: 20, toX: -36, fromY: 0, toY: -14},
  whisper: {fromScale: 1.0, toScale: 1.1, fromX: 14, toX: -22, fromY: 0, toY: -10},
  lost: {fromScale: 1.03, toScale: 1.09, fromX: 46, toX: -34, fromY: 0, toY: -6},
  brave: {fromScale: 1.0, toScale: 1.11, fromX: 0, toX: 0, fromY: 0, toY: -14},
  shining: {fromScale: 1.03, toScale: 1.09, fromX: 60, toX: -64, fromY: 0, toY: -8},
  moral: {fromScale: 1.12, toScale: 1.0, fromX: 0, toX: 0, fromY: -6, toY: 0},
  goodnight: {fromScale: 1.0, toScale: 1.07, fromX: 0, toX: 0, fromY: 0, toY: -8},
  [END_SCENE_ID]: {fromScale: 1.05, toScale: 1.0, fromX: 0, toX: 0, fromY: -6, toY: 0},
};

const cameraFor = (scene: FairySceneTimeline): CameraMove => {
  return CAMERAS[scene.id] ?? {fromScale: 1, toScale: 1.05, fromX: 0, toX: 0, fromY: 0, toY: 0};
};

export const FairyTale = () => {
  return (
    <AbsoluteFill style={{backgroundColor: fairy.night0, overflow: 'hidden'}}>
      {FAIRY_TIMELINE.map((scene, index) => {
        const Scene = SCENE_COMPONENTS[scene.id];
        if (!Scene) {
          throw new Error(`No component registered for fairy-tale scene "${scene.id}"`);
        }
        return (
          <Sequence
            key={scene.id}
            name={`scene:${scene.id}`}
            from={scene.from}
            durationInFrames={scene.durationInFrames}
          >
            <SceneFrame
              durationInFrames={scene.durationInFrames}
              index={index}
              isLast={index === FAIRY_TIMELINE.length - 1}
              camera={cameraFor(scene)}
            >
              <Scene durationInFrames={scene.durationInFrames} />
            </SceneFrame>
          </Sequence>
        );
      })}

      {FAIRY_TIMELINE.map((scene) => {
        if (scene.audioFrames === null) {
          return null;
        }
        return (
          <Sequence
            key={`audio:${scene.id}`}
            name={`audio:${scene.id}`}
            from={scene.from + scene.leadFrames}
            durationInFrames={scene.audioFrames}
          >
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Subtitles cues={FAIRY_CUES} />
    </AbsoluteFill>
  );
};
