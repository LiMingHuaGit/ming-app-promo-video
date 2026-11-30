# Source

- Skill: ming-app-promo-video
- Origin: User-created local skill
- Group: ming-local-skills
- Category: AI_Animation
- Group prefix: ming-
- Creator: Ming
- Source reference: Derived from the approved betterMeAndCat horizontal r12 and vertical r6 Remotion productions and the user-provided nine-scene Excalidraw storyboard.
- Repository: https://github.com/LiMingHuaGit/ming-app-promo-video
- Version: 1.1.3
- Checked on: 2026-11-30

## Evidence

- Skill name matches ming-* local skill group rule
- The cc-switch registry identifies this as `local:ming-app-promo-video` with no repository owner or repository name.
- Codex and Claude deployments are symbolic links to the cc-switch source directory, so this local source is the single maintained copy.
- User explicitly requested a reusable skill derived from the approved betterMeAndCat production.
- The approved 9:16 r6 production, storyboard, assets and verification were added as a second canonical mode on 2026-11-29.
- Low-resolution used-frame-only main/Mine demo recordings, demo icon and all referenced cat actions were added so a fresh scaffold can render both compositions before asset replacement. Demo music is regenerated and is not stored as a WAV asset.
- The entry workflow now performs a dependency gate before project work and reports missing tools, installability and impact.
- Demo/product configuration is portable and keeps cat elements only for the canonical demo or products that actually use cats; non-cat products require a supplied icon and disable cat visuals, copy/widgets and meow audio.
- Demo and product renders regenerate the canonical 33-second Tessel soundtrack before every render; App-specific generated styles require explicit user confirmation, and product audio rejects persistent static tonal hum.
- The original nine-scene Excalidraw canvas is bundled as a file-free canonical template, with a text-only adaptation helper and an automatic Codex review workflow.
- Storyboard, copy and delivery content now route through separate automatically resolved document and video languages while preserving supplied brand/UI strings.
- Mode selection now immediately presents the canonical six-group recording checklist and explains how those sources map into the nine edited storyboard beats.
- Merged one- or two-file recordings now have a preserved-source split workflow with precise clips, a manifest and a compressed user-visible result sheet.
- The user confirmed that this Skill references and draws inspiration from [Leonxlnx/claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo); thanks to its author and contributors for sharing the project. This is an acknowledgement, not the Skill's installation or maintenance source.
- `scripts/generate_demo_soundtrack.py` and `audio-demo-cues.json` adapt the MIT-licensed soundtrack generator and cue map from `Leonxlnx/claude-launchvideo` commit `f0906e8`; the Skill stores code and parameters, not the generated WAV.
- A public open-source GitHub repository now mirrors the maintained local Skill; the installed cc-switch entry remains a user-created local source rather than a GitHub import.
- Every invocation runs a non-mutating check against the public repository `VERSION` file and reports newer versions without updating automatically.
- Material preparation explicitly recommends portrait recording with the Apple DeviceHub iPhone 18 Pro Max simulator because it most closely matches the built-in 3D phone geometry; the recommendation remains non-blocking when that simulator is unavailable.
- Storyboard delivery always reports the editable `.excalidraw` absolute path and falls back to the public Excalidraw website with import instructions when the current session lacks Excalidraw or `open_in_codex` entry points.
