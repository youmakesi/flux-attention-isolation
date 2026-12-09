# Debrief archive — padded-art-injection

Verbatim retired dumps. Never edit a retired dump.

(No retired dumps yet.)

## 2026-12-09 - full debrief.md dump (pre-condense to rules + final iteration)

# Debrief — padded-art-injection (active project memory, cap 30720 bytes)

## System Overview & Data Flow

Generator builds image prompts as S + delimiter + M, where S is the subject
(mainPrompt), N is injector strength 1-20 (slashLevel, each level = N*20
/\ pairs: level 1 = 20, level 20 = 400, newline-separated), and M
is the optional wrap-up modifier (wrapUpPrompt, typed or preset-injected).

Data flow: mainPrompt + wrapUpPrompt + slashLevel + autoAppendToggle feed
pages-host.js -> refresh(), which calls attention-injector.js ->
buildFinalPrompt() for the sandwich and attention-injector.js ->
computeBudget() for token counts plus the ceiling warning. Output renders into
finalPromptPreview (S plain, delimiter cyan, M gold) and the debug inspector
(Subject S, Injector Appendix, Wrap-up M, Total, boundWarn, plus 💾 Save Image
with a timestamped filename and ✂️ Copy Prompt). Green path:
pages-host.js -> generate() awaits root.generateImage(finalPrompt, resolution
option) once per requested image. Static
path (github.io hostname or missing plugin): generate() delegates to
pages-host.js -> copyFinalPrompt(), which uses pages-host.js -> copyText()
(Clipboard API, then legacy textarea plus execCommand) and reports on the
button. Preset dropdowns flow through pages-host.js -> appendPreset() into
attention-injector.js -> appendPresetValue() (comma separation, empty input is
a no-op), reset the dropdown to its placeholder so presets stack, then dispatch
an input event so refresh() re-runs and the delimiter engages automatically.
Only stylePreset and atmospherePreset share that path. aspectPreset picks the
output resolution (512x512 default, plus 512x768, 768x512, 768x768) and amountPreset picks how many images
to generate (1-4); generate() passes the
resolution as a generateImage option and renders repeats in a clickable
filmstrip (index.html imgStrip) with progress in index.html imgLoadingText.
The badge shows the active resolution. Quick profiles (index.html quickGrid,
quickSaveBtn, quickWipeTile, quickWipeBtn, quickEdit, quickMsg) snapshot the
whole form via pages-host.js -> readProfile() into localStorage (max 99) and
print as a static 3-per-row tile grid with no drag-reorder (each tile is a
card holding the full-width button with the gear tucked absolute top-right
inside the tile), colored with the page theme (teal cards, indigo buttons). The gear opens that
button's editor (Save & Close; button name with live text and border colors;
an editable prompt prefilled with that button's exact Copy-Prompt text, kept
as a per-button override on save so edited saves remake from the edited text;
a Backup / Restore / Copy Prompt / Delete row with a paste-a-backup-or-plain-prompt box plus a
load-a-backup-file link; two-tap Delete splices the slot so later styles
shift up with no page reload). Copy Prompt copies the pure built prompt only
(no header, no JSON) so it pastes cleanly with no Perchance curly-brace
errors; Backup downloads the full profile text file and copies it; Restore
accepts a Backup pasted or from file, or a plain prompt paste (plain text
becomes that button's prompt override and keeps its other settings). Clicking a Quick button loads the profile and generates
immediately. The wipe button uses a two-tap arm and clears only the quicks
localStorage key. An empty form refuses to save with a prompt to create a
profile first.
The theory pip is a show/hide toggle over static markup plus an inline TLDR
link (index.html tldrLink) that pops open a nested tutorial module (index.html
tldrModule, closed by index.html tldrClose) with the 8-step quick start; the
three IDs are frozen bindings wired in pages-host.js -> boot(), which also
hides the module when the pip closes. The pip also carries a Fork Changes
section documenting this final iteration (pure-prompt Copy Prompt, Backup /
Restore formats, plain-prompt restore). The quick-start module carries a
Read Out Loud audio player (index.html tutorialReadAloud playing
src/audio/tutorial-readout.mp3, preload none, paused whenever the pip or
module closes). The topbar (index.html topbar) is a flex
row with a left-justified strong title (index.html topbar-title) and a
right-side button (index.html topbar-mascot) named Mascot with a person glyph
that targets https://perchance.org/sinfinite in a new tab; both are static
markup with no wiring. Perchance bindings
(main.pjs imports, all index.html element IDs) are frozen, with
all sandwich logic in src/attention-injector.js and no script code in main.pjs.

Behavior source of truth: empty wrap-up gives single-ended fallback (S plus
newline plus delimiter); any wrap-up gives the full sandwich (S plus newline
plus delimiter plus newline plus M); auto-append off skips the delimiter and
joins S and M directly; the ceiling warning fires past 512 total tokens,
else stays hidden.

## Architectural Decisions & Origin

ES module split (src/attention-injector.js pure plus src/pages-host.js wiring,
loaded by one module script tag) exists to remove inline scripts from
index.html, because the Perchance engine evaluates bracket-shaped expressions
even inside inline script text. The pure module keeps zero DOM and zero
Perchance dependencies so it imports anywhere. Newline separators between S,
delimiter, and M follow the approved mock and keep the appendix on its own
line. Word-count token accounting is deliberately conservative so the 512
warning fires before real truncation. Preset comma-stacking with dropdown
reset follows the requester spec. Button-label restore in copyFinalPrompt is
mode-aware (static versus Perchance) after testing caught an unconditional
restore bug. Page gutters carry an extra 10px per side: index.html injectorApp
uses 24px side padding desktop and 20px under 860px, while index.html
pageFooter keeps auto centering with a 100-percent-minus-20px width cap so the
card holds 10px edge margins on narrow screens. The page caps at 800px centered
as a middle mobile preview column; the layout is single-column everywhere, so
the page scrolls vertically like a phone on all screen sizes; quick-row
buttons share equal flex so the row spans edge to edge. Slider ticks (index.html ticks)
are absolutely positioned at (i-1)/19 fractions inside a half-thumb inset so
each number sits under its true thumb stop instead of a spread flex row.
Listing art is main.pjs $meta image (pizza with/without-padding comparison
upload) plus an icon upload. Scope note: this protocol strips explanatory // and block
comments only in .js/.ts/.css sources; HTML structural markers and main.pjs
config comments are retained by design. src/README.md, src/CASE_STUDY.md,
src/PERCHANCE.md, src/LICENSE are byte mirrors of the root docs so the static
export carries the same theory and tutorial. debrief.md, debrief_archive.md,
and debrief_readme.txt are likewise mirrored under src/ for export; the root
copies remain canonical.

## Rejected Alternatives (Do Not Repeat)

Literal [Dev] inside an index.html inline script: the engine evaluates it and
the page errors, so never place bracket-shaped literals in index.html script
text (resolved by moving logic into src modules). Entity escaping with numeric
references does not hide brackets because entities decode before template
evaluation. Template-literal interpolation in page scripts is avoided as a
standing caution; concatenation is used instead. A two-column desktop layout caused mobile overflow and was later removed
entirely: the page is single-column everywhere now. Stubbing root.generateImage in tests fails because root is a read-only
proxy; exercise copyFinalPrompt directly instead. Previewing unsaved src files
fails in browsers without a service worker; save the generator or test in a
real browser.

## Fragile Areas & Next Handoff

The engine rewrites the module loader src to an absolute URL, so after every
edit confirm pages-host.js executed by checking window.__injector exists. The
boot in pages-host.js -> boot() runs at once when document.readyState is not
loading and otherwise waits for DOMContentLoaded, because Perchance replays
that event; the single permitted one-line code note records this workaround.
The 300ms live-sync interval in pages-host.js -> boot() covers programmatic value
changes; do not remove it without a replacement. index.html must stay free of
inline scripts and bracket-shaped literals. Clipboard writes are denied in
headless preview, where the copy-failed message is the expected result. After
any behavior change, update user docs and the on-page tutorial from this file
first. Watch the 30720-byte cap: move resolved notes verbatim into
debrief_archive.md when growth threatens it.

## 2026-12-09 - code notes removed from src/pages-host.js (kept only the permitted one-line boot note)

- 333:     // Plain prompt paste (no backup wrapper, no JSON): treat the whole text
- 334:     // as the built prompt so it never triggers Perchance curly-brace errors.
- 335:     // Restoring it only sets `final`, leaving s/level/tail/resolution/count alone.
- 513:     // Raw plain-prompt paste: keep existing s/level/tail/settings, only set final.
- 557:   // Copy = pure built prompt only (no "Padded Quick style" header, no JSON),
- 558:   // so it can be pasted into any image tool without Perchance curly-brace errors.
- 559:   // Same text as shown in the Prompt box above.

Kept per code-hygiene rule (single line, 10 words or fewer):

- 907: // Perchance replays DOMContentLoaded; boot either way.
