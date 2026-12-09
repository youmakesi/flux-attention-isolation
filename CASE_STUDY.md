# Case Study — Neutral-Delimiter Sandwiches for Dual-Encoder Diffusion

## 1. Theorem of Dual-Encoder Asymmetric Attention Isolation

In hybrid diffusion architectures utilizing parallel **CLIP L** (77-token
ceiling) and **T5 XXL** (512-token ceiling) text encoders, inserting a
non-semantic, single-byte alternating ASCII delimiter sequence of length **N**
between an opening subject prompt **S** and a closing stylistic modifier **M**
isolates subject geometry from environmental rendering while amplifying modifier
salience.

Alternating ASCII pairs such as `/\` evade Byte Pair Encoding and SentencePiece
merge rules without incurring multi-byte UTF-8 fragmentation or semantic
training bias. They therefore act as a **neutral cross-attention buffer**: they
prevent attribute bleeding between S and M while positioning M directly adjacent
to the end-of-sequence marker for maximum recency weighting.

### Boundary formula

For signal fidelity without context truncation or attention dilution, the
composite prompt

```text
P = S + Delimiter(N) + M
```

must satisfy:

```text
|S| + |M| + 2N + 1 <= 512
```

where:

- `|S| >= 77` fully saturates CLIP L with structural subject geometry;
- `2N + 1 <= 4 * (|S| + |M|)` maintains the semantic signal-to-noise ratio.

Failure modes:

| Violation | Mechanism | Symptom |
|---|---|---|
| Total above 512 tokens | T5 XXL truncates the tail | Trailing modifier **M** is cut off |
| Delimiter above 4-to-1 vs signal | Cross-attention layers saturate with structural noise | Coherence collapse, linear artifacting |

The generator's Prompt Debug Inspector enforces the ceiling live: it warns when
the total exceeds 512 tokens.

## 2. Cross-Attention Seam Mixing

Joining two separate prompts around the delimiter turns the middle seam into a
**live latent-space mixer**. Incrementally adding or stripping characters at the
seam perturbs T5 positional encodings, blending both concepts together or
isolating them on demand:

- **Type to mix** — append characters at the seam to pull the wrap-up concept
  forward into the subject.
- **Erase to isolate** — strip seam characters to push the two concepts apart.

Because the delimiter itself carries no semantics, every edit at the seam acts
on geometry/position rather than meaning — a mixing desk with no extra vocabulary.

## 3. Character-Level Ablation

Deleting the sandwich **character by character** re-cuts subword tokenization
boundaries. Each deletion shifts where the tokenizer draws word-piece edges,
surfacing denser textures and detail passages that sit outside standard Flux
defaults. Practical loop used during this study:

1. Generate from the full sandwich.
2. Erase a few seam characters, generate again (ablate toward raw texture).
3. Type a few characters back in to mix the wrap-up concept forward.
4. Keep the variant whose texture you prefer; the delimiter keeps S and M from
   bleeding into each other throughout.

## 4. Implementation notes (this repo)

- `Delimiter(N)` = `"/\"` repeated `N * 20` times (level 1 = 20 pairs,
  level 20 = 400 pairs), newline-separated from S and M.
- Empty wrap-up box → single-ended fallback (`S + delimiter`); any wrap-up text
  (typed or preset-injected) → full sandwich (`S + delimiter + M`).
- Preset dropdowns append with comma separation and reset to placeholder so
  styles and atmospheres stack in one box before generating.
- Token accounting is word-based (one word = one token) and intentionally
  conservative, so the 512-ceiling warning fires before real truncation would.
