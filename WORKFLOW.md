# Full video production workflow

This is the operational checklist behind the article. Use the installable [`make-video-pipeline` skill](skills/make-video-pipeline/SKILL.md) to give an agent the same staged process.

## 1. Route

Inputs can be an idea, article, URL, script, music track, pull request, or raw recording.

When sourcing from creator demand, refresh the vetted creator database first if it is stale. Rank candidate posts against each creator's own median, not by raw view count. When sourcing from your own channel, read the latest analytics synthesis and check that the topic has not already shipped.

Decide:

- generated-voice animation or real-voice face-cam
- exact script or bullet-point delivery
- short vertical or long horizontal
- one mechanism or takeaway

Create the project and record `source.kind` and format in `project.json`.

## 2. Lock the design

Write `brief.md` and `design.md`.

Required decisions:

- mechanism sentence
- viewer's starting belief and final understanding
- controlling metaphor
- style frame
- exact final frame
- palette and type
- named rhythm
- beat windows
- motion-family matrix
- caption and platform keepouts
- asset plan
- negative list

Downstream skills read this contract. They do not replace it with a new direction.

## 3A. Generated-voice animation

1. Write `script.md` with one sentence per frame or beat.
2. Run the written script through both humanize passes.
3. Read it aloud.
4. Generate one voice file per frame.
5. Normalize word timing:
   - HeyGen: native words
   - ElevenLabs/Kokoro: transcribe generated audio
6. Group frame audio into scene files.
7. Write `audio_meta.json`.
8. Continue to visual planning.

Per-frame voice files keep repair local. Regenerating one line does not change the rest of the delivery.

## 3B. Real-voice face-cam

### Prepare while recording

Split the script or cue card into four to eight teaching frames. Write `infographics.md` and generate candidate stills while the recording happens. Do not lock shot timing before the real take arrives.

### Ingest

Normalize:

- orientation using rotation metadata
- target canvas and frame rate
- mono 48kHz source audio
- face-aware crop with hair and chin clearance
- source hash and metadata

### Transcribe

Use word-level ASR. The production Scribe record includes:

```json
{
  "text": "word",
  "start": 1.25,
  "end": 1.58,
  "logprob": -0.12,
  "is_disfluency": false,
  "is_truncated": false,
  "gap_after_ms": 410,
  "gap_after_class": "pause"
}
```

Run speech-envelope boundary refinement before computing gaps. Keep the raw audio unchanged.

### Restructure

Read the whole transcript, decide how many standalone videos it contains, then create `shotlist.json`.

The editor may select or reorder contiguous phrases. It may not:

- synthesize words
- splice a sentence from scattered words
- rewrite spoken copy
- use a failed take

Validate every clip by rebuilding its text from the referenced transcript indexes. Require source boundaries to match the first and last word within 50ms.

### Direct

Write `edl.json` with a treatment for every beat.

For an educational short:

- default to half-screen teaching surface plus face
- keep at least 65 percent of beats non-face
- allow at most one `face_only` beat in a row
- map approved infographic assets where a still is enough
- assign a distinct motion style where animation adds teaching value

## 4. Plan visuals

Write `shot-plan.json` for animated work.

Each beat records:

- time range
- narration
- viewer question
- final paused frame
- motion family
- motion verbs
- techniques
- depth stack
- legibility plan
- transition

Use at least three motion families for a multi-beat short. Keep any one family, axis, ease shape, or duration band below about 60 percent of beat entrances.

## 5. Resolve media

Resolve every real asset into a local project path. Record source and hash in a manifest.

Search order:

1. project cache
2. existing project assets
3. global cache
4. provider

Use real logos, screenshots, photos, and named objects. Keep provider search results out of the final prompt context.

## 6. Author HyperFrames

Build the visible held state in HTML and CSS before entrance tweens.

Register one paused GSAP timeline:

```js
const tl = gsap.timeline({ paused: true });
window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
```

Rules:

- create the timeline during page initialization
- use explicit `fromTo` states inside timed scenes
- use transforms and paint properties
- seed random-looking placement
- use finite repeats
- keep media playback under framework control
- drive Canvas/WebGL from seek time
- keep readable copy and the focal subject inside the canvas

Starting timing:

| Motion | Range |
| --- | --- |
| First action after cut | 0.10 to 0.30s |
| Percussive move | 0.15 to 0.30s |
| Standard entrance | 0.30 to 0.50s |
| Deliberate move | 0.50 to 0.80s |
| Exit | about 0.25s |
| Full stagger | under 0.50s |
| Motionless hold | under 1.20s in most scenes |

## 7. Static and runtime checks

Run:

```bash
npx hyperframes lint
npx hyperframes validate
npx hyperframes inspect
```

For sub-compositions, capture midpoint snapshots. Static tools inspect files in isolation; snapshots exercise the mounted composition.

## 8. Render and look

Render a draft. Extract the entrance, hold, payoff, and scene-seam frames. Generate a full contact sheet.

Substantial animation needs at least three render, look, and repair passes.

Review:

- whether the mechanism reads
- composition and hierarchy
- repeated layouts
- repeated motion families
- blank or dark frames
- readable text
- final thumbnail state
- one-frame seam defects

## 9. Rendered-frame gate

Open the composition in Chrome at its authored canvas size. Seek at fixed sample times. Capture the full visible element set.

Classify:

- off-canvas subjects
- safe-zone breaches
- caption/camera band collisions
- rendered text overflow
- ancestor clipping
- text occlusion
- short-label truncation
- optional generic box collision
- centering balance
- undriven or static sweeps

Accumulate by persistence. Emit selector, time range, measurement, and repair.

Review findings need a written `design` or `false-positive` decision. Hard defects require a rerender where the finding disappears. Seal acknowledgements against the exact trace and MP4.

## 10. Route review flags

Map each flag by kind and source lane.

| Flag | Generated voice | Face-cam |
| --- | --- | --- |
| voiceover | Fix one script line and regenerate one voice frame | Select another source take |
| visual/animation | Edit the owning scene HTML | Edit the owning scene HTML |
| pacing | Change clip timing and shift later starts | Change EDL/source boundaries |
| social caption | Update platform field and revalidate | Same |

Use one commit per flag. Rerender, audit, and lint before resolution.

## 11. Audit audio

Generated voice:

- compare a round-trip transcript against the locked script
- regenerate only failed frames

Face-cam:

- measure integrated loudness in [-18, -14] LUFS
- reject truncated words in selected clips
- inspect cut-boundary silence
- verify shot-list references and render duration
- check rendered head framing

Do not resynthesize or rewrite the face-cam source.

## 12. Finish

Create:

- on-screen captions from word timestamps
- platform-specific social copy, humanized before save
- crop-safe cover candidates

Open the cover images, choose one, and bake it into the final MP4. Rerun the checker because the MP4 bytes changed.

Verify the ship seal against:

- composition source
- current findings and acknowledgements
- final covered MP4

## 13. Publish

Confirm an explicit schedule or queue slot.

Publish the sealed MP4 with each platform's own caption. Record the returned post IDs. Archive the project only after the posting service reports success.

## 14. Feed performance back

After the posts have usable analytics:

1. Refresh platform records once.
2. Group copies of the same video by posting result ID.
3. Compute per-platform medians from your own history.
4. Tag each result: hit above 2 times median views, normal from 0.5 to 2 times, bomb below 0.5 times.
5. Compare recent performance with full history.
6. Name the real posts and numbers behind every pattern.
7. Write `analytics-synthesis.md` for the next routing pass.

Use only available fields. Do not infer retention, saves, watch time, or audience demographics from views, likes, comments, and shares.

## Definition of done

- Source and lane are recorded.
- Design contract is locked.
- Voice path passed its lane-specific validator.
- Visual plan and composition match.
- Contact sheet and seam frames were opened.
- Static checks and rendered-frame gate pass.
- Audio audit passes.
- Cover is baked and the final seal is current.
- Platform captions validate.
- The final MP4 is the same file that gets uploaded.
- Returned post IDs make the later analytics loop traceable to this video.
