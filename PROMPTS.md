# Prompt pack

Use these prompts in sequence. Save each response. Review it before sending the next prompt.

Replace every value inside angle brackets.

## Prompt 1: concept and style frame

```text
Act as the motion director for a short animated explainer.

Inputs

Topic:
<TOPIC>

Script or notes:
<SCRIPT_OR_NOTES>

Audience:
<AUDIENCE>

Format:
<WIDTH>x<HEIGHT>, <FPS>fps, maximum <SECONDS>s

Your job in this step is design direction. Do not write animation code.

Produce:

1. Mechanism sentence
Write one sentence describing the single behavior the video explains. If the input contains multiple mechanisms, say which one you selected.

2. Viewer change
State the viewer's probable starting belief and the understanding they should leave with.

3. Controlling metaphor
Propose three topic-specific metaphors based on what the mechanism does. Reject generic dashboards, database cylinders, floating cards, boxes and arrows, and decorative shapes. Rank the ideas and select one.

4. Style frame
Describe the strongest paused frame in exact visual terms:
- focal object
- composition
- background, middle, and foreground layers
- palette with color roles
- typography
- material and lighting
- safe areas

5. Final frame
Describe the exact final frame. It must work as a thumbnail.

6. Negative list
List the visual defaults this project should avoid.

Keep the response under 900 words. Use concrete nouns and motion-capable objects.
```

Stop and review the metaphor. Do not continue if the visual only decorates the narration.

## Prompt 2: shot plan

```text
Create a beat-by-beat shot plan from the approved design.

Approved design:
<PASTE_PROMPT_1_RESULT>

Timed script:
<PASTE_SCRIPT_WITH_TIMESTAMPS>

Return valid JSON only.

Use this shape:

{
  "schemaVersion": 1,
  "format": {
    "width": <WIDTH>,
    "height": <HEIGHT>,
    "fps": <FPS>,
    "durationS": <SECONDS>
  },
  "mechanism": "...",
  "controllingMetaphor": "...",
  "styleFrame": {
    "palette": ["#000000"],
    "type": "...",
    "finalFrame": "..."
  },
  "namedRhythm": "...",
  "beats": [
    {
      "id": "b1-hook",
      "timeS": [0, 4],
      "narration": "...",
      "viewerQuestion": "...",
      "finalFrame": "...",
      "motionFamily": "...",
      "motionVerbs": ["..."],
      "techniques": ["..."],
      "depthStack": ["background", "middle", "foreground"],
      "legibilityPlan": "...",
      "transitionOut": "..."
    }
  ],
  "varietyBudget": {
    "maxSharedMotionFamilyRatio": 0.6,
    "heroBeats": ["..."],
    "forbiddenRepeats": ["same fade-and-rise entrance across beats"]
  },
  "qaTargets": {
    "sampleFrames": 16,
    "seamsS": [],
    "manualReviewPasses": 3
  }
}

Rules:

- Each beat must change what the viewer understands.
- Describe the final paused frame before the motion.
- Give every visible element a motion verb.
- Use at least three broad motion families when the video has at least three beats.
- Changing an entrance axis does not create a new motion family.
- Keep one primary transition for connected beats.
- Reserve expensive 3D, canvas, or shader work for one to three hero beats.
- Put the energy peak on the payoff.
- Keep readable copy clear of captions and platform controls.
```

Validate the JSON before using it.

## Prompt 3: build one scene

```text
Build one scene from an approved shot plan.

Technology:
- HTML and CSS for the visible end state
- GSAP 3 for motion
- one paused timeline registered at window.__timelines.main
- fixed canvas <WIDTH>x<HEIGHT>
- duration <DURATION>s at <FPS>fps

Approved global design:
<PASTE_CONCEPT_AND_STYLE_FRAME>

Beat:
<PASTE_ONE_BEAT_OBJECT>

Requirements:

1. Build the complete visible final frame in static HTML and CSS first.
2. Name the motion verb for each visible element in a short code comment near its timeline block.
3. Compose two to four motion patterns that serve the mechanism.
4. Structure the beat as build, readable hold, and resolution.
5. Start the first action 0.1 to 0.3 seconds after the cut.
6. Use explicit fromTo tweens for scene entrances.
7. Use out eases for arrivals, in eases for exits, and inOut for continuous moves.
8. Keep the full stagger under 0.5 seconds.
9. Put ambient motion on the same paused timeline and use a finite repeat.
10. Animate transforms, opacity, color, backgroundColor, or borderRadius. Do not tween width, height, top, left, display, or visibility.
11. If one object needs two transform behaviors, put them on a wrapper and child.
12. Use seeded values for random-looking placement.
13. Keep the focal subject and readable text inside the canvas at held states.
14. Give readable text an opaque legible surface over busy imagery.
15. Return a complete runnable HTML file.

Do not redesign the approved metaphor. Do not add another dashboard, card stack, or generic decorative glow.

After the HTML, include a short verification note with:
- timeline duration
- selected motion families
- entrance durations and eases
- transition behavior
- exact times worth capturing for review
```

Build one or two related beats per request. Smaller ownership makes review and repair easier.

## Prompt 4: render review and repair

```text
Review the rendered animation as an editor and motion designer.

Approved design and shot plan:
<PASTE_RELEVANT_DESIGN_AND_BEATS>

Source:
<PASTE_OR_ATTACH_SOURCE>

Rendered evidence:
<ATTACH_CONTACT_SHEET_AND_KEY_FRAMES>

Geometry findings:
<PASTE_FINDINGS_JSON_OR_NONE>

Inspect:

- whether the visual behavior explains the mechanism
- frame fill and hierarchy
- repeated layout or motion families
- entrance, hold, and exit timing
- ease choice and weight
- transition continuity
- text legibility
- clipping, occlusion, overflow, and platform keepouts
- blank, black, frozen, or double-exposed seam frames

Return at most six findings, ordered by effect on the viewer.

For each finding provide:
- scene and timestamp
- visible symptom
- specific cause in the source
- selector or code location
- smallest repair
- exact frame to inspect after the change

Avoid broad requests such as "add polish," "make it dynamic," or "improve pacing."

If you can edit the files, apply the repairs. Preserve the approved concept and unrelated timing. Render the affected frames again and report what changed.
```

For a machine-readable browser geometry checker, use [VISUAL-LINTER-PROMPT.md](VISUAL-LINTER-PROMPT.md).
