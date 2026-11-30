# Canonical r12 Vertical r6 Example

This is the approved 9:16 betterMeAndCat implementation used to validate the vertical mode.

## Deliverable

- Format: 1080 × 1920, 60 fps, 1980 frames, 33 seconds.
- Storyboard source in the template: `src/bettercat/BetterCatStoryboardV7Vertical.tsx`.
- Render script in the template: `scripts/render-bettercat-storyboard-v7-vertical.sh`.
- Compressed HD evidence: `references/thumbnails/vertical-r6-contact-sheet-1s.jpg`.
- Bundled-demo horizontal/vertical reproduction evidence: `references/thumbnails/demo-horizontal-vertical-contact-sheet.jpg`.

## Storyboard

| Film frames | Beat | Screen source | Phone treatment |
|---:|---|---|---|
| 0–159 | Yarn ball drops, rolls and reveals the Siamese kitten; phone fades in | Home frame | First appearance at yaw −18°, pitch −3°, roll −5° |
| 160–429 | Clean centered beauty shot | Home | Straighten by frame 230; hold at 0° |
| 430–674 | `Check in.` | Home → check-in recording | Phone moves y=960 → 1080 over frames 420–480 and yaws to +12° |
| 675–899 | `Let your cat / tame the craving.` | Cat Eats It recording | Yaw transition to −14°, then hold |
| 900–1199 | `Stay focused.` | Focus/Dynamic Island recording | Yaw transition to +16°, then hold |
| 1200–1499 | `See your progress / from every angle.` | Day/Week/Month/Year recording | Keep x=540 and yaw +16°; page body slides inside the phone |
| 1500–1664 | `Feeling drained? / Unwind with your cats.` | Interaction/Cat House recording | Yaw transition to −15°, then hold |
| 1665–1979 | App lockup and supplied Mine-page recording | `ui/user-recordings/mine/000001–000095.png`, looped | Return yaw to 0° and move phone y=1080 → 1180 |

All feature copy is top-centered and no more than two lines. Feature widgets and the four-main-page overview are omitted.

## Exact overlay copy

- `01 / CHECK IN` — `Check in.`
- `02 / CAT EATS IT` — `Let your cat` / `tame the craving.`
- `03 / FOCUS` — `Stay focused.`
- `04 / CALENDAR` — `See your progress` / `from every angle.`
- `05 / INTERACT` — `Feeling drained?` / `Unwind with your cats.`
- Ending: `betterMeAndCat` / `A little more cat in every day.`
- English periods are styled red (`#E24F57`).

## Asset contract

Reusable assets bundled in the template:

- `public/models/iphone18-screen-fixed-side-safe-no-sensor-holes-v2.glb`
- `public/cat/cat/siamese-kitten-lie-0001.png` through `0007.png`
- `public/cat/cat/siamese-kitten-run-0001.png` through `0006.png`
- `public/audio/cat-meow-r9.mp3`
- `public/demo-recordings/main-ui-demo.mp4` — low-resolution packed UI recording containing only the 950 main frames referenced by either composition.
- `public/demo-recordings/mine-ui-demo.mp4` — low-resolution final Mine-page recording.
- The code-generated canonical soundtrack and `public/brand/appicon-real.png` — render-ready demo fallbacks. The WAV itself is not bundled; scaffolding and every render regenerate it.

The scaffold materializes demo MP4s into the numbered PNG paths expected by the storyboards. These thumbnails are for immediate reproduction and structural QA, not final visual fidelity.

Inputs that must be replaced for a new app:

- `public/ui/frames/000001.png` onward — extracted primary app recording.
- `public/ui/user-recordings/mine/000001.png` onward — optional final-page recording; rename the slot for the target app if useful.
- `public/brand/appicon-real.png` — supplied app icon.
- `public/audio/soundtrack.wav` — supplied or approved music.
- Overlay copy and the film-to-recording frame map.

The yarn ball and trailing line are code-generated; no raster yarn asset is required. Keep the ball and character feet on the same ground line by measuring the character alpha bounds rather than aligning transparent image boxes.

## Verified invariants

- Every phone call uses horizontal center x=540.
- After the initial straighten, pitch and roll remain 0°; later scene motion is yaw-only.
- Status bar and Dynamic Island remain fixed during page-body slides.
- The accepted master passed 1080 × 1920, 60 fps, 33-second, 48 kHz stereo, sync and −1.77 dBTP checks.
