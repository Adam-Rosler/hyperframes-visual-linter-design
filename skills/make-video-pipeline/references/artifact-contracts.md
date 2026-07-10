# Artifact contracts

Use files as handoffs between skills. Do not rely on chat history as project state.

## Common files

```text
project.json
brief.md
design.md
script.md                 # generated-voice lane
infographics.md           # face-cam prep
transcript.json           # face-cam or post-TTS words
shotlist.json             # face-cam selected source clips
edl.json                  # face-cam treatment plan
audio_meta.json           # voice, timing, music, SFX
shot-plan.json            # animated beat plan
hf/index.html
hf/scenes/*.html
hf/review/findings.json
hf/review/acks.json
hf/review/ship-seal.json
out/<slug>.mp4
analytics-synthesis.md       # post-publish evidence for the next route
```

## Project state

Record:

```json
{
  "slug": "topic",
  "format": "short",
  "source": { "kind": "vo" },
  "stage": "made",
  "captions": {},
  "posting": {}
}
```

Use `source.kind` to route audits and fixes:

- `vo`: generated narration
- `face`: real source recording
- `hybrid`: both

Prefer an API or a single lifecycle owner for `stage`, render jobs, captions, and posting state. Keep creative files editable on disk.

## Design contract

`design.md` must lock:

- mechanism
- metaphor
- style frame
- final frame
- palette and type
- named rhythm
- beat timing
- motion-family matrix
- keepouts
- assets
- negative list

## Shot plan

```json
{
  "id": "b2-reuse",
  "timeS": [6.2, 11.4],
  "viewerQuestion": "What changes on the next token?",
  "finalFrame": "A token bypasses the print station and reaches saved work.",
  "motionFamily": "line-draw",
  "motionVerbs": ["routes", "locks", "counts-down"],
  "techniques": ["svg-path-draw", "counter", "focus-pull"],
  "depthStack": ["route grid", "token and path", "labels"],
  "legibilityPlan": "Opaque labels outside caption keepouts.",
  "transitionOut": "velocity-matched-upward"
}
```

## Finding

```json
{
  "tier": "error",
  "code": "clipped_text",
  "selector": "#title",
  "timeRangeS": [4.5, 5.0],
  "persistenceMs": 500,
  "message": "#title is clipped 30px by #reveal-mask.",
  "fixHint": "Move it inside the mask or reduce the inset."
}
```

Seal acknowledgements against the current trace and MP4 hash.
