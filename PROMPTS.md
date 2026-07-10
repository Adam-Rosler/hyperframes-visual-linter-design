# Prompt pack

Installing [`make-video-pipeline`](skills/make-video-pipeline/SKILL.md) is the closest version of the real workflow. These prompts are the manual equivalent for agents that do not support skills.

Do not paste every prompt at once. Save and review each artifact before continuing.

## 0. Production lead

```text
Own this video from source to a verified final MP4.

Source:
<IDEA, SCRIPT, ARTICLE, URL, PR, MUSIC TRACK, OR RECORDING PATH>

Audience:
<AUDIENCE>

Destination:
<SHORTS / REELS / TIKTOK / YOUTUBE / OTHER>

Route the source into one lane:
- generated-voice animation
- real-voice face-cam
- beat-driven music video

Do not start by writing animation code.

Create and maintain these artifacts as relevant:
project.json
brief.md
design.md
script.md
infographics.md
transcript.json
shotlist.json
edl.json
audio_meta.json
shot-plan.json
hf/index.html
hf/review/findings.json
hf/review/acks.json
hf/review/ship-seal.json
out/<slug>.mp4
analytics-synthesis.md

Keep creative files on disk. Use one lifecycle owner for project stage, render jobs, captions, and posting state.

At every stage, state:
- artifact created or changed
- evidence reviewed
- gate result
- next stage
```

## 1. Route and design

```text
Act as the production editor and motion director.

Input:
<SOURCE OR NOTES>

Format:
<WIDTH>x<HEIGHT>, <FPS>fps, maximum <SECONDS>s

Produce:

1. Source lane
Choose generated-voice animation or real-voice face-cam. Explain the choice in one sentence.

2. Mechanism or takeaway
Write one sentence describing the behavior or idea this video teaches. Split the concept if the sentence contains multiple mechanisms.

3. Viewer change
State the viewer's starting belief and what they should understand at the end.

4. Controlling metaphor
Propose three metaphors based on what the mechanism does. Reject generic dashboards, database cylinders, floating cards, boxes and arrows, random particles, and decorative tech imagery. Select one.

5. Locked style frame
Describe the strongest paused frame:
- focal object
- composition
- background, middle, and foreground
- palette with color roles
- typography
- material and lighting
- caption and platform keepouts

6. Final frame
Describe the exact final MP4 frame. It must also work as a crop-safe thumbnail.

7. Rhythm and beats
Name the energy pattern. Put the peak on the payoff. List beat windows.

8. Negative list
Name the visual and writing defaults this video must avoid.

Write brief.md and design.md. Do not write animation code.
```

When choosing an idea from performance data, add this source-evidence block before the route prompt:

```text
Pressure-test this idea using two evidence sets when available:

1. External demand
- use a current vetted creator database
- compare each post with that creator's own median
- do not rank by raw views
- carry over the topic signal, not another creator's wording or structure

2. Own-channel evidence
- group platform copies of one video by posting result ID
- compare results with each platform's own median
- check the shipped catalog for duplicates or saturation
- cite the posts and numbers behind every claim

Return evidence for or against producing the idea. Do not write the script yet.
```

## 2A. Edit a real recording

```text
Edit this face-cam transcript without changing the speaker's words.

Intent:
<VIDEO TAKEAWAY>

Transcript:
<TRANSCRIPT JSON WITH WORD INDEX, TEXT, START, END, LOGPROB,
IS_DISFLUENCY, IS_TRUNCATED, GAP_AFTER_MS, GAP_AFTER_CLASS>

Read the full transcript before deciding how many standalone videos it contains.

For each selected video:
- open with the strongest hook from anywhere in the recording
- remove failed takes, cutoff words, fillers, repeated setup, and editor asides
- select the cleanest version of repeated thoughts
- preserve natural joins
- keep every clip as a contiguous source phrase
- reorder complete phrases only when the join remains natural
- keep the shortest cut that preserves the payoff

Never:
- synthesize a missing word
- splice a sentence from scattered words
- rewrite the transcript
- humanize recorded speech

Return valid shotlist.json:

{
  "topic": "...",
  "intent": "...",
  "clips": [
    {
      "id": "c0",
      "source_start": 18.2,
      "source_end": 21.7,
      "text": "Exact words from the transcript.",
      "word_idxs": [42, 43, 44, 45]
    }
  ],
  "discarded": [
    {
      "source_range": [4.9, 8.1],
      "reason": "failed take"
    }
  ]
}

Before accepting the output, rebuild every clip's text from word_idxs and verify:
- normalized text matches
- source_start/source_end match first/last word within 50ms
- no unknown or duplicate indexes
- no is_truncated word is selected
```

## 2B. Write and time generated voice

```text
Write narration for the approved design.

Approved design:
<DESIGN.MD>

Write script.md with one sentence per frame or narration beat. Each sentence must advance the prior beat.

Remove:
- canned openings
- repeated summaries
- hype and vague significance
- em dashes
- forced three-part lists
- fake tension
- generic conclusions

Read the script aloud and revise awkward lines.

Create one voice request per frame. Do not generate one monolithic narration file.

Normalize every provider into:
[
  { "id": "w0", "text": "word", "start": 0.0, "end": 0.5 }
]

Use native words when the TTS provider returns them. Otherwise transcribe the generated audio.

Write audio_meta.json with:
- provider and voice ID
- frame/scene ID
- audio path
- duration
- words
- BGM
- SFX
```

## 3. Direct the face-cam visuals

```text
Create edl.json from the validated shotlist and approved infographic assets.

Inputs:
<SHOTLIST.JSON>
<INFOGRAPHICS.MD>
<DESIGN.MD>

For educational shorts:
- use half-screen teaching surface plus face by default
- keep at least 65% of beats non-face
- allow no more than one face_only beat in a row
- use an approved infographic still when it teaches the beat
- animate only when motion adds information
- reserve a caption strip that covers neither face nor teaching labels
- vary motion_style across animated beats

Each beat needs:
- clip_id
- treatment
- geometry
- scene_prompt
- infographic_asset or authored-scene target
- motion_style when animated
- captions
- rationale

Return valid JSON only.
```

## 4. Create the animated shot plan

```text
Create shot-plan.json from the approved design, narration timing, and assets.

Inputs:
<DESIGN.MD>
<SCRIPT OR SHOTLIST>
<WORD TIMESTAMPS>
<ASSET INVENTORY>

Return valid JSON.

Every beat needs:
- id and timeS
- narration
- viewerQuestion
- finalFrame
- motionFamily
- motionVerbs
- techniques
- depthStack
- legibilityPlan
- transitionOut

Rules:
- describe the final paused frame before motion
- give every visible element a verb or deliberate stillness
- use at least three broad motion families in a multi-beat short
- keep any family, axis, ease shape, or duration band below about 60% of entrances
- use one primary transition for connected beats
- reserve heavy 3D/canvas/shader work for selected hero beats
- place the visual energy peak on the payoff
```

## 5. Build one scene

```text
Build one scene from the approved design and one shot-plan beat.

Technology:
- HTML and CSS held state
- GSAP 3
- one paused timeline at window.__timelines.main
- fixed canvas <WIDTH>x<HEIGHT>
- duration <DURATION>s at <FPS>fps

Requirements:
- build the complete visible end state first
- name each element's motion verb in a short code comment
- compose two to four motion patterns
- structure build, readable hold, and resolve
- start the first action 0.1 to 0.3s after the cut
- use explicit fromTo entrances
- keep the full stagger under 0.5s
- use finite ambient motion on the paused timeline
- animate transforms, opacity, color, backgroundColor, or borderRadius
- split competing transforms across wrapper and child
- seed random-looking values
- keep required media local
- keep focal subject and readable text inside held canvas states
- return complete runnable HTML

After the code report:
- timeline duration
- motion families
- entrance durations/eases
- transition
- exact capture times for review
```

## 6. Review and repair

```text
Review this rendered video as an editor, motion designer, and QA engineer.

Approved artifacts:
<DESIGN, SCRIPT/SHOTLIST, EDL, SHOT PLAN>

Rendered evidence:
<CONTACT SHEET, KEY FRAMES, SEAM FRAMES>

Machine findings:
<FINDINGS JSON>

Find at most six issues, ordered by effect on the viewer.

For each provide:
- scene and timestamp
- visible symptom
- source cause
- selector or file location
- smallest repair
- frame to inspect after repair

Check:
- mechanism and teaching value
- frame composition
- repeated layout or motion
- timing and easing
- scene continuity
- text legibility
- clipping, overflow, occlusion, and keepouts
- blank, black, frozen, or double-exposed seams
- face/eye occlusion where face-cam and overlays coexist

Avoid "add polish," "make it dynamic," and broad redesigns.

Apply scoped fixes when authorized. Rerender affected frames. Run the visual and audio gates again. Mark review findings accepted only with a concrete reason tied to current evidence.
```

## 7. Finish and ship

```text
Finish the verified video.

1. Run the lane-specific audio audit.
2. Build on-screen captions from normalized word timestamps.
3. Write separate platform captions and validate each length.
4. Humanize AI-written platform copy.
5. Generate several crop-safe cover candidates.
6. Open and choose the strongest candidate.
7. Bake it as the final MP4 frame.
8. Rerun visual checks because the MP4 changed.
9. Seal source, findings/acks, and final MP4.
10. Before publishing, verify the seal and confirm the schedule or queue slot.
11. Record returned post IDs.
12. Archive only after the posting service reports success.

Report the final MP4 path, duration, dimensions, audio result, gate result, cover state, and seal state.
```

## 8. Feed results into the next brief

```text
Analyze the published video after usable platform metrics exist.

Group every platform copy by posting result ID. For each platform, calculate medians from this channel's own history.

Tag each result:
- hit: above 2x median views
- normal: 0.5x to 2x median views
- bomb: below 0.5x median views

Use only returned fields such as views, likes, comments, shares, posting time, and shipped caption. Do not invent retention, saves, watch time, demographics, or comment text.

Support every conclusion with a named post and real numbers. State weak sample sizes plainly.

Write analytics-synthesis.md with:
- channel principles supported by current data
- a catalog of what already shipped
- saturated, emerging, and untouched topic families
- audience language present in the available copy or comments
- cross-platform mismatches
- three to five concrete production decisions

This file is evidence for the next route. It is not permission to copy another post.
```
