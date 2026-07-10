# Gates and handoff

## Static checks

Run:

```bash
npx hyperframes lint
npx hyperframes validate
npx hyperframes inspect
```

Capture assembled snapshots when sub-compositions exist.

## Human frame review

Render a draft and open:

- entrance frames
- readable holds
- payoff frames
- both sides of each scene seam
- a full contact sheet

Use at least three render, look, and repair passes for substantial animation.

Review concept, hierarchy, repetition, density, continuity, and final-frame strength.

## Rendered-browser geometry

At fixed sample times:

1. seek the animation
2. wait one animation frame
3. capture all visible elements
4. store selector, text, rect, cumulative opacity, z-order, paint, clipping, overflow, and track metadata
5. accumulate findings by persistence key

Classify off-canvas subjects, safe-zone breaches, caption/camera collisions, overflow, clipped text, text occlusion, atomic-label truncation, centering, and optional graphic collision.

Use 250ms as a starting persistence floor. Give short labels a stricter occlusion threshold than paragraphs.

Fail undriven or static sweeps.

## Acknowledgements

Allow written `design` or `false-positive` decisions for review findings. Require a concrete reason.

Do not allow an acknowledgement to clear a hard defect.

Hash the exact trace and MP4. Mark old acknowledgements stale after a rerender.

## Review flags

Route by flag kind and source lane. Use one commit per fix. Rerender, audit, and lint before resolution.

## Cover

Generate multiple crop-safe candidates. Open them. Choose one. Bake it into the final MP4.

Rerun the visual gate because the MP4 changed.

## Ship seal

Seal:

- composition source hash
- findings/acknowledgements hash
- final MP4 hash

Verify the seal immediately before upload.

## Publish

Validate platform-specific captions. Confirm schedule or queue placement. Upload the sealed file. Record returned post IDs.

Archive only after the posting service reports success.

## Post-publish evidence

Keep the returned posting result ID so platform copies can be grouped as one video. Once performance data exists, compare each result with the channel's own per-platform medians and write a concise synthesis for the next routing pass.

Use the metrics the provider returns. Do not manufacture retention, saves, watch time, demographics, or confidence from basic engagement counts.
