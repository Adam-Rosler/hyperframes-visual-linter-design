# HyperFrames visual linter design

Source lint can pass while the rendered frame is broken.

This repo documents the browser-rendered visual linter design I used for HyperFrames: a headless Chrome geometry sweep that seeks the animation timeline, captures every visible DOM element, and classifies visual failures like text occlusion, caption-band collisions, clipped text, off-canvas content, unsafe zones, and stale acknowledgements.

Start here:

- `DESIGN.md`: full rebuildable method and classifier spec
- `PROMPT.md`: copy-paste prompt to give an agent or engineer

Core idea:

Run the animation in Chrome. Seek the timeline. Capture every visible element. Classify the rendered geometry. Return selector, timestamp, measurement, and fix.

