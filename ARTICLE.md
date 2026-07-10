# I stopped asking AI to "animate this"

Someone asked me why AI animation takes so much back-and-forth that doing the work by hand starts to feel faster.

I understood the complaint. I had detailed prompts, valid code, and finished renders that still looked like web cards sliding around a dark canvas. I would ask for more energy, get more movement, and somehow make the result worse.

I was collapsing several jobs into one request. The model had to understand the idea, choose an art direction, design each frame, choreograph the motion, write the code, and review its own output. It made all of those decisions at once. Any vague decision fell back to a familiar default.

My current workflow separates those decisions. Each stage leaves behind a file or render I can inspect. I can reject a weak metaphor before code exists, fix a flat still before timing enters the picture, and repair a clipped label without asking for a broad "polish pass."

I use HyperFrames, HTML, CSS, and GSAP. The same planning loop can sit above another animation stack.

## My first review loop missed the small failures

I started by rendering screenshots, giving them to an AI, and asking what looked wrong.

That helped with taste. A contact sheet can expose an empty frame, weak hierarchy, a cheap palette, or five scenes that all use the same composition. AI can spot a giant title covering another giant title.

Screenshots lose the details needed for a repair. They do not know that `#title` is cut by an ancestor's `clip-path` at 4.5 seconds. They cannot tell which of two overlapping elements paints later. A clean screenshot at 4 seconds says nothing about the collision at 4.3.

The feedback also came back soft:

> The heading may be too close to the edge.

An animation agent needs a selector, a timestamp, a measurement, and a concrete edit:

> `#title` is clipped 30px by `#reveal-mask` at 4.5s. Move it inside the mask or reduce the inset.

I still use screenshots. They are no longer my sole gate.

## One mechanism per video

I begin with one sentence that describes the mechanism. If the sentence needs a second mechanism to make sense, I split the idea.

For a KV-cache explainer, the sentence could be:

> A cache saves prior token work so the model can reuse it during generation.

That sentence gives the animation something to do. Work accumulates. A storage surface holds it. Later tokens take a shorter route.

Compare that with "make a cool animation about KV cache." The prompt has a topic, but no physical behavior. The model reaches for a chip, a database cylinder, two cards, and an arrow. The labels do the teaching because the visual has no job.

I check every beat against that sentence. The beat must reveal a new part of the mechanism or change the viewer's understanding of it.

## Lock the still before motion

When I animate a weak layout, I end up reviewing the same weak layout across dozens of in-between frames.

Before I write a tween, I decide:

- the controlling metaphor
- the final state of each beat
- the palette and type
- the focal object
- the background, middle, and foreground layers
- the exact last frame

For the cache example, I might use a receipt desk. Tokens arrive as receipts. The first pass stamps and files each receipt. The next pass pulls the filed receipt instead of printing it again. The cost counter drops when the route changes.

At that point I can design a still. The paused frame should explain the idea. Motion will show cause and timing.

I also write a short negative list. For this example:

- no database cylinder
- no dashboard cards
- no floating labels that explain unseen behavior
- no blue-purple tech gradient
- no repeated fade-and-rise entrance

I put the negative list in every prompt that follows, before those defaults spread through the video.

## Write a shot plan

My shot plan is a small JSON file. Each beat records what the viewer should understand, the final frame, the motion family, the verbs assigned to visible elements, and the transition.

A beat from the cache example might read:

```json
{
  "id": "b2-reuse",
  "timeS": [6.2, 11.4],
  "viewerQuestion": "What changes on the next token?",
  "finalFrame": "The filed receipt stays visible while the new token bypasses the print station.",
  "motionFamily": "line-draw",
  "motionVerbs": ["routes", "stamps", "locks", "counts-down"],
  "techniques": ["svg-path-draw", "counter", "focus-pull"],
  "transitionOut": "velocity-matched-upward"
}
```

Writing this JSON takes less time than another round of "make the movement feel better."

I scan the shot plan for repetition before coding. If four beats say `slide-reveal`, I change the plan before that repetition turns into hundreds of lines.

For a short explainer I plan at least three motion families. One family can repeat for continuity. Changing `x` to `y` still counts as a slide.

Useful families include kinetic type, SVG path drawing, mask reveals, camera moves, terminal traces, physical impacts, stat fills, particle flow, and a small number of 3D or shader beats.

## Give every element a verb

"Animate the card" says almost nothing.

"The card braces, drops, compresses on contact, and settles while the ink ring expands" gives the model a sequence it can build.

I name a motion verb for each visible element:

- a path draws
- a number counts
- a label locks
- a panel folds
- a token routes
- a camera pushes
- a highlight scans
- a stamp lands

Elements can stay still. I make stillness a choice after motion has established the object.

This also changes how I review. Instead of asking whether the animation feels dynamic, I can ask whether the stamp has enough anticipation, whether the receipt settles after the tray, or whether the camera move competes with the text.

## The timing pattern I use

Each beat has three phases.

Build, around the first 30 percent: elements enter in order of importance. The first move starts 0.1 to 0.3 seconds after the cut, which prevents the scene from appearing as a preassembled slide.

Breathe, around 30 to 70 percent: the explanation is readable. I allow one ambient behavior, such as a slow light sweep or a small camera drift.

Resolve, the final 30 percent: the beat hands its momentum to the next scene. Exits move faster than entrances.

These are my starting ranges for short-form work:

| Move | Starting range |
| --- | --- |
| Percussive hit | 0.15 to 0.30s |
| Normal entrance | 0.30 to 0.50s |
| Deliberate move | 0.50 to 0.80s |
| Atmospheric motion | 0.80s or longer |
| Exit | around 0.25s |
| Total stagger | under 0.50s |
| Static hold | under 1.20s in most scenes |

Narration pace and the object's perceived weight can move those numbers. I mainly want to avoid giving every tween the same 0.5 seconds.

Entrances tend to use an out ease because the object arrives fast and settles. Exits use an in ease because the object accelerates away. A `power2.out` entrance and a `power2.in` exit are good baselines. `back.out` adds weight or play. `sine.inOut` works for a calm camera move. Linear motion belongs on a continuous mechanical move, not every entrance.

I vary duration and ease inside a scene. Five elements entering in 0.45 seconds with the same ease look like a preset even when they travel from different directions.

Stagger follows hierarchy rather than DOM order. The viewer notices the first moving object first. A headline may arrive before its support marks, while a diagram may draw the route before revealing its labels.

## Four patterns I keep using

### Transcript-led kinetic type

I use word timings from the narration instead of guessing a uniform stagger. Important words can move farther or use a different ease. Filler words can appear with less force.

The final word might arrive with a 12px move while the first word travels 80px. That decay makes the phrase feel like a camera settling instead of a row of identical labels.

### Draw the mechanism

For a process, I prefer one path and moving objects over several labeled boxes. The path draws with `stroke-dashoffset`. Tokens move only after the route exists. The counter changes at the moment the token crosses the gate.

The sequence and cause are visible. Text can name the parts.

### Give impacts weight

A good landing has anticipation, contact, and settle.

The object pulls back for a few frames, accelerates into the surface, compresses on contact, then returns to its resting shape. A short camera jolt and an expanding ring sell the force. A secondary label can settle a fraction later.

Moving an object to `y: 0` with `power2.out` gives me a clean entrance. An impact also needs anticipation, contact, and follow-through.

### Match velocity across a cut

Two good scenes can feel disconnected when the outgoing scene fades to nothing before the incoming scene starts.

For an upward transition, I move the outgoing content about 150px up with blur over 0.33 seconds using `power2.in`. The incoming content begins about 150px below the frame with the same blur, then decelerates into place with `power2.out`.

The fastest part of the exit meets the fastest part of the entrance at the cut. I reuse one primary transition for most connected beats, then reserve harder cuts or a shader transition for a real change in the argument.

## One seekable timeline

My production animations sit on one paused GSAP timeline:

```js
const tl = gsap.timeline({ paused: true });
window.__timelines = window.__timelines || {};
window.__timelines.main = tl;

tl.fromTo(
  "#headline",
  { y: 48, opacity: 0 },
  { y: 0, opacity: 1, duration: 0.46, ease: "power3.out" },
  0.18
);
```

HyperFrames seeks that timeline to an exact time for every rendered frame. The same time must produce the same pixels.

That setup avoids a category of bugs:

- no wall-clock animation
- no unseeded random placement
- no infinite repeat
- no render-time network request
- no timeline built later inside a timer

I use `fromTo` inside timed scenes because both endpoints are explicit. I animate transforms and opacity instead of layout properties. If one element needs an entrance plus a slow zoom, I put the entrance on its wrapper and the zoom on the child. Two transform tweens fighting over one element can produce different states when the renderer seeks out of order.

Determinism sounds like renderer plumbing. It also makes review much cheaper. I can scrub to 8.34 seconds, fix a defect, and return to the same frame.

## Render, look, repair

Code is a poor preview of animation. I render before I trust it.

For each scene I inspect several moments: the entrance, the readable hold, the payoff, and the seam. I also generate a contact sheet across the full video.

I use the contact sheet for questions a person should answer:

- Does the mechanism read without the narration?
- Is the frame empty or crowded?
- Did three scenes reuse the same layout?
- Is the payoff the visual peak?
- Does the final frame work as a thumbnail?

I expect the first render to fail in some visible way. My current rule is at least three render, look, and repair passes for substantial animation. Early passes tend to change the composition. Later passes tighten timing and detail.

Then the rendered-frame linter handles measurable failures. It opens the composition in Chrome, seeks through the timeline, captures every visible DOM element, and records its bounding box, opacity, z-index, text, clip state, and paint order.

The checker can report:

- text clipped by an ancestor
- readable copy covered by a later-painted element
- a scene panel entering the caption band
- text overflowing its actual rendered container
- content held off canvas
- a composition that stays in bounds but sits off center for most of a beat

Each finding includes the selector, time range, measurement, and repair hint. I keep generic graphic collision review optional because overlap is often part of the design. Short labels get a lower occlusion tolerance because losing one edge can change the word.

I use contact sheets for taste and the geometry sweep for measurable defects.

## I use four prompts instead of one

My old prompt asked for a finished animation. My current prompt chain has four stops:

1. Concept and style frame
2. Beat-by-beat shot plan
3. One scene implementation
4. Render review and targeted repair

I do not ask the builder to redesign the concept. I do not ask the reviewer to produce another broad art direction. Each prompt receives the artifact from the stage before it.

That keeps corrections local. If the metaphor is weak, I return to the concept file. If the scene feels stiff, I change verbs, easing, or timing. If `#label` is clipped by 18px, I fix that selector.

The full prompts, a shot-plan example, live GSAP demos, and the visual-linter design are in this repository.

## What I decided to publish

I considered dropping my full production checker into GitHub. It knows too much about my own render API, project files, caption layout, and acknowledgement system. A raw copy would make someone untangle my setup before reaching the reusable parts.

I published the pieces that transfer:

- runnable motion examples
- the shot-plan format
- staged prompts
- timing and choreography rules
- the exact browser sweep schema
- classifier thresholds and persistence rules
- implementation pseudocode for the linter

Someone can rebuild the workflow in another stack from those pieces without inheriting my project directory.

Once I started reviewing separate artifacts, the back-and-forth changed. I stopped asking for a better animation and started correcting one decision at a time.

The full kit is at [github.com/Adam-Rosler/hyperframes-animation-workflow](https://github.com/Adam-Rosler/hyperframes-animation-workflow).
