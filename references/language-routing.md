# Language Routing

Resolve language before generating the storyboard, copy review or project documents.

## Two language targets

- `document_language` controls user-facing conversation, storyboard scene descriptions, `SPEC.md`, `COPY_REVIEW.md`, recommendations and delivery notes.
- `video_language` controls newly written on-screen headlines, labels and calls to action.

They may differ. For example, a Chinese-speaking user may want Chinese production notes while making an English App video.

## Automatic resolution

Resolve each target in this order:

1. An explicit language or locale requested by the user.
2. The locale of supplied approved copy or localized recording for `video_language`.
3. The language used by the user in the current request for `document_language`.
4. Existing project language when continuing an established revision.
5. English as the final fallback.

If mixed supplied materials make the intended video language genuinely ambiguous, ask one concise question. Do not ask when the target is clear from approved copy or an explicit locale.

## Preservation rules

- Preserve app names, brand names, product terms, filenames and supplied UI text exactly unless the user requests localization.
- Do not translate pixels inside recordings or screenshots.
- Localize explanatory prose and newly authored content, not immutable source material.
- Match punctuation, capitalization, line breaks and reading direction to the target language.
- For right-to-left languages, mirror text alignment and directional transitions only when necessary for readability; preserve the approved camera language otherwise.
- Do not expose raw English helper-script reasons to a non-English user. Restate recommendations naturally in `document_language` while preserving numeric parameters and preset identifiers.

## Multilingual delivery

Create a separate plan, `.excalidraw` storyboard, copy review and rendered revision for each `video_language`. Add a locale suffix such as `-zh-Hans`, `-en` or `-ja` to prevent overwriting another language version.

Code, JSON keys, preset identifiers and CLI flags remain in English for portability. Their generated human-readable content follows the resolved language.
