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

## Final iteration (2026-12-10 push-ready)

- 3-stage compile, visual order decoupled. Visual col-left top to bottom: Upscale Box label plus preset-row (stylePreset Camera-Era, atmospherePreset Lighting, aspectPreset, amountPreset, modelPreset) plus mainPrompt textarea plus subjCount (0 / 50 core | 0 / 77 upscaled); injector-card middle; Large Prompt Box label plus wrapUpPrompt textarea plus button cluster (autoAppendToggle plus generateBtn plus genStatus plus hfDetails plus quickGrid plus quickEdit plus quickMsg); final-box last. Col-right image plus debug inspector below. Compiled order strictly unchanged: head (12-token camera prefix plus 50-token core plus 15-token atmosphere suffix, truncateWords to 77) plus newline plus delimiter 1-50x slash-backslash with the final pair closed by literal n, so the string ends .../ plus backslash plus n (0x2F 0x5C 0x6E, single backslash, no 0x0A newline) plus one ASCII space plus tail Large Prompt Box uncapped. Empty tail gives single-ended head plus delimiter; auto-append off joins head and tail with no delimiter. 1024-token ceiling warning only on total.
- Verified sweet spot 2026-12-10 (Flux.1 Schnell, 512x768 portrait): Level 34 with 60-token Upscale Box plus 680 delimiter tokens plus 265-token tail totals 1005, safely under the 1024 ceiling, so no red truncation warning fires and the full atmospheric tail survives. Observed result on a vintage autumn porch scene: crisp film grain, balanced mist depth, hanging witch-hat jack-o-lantern ornament rendered alongside the cat and porch pumpkins. Reference split 60 plus 680 plus 265 equals 1005 is now quoted in the TL;DR and How to use copy.
- Edge-case calibration recorded in the What Is This modal: square 512x512 Level 15 (300 delimiter, near 615 total) isolates the 77-max core with no bleed; portrait 512x768 Level 0 (zero delimiter) bleeds atmosphere into framing, Level 34 (680 delimiter, near 1005 total) is optimal, Level 35-plus (700-plus delimiter, 1025-plus total) truncates closing modifiers; seam invariant is single backslash plus n plus trailing space.
- Upscale Box: CORE_CAP 50 hard-trims mainPrompt in refresh, PREFIX_CAP 12 and SUFFIX_CAP 15 hard-trim at append/apply, UPSCALE_CAP 77 truncates combined head in buildUpscaleBox. Camera picker holds 11 chronological/thematic formats 1800s Wet Plate through Futuristic Holographic; atmosphere picker holds 11 lighting moods. subjCount shows core plus upscaled counts. Debug Inspector shows Upscale Box 77 max (red over class past 77), Delimiter Appendix 1-50x, Large Prompt Box uncapped, Total 1024 max (red over class past 1024); boundWarn text names Large Prompt Box and shows only past 1024, so an over-77 Upscale alone never trips the main warning.
- Copy Prompt copies pure built prompt only (no headers, no JSON), clean for any image tool. Backup downloads full profile text and copies it. Restore accepts Backup pasted or from file, or plain prompt paste (plain text becomes per-button prompt override, keeps other settings).
- Quick tiles: Save to Quick snapshots form (max 99, localStorage); one click reloads setup and generates. Gear editor holds name, live text/border colors, editable prompt, Backup / Restore / Copy Prompt / Delete, two-tap Delete. Two-tap Delete History wipes only quicks key. Empty form refuses to save.
- What Is This pip: 3-Stage Pipeline theorem, seam-mixing and ablation notes, Changelog 3-Stage Pipeline (11 cameras, 11 atmospheres, 50 gate inside 77, unlocked 1-50x backslash-n seam, Large uncapped to 1024, CLIP-L clean plus T5-XXL isolation debrief), Static Copies plus HF Token section with 2026 help card, plus TL;DR quick-start module (10 steps, untouched) with Read Out Loud audio (tutorialReadAloud plays src/audio/tutorial-readout.mp3, preload none, paused when pip or module closes). Audio player, MP3, and TL;DR text frozen.
- Generate: Engine selector modelPreset Schnell/Dev in preset-row with universal 100ms count-up timer on genStatus plus Generate button, shared HF panel on both hosts (masked text box, Save/Clear, auto-opens and focuses input when Dev picked tokenless, pip plus How to get link toggling hfHelpCard with signup plus verify, token settings, Fine-grained plus Inference Providers, name plus copy plus paste steps and HF settings button). Schnell uses root.generateImage native warning-free batch 1-6 with live elapsed plus finished log; Dev with saved hf token (localStorage padded_hf_token) locked to 1 image POSTs to FLUX.1-dev Space gradio endpoint with fal-ai fallback plus 24h quota total with 86400000 reset and 2400s cap plus warning plus one-time confirm, rendering URL into imgStrip (full-width flex row, proportional 70px thumbnails, clearance above Debug Inspector) and Save Image; Dev without token copies via copyFinalPrompt. Badge reads Schnell or Dev plus count and resolution. Static hosts (github.io or missing plugin) default to Dev, idle on boot with spinner hidden and no loading text; without token show free-Schnell Perchance notice with new-tab link (also for free Schnell on static, since Schnell only runs on Perchance). index.html holds zero square brackets; output and loading use display none with inline flex or block on show.
