import story from './story.json';
import audioDurations from './audio-durations.json';

/**
 * Single source of truth for the FairyTale composition.
 *
 * - Story text and subtitle cues live in story.json.
 * - Scene durations are derived from the measured MP3 lengths in
 *   audio-durations.json (written by scripts/tts.py via ffprobe), so the
 *   render is deterministic and needs no network or ffprobe at render time.
 */

export const FAIRY_FPS = 30;
export const FAIRY_WIDTH = 1920;
export const FAIRY_HEIGHT = 1080;
/** Overlap between neighbouring scenes (frames) for the dip crossfade. */
export const FAIRY_TRANSITION = 12;
/** Frames before the narration starts inside a scene (covers fade-in). */
export const FAIRY_LEAD = 21;
/** Frames after the narration ends before the scene fade-out starts. */
export const FAIRY_TAIL = 18;

export const TITLE_FRAMES = 112;
export const END_FRAMES = 140;

export const TITLE_SCENE_ID = 'title';
export const END_SCENE_ID = 'ending';

export type StorySceneData = {
  id: string;
  narration: string;
  tts?: string;
  subtitles: string[];
};

export type SubtitleCue = {
  text: string;
  /** Absolute composition frame when the cue appears. */
  from: number;
  durationInFrames: number;
};

export type FairySceneId =
  | typeof TITLE_SCENE_ID
  | string
  | typeof END_SCENE_ID;

export type FairySceneTimeline = {
  id: string;
  /** Absolute start frame in the composition. */
  from: number;
  durationInFrames: number;
  /** True for title/ending cards (no narration). */
  isCard: boolean;
  audioFrames: number | null;
  leadFrames: number;
  cues: SubtitleCue[];
};

const DURATIONS = audioDurations.durations as Record<string, number>;

const weight = (text: string) => Math.max(1, text.replace(/\s+/g, '').length);

const sceneDurationFrames = (scene: StorySceneData) => {
  const seconds = DURATIONS[scene.id];
  if (typeof seconds !== 'number' || seconds <= 0) {
    throw new Error(
      `Missing audio duration for scene "${scene.id}". Run: py scripts/tts.py`,
    );
  }
  return Math.round(seconds * FAIRY_FPS);
};

const buildStoryEntry = (
  scene: StorySceneData,
  from: number,
  cueGlobalFrom: number,
): FairySceneTimeline => {
  const audioFrames = sceneDurationFrames(scene);
  const durationInFrames = FAIRY_LEAD + audioFrames + FAIRY_TAIL;

  // Split the narration time between subtitle cues proportionally to the
  // length of each cue's text.
  const weights = scene.subtitles.map(weight);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const cues: SubtitleCue[] = scene.subtitles.map((text, i) => {
    const start = Math.round((audioFrames * acc) / totalWeight);
    acc += weights[i];
    const end = i === scene.subtitles.length - 1
      ? audioFrames
      : Math.round((audioFrames * acc) / totalWeight);
    return {
      text,
      from: cueGlobalFrom + FAIRY_LEAD + start,
      durationInFrames: Math.max(1, end - start),
    };
  });

  return {
    id: scene.id,
    from,
    durationInFrames,
    isCard: false,
    audioFrames,
    leadFrames: FAIRY_LEAD,
    cues,
  };
};

const scenesData = story.scenes as StorySceneData[];

const buildTimeline = (): FairySceneTimeline[] => {
  const timeline: FairySceneTimeline[] = [];
  let cursor = 0;

  const push = (entry: FairySceneTimeline) => {
    timeline.push(entry);
    cursor = entry.from + entry.durationInFrames - FAIRY_TRANSITION;
  };

  push({
    id: TITLE_SCENE_ID,
    from: 0,
    durationInFrames: TITLE_FRAMES,
    isCard: true,
    audioFrames: null,
    leadFrames: 0,
    cues: [],
  });

  for (const scene of scenesData) {
    // The cue's first frame is scene.from + FAIRY_LEAD (see buildStoryEntry),
    // so pass the absolute start of narration time.
    push(buildStoryEntry(scene, cursor, cursor));
  }

  push({
    id: END_SCENE_ID,
    from: cursor,
    durationInFrames: END_FRAMES,
    isCard: true,
    audioFrames: null,
    leadFrames: 0,
    cues: [],
  });

  return timeline;
};

export const FAIRY_TIMELINE: FairySceneTimeline[] = buildTimeline();

const last = FAIRY_TIMELINE[FAIRY_TIMELINE.length - 1];
export const FAIRY_TOTAL_FRAMES = last.from + last.durationInFrames;

export const FAIRY_CUES: SubtitleCue[] = FAIRY_TIMELINE.flatMap((s) => s.cues);

export const storyTitle = story.title;
export const storyEnding = story.ending;
export const storyScenes = scenesData;

export const FAIRY_NARRATION_SECONDS = audioDurations.totalSeconds;
