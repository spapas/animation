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
