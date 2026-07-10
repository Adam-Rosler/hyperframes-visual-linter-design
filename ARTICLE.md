# The actual pipeline behind my AI videos

I wrote a first version of this article and got the emphasis wrong.

I spent most of it explaining easing curves, shot plans, overlap detection, and the render loop. All of that matters, but it made the process sound much smaller than it is. It sounded like I ask an AI to animate a scene, inspect the result, and keep correcting it until it looks good.

My actual process starts before animation and continues after the render. An agent moves through a set of skills. Each skill owns one part of production, writes an artifact to disk, and hands that artifact to the next step. Some choices stay creative. Fragile steps use scripts and hard gates.

Animation is one stage in a larger production system.

## What I mean by a skill

A skill is a folder with a `SKILL.md` file. It can also contain reference documents, scripts, and assets.

The name and description tell the agent when the skill should trigger. The body contains the core procedure. Larger instructions sit in references that the agent reads when it reaches that part of the job. Repeated or fragile work becomes a script.

This keeps one giant production manual out of the model's context. The agent does not need transcription rules while it is choosing a visual metaphor. It does not need publishing instructions while it is editing a sentence. It loads the relevant knowledge when the work reaches that stage.

The distinction matters. A long prompt describes what I want once. A skill keeps the method around, points to tested scripts, and tells the agent what evidence it needs before moving on.

My `make-video` skill is the spine. It owns the full arc:

```text
idea or recording
  -> route
  -> design
  -> script or transcript
  -> voice and timing
  -> shot plan
  -> HyperFrames composition
  -> render
  -> visual and audio gates
  -> cover and captions
  -> ship seal
  -> publish
  -> analytics
  -> next route
```

The spine does not try to teach every animation API or transcription edge case. It routes those parts to smaller skills.

## The skill graph

These are the main skills involved:

| Skill | What it owns |
| --- | --- |
| `refresh-creators` | Updates the creator-reel database from a vetted watchlist, current platform metrics, and local transcripts. |
| `make-video` | Chooses the lane, creates the project, locks the design contract, coordinates production, and decides when the work is done. |
| `humanize` | Edits AI-written scripts, titles, and social copy. It never touches my recorded face-cam speech. |
| `iphone-recorder` | Starts the phone teleprompter and recorder, keeps the session alive, and records take metadata. |
| `hyperframes` | Routes video requests and points the agent to the right HyperFrames domain skill. |
| `hyperframes-core` | Owns the HTML composition contract: clips, tracks, timing, media placement, and deterministic seeking. |
| `hyperframes-creative` | Owns the visual concept, style frame, typography, palette, beat planning, and narration direction. |
| `hyperframes-animation` | Supplies atomic motion rules, scene blueprints, transitions, runtime adapters, easing, and stagger patterns. |
| `hyperframes-media` | Produces or resolves voiceover, word timestamps, captions, music, sound effects, and background removal. |
| `media-use` | Finds an asset, freezes it into the project, and records its provenance in a media ledger. |
| `hyperframes-cli` | Scaffolds, lints, validates, inspects, previews, snapshots, and renders the composition. |
| `publish` | Rechecks the ship seal, schedules the final MP4, records the post IDs, and archives the project. |
| `video-analytics` | Groups the shipped posts across platforms, compares them with my own baselines, and writes evidence for the next idea pass. |

The agent gets room to explore during creative direction. A visual metaphor can take several forms. Transcription and publishing use fixed scripts, structured JSON, and exit codes. The agent can invent the scene without inventing a new timestamp format halfway through the project.

## Step 1: route the idea

The pipeline starts by choosing what kind of video this is.

Ideas come from something I am already thinking about, the creator database, current news, or my own channel analytics.

`refresh-creators` keeps the external demand data current. It syncs a vetted watchlist, pulls recent reels and live metrics through Instagram Business Discovery, and transcribes new reels locally with Whisper. One process lock prevents two refreshes from writing the database at once. `make-video` reads that database; it does not own the collection job.

The useful signal is performance against each creator's own median. Raw views are misleading when one creator has a much larger audience. A 50,000-view post from a creator who normally gets 5,000 tells me more than a 500,000-view post from someone who normally gets two million.

I carry over the topic. The hook, structure, examples, and conclusion come from my own work. Rewording another creator's entire argument is still copying it.

Then `make-video` chooses a lane:

- Animation: a HyperFrames explainer with voiceover and authored visuals.
- Face-cam: my real recording, edited into a tight story with visual teaching on top.

It also decides whether I am reading exact words or speaking from bullet points.

I create the project through the dashboard instead of hand-writing state into a JSON file. The API stamps the format, source type, and stage in `project.json`. Later jobs can tell whether the source is synthesized voice or face-cam, which changes how voice fixes and audits work.

From this point on, the agent or I edit the creative files. The API owns lifecycle state. That separation stops one script with the wrong field from marking a half-finished render ready.

## Step 2: lock one design contract

The agent writes `brief.md` and `design.md` before animation code.

The design file contains:

- one controlling metaphor
- a locked style frame
- the exact final frame
- the palette and type
- a named rhythm
- beat timings
- a motion-family plan
- safe areas and caption keepouts
- an asset plan
- a negative list

The controlling metaphor comes from the behavior of the idea.

For a KV-cache video, I might treat prior token work as receipts the first pass has printed and filed. The first pass stamps each receipt. Later tokens pull the filed work instead of printing it again. The cost counter drops when the route changes.

That visual has actions built into it. Receipts print, stamp, stack, file, and get reused. A generic database cylinder with "CACHE" written on it gives the animator almost nothing to work with.

The style frame is a paused image. If I cannot understand the paused frame, animating it adds confusion. I decide the strongest held frame and the final thumbnail state before writing tweens.

I write the design once. Downstream skills read it. They do not reopen the palette or metaphor because a later prompt felt more exciting.

## Step 3A: the face-cam voice path

Face-cam starts with my real recording. I treat the audio as source material.

Before I record, the pipeline can split the script or cue card into four to eight teaching frames. The agent can generate those infographics while I record. It waits for the real delivery before finalizing timing, because my pace and sentence choices decide the edit.

The `iphone-recorder` skill launches a teleprompter and recorder sized for the phone. Each session has its own process, saved takes, transcript sidecar, and recording metadata. The ingest job then moves the take into its project.

Ingest does more than copy the file:

- reads rotation metadata before deciding portrait or landscape
- normalizes canvas size and frame rate
- extracts 48kHz mono audio
- detects the face on sampled frames
- computes a crop that keeps hair and chin clearance
- hashes the source

An iPhone portrait recording can report a landscape raster with a rotation flag. Ignoring that flag produces the wrong format and crop before editing begins.

### The transcription output

The face-cam lane uses ElevenLabs Scribe v2 as production ASR. One confusing detail is worth making explicit: the product is called Scribe v2, while the API model ID is `scribe_v1`.

The extractor converts the audio when needed, calls Scribe, and writes a word-level JSON file:

```json
{
  "text": "Hello.",
  "start": 0.819,
  "end": 1.139,
  "logprob": -0.113,
  "is_disfluency": false,
  "is_truncated": false,
  "gap_after_ms": 740,
  "gap_after_class": "pause"
}
```

Those fields are editing data.

`start` and `end` become cut boundaries. `is_disfluency` identifies fillers. `is_truncated` catches failed takes that end in a cutoff word. The extractor labels the silence after each word as a micro gap, breath, pause, or long take boundary.

The extractor also tightens word boundaries against the real speech envelope. Scribe sometimes includes a long pocket of silence inside a word's timestamp. A 10ms RMS energy pass trims that dead air with a small pad, never extends past Scribe's boundary, and never shortens a word below a conservative floor. The transcript reports how much time the pass reclaimed.

That detail fixed audible dead space in both face-cam cuts and generated voiceovers.

A five-minute recording costs a few cents to transcribe. I can use it as production infrastructure instead of treating each transcript as a precious manual step.

### Editing without rewriting my voice

The agent reads the entire transcript before deciding how many videos the recording contains. One ramble can contain several complete ideas, or one idea with several supporting beats. It does not force a target count.

For each video, the editor:

- drops failed takes and disfluencies
- chooses the cleanest version of repeated thoughts
- moves the strongest hook to the front
- removes throat clearing and repeated setup
- reorders whole sentences when the join still sounds natural
- keeps every selected clip as a contiguous slice of the source

It writes `shotlist.json` with source times and word indexes.

Then a validator reconstructs every clip's text from the referenced transcript words. The proposed text must match what I said. Source boundaries must match the first and last word within 50ms.

The agent can select and reorder complete phrases. It cannot synthesize a replacement word, splice a sentence together from scattered fragments, or run my spoken audio through `humanize`.

If I mispronounce something, the fix route looks for another clean take in the same recording. If none exists, the pipeline surfaces it to me. It does not clone my voice to hide the mistake.

### Directing the face-cam cut

The director turns `shotlist.json` into `edl.json`.

For educational shorts, the default is a half-screen composition: infographic on top, my face below, captions in a reserved strip between them. A bare face beat is a short exception.

The EDL validator enforces:

- at least 65 percent of beats use a visual teaching treatment
- no more than one `face_only` beat in a row
- every teachable beat has an infographic asset or an authored scene
- animated beats vary their motion style instead of repeating one card entrance

Some beats stay still. A clean infographic counts as a teaching treatment when it explains the idea better than a forced animation.

## Step 3B: the animation voice path

The animation lane begins with `script.md`. It uses one sentence per frame or narration beat.

AI-written copy goes through `humanize` before audio. That skill removes canned openers, inflated claims, fake tension, repeated three-part lists, em dashes, vague conclusions, and other writing habits that make generated copy easy to spot. I read the script aloud after the text pass.

The audio engine generates voice per frame instead of as one long file. I can regenerate a bad line without changing the timing and delivery of every scene after it.

The shared audio engine takes a neutral request and returns `audio_meta.json` with provider, file paths, durations, word timestamps, music, and sound-effect cues.

The TTS chain is:

1. HeyGen when authenticated. It returns native word timestamps.
2. ElevenLabs when available. The engine transcribes the audio afterward for word timing.
3. Kokoro as the local fallback. It also runs through transcription for timing.

The engine can retrieve background music and sound effects from a catalog. Without credentials, it falls back to local music generation or a bundled sound library. `media-use` freezes the selected assets into the project so the render never depends on a search result changing later.

Word timestamps feed more than captions. They can trigger keyword glows, state changes, kinetic type, cursor movement, and cuts at the exact spoken word.

## Step 4: plan the visual beats

The agent writes `shot-plan.json` before `hf/index.html`.

Each beat records:

- the viewer question
- the final paused frame
- the motion family
- a verb for every visible element
- the depth layers
- the legibility plan
- the transition out

I scan the plan for repetition before code exists. Changing a slide from the x-axis to the y-axis still counts as the same motion family.

For a short explainer I aim for at least three broad families. No family, axis, ease shape, or duration band should dominate more than about 60 percent of beat entrances.

`hyperframes-creative` owns the concept and frame composition. `hyperframes-animation` supplies the motion vocabulary. The agent combines two to four atomic rules for a scene: perhaps an SVG path draw, a counter, a focus pull, and a weighted stamp. It loads a larger blueprint when the scene needs a multi-phase choreography.

`media-use` resolves named images, icons, music, and sound effects. It checks the project, existing assets, a global cache, and then a provider. It returns one frozen path and records the source in a manifest. Search noise stays out of the authoring context.

## Step 5: build a seekable HyperFrames composition

HyperFrames renders HTML to video. The DOM declares the clips and tracks. GSAP handles most motion.

Every composition registers one paused timeline:

```js
const tl = gsap.timeline({ paused: true });
window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
```

The renderer seeks that timeline to an exact frame time. The same time must produce the same pixels.

That contract rules out wall-clock state, unseeded `Math.random()`, infinite repeats, render-time network requests, and timelines created later inside timers. Canvas and WebGL scenes receive the same seek time.

I use `fromTo` inside timed scenes because both endpoints are explicit. If one object needs an entrance and a slow zoom, I put those transforms on a wrapper and child instead of letting two tweens overwrite the same element.

Each beat follows a loose three-part shape:

- Build, around the first 30 percent: elements enter in order of importance.
- Breathe, around the middle: the idea stays readable with one ambient behavior.
- Resolve, near the end: the scene hands motion to the next beat.

Starting ranges for a short:

| Move | Range |
| --- | --- |
| First action after cut | 0.10 to 0.30s |
| Percussive move | 0.15 to 0.30s |
| Normal entrance | 0.30 to 0.50s |
| Deliberate move | 0.50 to 0.80s |
| Exit | around 0.25s |
| Full stagger | under 0.50s |
| Motionless hold | under 1.20s in most scenes |

Entrances tend to decelerate with an out ease. Exits accelerate with an in ease. Continuous mechanical motion may be linear. Giving every tween `power2.out` and 0.5 seconds makes the whole video feel like one preset.

Transitions carry movement between scenes. An upward velocity match can move the outgoing scene about 150px with an accelerating blur over 0.33 seconds. The next scene starts below the frame with the same blur and decelerates into focus. The eye follows one move through the cut.

The public repo includes live, scrubbable examples for transcript-led type, path drawing, impact, and velocity-matched transitions.

## Step 6: render, look, and rebuild

The code is not the review surface. The render is.

The agent renders a draft, extracts representative frames, and opens them. A contact sheet samples the full video, with extra frames around beat boundaries.

I use screenshots for:

- whether the metaphor reads
- frame density and hierarchy
- repeated compositions
- weak payoff frames
- the final thumbnail state

Substantial animation gets at least three render, look, and repair passes. I use early passes to change the scene and later passes to tighten timing and small details.

My first visual review system stopped at screenshots and AI critique. It caught obvious taste problems, but missed small clipping, short-lived overlaps, caption collisions, and labels covered at one edge.

That led to the rendered-frame linter.

## Step 7: lint what Chrome painted

The checker opens the composition in headless Chrome at the real canvas size. It seeks the animation at fixed sample times, waits one animation frame, and captures every visible DOM element.

Each record includes:

- stable selector
- own text
- bounding rectangle
- cumulative opacity
- z-index and DOM order
- background and ink signals
- ancestor clipping
- rendered text overflow
- track and semantic flags

The checker separates text occlusion from generic graphic overlap. Text has strict thresholds. Generic box collision stays optional because a progress fill is supposed to overlap its rail.

Findings include a selector, timestamp or range, pixel measurement, and repair:

> `#title` is clipped 30px by `#reveal-mask` at 4.5s. Move it inside the mask or reduce the inset.

The checker groups observations over time so an intentional entrance frame does not fail the build. A defect held for at least 250ms receives a different tier from a one-sample transition.

The checker also fails an undriven or static sweep. Measuring a frozen DOM at time zero is not a valid animation audit.

A reviewer can acknowledge a review finding as a design choice or false positive with a written reason. Hard defects clear when the checker stops emitting them.

The checker seals every finding against the render and geometry trace. A new render makes the old acknowledgement stale. The agent has to look again.

For face-cam, another guard checks whether an authored overlay covers the detected face or eye band. It emits a review frame instead of declaring every face overlap wrong.

## Step 8: route fixes instead of prompting from scratch

While reviewing in the dashboard, I can flag an exact frame and label the issue as voiceover, visual, caption, pacing, animation, or something else.

The flag router combines that kind with the source lane.

A voiceover flag in the animation lane can update one script line, regenerate one frame's audio, and rerun the voice audit.

The same flag in the face-cam lane searches the transcript for another take and updates the shot list. It never resynthesizes my voice.

A visual flag resolves the clip that owns that timestamp and edits the corresponding HTML. A pacing flag changes clip duration and shifts later starts. A caption flag updates social copy through the API.

Each flag gets its own commit. The pipeline rerenders, audits, and lints before marking the flag resolved.

That makes the correction reversible and keeps one vague note from turning into an unrelated redesign.

## Step 9: audit the audio

The audit changes with the source.

The generated-voice audit transcribes the result and compares it with the locked script. It can regenerate one bad frame without touching clean frames.

Face-cam checks:

- integrated loudness between -18 and -14 LUFS
- no truncated source word leaked into the cut
- clean volume around internal cut boundaries
- valid shot-list references
- render duration
- head framing in the rendered MP4

The audit measures my source audio. It does not normalize or resynthesize it after the edit.

## Step 10: captions, cover, and ship seal

There are two kinds of captions in the project.

On-screen captions use `transcript.json` and live inside the video. In the face-cam layout they occupy a dedicated band between the teaching surface and my face. Words light up at their spoken timestamps.

Platform captions are the text posted with the video. Each platform has its own field and length limit. AI-written social copy goes through `humanize`. It never gets substituted across platforms or cut without review.

The cover is part of the MP4. The agent generates several crop-safe candidates, opens the images, chooses the strongest one, and bakes it as the final frame. I get a completed video instead of a request to pick between three unfinished options.

Applying the cover changes the MP4 bytes. That breaks the previous ship seal, so the pipeline runs the checker again and creates a new seal against the covered render.

The file that passed must be the file that gets uploaded.

## Step 11: publish and archive

The `publish` skill verifies the ship seal, reads every platform caption, checks the connected accounts, and asks for confirmation of the schedule or queue slot.

The preferred path is one server call. The server uploads the media, creates the posts, stores the returned post IDs, and archives the project in one transaction.

The fallback path uses a temporary tunnel to serve the local MP4 to the posting service. The tunnel stops after upload.

The server moves a project from ready to archived after the posting service returns a scheduled status and records real post IDs. A folder move is not proof that anything shipped.

At that point the system has:

- the source
- every edit decision
- the exact transcript
- the design contract
- the composition
- review findings and reasons
- the final covered MP4
- platform copy
- post IDs

That history is what lets the next fix start from evidence instead of memory.

## Step 12: feed the result into the next video

Publishing ends one production job. Its result becomes input to the next one.

Once the posts have performance data, `video-analytics` refreshes the records and groups platform copies of the same video by `post_result_id`. That keeps one video posted to Instagram, TikTok, YouTube, and other platforms from looking like several unrelated ideas.

For each platform, it computes medians from my own history. It tags a post as a hit above 2 times median views, normal from 0.5 to 2 times, and a bomb below 0.5 times. The thresholds are simple on purpose. They answer whether a post beat my normal result on that platform, not whether it met an invented industry benchmark.

The analysis uses the data the posting service actually returns:

- views
- likes
- comments
- shares
- posting time
- the caption that shipped

It does not pretend to know retention curves, saves, audience demographics, or watch time when those fields are unavailable.

The skill compares recent results with lifetime history, looks for hooks and topics shared by real hits, and checks where the same video landed differently across platforms. Every conclusion names the post and its numbers. Two examples with high variance stay two examples, not a new law of content.

The output ends with a synthesis for `make-video`: channel principles supported by current data, a catalog of what I already shipped, topic families that look saturated or open, recurring audience language, cross-platform mismatches, and concrete production decisions.

That file enters the next routing pass beside the refreshed creator database. External outliers tell me where demand may exist. My own results tell me what this audience has already rewarded, ignored, or seen too many times. Neither source writes the video. They pressure-test the idea before I spend time producing it.

## Why this reduces the back-and-forth

The agent still makes mistakes. The pipeline makes the mistakes smaller.

I fix a weak metaphor in `design.md` before animation and a bad sentence before voice. The verbatim validator catches an invented face-cam cut. `shot-plan.json` exposes repeated motion. The linter returns a selector and timestamp for a clipped label. Old approvals expire after a render changes. The server needs a real posting result before it archives the project. The next brief starts with measured results instead of a vague memory of what seemed to work.

I am no longer asking one model to remember the entire process and judge its own work in the same pass. I can open a project months later and see the source, the decisions, the review evidence, and the exact file that shipped.

## What I made public

I did not dump the private glue that contains my dashboard paths, account connections, or credentials. That code would be unsafe to publish and hard for anyone else to run.

I published the portable parts:

- an installable `make-video-pipeline` skill
- the full skill and artifact map
- separate generated-voice and real-voice lane instructions
- the staged prompt pack
- the shot-plan schema and example
- deterministic HyperFrames and GSAP rules
- live, scrubbable motion examples
- the rendered-frame linter method, implementation, and copyable build prompt
- the visual, audio, cover, seal, and publishing gates

The private adapters will differ for every dashboard and posting account. The files above contain the decisions, thresholds, schemas, and review loop that make the process work.

The public repository now includes the complete skill map, a copyable starter skill, the prompt pack, live GSAP examples, the shot-plan format, and the rendered-frame linter design:

[github.com/Adam-Rosler/hyperframes-animation-workflow](https://github.com/Adam-Rosler/hyperframes-animation-workflow)
