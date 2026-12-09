export const TOKEN_CEILING = 512;

export function injectorCount(level) {
  return Number(level) * 20;
}

export function injectorAppendix(level) {
  return "/\\".repeat(injectorCount(level));
}

export function countWords(s) {
  s = (s || "").trim();
  if (!s) return 0;
  return s.split(/\s+/).length;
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
  if (hasH && hasT) return h + "\n" + appendix + "\n" + t;
  if (hasH) return h + "\n" + appendix;
  if (hasT) return appendix + "\n" + t;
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
      "Over the 512 token ceiling: T5 XXL will truncate the trailing wrap-up M. Shorten S/M or lower strength.";
  }
  return { sTokens, mTokens, injTokens, total, warn };
}
