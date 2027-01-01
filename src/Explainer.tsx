import type {ComponentType} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Backdrop} from './components/Backdrop';
import {Chrome} from './components/Chrome';
import {SceneTransition} from './components/SceneTransition';
import {ChartScene} from './scenes/ChartScene';
import {ClosingScene} from './scenes/ClosingScene';
import {IdeaScene} from './scenes/IdeaScene';
import {ProblemScene} from './scenes/ProblemScene';
import {TitleScene} from './scenes/TitleScene';
import {TIMELINE, type SceneId} from './timeline';
import {colors, fonts} from './theme';

const SCENE_COMPONENTS: Record<SceneId, ComponentType> = {
  title: TitleScene,
  problem: ProblemScene,
  idea: IdeaScene,
  chart: ChartScene,
  closing: ClosingScene,
};

export const Explainer = () => {
  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        backgroundColor: colors.bg,
        color: colors.ink,
        fontFamily: fonts.sans,
      }}
    >
      <Backdrop />

      {TIMELINE.map((scene, index) => {
        const Scene = SCENE_COMPONENTS[scene.id];
        return (
          <Sequence
            key={scene.id}
            name={scene.label}
            from={scene.from}
            durationInFrames={scene.durationInFrames}
          >
            <SceneTransition
              index={index}
              durationInFrames={scene.durationInFrames}
              isLast={index === TIMELINE.length - 1}
            >
              <Scene />
            </SceneTransition>
          </Sequence>
        );
      })}

      <Chrome />
    </AbsoluteFill>
  );
};
