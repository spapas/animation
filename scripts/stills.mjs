// Render one still per fairy-tale scene at the middle of its narration.
// Usage: node scripts/stills.mjs [sceneId ...]
import {readFileSync, mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const story = JSON.parse(readFileSync(resolve(root, 'src/fairytale/story.json'), 'utf8'));
const durations = JSON.parse(
  readFileSync(resolve(root, 'src/fairytale/audio-durations.json'), 'utf8'),
).durations;

const FPS = 30;
const T = 12;
const LEAD = 21;
const TAIL = 18;
const TITLE = 112;
const END = 140;

let cursor = 0;
const timeline = [];
const push = (entry) => {
  timeline.push(entry);
  cursor = entry.from + entry.durationInFrames - T;
};

push({id: 'title', from: 0, durationInFrames: TITLE, stillAt: 60});
for (const scene of story.scenes) {
  const audioFrames = Math.round(durations[scene.id] * FPS);
  const durationInFrames = LEAD + audioFrames + TAIL;
  push({
    id: scene.id,
    from: cursor,
    durationInFrames,
    stillAt: cursor + LEAD + Math.round(audioFrames * 0.55),
  });
}
push({id: 'ending', from: cursor, durationInFrames: END, stillAt: cursor + 84});

const only = process.argv.slice(2);
const outDir = resolve(root, 'out');
mkdirSync(outDir, {recursive: true});

const failed = [];
for (const entry of timeline) {
  if (only.length > 0 && !only.includes(entry.id)) continue;
  const outPath = resolve(outDir, `fairytale-scene-${entry.id}.png`);
  console.log(`[still] ${entry.id} frame ${entry.stillAt} -> ${outPath}`);
  const res = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'remotion',
      'still',
      'src/Root.tsx',
      'FairyTale',
      outPath,
      `--frame=${entry.stillAt}`,
      '--overwrite',
    ],
    {cwd: root, stdio: 'inherit', shell: process.platform === 'win32'},
  );
  if (res.status !== 0) failed.push(entry.id);
}
if (failed.length > 0) {
  console.error(`[still] failed: ${failed.join(', ')}`);
  process.exit(1);
}
console.log('[still] done');
