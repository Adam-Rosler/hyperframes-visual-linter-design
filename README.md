# The animation workflow I use with AI

Most weak AI animation starts with one oversized request: write the story, invent the design, animate it, and judge the result.

This repo contains the smaller workflow I use for HyperFrames videos. Each stage produces something I can inspect before the next stage starts.

- [Read the article](ARTICLE.md)
- [Follow the full workflow](WORKFLOW.md)
- [Use the prompt pack](PROMPTS.md)
- [Open the live motion examples](https://adam-rosler.github.io/hyperframes-animation-workflow/)
- [Read the rendered-frame linter design](VISUAL-LINTER.md)
- [Give the linter prompt to an agent](VISUAL-LINTER-PROMPT.md)

The examples use HTML, CSS, GSAP, and one paused timeline. The planning and review method also transfers to other animation stacks.

## What is included

- Four runnable motion examples with play, pause, replay, and frame scrubbing
- A real `shot-plan.json` example
- Exact starting ranges for entrances, exits, staggers, holds, and transitions
- Four prompts for concept, shot planning, scene authoring, and review
- The geometry-capture schema and classifier thresholds for the visual linter

## Why I did not publish the production file

My production checker knows about my project schema, render API, caption lanes, acknowledgement files, and local asset layout. Publishing that file unchanged would make people remove my plumbing before they could use the useful part.

`VISUAL-LINTER.md` contains the reusable method: browser setup, timeline seeking, element capture, persistence, thresholds, findings, trace hashing, and implementation pseudocode. The live examples are clean standalone code.

MIT licensed.
