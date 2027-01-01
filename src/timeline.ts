export const FPS = 30;
export const WIDTH = 1280;
export const HEIGHT = 720;
export const TRANSITION_FRAMES = 12;

export type SceneId = 'title' | 'problem' | 'idea' | 'chart' | 'closing';

export type SceneMeta = {
  id: SceneId;
  label: string;
  durationInFrames: number;
};

export type TimelineScene = SceneMeta & {
  from: number;
};

const SCENE_META: SceneMeta[] = [
  {id: 'title', label: 'Τίτλος', durationInFrames: 144},
  {id: 'problem', label: 'Το πρόβλημα', durationInFrames: 156},
  {id: 'idea', label: 'Η ιδέα', durationInFrames: 168},
  {id: 'chart', label: 'Γιατί αξίζει', durationInFrames: 156},
  {id: 'closing', label: 'Ξεκίνα', durationInFrames: 144},
];

/**
 * Each scene begins TRANSITION_FRAMES before the previous one ends.
 * Within that overlap the outgoing scene fades out, then the incoming one
 * fades in (see SceneTransition), so text never overlaps text.
 */
export const TIMELINE: TimelineScene[] = SCENE_META.reduce<TimelineScene[]>(
  (acc, scene, index) => {
    const previous = acc[index - 1];
    const from = previous
      ? previous.from + previous.durationInFrames - TRANSITION_FRAMES
      : 0;
    acc.push({...scene, from});
    return acc;
  },
  [],
);

const lastScene = TIMELINE[TIMELINE.length - 1];

export const TOTAL_DURATION_IN_FRAMES =
  lastScene.from + lastScene.durationInFrames;

export const formatTimecode = (frame: number) => {
  const totalSeconds = Math.max(0, Math.floor(frame / FPS));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
