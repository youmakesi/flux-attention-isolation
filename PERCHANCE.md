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
`copyPromptBtn`, `tutorialReadAloud`, `readAloudLabel`.

`index.html` is the generator's `<body>` fragment (Perchance adds the wrapper —
never add `<html>`/`<head>`/`<body>` tags). It now contains **one** script tag:

```html
<script type="module" src="src/pages-host.js"></script>
```

No inline `<script>` blocks, no inline event-handler attributes.

### src/ split

- `src/attention-injector.js` — pure functions only (assembly, word counting,
  preset-value merge, `computeBudget` with the `|S| + |M| + 2N + 1 <= 512`
  ceiling check). Importable anywhere, including off Perchance.
- `src/pages-host.js` — imports the pure module, wires the DOM listed above,
  owns modal + preset + preview + generate/copy behavior (including the TLDR
  tutorial module toggle, the Aspect resolution and Amount image-count
  controls, and the results filmstrip), and exposes the
  `window.__injector` / `window.appendPreset` compat handles.

## Engine gotchas respected here

- **Square-bracket templating:** Perchance evaluates `[...]`-shaped expressions
  found in `index.html`, *including* inside inline `<script>` text (this once
  broke on the literal string `"Flux.1 [Dev]"`). The refactor removes the entire
  failure class: page logic lives in `src/*.js`, which ships as static modules.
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
   returns exactly `S + "\\n" + appendix + "\\n" + M` (verified by strict
   equality); empty wrap-up gives `S + "\\n" + appendix`.
3. Empty wrap-up → single-ended fallback; auto-append off → no delimiter.
4. Preset dropdown appends with `", "` separation, resets to placeholder, and
   updates the token counts (delimiter engages automatically).
5. Force the 512 warning with a 500+ word subject; it shows in `#boundWarn`
   and clears on restore.
6. Inspector buttons: save stays disabled until art exists; copy mirrors the
   final prompt with its own Copied/Copy-failed feedback.
7. Pip TLDR: `tldrLink` pops open `tldrModule`, `tldrClose` hides it, and
   closing the pip resets it.
8. Aspect/Amount: changing Aspect updates the badge resolution without touching
   the prompt; changing Amount updates the image count; neither appends to M.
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
