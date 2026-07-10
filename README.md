# The actual AI video pipeline

This repo documents the production system I use to take an idea or raw recording through demand research, scripting, transcription, voice, visual direction, HyperFrames animation, rendered-frame review, repair, covering, publishing, and performance feedback.

The process runs through skills. Each skill owns a narrow part of the job, writes a reviewable artifact, and hands that artifact to the next stage.

- [Read the full article](ARTICLE.md)
- [See what every skill owns](SKILL-MAP.md)
- [Follow the operational workflow](WORKFLOW.md)
- [Install the public starter skill](skills/make-video-pipeline/SKILL.md)
- [Use the staged prompt pack](PROMPTS.md)
- [Open the live motion examples](https://adam-rosler.github.io/hyperframes-animation-workflow/)
- [Read the rendered-frame linter design](VISUAL-LINTER.md)
- [Give the visual-linter prompt to an agent](VISUAL-LINTER-PROMPT.md)

## Install the starter skill

```bash
npx skills add Adam-Rosler/hyperframes-animation-workflow \
  --skill make-video-pipeline
```

Then ask:

```text
Use $make-video-pipeline to take this idea or recording through a complete, verified video workflow.
```

The starter skill contains separate references for animation, face-cam, artifact contracts, and finishing gates. An agent loads the relevant lane instead of carrying the whole manual in every prompt.

## What is included

- The complete two-lane workflow: generated voice animation and real-voice face-cam
- The actual skill graph and handoff files
- Scribe transcription schema, boundary refinement, and verbatim cut validation
- TTS provider routing and word-timing paths
- Design and shot-plan contracts
- Deterministic HyperFrames and GSAP rules
- Live seekable motion examples
- Contact-sheet review and rendered-geometry linting
- ACK invalidation, cover resealing, and publish/archive gates
- Creator-demand refresh and own-channel analytics feedback

Credentials, private account identifiers, and machine-specific authentication files are excluded. The methods, thresholds, artifacts, prompts, and public skill are included.

MIT licensed.
