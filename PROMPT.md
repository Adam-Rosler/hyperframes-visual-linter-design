# Copy-paste implementation prompt

Build a browser-rendered visual linter for a HyperFrames-style animation system.

Do not rely on source lint alone. Do not rely on screenshot review alone. The checker must inspect the rendered browser timeline.

Implement the design in `DESIGN.md`.

The linter must:

1. Open the composition in headless Chrome at the authored canvas size.
2. Seek the animation timeline at fixed sample times.
3. Wait one `requestAnimationFrame` after each seek.
4. Capture every visible DOM element with `getBoundingClientRect()`.
5. Store selector, own text, class list, track index, rect, opacity, z-index, DOM order, paint signals, clip-path cut amount, text overflow, and semantic flags.
6. Run deterministic classifiers for off-canvas content, safe-zone breaches, caption/camera band collisions, text overflow, clipped text, text occlusion, optional generic box collision, legible-surface nudges, and centering balance.
7. Accumulate observations by persistence key before emitting findings.
8. Emit findings with selector, timestamp or time range, pixel measurement, tier, code, and mechanical fix hint.
9. Hash the exact geometry trace used for judgment so old acknowledgements go stale after layout changes.
10. Fail the gate on undriven sweeps, static sweeps, unacknowledged errors, or stale acknowledgements.

The output should help an agent fix the layout without guessing. Example finding style:

Selector `#title` is clipped 30px by an ancestor `clip-path` at 4.5s. Move it inside the scene box or remove the clipping inset.

Selector `#dossier` overlaps the caption band by 105px from 11.5s to 13.0s. Move the scene slot above the caption band or shorten its height.

Selector `#stamp` covers more than 15 percent of an atomic label. Fade the label out before `#stamp` lands or move `#stamp` away from the label.

