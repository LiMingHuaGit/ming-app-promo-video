# Input Contract

## Required

These are required for a final user-specific production. The bundled low-resolution demo may be used for the first reproduction pass.

At mode selection, first present the user-facing checklist in [material-preparation.md](material-preparation.md). The default product capture package contains six recording groups; the nine storyboard beats are assembled from those groups and reusable stable frames.

- Portrait app screen recording without device bezel or unwanted notifications.
- App icon in PNG or SVG with known corner treatment.
- Approved on-screen copy, including case, punctuation and line-break preferences.
- Identification of the pages and features that must appear.
- Product theme, core audience and the content highlights that should drive the nine-scene Excalidraw storyboard.
- Desired document/conversation language and target video language when explicitly specified. Otherwise infer them using `references/language-routing.md`.
- Whether cats are part of the product, mascot or approved campaign. If the supplied product description makes their absence obvious, product mode removes cat elements automatically; if unclear, ask once.

## Strongly recommended

- Desired duration and delivery aspect ratio. Supported defaults: 16:9 at 1920 × 1080 or 9:16 at 1080 × 1920, 60 fps, 25–35 seconds.
- Brand colours and fonts.
- Page order and priority interactions.
- Music, effects or explicit permission to design/select them. If procedural music is requested, capture the desired preset, BPM/energy, duration and any transition emphasis.

## Optional hook assets

- Character sprites, mascot animation, product object, logo animation or opening sound.
- Reference site or screenshots for background/motion style.

## Audit procedure

1. Probe video metadata with `ffprobe`.
2. Generate a low-resolution contact sheet.
3. Inspect only the contact sheet; do not load full-resolution frames.
4. If one or two source files contain multiple feature flows, follow [recording-splitting.md](recording-splitting.md): write a semantic split plan, create independent clips and show the compressed result to the user.
5. Identify page windows and write a frame map before editing animation code.
6. Confirm every visible marketing line from the user's supplied copy. Do not invent claims.
7. Classify the run as demo reproduction or user-product production. Run `scripts/configure_product.py`; require the user's icon in product mode.
8. Map the six recording groups and reusable overview frames to the nine storyboard beats.
9. Before video implementation, convert the audited page map and approved highlights into `STORYBOARD_PLAN.json`, generate the project `.excalidraw` storyboard and open it in Codex for review.

