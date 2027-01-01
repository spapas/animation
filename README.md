# animation

A Remotion + TypeScript explainer-video starter. The sample composition,
`Explainer`, is a 24-second, 1280×720, 30 fps Greek demo explainer:
«Τι είναι το βίντεο με κώδικα;».

Everything on screen is built with Remotion primitives and CSS. There are no
audio, video or image assets, and no web fonts: the project uses local system
font stacks.

## Requirements

- Node.js 18+ (tested with Node 24)
- First render downloads Chrome Headless Shell via Remotion (cached outside the
  project)

## Commands

```powershell
npm install        # install dependencies
npm run studio     # open Remotion Studio and preview/edit live
npm run render     # render the full MP4 to out/explainer.mp4
npm run still      # render one frame (title scene) to out/explainer-still.png
npm run typecheck  # TypeScript check (tsc --noEmit)
```

`out/` and `node_modules/` are ignored by git. The first `npm run render` may
take a little longer while Remotion downloads Chrome Headless Shell.

## Edit the text and re-render

All on-screen copy lives in [`src/copy.ts`](src/copy.ts) — title, problem,
idea, chart labels/bars, closing CTA and the code card. Change the Greek text
there, save, and the Studio preview updates immediately; run `npm run render`
to export a new MP4.

If you change the number of badges, steps or bars, the layouts adapt
automatically. A few things to keep in mind:

- **Scene order and length:** [`src/timeline.ts`](src/timeline.ts) holds the
  5 scenes, their durations in frames, the 12-frame (`0.4 s`) transition
  overlap and the 1280×720 / 30 fps constants. The total is 720 frames
  (`24 s`) at 30 fps.
- **Composition metadata:** [`src/Root.tsx`](src/Root.tsx) registers
  `<Composition id="Explainer" ... />` from those constants.
- **Scene visuals:** [`src/Explainer.tsx`](src/Explainer.tsx) maps each scene
  id to its component and wraps it in a `<Sequence>` with a dip-to-background
  transition. Each scene is in [`src/scenes/`](src/scenes).

## Project layout

```
src/
  Root.tsx                 Entry point: registerRoot + <Composition id="Explainer">
  Explainer.tsx            Assembles scenes with <Sequence> + transitions
  copy.ts                  All Greek copy, chart values and CTA text
  timeline.ts              FPS, size, durations, overlap, total duration
  theme.ts                 Colors, system font stacks, radii
  components/
    Backdrop.tsx           Animated glows, grid and vignette (CSS only)
    Chrome.tsx             Top bar, timecode and progress line
    Reveal.tsx             Reusable spring fade/rise entrance
    SceneLayout.tsx        Shared scene frame with kicker and safe margins
    SceneTransition.tsx    Fade-out / fade-in dip between overlapping sequences
  scenes/
    TitleScene.tsx         Title + subline + badges
    ProblemScene.tsx       Three-step "change / edit / export" cards
    IdeaScene.tsx          Code card with typed-in lines and check list
    ChartScene.tsx         Animated horizontal bar chart (demo values)
    ClosingScene.tsx       Terminal CTA + three next steps
```

The chart values are illustrative step counts for the demo, not measured
timings; the on-screen note says so as well.

## Adding or replacing a scene

1. Copy one of the files in `src/scenes/` and rename the component.
2. Add (or reuse) an id in `src/timeline.ts` and a matching entry in
   `SCENE_COMPONENTS` in `src/Explainer.tsx`.
3. Put any new strings in `src/copy.ts` so all copy stays in one place.
4. Adjust `durationInFrames` in `src/timeline.ts`; the composition duration is
   recalculated automatically.

---

# FairyTale — «Ο Φωτεινούλης» (cartoon picture-book pilot)

A second composition, `FairyTale` (1920×1080, 30 fps, 51.6 s / 1549 frames),
tells an original Greek fairy tale: Φωτεινούλης, a little firefly who is afraid
of the dark, finds out that his small light is enough to guide a lost snail
home. Narration is Greek TTS (edge-tts, `el-GR-AthinaNeural`, rate `+0%`, pitch
`+0Hz`; 36.43 s across the 8 scenes), burned-in Greek subtitles, and every
illustration is drawn in code as flat picture-book SVG (no image assets, no
web fonts, no network needed to render).

## Commands

```powershell
npm run studio          # preview both Explainer and FairyTale
npm run render:fairy    # full render -> out/fairytale.mp4 (~2 min at 1080p)
npm run render:fairy:720  # 720p render (1280×720) -> out/fairytale-720.mp4
npm run still:fairy     # poster still -> out/fairytale-poster.png
npm run stills:fairy    # one still per scene -> out/fairytale-scene-<id>.png
npm run tts             # regenerate narration + audio-durations.json (needs network)
npm run typecheck
```

`render:fairy:720` passes `--scale=0.6666666666666666` to Remotion: the exact
2/3 value matters, because `--scale=0.6666667` rounds to 720.000036 px and
Remotion rejects a non-integer frame height. The 720p render is a straight
downscale of the same 1920×1080 composition (same timeline, subtitles and
audio, 1280×720, 30 fps).

`out/` is gitignored; the narration MP3s (`public/audio/*.mp3`) and their
measured durations (`src/fairytale/audio-durations.json`) are committed so the
render is reproducible offline and deterministic.

## How the timeline works

- [`src/fairytale/story.json`](src/fairytale/story.json) — the single source of
the story: title, subtitle, the 8 scenes (`id`, `narration`, optional `tts`
spoken form, `subtitles` cues) and the ending card text.
- [`scripts/tts.py`](scripts/tts.py) — reads `story.json`, synthesises one MP3
per scene with edge-tts into a temporary staging directory under `out/`,
probes each length with `ffprobe` there and, only after every scene
succeeded, publishes the clips into `public/audio/<id>.mp3` together with
`src/fairytale/audio-durations.json` (atomic temp-file swap; a rollback
restores the old clips and metadata if publishing fails midway). A network
failure or interrupt during synthesis/probing leaves `public/audio/` and
`audio-durations.json` untouched. Retries transient edge-tts connection
drops (`.part.mp3` temp files, growing pauses). Requires
`py -m pip install --user edge-tts` and `ffprobe` on PATH. Offline self-tests
(no network): `py scripts/test_tts.py`.
- [`src/fairytale/script.ts`](src/fairytale/script.ts) — computes the timeline
from those durations: each narrated scene lasts `21` lead frames + audio
frames + `18` tail frames, the title card is `112` frames, the end card `140`
frames, and neighbours overlap by `12` frames for the dip-to-night crossfade.
Subtitle cues split the narration time in proportion to each cue's text
length. Nothing is fetched at render time.
- [`src/fairytale/FairyTale.tsx`](src/fairytale/FairyTale.tsx) — maps scene ids
to components, wraps each in `<SceneFrame>` (crossfade + slow Ken Burns
camera), plays `<Audio>` per scene inside its `<Sequence>`, and overlays
`<Subtitles>`.

## Change the story or the voice

1. Edit the text in [`src/fairytale/story.json`](src/fairytale/story.json)
   (keep one entry per scene and its `subtitles` lines).
2. Run `py scripts/tts.py --force` to regenerate the MP3s and durations. The
   defaults are now `el-GR-AthinaNeural` at rate `+0%` (pitch `+0Hz`); the old
   warm male voice is still available as
   `--voice el-GR-NestorasNeural --rate=-20%`, and you can pass another
   `--rate` or `--pitch=-2Hz`. edge-tts needs an explicit sign, so a zero rate
   is `+0%`, not `0%`.
3. Run `npm run render:fairy` (or `npm run render:fairy:720`). Scene lengths
   adapt automatically to the new audio.

To compare voices, run `py scripts/tts.py --samples` (optionally
`--sample-scene brave`). It synthesises one scene's text with several
Nestoras/Athina rate and pitch settings into `out/voice-samples/` and writes
`out/voice-samples/README.txt` describing each clip. The owner's pick was
Athina at `+0%`, now the default. `--samples` does not touch `public/audio/`
or `audio-durations.json`, and `out/voice-samples/` stays untracked (ignored),
so the clips are only local listening aids.

To add a scene, add it to `story.json`, write a component under
`src/fairytale/scenes/`, register it in `SCENE_COMPONENTS` and add a camera
move in `CAMERAS` in `FairyTale.tsx`, plus a still frame in
`scripts/stills.mjs`.

## Fairy-tale layout

```
src/fairytale/
  story.json              Story text, subtitles, title/ending
  audio-durations.json    Measured MP3 durations (ffprobe, generated)
  script.ts               Timeline, cues, constants (frames from audio)
  palette.ts              Night-forest colours and local font stacks
  FairyTale.tsx           Composition: scenes, audio, subtitles
  sceneUtils.tsx          Shared SVG canvas + clamp helper
  components/
    FairyDefs.tsx         Gradients (sky, glow halo, light cone, leaf, wing)
    NightSky.tsx          Twinkling stars + moon with breathing halo
    Scenery.tsx           Far hills, mid trees, big pine, ground, path, snail house
    Firefly.tsx           Φωτεινούλης: glow, wings, antennae, moods, blink
    Snail.tsx             The little snail: crawling foot, eyestalks, moods
    Leaf.tsx              Swaying picture-book leaf
    SceneFrame.tsx        Crossfade dip + Ken Burns camera per scene
    Subtitles.tsx         Burned-in Greek captions with dark backing
  scenes/
    TitleCard.tsx         «Ο Φωτεινούλης» title card
    ForestScene.tsx       1 — the quiet forest; he flits across it
    HidingScene.tsx       2 — peeks from behind a leaf, dim and worried
    WhisperScene.tsx      3 — thought bubble: path fading into the dark
    LostScene.tsx         4 — sad snail crawling under the big pine
    BraveScene.tsx        5 — deep breath, wings open, glow flares
    ShiningScene.tsx      6 — light cone grows, snail follows the path home
    MoralScene.tsx        7 — concentric rings of light, snail by its house
    GoodnightScene.tsx    8 — asleep on a leaf, soft glow
    EndCard.tsx           «Τέλος» + the moral
scripts/
  tts.py                  edge-tts narration + duration probe (+ --samples voice comparison)
  test_tts.py             offline unit tests for tts.py's staged publish / rollback
  stills.mjs              one still per scene for visual review
```

## What is not included (follow-ups)

- No background music or ambient sound — narration only.
- No lip-sync / mouth animation; the firefly shows moods instead.
- One episode only; more tales would reuse `Story`/`FairyTale` and the
  component library.
