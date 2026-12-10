export const TOKEN_CEILING = 1024;
export const CORE_CAP = 50;
export const UPSCALE_CAP = 77;
export const PREFIX_CAP = 12;
export const SUFFIX_CAP = 15;

export function injectorCount(level) {
  return Number(level) * 20;
}

export function injectorAppendix(level) {
  // Ends in literal "/\n": forward slash, single backslash, lowercase n
  // (0x2F 0x5C 0x6E). The repeat already ends in a backslash, so trim it
  // before appending the backslash-n suffix. No 0x0A anywhere.
  return "/\\".repeat(injectorCount(level)).slice(0, -1) + "\\n ";
}

export function countWords(s) {
  s = (s || "").trim();
  if (!s) return 0;
  return s.split(/\s+/).length;
}

export function truncateWords(s, n) {
  const t = String(s || "").trim();
  if (!t) return "";
  const parts = t.split(/\s+/);
  if (parts.length <= n) return t;
  return parts.slice(0, n).join(" ");
}

export function buildUpscaleBox(prefix, core, suffix) {
  const p = truncateWords(prefix, PREFIX_CAP);
  const c = truncateWords(core, CORE_CAP);
  const q = truncateWords(suffix, SUFFIX_CAP);
  const combined = (p ? p + " " : "") + c + (q ? " " + q : "");
  return truncateWords(combined.trim(), UPSCALE_CAP);
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildFinalPrompt(head, tail, level, autoAppend) {
  const appendix = injectorAppendix(level);
  const h = String(head || "");
  const t = String(tail || "").trim();
  const hasH = h.trim() !== "";
  const hasT = t !== "";
  if (!autoAppend) {
    if (hasH && hasT) return h + "\n" + t;
    if (hasH) return h;
    return t;
  }
  if (hasH && hasT) return h + "\n" + appendix + t;
  if (hasH) return h + "\n" + appendix;
  if (hasT) return appendix + t;
  return appendix;
}

export function appendPresetValue(currentValue, phrase) {
  const p = String(phrase || "").trim();
  if (!p) return String(currentValue || "");
  const current = String(currentValue || "").trim();
  return current ? current + ", " + p : p;
}

export function computeBudget(head, tail, level, autoAppend) {
  const count = injectorCount(level);
  const sTokens = countWords(head);
  const mTokens = countWords(tail);
  const injTokens = autoAppend ? count : 0;
  const total = sTokens + injTokens + mTokens;
  let warn = "";
  if (autoAppend && total > TOKEN_CEILING) {
    warn =
      "Over the 1024 token ceiling: T5 XXL will truncate the trailing Large Prompt Box. Shorten Upscale Box or Large Prompt Box or lower strength.";
  }
  return { sTokens, mTokens, injTokens, total, warn };
}
