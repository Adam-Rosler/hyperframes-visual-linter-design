# Animation workflow

This is the production version of the article. It assumes a short narrated explainer rendered from HTML, CSS, and GSAP. Adjust the format constants for your own renderer.

## Files produced

```text
brief.md
design.md
script.md
shot-plan.json
index.html
review/contact-sheet.png
review/findings.json
out/video.mp4
```

The file names are not mandatory. The checkpoints are.

## 1. Scope the mechanism

Write one sentence describing the behavior the video explains.

Pass:

> A cache saves prior token work so the model can reuse it during generation.

Rewrite:

> KV cache stores tokens, improves speed, changes memory pressure, affects batching, and makes serving cheaper.

The second sentence contains several mechanisms. Choose one or split the video.

Record:

- mechanism
- audience
- viewer's starting belief
- viewer's final understanding
- target runtime and frame size

## 2. Lock the design

Create a static design contract before animation code.

Required fields:

- controlling metaphor derived from the mechanism
- final frame for every beat
- exact final video frame
- palette with roles for each color
- type choices
- focal object and composition
- background, middle, and foreground layers
- safe areas for captions and platform controls
- negative list

Reject a metaphor when the labels explain more than the visual behavior.

## 3. Lock narration and timing

Write one sentence per beat. Record or synthesize narration before fine motion work.

Use word timestamps for:

- kinetic text
- callouts
- state changes
- counters
- cuts

Keep beat boundaries on the output frame grid. At 60fps, align boundaries to multiples of 1/60 second.

## 4. Write `shot-plan.json`

Use [the example](examples/shot-plan.example.json) as a starting point.

Each beat needs:

- time range
- viewer question
- final frame
- motion family
- motion verbs
- selected techniques
- depth layers
- transition

Variety targets for a 5 to 7 beat short:

- at least three broad motion families
- no family, axis, ease shape, or duration band on more than about 60 percent of beat entrances
- one primary transition for continuity
- one or two accent transitions
- one to three hero beats that earn heavier 3D, canvas, or shader work

## 5. Build the visible end state

Write the HTML and CSS until the held frame works without animation.

Check:

- the mechanism reads while paused
- readable text has its own legible surface over busy imagery
- main content stays centered while avoiding platform UI
- the focal subject and copy remain inside the canvas
- decorative bleed is marked as decorative
- transformed elements are block-level and have dimensions

Do not begin by hiding every element. Keep the desired end state visible while designing.

## 6. Author one beat at a time

Use one paused timeline:

```js
const tl = gsap.timeline({ paused: true });
window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
```

For each beat:

1. Name the motion verb for every visible element.
2. Select two to four compatible motion rules.
3. Build the entrance, hold, and resolution.
4. Connect the beat to the next scene.
5. Render before authoring the next complex beat.

### Timing reference

| Motion | Range |
| --- | --- |
| First action after cut | 0.10 to 0.30s |
| Percussive move | 0.15 to 0.30s |
| Standard entrance | 0.30 to 0.50s |
| Deliberate move | 0.50 to 0.80s |
| Atmospheric move | 0.80s or longer |
| Exit | about 0.25s |
| Full stagger sequence | under 0.50s |
| Motionless hold | under 1.20s in most scenes |

Use these as starting values. The narration and intended weight decide the final timing.

### Easing reference

| Intent | Starting ease |
| --- | --- |
| Clean arrival | `power2.out` or `power3.out` |
| Weighted arrival | `back.out(1.2)` |
| Calm camera move | `sine.inOut` |
| Fast exit | `power2.in` or `power3.in` |
| Dramatic reveal | `expo.out` |
| Mechanical continuous motion | `none` |

Avoid one ease and one duration across the whole scene.

### Seek-safe rules

- Build the timeline during page initialization.
- Use `fromTo` inside timed scenes.
- Keep ambient motion on the same timeline.
- Use finite repeats.
- Seed random-looking placement.
- Avoid wall-clock time and input state.
- Animate transforms and paint properties rather than layout dimensions.
- Split competing transforms across a wrapper and child.
- Seek canvas or WebGL layers from composition time.

## 7. Connect scenes

The transition carries the outgoing scene into the incoming scene. Avoid emptying the old scene before the transition starts.

Starting recipe for an upward velocity match:

```js
tl.to(
  "#outgoing",
  {
    y: -150,
    filter: "blur(30px)",
    opacity: 0,
    duration: 0.33,
    ease: "power2.in"
  },
  beatEnd - 0.33
);

tl.fromTo(
  "#incoming",
  { y: 150, filter: "blur(30px)", opacity: 0 },
  {
    y: 0,
    filter: "blur(0px)",
    opacity: 1,
    duration: 0.65,
    ease: "power2.out"
  },
  beatEnd - 0.03
);
```

Use a hard cut for a deliberate interruption. Use a shader transition on a small number of payoff moments.

## 8. Render and inspect

For each substantial scene, run at least three loops:

1. Render.
2. Extract the entrance, hold, payoff, and seam frames.
3. Open the frames.
4. List concrete defects.
5. Change the smallest responsible part.
6. Render again.

Build a contact sheet across the full video. Review it for:

- repeated composition
- flat or empty frames
- hierarchy
- payoff strength
- readable final frame
- continuity across cuts

## 9. Run the geometry gate

The rendered-frame linter is described in [VISUAL-LINTER.md](VISUAL-LINTER.md).

The minimum gate:

1. Open the composition in Chrome at the authored canvas size.
2. Seek the timeline at fixed sample times.
3. Capture every visible element and its rendered geometry.
4. Accumulate defects across time.
5. Emit selector, time range, measurement, and repair.

Run visual review before the linter. A clean geometry report does not prove that a scene has taste or teaches the mechanism.

## Completion check

- The mechanism fits in one sentence.
- Every beat has a designed final frame.
- Every visible element has a motion verb or deliberate stillness.
- The video uses more than one broad motion family.
- Entrances, exits, and holds have intentional timing.
- Scene transitions preserve or interrupt momentum on purpose.
- The contact sheet has been opened and reviewed.
- Representative seam frames have been inspected.
- Geometry findings are fixed or recorded as an intentional design decision.
- The final render matches the current source.
