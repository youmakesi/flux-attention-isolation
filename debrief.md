# Debrief — padded-art-injection (active project memory, cap 30720 bytes)

## Rules (standing, do not violate)

- Source files (.js/.ts/.css) keep pure code only. The sole permitted
comment is one single-line note of 10 words or fewer for a critical
runtime, browser, or security workaround. HTML structural markers stay.
- index.html holds no inline scripts and no bracket-shaped literals.
Page logic lives in src/*.js modules. The engine evaluates [...]
even inside inline script text, so bracket literals there break the page.
- Bindings frozen: main.pjs imports and all index.html element IDs
(full list in src/PERCHANCE.md). Do not rename them.
- Never stub root.generateImage in tests: root is a read-only proxy.
Exercise copyFinalPrompt directly instead.
- Clipboard writes are denied in headless preview; the copy-failed
message is the expected result there.
- The 300ms live-sync interval in pages-host.js covers programmatic
value changes. Do not remove it without a replacement.
- After any behavior change, update user docs and the on-page tutorial first.
- Archive rule: move resolved notes verbatim into debrief_archive.md
when growth threatens the cap. Never edit a retired dump.
- Rejected, do not repeat: entity-escaping to hide brackets (entities
decode before template evaluation); template-literal interpolation in
page scripts (use concatenation); two-column desktop layout (mobile
overflow; page is single-column everywhere); unsaved-src preview in
service-worker-less browsers (save first or use a real browser).

## Final iteration

- Sandwich P = S + delimiter + M, newline-separated. Delimiter(N) is
"/\" repeated N*20 (level 1 = 20 pairs, level 20 = 400). Empty wrap-up
M gives single-ended S + delimiter. Auto-append off joins S and M
directly with no delimiter. 512-token ceiling warning enforced live
in the Debug Inspector (word-count accounting, deliberately conservative).
- Copy Prompt copies the pure built prompt only (S + delimiter + M, no
headers, no JSON), so it pastes cleanly into any image tool with no
Perchance curly-brace errors. Backup downloads the full profile text
file and copies it. Restore accepts a Backup pasted or from file, or a
plain prompt paste (plain text becomes that button's per-button prompt
override and keeps its other settings).
- Quick tiles: Save to Quick snapshots the form (max 99, localStorage);
one click on a tile reloads the setup and generates. Gear editor holds
name, live text/border colors, the editable prompt, Backup / Restore /
Copy Prompt / Delete, and two-tap Delete. Two-tap Delete History wipes
only the quicks key. Empty form refuses to save.
- What Is This pip: theorem, seam-mixing and ablation notes, Fork
Changes section, Engine routing plus Static Copies and HF Token section with
2026 help card, and TL;DR quick-start module (11 steps) with Read Out Loud
audio (tutorialReadAloud plays src/audio/tutorial-readout.mp3, preload none,
paused whenever the pip or module closes).
- Generate: Engine selector modelPreset Schnell/Dev in controls row, shared HF
panel on both hosts (masked text box, Save/Clear, auto-opens and focuses the
input when Dev is picked tokenless, ? pip and How to get link
toggling hfHelpCard with signup plus verify, token settings, Fine-grained plus
Inference Providers, name plus copy plus paste steps and HF settings button).
Schnell uses root.generateImage native; Dev with saved hf token
(localStorage padded_hf_token, masked text type so no password save prompt) POSTs to the FLUX.1-dev router with
width/height per Aspect and Amount 1-6 (5 and 6 selectable), rendering blobs as object URLs into
imgStrip (full-width flex row, 2-6 thumbnails span edge to edge proportionally at 70px with flex 1 1 0 plus min-width 0, margin-bottom clearance above the Debug Inspector, height auto, no clipping) and Save Image; Dev without token copies via copyFinalPrompt. Style presets now 12 (adds 8mm Retro Vintage, 100mm Studio Portrait, 16mm Indie Cinema, Polaroid Instant, Photorealistic Raw, 3D Octane Render, 90s Anime Cel, Cyberpunk Digital Concept); atmosphere presets now 11 (adds Studio Softbox Lighting, Crisp Daylight Sun, Blue Hour Twilight, Moody Rim Light, Neon Cyberpunk Glow, Warm Candlelight, Diffused Foggy Morning). Badge
reads Flux.1 Schnell or Flux.1 Dev via JS plus count and resolution. Static
hosts (github.io, or missing plugin) default to Dev and stay idle on boot
with spinner hidden and no loading text; without a saved token the image
stage shows a free-Schnell Perchance notice with a new-tab link (also shown
whenever free Schnell is picked on a static copy, since Schnell only runs on
Perchance). index.html
holds zero square brackets; output and loading use display none with inline
flex or block on show.
