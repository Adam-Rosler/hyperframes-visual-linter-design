# Skill map

The pipeline is a graph of ownership. One orchestration skill holds the route and completion standard. Domain skills own narrower decisions. Scripts handle steps where improvisation would create bad state or inconsistent output.

## Graph

```mermaid
flowchart TD
    A[Idea or recording] --> B[make-video]
    R[refresh-creators] --> S[Creator database]
    S --> B
    B --> C{Source lane}
    C -->|Generated voice| D[humanize + hyperframes-media]
    C -->|Real face-cam| E[iphone-recorder + Scribe]
    D --> F[design.md + script.md + audio_meta.json]
    E --> G[transcript.json + shotlist.json + edl.json]
    F --> H[hyperframes-creative]
    G --> H
    H --> I[shot-plan.json]
    I --> J[hyperframes-core + hyperframes-animation]
    J --> K[HyperFrames CLI]
    K --> L[Contact sheet + rendered-frame checker]
    L --> M[Audio audit + cover + captions]
    M --> N[Ship seal]
    N --> O[publish]
    O --> P[video-analytics]
    P --> Q[Analytics synthesis]
    Q --> B
```

## Ownership table

| Skill or gate | Trigger | Reads | Writes or controls | Boundary |
| --- | --- | --- | --- | --- |
| `refresh-creators` | The creator database is stale or an idea session needs current demand | Vetted watchlist, Business Discovery results, new reel media | Current reel metrics and local Whisper transcripts | It fills the database. It does not author the idea. |
| `make-video` | Any request to make, cut, or animate a finished video | Idea, recording, channel rules, project state | Lane choice, project structure, design contract, completion evidence | It coordinates the workflow. It does not contain every API or motion recipe. |
| `humanize` | AI-written script, title, or platform copy | Draft text and optional voice samples | Revised written copy | Never rewrites recorded face-cam speech. |
| `iphone-recorder` | A face-cam recording session is needed | Script or cue card, quality request, session name | Phone URL, saved take, take metadata, transcript sidecars | It captures source. It does not decide the edit. |
| `hyperframes` | Any video or animation request | User intent and available inputs | Workflow route and domain-skill selection | It is a router, not the composition contract. |
| `hyperframes-core` | Composition HTML is being written or edited | Design, timing, media paths | Clips, tracks, data attributes, one registered seekable timeline | It owns render correctness, not creative direction. |
| `hyperframes-creative` | Visual direction, narration, palette, or beat planning | `design.md`, channel identity, brief | Style frame, beat direction, typography, visual concept | It does not supply low-level tween recipes. |
| `hyperframes-animation` | Motion is being authored | Shot plan, selected motion family, runtime | Atomic rules, timelines, transitions, adapter-specific code | It obeys the core deterministic contract. |
| `hyperframes-media` | Voice, transcription, captions, BGM, SFX, or cutouts are needed | Script, audio request, source media | `audio_meta.json`, normalized words, voice, music, SFX, caption data | Provider choice cannot change the downstream word schema. |
| `media-use` | A composition needs an image, icon, BGM, or SFX | Natural-language intent, project inventory, caches | Frozen local asset and provenance ledger | It returns a path, not pages of search results. |
| `hyperframes-cli` | Project scaffold, checks, preview, or render | HyperFrames project | Lint/validate/inspect output, snapshots, MP4 | A successful command does not replace visual review. |
| rendered-frame checker | A draft MP4 and composition exist | Render, DOM trace, format spec, design contract | `findings.json`, `acks.json`, `ship-seal.json` | Hard defects cannot be acknowledged away. |
| flag router | A reviewer flags a frame | Flag kind, timestamp, source lane, project files | One scoped fix, one commit, rerender/audit/lint | Face-cam voice fixes must come from source takes. |
| `publish` | A sealed MP4 and platform captions are ready | Final MP4, captions, ship seal, connected accounts | Scheduled post IDs and archived project | It requires schedule confirmation and a valid seal. |
| `video-analytics` | Shipped posts have performance data or the next idea needs pressure-testing | Post IDs, platform metrics, shipped captions | Baselines, hit/normal/bomb tags, decisions, synthesis for `make-video` | It uses available metrics and never invents retention or watch-time data. |

## The handoff files

The agent does not pass the production state through chat memory. It writes files that can be inspected and versioned.

| File | Owner | Purpose |
| --- | --- | --- |
| `project.json` | Project API or lifecycle layer | Source lane, format, stage, job status, social captions, posting state |
| `brief.md` | `make-video` and creative direction | Topic, audience, mechanism, constraints, asset plan |
| `design.md` | `make-video` + `hyperframes-creative` | Locked metaphor, style frame, palette, rhythm, beats, final frame |
| `script.md` | Animation voice lane | Locked written narration, one sentence per frame or beat |
| `infographics.md` | Face-cam prep | Pause-readable teaching frames that can be created while recording |
| `transcript.json` | Scribe or HyperFrames transcription | Word times, confidence, disfluencies, truncations, silence classes |
| `shotlist.json` | Face-cam editor | Exact source clips and word indexes selected for the final cut |
| `edl.json` | Face-cam director | Per-beat treatment, geometry, infographic asset, motion style |
| `audio_meta.json` | `hyperframes-media` | Voice provider, durations, word timing, BGM, SFX |
| `shot-plan.json` | Animation workbench | Final frame, motion family, verbs, depth, legibility, transitions |
| `hf/index.html` | HyperFrames author | Assembled composition and timeline |
| `hf/scenes/*.html` | Scene author | Optional per-beat sub-compositions |
| `findings.json` | Rendered-frame checker | Measured defects and review calls |
| `acks.json` | Reviewer | Design/false-positive decisions tied to current evidence |
| `ship-seal.json` | Gate | Hashes proving source, acknowledgements, and MP4 still match |
| `out/<slug>.mp4` | Render and cover tools | The one deliverable, with the thumbnail baked as its final frame |
| `analytics-synthesis.md` | `video-analytics` | Own-channel baselines, shipped catalog, topic map, audience language, next decisions |

## Generated-voice lane

`make-video` locks `design.md` and `script.md`. `humanize` edits the written narration before audio. `hyperframes-media` generates one voice file per frame or beat, preserving the ability to replace a line without disturbing every later line.

HeyGen returns native word timestamps. ElevenLabs and Kokoro run through transcription after synthesis. Every path normalizes into:

```json
[
  { "id": "w0", "text": "Hello", "start": 0.0, "end": 0.5 }
]
```

The agent groups frame audio into scenes, writes `shot-plan.json`, authors the HyperFrames composition, then renders and gates it.

## Real-voice face-cam lane

The recorder captures the take. Ingest handles rotation, target frame rate, canvas dimensions, face-aware cropping, source audio, and source hashing.

Scribe writes exact word boundaries plus:

- log-probability confidence
- disfluency flags
- truncated-take flags
- gap duration and class
- speech-envelope boundary trims

The editor selects and reorders contiguous phrases. A validator rebuilds each clip's text from its referenced word indexes. My recorded voice never enters `humanize` and is never resynthesized.

The director writes `edl.json`. Educational shorts default to half-screen teaching frames, enforce at least 65 percent non-face treatments, and reject more than one bare-face beat in a row.

## Visual production

`hyperframes-creative` locks concept and composition. `hyperframes-animation` picks two to four motion rules per scene. `hyperframes-core` enforces one paused timeline and deterministic seeking. `media-use` freezes real assets. `hyperframes-cli` handles the development loop.

The broad rules:

- build the held frame before motion
- give every visible element a verb or deliberate stillness
- use at least three motion families in a multi-beat short
- keep any family, axis, ease shape, or duration band below about 60 percent of entrances
- render the same time to the same pixels
- inspect frames and seams instead of trusting source code

## Quality and shipping

The contact sheet is for taste. The rendered-frame checker is for measurable layout behavior. The audio audit changes by source lane.

The cover tool generates crop-safe options, and the agent picks one by looking at the images. Applying it changes the MP4 and invalidates the ship seal, so the gate runs again.

`publish` verifies the final seal, confirms the schedule, posts the file with platform-specific captions, records the returned IDs, and archives the project only after the posting service reports success.

## Demand and performance loop

`refresh-creators` runs before an idea session when the external database is stale. It syncs the watchlist, fetches current reel metrics, and transcribes new reels. `make-video` ranks those posts against each creator's own median instead of treating raw views as demand.

After publishing, `video-analytics` groups copies of the same video by `post_result_id`. It computes per-platform medians from my own history and labels results as hit above 2 times median views, normal from 0.5 to 2 times, or bomb below 0.5 times.

The handoff back to `make-video` contains evidence, not a generated topic list. The production skill uses that evidence to avoid duplicates, test a hook against real channel behavior, and choose what deserves another production cycle.
