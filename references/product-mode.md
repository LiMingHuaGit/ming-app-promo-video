# Demo and Product Modes

The scaffold defaults to `mode: "demo"`. Demo reproduction keeps the cat/yarn opening, cat widgets, meow effect, demo icon and cat-specific copy.

For a user product, determine whether cats are genuinely part of the product, mascot or supplied campaign. Do not infer cat branding merely because the template contains cats.

## Configure

For an obviously non-cat product:

```bash
python3 scripts/configure_product.py \
  --mode product \
  --cat-elements remove \
  --app-name "Example App" \
  --tagline "Approved user tagline." \
  --icon /absolute/path/AppIcon.png
```

Use `--cat-elements auto --description "..."` when the product description is sufficiently explicit. The maintained keyword check supports English and Chinese cat terms. If the product relationship is unclear, ask one concise question instead of guessing.

When cat elements are disabled, the template:

- replaces the cat/yarn opening with a clean phone reveal;
- removes cat-only feature widgets;
- removes the meow effect from studio playback and final audio mixing;
- uses the supplied app icon, app name and tagline.

This switch does not invent replacement marketing copy. Replace every demo scene line, page label and recording/frame map with user-approved product content before rendering a user-specific preview. The final archive must omit unused cat assets.

Product mode keeps `demo-canonical`: the regenerated 33-second Tessel soundtrack. `configure_product.py` may show an App-specific generated option, but writes it only when the user explicitly confirms it through `--audio-preset`. Supplied music likewise requires explicit selection. Every render refreshes the chosen source and runs audio QA.
