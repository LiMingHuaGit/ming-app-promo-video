# Bundled Demo Assets

The starter is intentionally renderable before the user supplies final assets.

Demo assets are a reproduction fixture, not a default brand kit for unrelated products. Demo mode deliberately retains all cat content. Product mode requires the user's icon and removes the demo cat opening, cat-only widgets/copy and meow whenever cats are not part of the product.

## What is included

- `public/demo-recordings/main-ui-demo.mp4` — 950 packed frames, 184 × 400, 60 fps. It contains only the main-recording frames referenced by the horizontal or vertical storyboard.
- `public/demo-recordings/mine-ui-demo.mp4` — 95 frames, 184 × 400, 60 fps. Used by the vertical ending.
- `public/demo-recordings/demo-soundtrack.mp3` — synthetic 33-second fallback track.
- `public/brand/appicon-real.png` — 256 px demo icon.
- The exact cat action frames referenced by both storyboards and the approved meow effect.

The recordings are thumbnail-quality reproductions, not source-quality marketing assets. The fixed demo soundtrack remains the default even though an optional Python generator is bundled.

## Scaffold behavior

`scripts/scaffold_project.sh <destination>` copies the template, then runs the project's `scripts/materialize-demo-assets.sh`.

That script:

1. extracts and remaps 950 packed frames to their original sparse names under `public/ui/frames/`;
2. extracts the ending demo to `public/ui/user-recordings/mine/000001.png` through `000095.png`;
3. creates `public/audio/soundtrack.wav` from the bundled synthetic demo track by default, or from the selected Python preset when `audio-style.json` explicitly sets `source` to `generated`;
4. writes `.demo-assets` markers so replacement is safe and deterministic.

After scaffolding, either render script can run immediately.

The render scripts always validate video dimensions, frame rate, duration and audio presence. They run sync/true-peak analysis when `numpy`, `scipy` and `soundfile` are available; otherwise they keep the rendered video and print an explicit warning with `requirements.txt` as the remedy.

## Replacing the demo

- Run the skill's `prepare_recording.sh` for the main user recording. It removes numbered frames only when the `.demo-assets` marker proves they are bundled demo files; it refuses to overwrite unmarked frames.
- Replace `public/brand/appicon-real.png` with the supplied icon.
- Prefer `scripts/configure_product.py --mode product ... --icon <path>` so the icon and cat-element decision are written together in `product-config.json`.
- Replace `public/audio/soundtrack.wav` only with supplied or explicitly approved music.
- For procedural music, read `references/audio-generation.md`, set `audio-style.json` to `generated`, then run `npm run audio:generate`.
- For a custom vertical ending, replace the files under `public/ui/user-recordings/mine/` and remove its `.demo-assets` marker after the replacement is complete.
- Update the storyboard frame map when the new recording does not match the canonical ranges.

Never present a render made from the bundled thumbnails as the user's final high-fidelity deliverable.

## Validated reproduction

- Main sparse frame set: 950 files.
- Mine ending set: 95 files.
- A fresh scaffold passed TypeScript checking and full 33-second preview renders for both `BetterCatStoryboardV7` and `BetterCatStoryboardV7Vertical`.
- Both demo renders measured 0-sample lag at 4, 14 and 28 seconds; synthetic demo audio measured −7.42 dBTP.
- Compressed evidence: [thumbnails/demo-horizontal-vertical-contact-sheet.jpg](thumbnails/demo-horizontal-vertical-contact-sheet.jpg).
