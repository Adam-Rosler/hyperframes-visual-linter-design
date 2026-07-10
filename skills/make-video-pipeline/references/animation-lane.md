# Generated-voice animation lane

## Script

Write one sentence per frame or narration beat in `script.md`. Keep each sentence connected to the prior beat.

Run AI-written narration through a humanization pass before audio. Read it aloud.

## Voice

Generate one voice file per frame. Local files make one-line repair possible.

Normalize all providers into:

```json
[
  { "id": "w0", "text": "Hello", "start": 0.0, "end": 0.5 }
]
```

Provider timing:

- HeyGen: native words
- ElevenLabs: transcribe generated audio
- Kokoro: transcribe generated audio

Write `audio_meta.json` with provider, paths, durations, words, BGM, and SFX.

## Visual planning

Write `shot-plan.json` before composition code.

Use at least three broad motion families for a multi-beat short. Changing axis does not create a new family.

Pick two to four compatible motion rules per scene:

- kinetic type
- SVG path draw
- mask reveal
- focus pull
- counter/fill
- terminal trace
- physical impact
- camera move
- one heavier 3D/canvas/shader technique for selected hero beats

## HyperFrames

Register one paused timeline:

```js
const tl = gsap.timeline({ paused: true });
window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
```

Starting timing:

| Motion | Range |
| --- | --- |
| First action | 0.10 to 0.30s after cut |
| Percussive move | 0.15 to 0.30s |
| Normal entrance | 0.30 to 0.50s |
| Deliberate move | 0.50 to 0.80s |
| Exit | about 0.25s |
| Full stagger | under 0.50s |
| Motionless hold | under 1.20s in most scenes |

Use out eases for arrivals, in eases for exits, and inOut for continuous moves. Reserve linear motion for a mechanical or constant-speed behavior.

## Voice audit

Transcribe the rendered/generated voice and compare it with the locked script. Regenerate only failed frames.
