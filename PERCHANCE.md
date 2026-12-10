# PERCHANCE.md — Perchance integration notes

Live generator: **https://perchance.org/padded-art-injection**

This file documents how the repo maps onto Perchance so future edits keep the
native generator working. Rule of thumb: **`main.pjs` element IDs, list names,
and plugin imports are bindings — do not rename them.**

## Bindings inventory

### main.pjs

- `generateImage = {import:text-to-image-plugin}` (+ `image` alias) — cloud
  image generation. Called only from `src/pages-host.js` as
  `root.generateImage(finalPrompt)`.
- `defaultPrompt` — not currently defined; the Subject box starts empty
  showing its placeholder. If a `defaultPrompt` list is re-added,
  `pages-host.js` seeds the Subject box from `root.defaultPrompt`.
- `injectorAppendix(level)` / `buildFinalPrompt(head, tail, level, autoAppend)`
  — removed from main.pjs (were redundant duplicates); the single
  implementation lives in `src/attention-injector.js`, which the page's
  runtime path imports as an ES module.
- `$meta` — title, description, `header: mode = minimal`, plus the listing
  thumbnail `image` (pizza with/without-padding comparison,
  `https://user.uploads.dev/file/0bf88e3edd2da827699b47ff9c2d0bed.jpg`).

### index.html element IDs (all wired in src/pages-host.js)

`mainPrompt`, `wrapUpPrompt`, `slashLevel`, `levelLabel`, `spacerPreview`,
`spacerPreviewLabel`, `autoAppendToggle`, `finalPromptPreview`, `generateBtn`,
`outputImg`, `imgPlaceholder`, `imgLoading`, `imgLoadingText`, `imgStrip`, `imgBadge`, `baseTokens`,
`injectorTokens`, `wrapTokens`, `totalTokens`, `boundWarn`, `theoryPipBtn`,
`theoryPip`, `tldrLink`, `tldrModule`, `tldrClose`, `stylePreset`, `atmospherePreset`, `aspectPreset`, `amountPreset`, `quickGrid`, `quickSaveBtn`, `quickWipeTile`, `quickWipeBtn`, `quickEdit`, `quickEditTitle`, `quickNameInput`, `quickTextInput`, `quickBorderInput`, `quickEditDone`, `quickBackupBtn`, `quickRestoreBtn`, `quickCopyBtn`, `quickEditDelete`, `quickRestoreBox`, `quickRestoreText`, `quickRestoreLoad`, `quickRestoreCancel`, `quickRestoreFile`, `quickMsg`, `saveImgBtn`,
`copyPromptBtn`, `tutorialReadAloud`, `readAloudLabel`, `staticNotice`, `perchanceLink`, `hfDetails`, `hfTokenInput`, `hfSaveBtn`, `hfStatus`, `modelPreset`, `hfHelpPip`, `hfHelpLink`, `hfHelpCard`.

`index.html` is the generator's `<body>` fragment (Perchance adds the wrapper —
never add `<html>`/`<head>`/`<body>` tags). It now contains **one** script tag:

```html
<script type="module" src="src/pages-host.js"></script>
```

No inline `<script>` blocks, no inline event-handler attributes. No square-bracket
literals anywhere in the file: CSS uses ID and class selectors only, the footer
uses parentheses, option and badge source copy uses parentheses (runtime badge
uses brackets via JS text), and static, token, and help copy avoids brackets.

### src/ split

- `src/attention-injector.js` — pure functions only (assembly, word counting,
  preset-value merge (11 chronological camera / era formats plus atmosphere suffixes), `computeBudget` with the `|S| + |M| + 2N + 1 <= 1024`
  ceiling check). Importable anywhere, including off Perchance.
- `src/pages-host.js` — imports the pure module, wires the DOM listed above,
  owns modal + preset + preview + generate/copy behavior with Dev 1-image lock plus timer plus quota (including the TLDR
  tutorial module toggle, the Engine selector plus Aspect and Amount controls,
  and the edge-to-edge 6-slot results filmstrip (full-width flex row, proportional thumbnails at 70px, bottom clearance above the Debug Inspector)), static-host idle boot (spinner hidden,
  no loading text), the static free-Schnell notice with Perchance link, the
  shared Dev token panel (`padded_hf_token`, masked text box with Save/Clear,
  auto-opens and focuses the input when Dev is picked tokenless, `?`
  pip and How to get card with 2026 Fine-grained plus Inference Providers
  steps, HF settings button), engine-routed Generate (Schnell native via
  `root.generateImage`, Dev via single-image Space gradio POST plus fal-ai fallback with live elapsed plus 24h total and 40-minute cap plus one-time confirm
  into filmstrip and Save workflow), and exposes the
  `window.__injector` / `window.appendPreset` compat handles.

## Engine gotchas respected here

- **Square-bracket templating:** Perchance evaluates `[...]`-shaped expressions
  found in `index.html`, *including* inside inline `<script>` text (this once
  broke on the literal string `"Flux.1 [Dev]"`). The refactor removes the entire
  failure class: page logic lives in `src/*.js`, which ships as static modules,
  and `index.html` now holds zero square brackets (no attribute selectors, no
  footer brackets, badge uses `(Dev)`).
  Keep inline `<script>` code out of `index.html` permanently.
- **Execution order:** the engine renders the template before running page
  scripts, and emulates `DOMContentLoaded`. `pages-host.js` boots immediately
  when `document.readyState !== "loading"` and otherwise waits for
  `DOMContentLoaded` — correct under both Perchance and plain browsers.
- **Previewing unsaved `src/` files** needs a service worker. In browsers
  without one (e.g. in-app webviews such as the Google app's iOS browser),
  `src/` changes only appear after saving — or test in a real browser.
- **Bare globals:** page code reaches pjs data via `window.root`
  (`root.generateImage`), never bare identifiers outside
  classic inline scripts (of which there are now none).

## Testing checklist (run after edits)

1. `page_refresh` — expect zero `perchanceErrors`.
2. `window.__injector` present; `buildFinalPrompt('cute cat','misty',1,true)`
   returns exactly head + real newline (0x0A) + appendix + tail, where the appendix
   itself ends in literal backslash + n + one ASCII space (0x5C 0x6E 0x20,
   no 0x0A); empty wrap-up
   gives head + real newline + appendix.
3. Empty wrap-up → single-ended fallback; auto-append off → no delimiter.
4. Preset dropdown appends with `", "` separation, resets to placeholder, and
   updates the token counts (delimiter engages automatically); style now offers 8mm Retro Vintage, 100mm Studio Portrait, 16mm Indie Cinema, Polaroid Instant, Photorealistic Raw, 3D Octane Render, 90s Anime Cel, Cyberpunk Digital Concept, and atmosphere now offers Studio Softbox Lighting, Crisp Daylight Sun, Blue Hour Twilight, Moody Rim Light, Neon Cyberpunk Glow, Warm Candlelight, Diffused Foggy Morning.
5. Force the 512 warning with a 500+ word subject; it shows in `#boundWarn`
   and clears on restore.
6. Inspector buttons: save stays disabled until art exists; copy mirrors the
   final prompt with its own Copied/Copy-failed feedback.
7. Pip TLDR: `tldrLink` pops open `tldrModule`, `tldrClose` hides it, and
   closing the pip resets it.
8. Aspect/Amount: changing Aspect updates the badge resolution without touching
   the prompt; changing Amount updates the image count (1-6, 5 and 6 now selectable); neither appends to M.
9. Quicks: empty-form save shows the create-a-profile message and stores
   nothing; filled-form save appends a tile (button full-width, gear
   absolute top-right inside the tile); gear opens the editor with gold
   Save & Close, live name/text/border colors, Backup (downloads + copies),
   Restore (paste box + Load/Cancel + backup-file link round-trips the
   profile), Copy, and two-tap Delete that shifts later slots up with no
   reload; editor prompt box holds the button's exact Copy-Prompt text and
   Save & Close keeps edits as a per-button override that remake from the
   edited text; clicking a Quick loads the profile and generates immediately;
   wipe uses two-tap arm and clears only the quicks key with no reload.
6. Desktop (1280px) side-by-side + mobile (390px) stacked snapshots, no
   horizontal overflow (`scrollWidth <= innerWidth`).
8. Engine: `modelPreset` Schnell uses native `root.generateImage` batch 1-6 warning-free with live elapsed timer and finished log; Dev with a saved
   `hf_...` token is locked to 1 image via Space gradio POST plus fal-ai fallback and renders URL
   into `imgStrip` with Save enabled plus live elapsed plus 24h total and 40-minute warning plus one-time confirm; Dev without a token copies via
   `copyFinalPrompt` with a Paste-a-token hint. Badge reads Schnell or Dev plus
   count and resolution. Status readout shows lock message on Dev.
9. Static boot stays idle: `imgLoading` hidden with `display:none`, no loading
   text triggered, canvas clean. Static defaults to Dev; without a token it shows
   `staticNotice` with Perchance link (`target=_blank`) and Generate copies.
10. HF panel shows only for Dev on both hosts; Save stores `padded_hf_token`, Clear
    removes it, status and button label update; `?` pip and How to get link toggle
    `hfHelpCard` with 2026 steps and an HF settings button (`target=_blank`).
