# Production Workflow

## Story structure

Before writing the story, classify the run:

- `demo`: reproduce the bundled canonical film and keep every cat element.
- `product`: use the supplied icon, recording and approved copy. If cats are clearly absent from the product identity, set `catElements` false and remove the cat opening, cat-only widgets/copy, meow and unused cat assets from the final archive.

Do not use cat elements as generic decoration for a non-cat product. If classification is ambiguous, ask one concise question.

Before rendering a product preview, state the App-specific generated-music default. Include preset, BPM, scale, energy and principal mix parameters. Continue with that generated preset unless the user explicitly selects supplied music.

Generate the project-specific Excalidraw storyboard before implementing the first preview. Preserve the bundled template's camera language by default, replace its product-facing content from the approved page map, and use the generated storyboard as the current visual contract. Read [storyboard-workflow.md](storyboard-workflow.md) for generation, revision and Codex-opening rules.

Keep all generated production documents in `document_language` and all newly authored visible video copy in `video_language`. Preserve supplied brand and UI strings exactly. For multilingual delivery, create separately suffixed plans, storyboards and renders rather than mixing locales in one revision.

A reliable 25–35 second structure is:

1. 0–3 s — distinctive branded or tactile hook, ending with the phone established.
2. 3–7 s — product/page overview, often a four-phone spread and merge.
3. 7–20 s — two or three feature beats with different phone positions and shot sizes.
4. 20–27 s — broader progress/recap view and interaction scene.
5. 27–33 s — Home return, icon/app-name lockup and readable tagline hold.

Adapt the structure to the supplied recording; do not force missing pages or invent interactions.

## Recording-to-frame map

- Extract at the film fps with sequential six-digit filenames.
- Keep an explicit table of film frames to recording frames.
- Use real sequential source frames for visible interactions.
- Use selected stable frames for multi-phone spreads.
- Do not reuse one recording state under several false labels.

## 3D phone and screen transitions

- Use overview, feature-medium and one deliberate close-up shot size.
- Keep readable shots within modest yaw; reserve larger rotations for transitions.
- Screen-body slides stay inside the real screen mesh.
- Keep top chrome fixed. Never translate or duplicate the Dynamic Island with the page body.
- If phone motion already communicates the transition, prefer a direct page cut over a competing screen slide.

For 9:16-specific sizing, layout zones, yaw-only rotation and ending-safe-area rules, read [vertical-production.md](vertical-production.md).

## Background

- Use deterministic shader time from `useCurrentFrame()`.
- Keep contrast lower than the phone and headline.
- Preserve pure/neutral white inside phone pages.
- For a white/silver stage, start with `#FFFFFF`, `#AEB6C2` and two derived intermediate tones.

## Copy and sound

- Store exact approved copy in `COPY_REVIEW.md`.
- Preserve requested punctuation styling independently from the rest of the line.
- Place effects from the picture timeline, not a second handwritten timing list.
- Product mode uses the recommended generated track by default; demo reproduction regenerates the canonical soundtrack from code, cue map and seed `7`. Record the selected source, preset or canonical generator, seed and overrides in the current spec.
- Both preview and final render commands must force-refresh the selected track and run static-tonal-hum QA before picture rendering begins.
- Deliver 48 kHz stereo AAC exactly as long as picture; validate true peak ≤ −1 dBTP.

## QA

- Stills for key compositions.
- Action strips for every merge, slide, cut and character action.
- One compressed full-film contact sheet.
- Normal-speed watch-through.
- `check_video.sh` and project sync/peak checks.

