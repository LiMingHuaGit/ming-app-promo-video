---
name: ming-app-promo-video
description: Build a polished 16:9 or 9:16 Remotion app-promo video from a user-supplied portrait screen recording, app icon, approved copy, and optional audio or character assets. Use for 3D-phone product films like the betterMeAndCat horizontal or vertical promo; do not use for generic non-app videos.
metadata:
  version: "1.1.3"
---

# Ming App Promo Video

Create a finished, versioned promo rather than only a storyboard or code draft. Preserve supplied UI pixels, icon artwork and copy exactly.

## 1. Check the environment first

Before inspecting inputs, scaffolding or editing a project, resolve the directory containing this `SKILL.md` as `SKILL_DIR`. Check the public repository version first:

```bash
python3 "$SKILL_DIR/scripts/check_skill_update.py"
```

If it prints `SKILL_UPDATE_AVAILABLE`, tell the user the installed and latest versions plus the repository URL before continuing. Do not update automatically. If the online check is skipped, state that briefly only when it affects confidence; do not block the task.

If it prints `SKILL_LOCAL_NEWER`, do not suggest a downgrade. The public raw file may still be propagating or the installed source may contain unpublished work; mention it only when relevant to the task.

Then run:

```bash
bash "$SKILL_DIR/scripts/check_environment.sh"
```

Use `--product` for a user-product video and add `--generated-audio` when Python-generated music is selected. Report every missing dependency, whether an installer is available, and the concrete impact of continuing without it. Do not silently install. Stop before project work when a required dependency is missing; optional QA packages may be skipped only when the reduced validation evidence is stated explicitly. Read [references/environment.md](references/environment.md) for the dependency and recovery rules.

## 2. Choose demo or product mode

Read [references/product-mode.md](references/product-mode.md) before configuring the scaffold.

- Demo reproduction keeps the cat/yarn opening, cat widgets, meow, demo icon and demo copy.
- A user product must use its supplied icon and approved content. If cats are clearly not part of the product, mascot or campaign, configure product mode so cat visuals, cat-only copy/widgets and meow are removed automatically. If that relationship is ambiguous, ask one concise question.
- Never use the template's cat branding merely because the starter includes it, and never invent replacement product claims.

Immediately after selecting the mode, read [references/material-preparation.md](references/material-preparation.md) and present its preparation checklist in `document_language`:

- Demo reproduction requires no user recording for the first low-resolution structural render.
- Product mode normally requires six recording groups—not nine separate clips—plus the icon, exact brand/copy information and product highlights. Explain that the four stable pages used by the horizontal overview can usually be extracted from those six groups.
- Before the user records product footage, explicitly recommend the Apple DeviceHub iPhone 18 Pro Max simulator because its screen proportions and safe areas most closely match the Skill's built-in phone model. Keep this a recommendation, not a blocking requirement, and use the fallback guidance in the checklist when it is unavailable.
- Identify which supplied materials already satisfy the checklist, which are missing and the impact of each missing item before continuing.

## Inputs

Read [references/input-contract.md](references/input-contract.md) when gathering or auditing the materials identified during mode selection. The scaffold includes low-resolution demo assets so it can render immediately; the user's recording, icon and approved copy are still required before claiming a final production. Read [references/demo-assets.md](references/demo-assets.md) when starting from the bundled demo.

If the user supplies only one or two recordings containing multiple features, read [references/recording-splitting.md](references/recording-splitting.md). Generate a compressed audit sheet, identify semantic boundaries, split the source into named feature clips with `scripts/split_recording.py`, and show the user the compressed split contact sheet plus a table of clip ranges, purposes and absolute paths before storyboard generation. Preserve the original recordings.

Before generating any content, read [references/language-routing.md](references/language-routing.md) and resolve `document_language` and `video_language`. Use the user's language for explanations and production documents, and the approved target-video language for newly authored on-screen copy. Preserve supplied brand names and UI text exactly.

Before inspecting any image, generate a compressed thumbnail/contact sheet and inspect only that. Never load high-resolution recording frames or original reference images into the conversation unless the user explicitly requests it.

## 3. Create the storyboard before first generation

Read [references/storyboard-workflow.md](references/storyboard-workflow.md). Use the bundled `assets/storyboard-template/app-promo-storyboard-template.excalidraw` as the canonical camera-language template. Before editing video code for a user product, derive a nine-scene `STORYBOARD_PLAN.json` in the resolved document/video languages from the supplied recording, product theme, approved copy and feature highlights, then run `scripts/create_storyboard.py` to create a project-specific `.excalidraw` storyboard.

Prefer replacing page names, feature content, headlines and brand lockup while preserving the template's scene order, camera language, phone choreography and visual effects. Change geometry or shot structure only when the user explicitly asks. After creation or revision, always give the user the editable `.excalidraw` file's absolute path. When available, automatically open it through the Excalidraw integration and attach it with `open_in_codex`. If either entry point is unavailable or a call fails, provide [https://excalidraw.com/](https://excalidraw.com/) and tell the user to open the site and drag or import the saved `.excalidraw` file for review; do not block storyboard review on tool availability.

## 4. Start the project

Use `scripts/scaffold_project.sh <destination>` to copy the Remotion/Three.js starter from `assets/remotion-template/`. Use `scripts/prepare_recording.sh <recording> <project>` to retain the source video and extract deterministic numbered PNG frames.

The template contains the production-proven 3D phone renderer, horizontal and vertical compositions, fixed top-chrome screen-slide shader, white/silver flowing-dither shader, render pipelines and validation scripts. It also contains low-resolution main/Mine demo recordings, a demo icon, deterministic music-generation code and cues, the optional Siamese-cat opening hook and meow. `scaffold_project.sh` materializes numbered PNG frames and regenerates the soundtrack automatically, so either composition can render before the user supplies replacement assets.

Every horizontal, vertical, demo and product path defaults to the approved 33-second betterMeAndCat/Tessel soundtrack regenerated from the maintained synthesis code, cue map and seed `7`; it never copies a bundled reference WAV. Read [references/audio-generation.md](references/audio-generation.md) before rendering or whenever music changes.

For every user-product video, state that the default is the regenerated 33-second Tessel soundtrack. You may run `scripts/recommend_audio_style.py` and present an optional App-specific preset with its BPM, scale, energy and mix parameters, but do not switch to it unless the user explicitly confirms. Apply a confirmed preset with `scripts/configure_product.py --audio-preset PRESET`. Every preview and final render must refresh `public/audio/soundtrack.wav`; never reuse a stale rendered WAV.

Choose the format before editing:

- For 16:9, adapt `BetterCatStoryboardV7.tsx` and use the horizontal render script.
- For 9:16, read [references/vertical-production.md](references/vertical-production.md), adapt `BetterCatStoryboardV7Vertical.tsx` and use the vertical render script.

## 5. Build the film

Read [references/production-workflow.md](references/production-workflow.md) before editing the storyboard.

1. Write a current-version `SPEC.md` with exact copy, timing, page/frame map, supplied assets, sound cues and must-haves.
2. Audit the recording through compressed contact sheets. When one or two files combine several features, split them into reviewed feature clips and display the split result before mapping real source frames to Home, feature pages, calendar/recap states and the ending.
3. Create and open the user-specific Excalidraw storyboard before implementing the first video preview. Treat it as the visual contract for the current revision.
4. Configure demo/product behavior with `scripts/configure_product.py`, report the canonical Tessel soundtrack default, then adapt the video storyboard matching the chosen aspect ratio. Demo mode retains cats; an obviously non-cat product removes them automatically. A different generated style requires explicit confirmation and `--audio-preset`.
5. Keep the supplied recording inside the 3D phone. Do not redraw, recolour or invent app UI.
6. Keep phone pages neutral white. Apply palette/background treatment only to the outer stage.
7. Drive every move from `useCurrentFrame()`. Page changes use left/up slides when they support the spatial logic; use a direct cut when screen motion would conflict with device motion.
8. Keep the status bar and Dynamic Island fixed during body slides. Crossfade top chrome in place only when the incoming state is genuinely different.
9. Add music/effects only from supplied, explicitly approved or configured generated assets. Keep sound effects separate from background music. Before each render, force-refresh the selected source and reject a product soundtrack whose dominant frequency, spectrum and level remain nearly static across the film. Mix to 48 kHz stereo AAC, true peak at or below −1 dBTP.

## 6. Review and deliver

- Render a half-resolution preview first.
- Create compressed contact sheets and 0.1–0.2-second action strips for every handoff; inspect those rather than high-resolution source frames.
- Fix continuity, readability, safe-area and screen-chrome issues before the HD render.
- Render each accepted revision to a new filename. Never overwrite the last approved version.
- Validate resolution, fps, duration, audio presence, sync and peak. Record evidence in `VERIFY.md`.
- Record background-music variation QA in `VERIFY.md`; a persistent static tonal hum blocks a product render.
- Archive the final video, preview, spec, verification, copy list, source project and only the assets actually used.

For exact approved examples:

- Horizontal r12: [references/canonical-r12.md](references/canonical-r12.md).
- Vertical r6: [references/canonical-r12-vertical-r6.md](references/canonical-r12-vertical-r6.md).

## Acknowledgements

This Skill references and draws inspiration from [claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo). Thanks to Leonxlnx and the project contributors for sharing their work.
