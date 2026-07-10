# Real-voice face-cam lane

Treat recorded speech as immutable source.

## Before recording

Create `infographics.md` with four to eight pause-readable teaching frames. Generate candidate assets while the recording happens. Wait for real delivery before timing the edit.

## Ingest

Normalize:

- orientation using rotation metadata
- canvas and frame rate
- mono 48kHz audio
- face-aware crop with hair and chin clearance
- source hash and metadata

## Transcribe

Use word-level ASR. The production record should include:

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

Tighten word boundaries to the speech envelope before computing gaps. Do not alter audio.

## Restructure

Read the full transcript and choose the number of complete videos it contains.

For each video:

- remove failed takes and fillers
- choose the cleanest repeated thought
- move the strongest hook to the front
- keep selected audio as contiguous phrases
- write `shotlist.json` with source times and word indexes

Validate:

- clip text equals referenced transcript words
- start/end match first/last word within 50ms
- no unknown or duplicated word indexes
- no truncated word enters the cut

Never synthesize a missing word or rewrite spoken copy.

## Direct

Write `edl.json`.

For educational shorts:

- use half-screen teaching surface plus face by default
- keep at least 65 percent of beats non-face
- allow at most one `face_only` beat in a row
- map approved infographic assets
- assign motion style only when animation improves teaching
- reserve a caption strip away from the face and teaching surface

## Face audit

Measure:

- integrated loudness in [-18, -14] LUFS
- truncated-word leakage
- cut-boundary silence
- shot-list validity
- render duration
- face and head framing in the rendered MP4

Do not normalize or resynthesize source speech after editing.
