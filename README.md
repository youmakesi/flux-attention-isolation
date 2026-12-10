# Padded Art Injection — /\ Attention Injector

Live generator: **https://perchance.org/padded-art-injection**

A prompt-crafting front end for hybrid-diffusion image models (parallel **CLIP L** +
**T5 XXL** text encoders). You type a subject **S**, dial an injector strength **N**
(1–20), and optionally add a wrap-up / atmosphere modifier **M**. The app locks a
neutral ASCII delimiter between them and sends the assembled sandwich to the image
model:

```text
P = S + Delimiter(N) + M
```

where `Delimiter(N)` is `"/\"` repeated `N * 20` times
(level 1 = 20 pairs, level 50 = 1000 pairs).
Leaving the wrap-up box empty falls back to single-ended padding (`S + delimiter`).

## Features

- **Injector strength slider (1–50)** — 20x pairs per level, live spacer preview.
- **Sandwich layout** — `S + delimiter + M` assembled automatically; delimiter
  stays strictly between subject and closing modifiers.
- **Camera / era plus atmosphere preset dropdowns** — camera / era picker holds 11 chronological period-authentic formats in strict order from 1800s tintype through 1990s Hi8 plus modern and genre modes, each compact for the 12-token prefix; atmosphere picker holds the 15-token style / quality suffix; both assemble into the 77-token Upscale Box with the 50-token core subject, never into the uncapped Large Prompt Box.
- **Aspect / amount controls** — Aspect picks the output resolution (512x512
  default, plus 512x768, 768x512, 768x768); Amount picks how many images to
  generate on Schnell (1-6, picked from a clickable edge-to-edge 6-slot filmstrip with proportional flex thumbnails at 70px height and bottom clearance above the Debug Inspector, warning-free batch mode); Dev is locked to 1 image to protect ZeroGPU quotas.
- **Universal count-up timer plus Dev quota tracker** — every run starts a 100ms live timer on the Generate button and status readout; Schnell shows elapsed only with no quota warnings, Dev shows elapsed plus rolling 24h total against a 40-minute daily allowance stored in localStorage with automatic 24h reset, warning style plus one-time confirm when capped.
- **Quick profiles** — Save to Quick stores the current form in localStorage
  and prints it into a 3-per-row grid (up to 99) of tiles in page colors:
  a card with the style button full-width and a small gear tucked top-right.
  The gear opens that button's editor (Save & Close, button-name plus live
  text/border colors, an editable prompt prefilled with that button's exact
  Copy-Prompt text so saves can be tweaked and remade, and a Backup / Restore
  / Copy / Delete row with a paste-a-backup box and a load-a-backup-file
  link); one click on a Quick reloads the form and generates immediately;
  Delete History wipes the grid after a two-tap confirm.
- **Prompt Debug Inspector** — word-token counts for S, delimiter, M, and total,
  plus a live **boundary-condition warning** (1024-token ceiling), **💾 Save
  Image** (timestamped filename, enabled once art exists), and **✂️ Copy
  Prompt**.
- **"What is This ❔" pip** — in-app modal with the full theorem, seam-mixing and
  ablation notes, a Fork Changes section, a Static Copies section, plus an inline TL;DR quick-start
  link that pops open a 9-step tutorial module with a ♿ Read Out Loud 🔈
  audio player.
- **Engine selector** — `modelPreset` dropdown in the controls row: Flux.1 (Schnell)
  Perchance Free by default (zero-key `root.generateImage`), or Flux.1 (Dev) HF BYOK
  on both hosts. The stage badge reads Flux.1 [Schnell] or Flux.1 [Dev] plus
  injector count and resolution.
- **Dual host** — Perchance defaults to Schnell; static hosts such as GitHub Pages
  default to Dev and stay idle on load with no spinner. Without a saved token the
  image stage shows a free-Schnell notice with a link button opening the live
  generator in a new tab, and the primary button copies the built prompt. Picking
  Dev reveals a compact inline HF Token box with Save/Clear (stored in
  localStorage under `padded_hf_token`, masked text type so browsers never offer
  password save or update) and auto-opens with the cursor in the token box
  whenever Dev is picked or Generate is hit without a token; with a saved `hf_...` token, Generate
  POSTs the final prompt as a single image to the Black Forest Labs FLUX.1-dev Space gradio endpoint with fal-ai router fallback for the selected
  Aspect and Amount and renders the returned blobs into the existing filmstrip
  and Save Image workflow. A `?` pip beside the token box plus a How to get link
  toggles an inline 2026 steps card with a button opening the HF token settings
  page.

## Repository structure

```text
index.html               Perchance generator UI (body fragment). All element IDs
                         are Perchance bindings — do not rename them.
main.pjs                 Perchance lists and plugin imports (text-to-image-plugin),
                         $meta only — no default prompt, so the Subject box
                         starts empty. Sandwich logic lives only in
                         src/attention-injector.js (no pjs duplicate).
src/attention-injector.js  Pure logic: prompt assembly, token-budget estimation,
                         preset injection, boundary checks. No DOM, no Perchance
                         APIs — importable anywhere.
src/pages-host.js        DOM wiring, modal logic, preset listeners, host check
                         (github.io or missing runtime) with engine selector
                         (modelPreset Schnell/Dev), static notice, Perchance
                         link, HF BYOK token (localStorage padded_hf_token,
                         password box with Save/Clear, ? pip and How to get
                         card with 2026 steps) and clipboard-copy fallback.
                         Loaded by index.html as an ES module.
src/audio/tutorial-readout.mp3  Narrated tutorial audio for the Read Out Loud player.
README.md / CASE_STUDY.md / PERCHANCE.md / LICENSE   repo docs (this file first).
```

## The theory

See [CASE_STUDY.md](CASE_STUDY.md) for the full write-up. In short:

**Theorem of Dual-Encoder Asymmetric Attention Isolation.** In hybrid diffusion
architectures with parallel CLIP L (77-token ceiling) and T5 XXL (1024-token
ceiling) encoders, a non-semantic single-byte alternating ASCII delimiter of
length N between a subject prompt S and a closing modifier M isolates subject
geometry from environmental rendering while amplifying modifier salience. The
`/\` pairs evade BPE / SentencePiece merge rules without multi-byte UTF-8
fragmentation or semantic bias, acting as a neutral cross-attention buffer that
prevents attribute bleeding while parking M next to the end-of-sequence marker
for maximum recency weighting.

**Boundary formula:**

```text
|S| + |M| + 2N + 1 <= 1024
```

with `|S| >= 77` saturating CLIP L with structural geometry and
`2N + 1 <= 4 * (|S| + |M|)` preserving the semantic signal-to-noise ratio.
Exceeding 1024 truncates M; exceeding the 4-to-1 delimiter ratio saturates cross
attention with structural noise (coherence collapse, linear artifacting).

Related techniques: **Cross-Attention Seam Mixing** (adding/stripping seam
characters perturbs T5 positional encodings to blend or isolate concepts) and
**Character-Level Ablation** (character-by-character deletion re-cuts subword
token boundaries for richer textures).

## Usage

1. Type the subject into **Prompt — Subject S** (hard-capped at 77 tokens for CLIP-L, live counter underneath trims overflow).
2. Set **Injector Strength** (N). Watch the spacer preview and token counts.
3. Optionally type wrap-up text or pick **painter / atmosphere presets** (M).
4. Pick **Engine** (Flux.1 (Schnell) free on Perchance, or Flux.1 (Dev) with your
   HF token on either host), **Aspect** size (default 512x512) and **Amount**
   (default 1).
5. Hit **Generate Artwork** for Schnell on Perchance; on static copies without a
   token hit **Copy Final Prompt**, or pick Dev and save an HF token (tap `?` or
   the How to get link for 2026 steps) to generate Dev here.

In-app: **What is This ❔** opens the theorem; the **TL;DR quick start** link
inside it pops open the same steps.

## Static preview (GitHub Pages)

No build step. Serve the repo root over HTTP(S) — e.g. `npx serve .` — and open
`index.html`. `src/pages-host.js` detects the static host (github.io hostname or
missing `root.generateImage`) and stays idle on load: the spinner stays hidden
and no `Generating...` text is triggered. Static defaults to Dev; without a saved
token the image stage shows a free-Schnell notice with a link button opening
`https://perchance.org/padded-art-injection` in a new tab, while Generate cleanly
copies the built prompt. Picking free Schnell on a static copy shows that
Perchance link button too. Picking Dev reveals a compact inline HF Token box
with Save/Clear plus a `?` pip and How to get link toggling a 2026 steps card
(sign up and verify email, open token settings, Create new token, choose
Fine-grained with Inference Providers permission, name it, copy `hf_...`); the
token lives only in localStorage under `padded_hf_token`. With a saved token,
Generate POSTs the final prompt once to the FLUX.1-dev Space gradio endpoint with fal-ai router fallback for the selected Aspect
width/height as 1 image, then renders the returned URL into the existing clickable filmstrip and Save workflow. A 24h Dev quota total plus one-time confirm guards the 40-minute ZeroGPU allowance
URLs into the existing clickable filmstrip and Save Image flow. Opening the file
directly via `file://` also renders, but ES-module loading of `src/` requires
HTTP(S) in most browsers, so prefer a local server.

## License

MIT — see [LICENSE](LICENSE).
