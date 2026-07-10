# Browser-rendered visual linter for HyperFrames

This is the method I used, stripped down to the parts someone can rebuild.

Goal: catch visual failures after the browser has laid out and animated the composition. Source lint is not enough. The checker has to inspect the rendered timeline.

## Copy-paste implementation brief

Build a visual linter for a browser-rendered animation system.

The linter must:

1. Open the composition in headless Chrome at the authored canvas size.
2. Seek the animation timeline at fixed sample times.
3. Capture every visible DOM element at each sampled timestamp.
4. Store a geometry trace with selectors, text, bounding boxes, opacity, z-index, DOM order, paint signals, clipping signals, and track metadata.
5. Run deterministic classifiers over that trace.
6. Emit findings with `tier`, `code`, `selector`, `timeRangeS`, `persistenceMs`, and a fix hint when the fix is mechanical.
7. Hash the exact trace used for judgment so old acknowledgements become stale after layout changes.

The linter should not trust an inspect tool that only reports already-suspicious elements. Collision and occlusion checks need the full visible element set.

## Command shape

Main checker:

```bash
npx tsx skills/make-video/scripts/hf-checker.ts <projectDir> \
  [--json] [--no-render] [--ack-gate] [--collision] [--no-cache] \
  [--strict] [--fps=N] [--tolerance=PX]
```

Geometry sweep subprocess:

```bash
npx tsx skills/make-video/scripts/hf/geom-sweep.ts <hfDir> \
  --fps=2 --tolerance=2 --out=/tmp/hf-sweep.json
```

Defaults used in the checker:

```ts
const DEFAULTS = {
  fps: 1,
  tolerance: 2,
  minPersistenceMs: 250,
  collision: false,
  cache: true,
};
```

`--strict` raises the sweep to 2 fps. Higher fps reduces missed short flashes but increases browser work.

## Render gate

Before judging layout, the checker verifies the export.

1. Resolve the project root and `hf/index.html`.
2. Read `hf/meta.json` and `project.json`.
3. Pick the format spec from `FORMATS.short` or `FORMATS.long`.
4. Find the output mp4 from `project.render.mp4`, `out/<topic>.mp4`, or `hf/renders/*.mp4`.
5. Compare source mtimes under `hf/` against the mp4 mtime.
6. If stale and rendering is enabled, run:

```bash
npx hyperframes render \
  -o <projectDir>/out/<topic>.mp4 \
  -q draft \
  -f <formatFps> \
  --resolution <formatResolution>
```

Then run `ffprobe` and check:

- dimensions match the format
- fps is within tolerance
- audio stream exists
- duration is inside the hard runtime ceiling

Layout findings only mean something when the render and source agree.

## Media neutralization

`<video>` and `<audio>` can make headless page loads hang. The checker builds a temporary inspectable copy before the geometry sweep.

Rules:

- Replace each `<video>` with a same-box `<div data-novideo ...>`.
- Preserve id, class, style, and `data-*` attributes.
- Remove `src`, `muted`, `autoplay`, and `playsinline`.
- Remove `<audio>` elements, since they have no visual box.
- Skip heavy media files when copying the temporary directory.

This keeps the geometry of background video lanes without forcing Chrome to load media.

## Chrome setup

Resolve the Chrome binary through HyperFrames:

```bash
npx hyperframes browser path
```

Launch Puppeteer with:

```ts
[
  "--no-sandbox",
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--force-device-scale-factor=1",
  "--hide-scrollbars",
]
```

The SwiftShader flags matter. With GPU disabled, Three.js or WebGL scenes can throw before timelines register. That produces a frozen t=0 trace and false passes.

Set the viewport to the authored canvas size:

- read `data-width` and `data-height` from the root
- fallback: 1080 x 1920
- `deviceScaleFactor: 1`

With that setup, `getBoundingClientRect()` returns canvas pixel coordinates.

## Timeline seek

For every sample time `t`, drive all available seek mechanisms:

```js
window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: t } }));

for (const tl of Object.values(window.__timelines || {})) {
  if (typeof tl.totalTime === "function") tl.totalTime(t, false);
  else if (typeof tl.seek === "function") tl.seek(t, false);
}

if (window.__player && typeof window.__player.seek === "function") {
  window.__player.seek(t);
}

await new Promise((resolve) => requestAnimationFrame(resolve));
```

The sweep also waits for at least one registered driver:

- `window.__renderReady === true`
- `window.__playerReady === true`
- `window.__player`
- `window.__timelines` with keys

If the composition runs longer than 2 seconds and no driver exists, emit `sweep_undriven` as an error. A frozen trace invalidates every geometry verdict.

Also fail `sweep_static` when every non-background element has the same rect and opacity across all samples on a multi-second composition.

## Sample times

Use fixed spacing:

```ts
function sampleTimes(durationS: number, fps: number): number[] {
  const step = 1 / fps;
  const times = [];
  for (let t = 0; t < durationS; t += step) {
    times.push(Number(t.toFixed(4)));
  }
  const last = Number((durationS - 1 / 120).toFixed(4));
  if (times.length === 0 || times[times.length - 1] < last) {
    times.push(Math.max(0, last));
  }
  return times;
}
```

Default: 1 fps for fast edit loops. Strict mode: 2 fps. The checker reports persistence in milliseconds.

## Element capture schema

Each visible element becomes:

```ts
interface ElementRect {
  selector: string;
  tag: string;
  text: string;
  cls: string;
  trackIndex: number | null;
  novideo: boolean;
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  opacity: number;
  z: number;
  domIndex: number;
  opaqueBg: boolean;
  hasInk: boolean;
  clipCut: number;
  textOverflow?: {
    containerSelector: string;
    overflow: Partial<Record<"top" | "bottom" | "left" | "right", number>>;
    maxPx: number;
    fixHint?: string;
  };
  fontSizePx?: number;
  decorative?: boolean;
  brandLabel?: boolean;
  legibleSurface?: boolean;
  legibleAncestorSelector?: string;
  containerSelector?: string;
}
```

Visibility filter:

- skip `SCRIPT`, `STYLE`, `TEMPLATE`, `NOSCRIPT`, `META`, `LINK`, `HEAD`, `TITLE`, `BASE`
- skip `[data-layout-ignore]` and `[data-layout-check="ignore"]`
- skip `display:none`
- skip `visibility:hidden` or `visibility:collapse`
- skip cumulative opacity below `0.2`
- skip zero-size boxes below `0.5px`

Selector strategy:

1. `#id`
2. unique `[data-layout-name]`
3. unique `[data-composition-id]`
4. unique `[data-start]`
5. tag plus first two classes
6. parent selector plus `:nth-of-type()`

Own text rule:

- collapse whitespace
- only record text when the element has no visible child with text

Paint signals:

- `opaqueBg`: background color alpha >= `0.85` or a background image
- `hasInk`: own text, visible border, box shadow, or backdrop filter
- `z`: numeric z-index, `auto` -> `0`
- `domIndex`: query order; later DOM paints over earlier DOM at equal z

Semantic flags:

- `decorative`: self or ancestor has `aria-hidden="true"` or `data-decorative`
- `brandLabel`: self or ancestor has `data-brand`, or class contains `brand`, `logo`, or `wordmark`
- `legibleSurface`: self or ancestor has class matching `legible`, `legible-chip`, `legible-plate`, `legible-knockout`, or `legible-*`

## Text overflow capture

Use `Range#getClientRects()` to get the actual text rect.

Find the nearest visual constraint:

- root composition
- ancestor with overflow clipping
- ancestor with `data-layout-boundary`
- painted box with meaningful padding, border, or radius

Compare the text rect against the constraint rect. If it overflows beyond tolerance, record side overflow and a fix hint.

Fix hint should name mechanical options:

- widen the container
- increase height
- shrink font size
- allow wrapping
- use dynamic fit text

## Clip-path and overflow cuts

`getBoundingClientRect()` ignores clipping. A title can report a clean box while an ancestor slices it.

Compute an effective ancestor clip rect:

1. Walk ancestors.
2. Parse `clip-path: inset(...)`.
3. Treat `overflow:hidden`, `overflow:clip`, and `overflow:scroll` as clip boxes.
4. Intersect all ancestor clip boxes.
5. Measure max overhang:

```ts
clipCut = max(
  0,
  clip.left - rect.left,
  clip.top - rect.top,
  rect.right - clip.right,
  rect.bottom - clip.bottom
);
```

Readable text with `clipCut >= max(8, tolerance * 2)` becomes a `clipped_text` candidate.

## Persistence accumulator

Do not emit directly from one sample unless the defect class requires it.

Use a map:

```ts
class Persistence {
  observe(key: string, time: number, meta = {}) {
    // first time, last time, count, meta
  }
}
```

Persistence duration:

```ts
const heldMs = Math.round((last - first) * 1000);
```

General rule:

- held for at least `minPersistenceMs` means real
- one observed frame can still become review for high-risk defects
- transient entrances and exits should not fail unless they persist

Default floor: `250ms`.

## Classifier rules

### 1. Off-canvas

Element is off canvas if any side breaches the canvas by more than tolerance or the whole box is outside a side.

Ignore:

- full-bleed scene roots and backgrounds
- raster bleed images
- decorative bleed marked `data-decorative` or `aria-hidden`, unless it is a brand label

Verdict:

- decorative -> no finding
- held under `250ms` -> transient, no finding
- held at least `250ms` -> `off_canvas`, error

Message should tell the author to move the subject in-frame, clear the slide faster, or mark true decorative bleed as decorative.

### 2. Safe-zone breach

Use the format safe zone from `FORMATS`.

Ignore:

- full-bleed elements
- raster bleed layers
- framework-positioned caption and media lanes
- top half scene lane elements

Do not report tiny margin pokes. Use:

```ts
const safeBreachFloor = Math.max(120, Math.round(Math.min(W, H) * 0.06));
```

If max breach exceeds that floor:

- persistent -> `safe_zone`, error
- one-sample -> `safe_zone`, review

Include side names and max pixel breach.

### 3. Caption and camera band collision

Scene slots need a separate band check because the caption band can sit inside the normal safe zone.

Subject:

- element class contains `scene-slot`
- ignore full-bleed slots

Bands:

```ts
captionBand = {
  left: 0,
  top: spec.captions.top,
  right: spec.width,
  bottom: spec.captions.top + spec.captions.height,
};

cameraBand = {
  left: 0,
  top: 0,
  right: spec.width,
  bottom: spec.safe.top,
};
```

If vertical overlap exceeds tolerance, emit `band_collision`, error.

Use this for "scene panel covers captions" and "scene panel enters notch/dead zone."

### 4. Text overflow

Any captured `textOverflow` emits `text_overflow`, error.

Include:

- selector
- time range
- overflow sides
- fix hint

### 5. Clipped text

Subject:

- element has own readable text
- `clipCut >= max(8, tolerance * 2)`

Emit only if held:

- under `250ms` -> ignore as entrance transient
- `250ms` to `499ms` -> `clipped_text`, review
- `500ms` or more -> `clipped_text`, error

Message should name the text snippet and the clip cut in pixels.

### 6. Text occlusion

This was the highest-value overlap check in my builds.

For each pair in a sampled frame:

1. Skip same selector.
2. Skip containment by DOM ancestry.
3. Skip full-bleed backgrounds.
4. Skip raster bleed layers.
5. Skip framework-positioned media and captions.
6. Require rect overlap on both axes by more than tolerance.

Paint order:

```ts
cover paints over text if:
  cover.z > text.z
  OR cover.z === text.z && cover.domIndex > text.domIndex
```

Cover counts as visual cover if:

- `opaqueBg`
- `hasInk`
- or a visible descendant has ink and overlaps the target

Exemptions:

- decorative cover does not occlude text
- two elements in the same `legibleAncestorSelector` are one text run, not an overlay

Thresholds:

```ts
const OCCLUDE_COVER = 0.35;
const LABEL_OCCLUDE_COVER = 0.15;
```

Atomic label:

```ts
text.length <= 16 && no whitespace
```

Verdict:

- normal text covered by at least `35%`: `occlusion`
- atomic label covered by at least `15%`: `label_truncation_by_overlap`

Tier:

- normal text: persistent -> error, one-sample -> review
- atomic label: held -> error, one-sample -> review

Reason for lower atomic-label threshold: covering one edge of `DEEPSEEK` can make it read as another word.

### 7. Generic box collision

Keep this off by default. Use `--collision` when you suspect graphics are clobbering each other.

Subject:

- both elements have no own text
- both have `opaqueBg`
- neither is containment
- neither is full-bleed, raster bleed, framework-positioned

Require:

```ts
max(overlapFractionOf(a, b), overlapFractionOf(b, a)) >= 0.25
areaRatio <= 3
not stacked containment
diagonal overlap
```

Stacked containment means either element covers at least `90%` of the smaller element. Treat that as intentional layering.

Diagonal overlap means each box sticks out past the other on a horizontal edge and a vertical edge. This filters out rails, fills, bars, and aligned chart layers.

Emit `collision`, review.

### 8. Legible surface nudge

This is review-only.

Emit when readable copy:

- has own text
- font size >= `22px`
- is not marked decorative
- is not in the caption lane
- is not on a `.legible*` surface

Message should tell the author to wrap the text in:

- `.legible-chip`
- `.legible-plate`
- `.legible-knockout`

If the text is background texture, mark it `data-decorative` or `aria-hidden="true"`.

### 9. Centering balance

Compute an area-weighted foreground centroid for each sampled frame.

Ignore:

- full-bleed backgrounds
- raster bleed layers
- captions
- media lanes
- top scene lane elements
- elements with opacity below `0.5`

For each remaining element:

```ts
area = width * height
centerX = (left + right) / 2
weightedCenter = sum(area * centerX) / sum(area)
offsetX = weightedCenter - canvasCenterX
```

Thresholds:

```ts
const CENTER_REVIEW_PX = Math.round(W * 0.046);
const CENTER_ERROR_PX = Math.round(W * 0.08);
```

If held for at least `250ms`:

- above review floor -> `centering_balance`, review
- above error floor -> `centering_balance`, error

This catches layouts shoved left or right while all elements remain inside canvas and safe zone.

## Trace hash and acknowledgements

Hash the exact geometry judged:

- duration
- tolerance
- fps
- sample times
- each element selector
- rounded left/top/right/bottom
- z-index
- opacity
- clip cut
- text overflow observations

Use that hash in the finding seal.

If the render changes, the trace hash changes. Old acknowledgements should fail as stale.

This prevents "I acknowledged the old frame" from passing after the layout moved.

## Finding shape

Use one structure for all layers:

```ts
interface Finding {
  id: string;
  tier: "error" | "review" | "pass";
  code: string;
  layer: string;
  message: string;
  selector?: string;
  persistenceMs?: number;
  timeRangeS?: [number, number];
  fixHint?: string;
  artifactKind?: "trace" | "mp4" | "source";
}
```

High-confidence codes:

- `sweep_undriven`
- `sweep_static`
- `off_canvas`
- `safe_zone`
- `band_collision`
- `text_overflow`
- `clipped_text`
- `occlusion`
- `label_truncation_by_overlap`
- `collision`
- `text_not_on_legible_surface`
- `centering_balance`

## Minimal implementation pseudocode

```ts
const project = resolveProject(input);
const renderFindings = runRenderGate(project, opts);

const inspectable = neutralizeMedia(project.hfDir);
const sweep = await runGeometrySweep(inspectable.dir, {
  fps: opts.fps,
  tolerance: opts.tolerance,
});

assertDriven(sweep);
assertNotStatic(sweep);

const persistence = {
  overflow: new Persistence(),
  offCanvas: new Persistence(),
  safeZone: new Persistence(),
  bands: new Persistence(),
  clippedText: new Persistence(),
  legible: new Persistence(),
  occlusion: new Persistence(),
  collision: new Persistence(),
  centering: new Persistence(),
};

for (const frame of sweep.frames) {
  for (const element of frame.elements) {
    observeOffCanvas(element, frame.time, persistence.offCanvas);
    observeSafeZone(element, frame.time, persistence.safeZone);
    observeBandCollision(element, frame.time, persistence.bands);
    observeTextOverflow(element, frame.time, persistence.overflow);
    observeClippedText(element, frame.time, persistence.clippedText);
    observeLegibleNudge(element, frame.time, persistence.legible);
  }

  observeCentering(frame.elements, frame.time, persistence.centering);
  observePairwiseOcclusionAndCollision(frame.elements, frame.time, persistence);
}

const findings = [
  ...emitOffCanvas(persistence.offCanvas),
  ...emitSafeZone(persistence.safeZone),
  ...emitBandCollisions(persistence.bands),
  ...emitTextOverflow(persistence.overflow),
  ...emitClippedText(persistence.clippedText),
  ...emitLegibleNudges(persistence.legible),
  ...emitOcclusion(persistence.occlusion),
  ...emitCollision(persistence.collision),
  ...emitCentering(persistence.centering),
];

const traceHash = hashTrace(sweep, opts);
sealFindings(findings, traceHash);
writeFindings(findings);
```

## What to tell an agent to fix

Do not return vague visual feedback.

Return exact repair instructions:

```txt
#title is clipped 30px by an ancestor clip-path at 4.5s.
Move the title inside the scene box or remove the clipping inset.

#dossier overlaps the caption band by 105px from 11.5s to 13.0s.
Move the scene slot above y=<captionTop> or shorten its height.

#stamp covers an atomic label by more than 15%.
Fade the label out before #stamp lands or move #stamp away from the label.

#copy text overflows #card by 42px on the right.
Widen #card, reduce the font, allow wrapping, or use fit text.
```

The finding should give the agent a selector, a time, a measurement, and a mechanical fix.

## Rebuild checklist

- Full-element sweep, not inspect-only output
- Deterministic seeking through `hf-seek`, GSAP timelines, and player seek
- Native canvas viewport with `deviceScaleFactor: 1`
- One `requestAnimationFrame` after seek before measuring
- Media neutralization for video and audio
- Visibility filter with cumulative opacity
- Stable selector generation
- Own-text extraction
- Paint order from z-index plus DOM order
- `opaqueBg` and `hasInk` signals
- Ancestor clip-path and overflow cut detection
- Text overflow from actual text rects
- Persistence by defect key
- Separate text occlusion from generic box collision
- Lower threshold for atomic labels
- Generic graphics collision behind `--collision`
- Trace hash tied to acknowledgements
- Hard failure for undriven or static sweep

That is the reusable design.
