# Merged Recording Audit and Splitting

Use this workflow when the user supplies only one or two recordings that contain several feature flows. Preserve the originals; create reviewed derivatives.

## 1. Audit safely

1. Probe each recording with `ffprobe`.
2. Generate a compressed overview with:

```bash
bash "$SKILL_DIR/scripts/make_review_sheet.sh" \
  /absolute/input.mp4 \
  /absolute/project/review/input-contact-sheet.jpg \
  1
```

Increase the seconds-per-frame value for long recordings so the contact sheet remains bounded. Inspect only the compressed sheet, never full-resolution extracted frames.

3. Identify real semantic boundaries: page arrival, action start/end, stable holds and transitions between product benefits. Do not split solely by equal duration.
4. Write `RECORDING_SPLIT_PLAN.json` using `assets/storyboard-template/recording-split-plan.example.json` as the schema. Keep segment labels and purposes in `document_language`.

If a boundary is genuinely ambiguous and would change which feature is shown, ask one concise question. Otherwise make the best evidence-backed split and continue.

## 2. Split precisely

Run:

```bash
python3 "$SKILL_DIR/scripts/split_recording.py" \
  --plan /absolute/project/RECORDING_SPLIT_PLAN.json \
  --output-dir /absolute/project/recording-splits
```

The helper re-encodes precise H.264 cuts, preserves optional audio, writes one thumbnail per clip, a compressed `split-contact-sheet.jpg` and `split-manifest.json`. It never changes the source recording.

## 3. Show the result

Before storyboard generation, show the user:

- the compressed split contact sheet;
- a table containing segment order, label, source start/end, duration, intended storyboard use and absolute clip path;
- any unused source ranges or uncertain boundaries.

Open the compressed contact sheet in Codex when available and include absolute links to every generated clip and the manifest. Do not show or inspect high-resolution source frames.

Map the approved or best-evidence segments into the six recording groups and nine storyboard beats. A split result is an audit artifact, not permission to invent missing features.
