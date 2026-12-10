import {
  injectorCount,
  injectorAppendix,
  countWords,
  truncateWords,
  buildUpscaleBox,
  CORE_CAP,
  UPSCALE_CAP,
  escapeHtml,
  buildFinalPrompt,
  appendPresetValue,
  computeBudget,
} from "./attention-injector.js?v=2";

export const isStaticHost =
  typeof window !== "undefined" &&
  typeof window.location !== "undefined" &&
  window.location.hostname.includes("github.io");

export function hasImageRuntime() {
  try {
    if (typeof window !== "undefined" && window.root && typeof window.root.generateImage === "function") return true;
    if (typeof root !== "undefined" && root && typeof root.generateImage === "function") return true;
  } catch (e) {
  }
  return false;
}

export async function copyText(text) {
  const s = String(text || "");
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(s);
      return true;
    }
  } catch (e) {
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = s;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return !!ok;
  } catch (e) {
    return false;
  }
}

function boot() {
  const mainPrompt = document.getElementById("mainPrompt");
  const wrapUpPrompt = document.getElementById("wrapUpPrompt");
  const slashLevel = document.getElementById("slashLevel");
  const levelLabel = document.getElementById("levelLabel");
  const spacerPreview = document.getElementById("spacerPreview");
  const spacerPreviewLabel = document.getElementById("spacerPreviewLabel");
  const autoAppendToggle = document.getElementById("autoAppendToggle");
  const finalPromptPreview = document.getElementById("finalPromptPreview");
  const generateBtn = document.getElementById("generateBtn");
  const outputImg = document.getElementById("outputImg");
  const imgPlaceholder = document.getElementById("imgPlaceholder");
  const imgLoading = document.getElementById("imgLoading");
  const imgBadge = document.getElementById("imgBadge");
  const baseTokensEl = document.getElementById("baseTokens");
  const injectorTokensEl = document.getElementById("injectorTokens");
  const wrapTokensEl = document.getElementById("wrapTokens");
  const totalTokensEl = document.getElementById("totalTokens");
  const boundWarn = document.getElementById("boundWarn");
  const theoryPipBtn = document.getElementById("theoryPipBtn");
  const theoryPip = document.getElementById("theoryPip");
  const tldrLink = document.getElementById("tldrLink");
  const tldrModule = document.getElementById("tldrModule");
  const tldrClose = document.getElementById("tldrClose");
  const stylePreset = document.getElementById("stylePreset");
  const atmospherePreset = document.getElementById("atmospherePreset");
  const aspectPreset = document.getElementById("aspectPreset");
  const amountPreset = document.getElementById("amountPreset");
  const quickGrid = document.getElementById("quickGrid");
  const quickSaveBtn = document.getElementById("quickSaveBtn");
  const quickWipeTile = document.getElementById("quickWipeTile");
  const quickWipeBtn = document.getElementById("quickWipeBtn");
  const quickEdit = document.getElementById("quickEdit");
  const quickEditTitle = document.getElementById("quickEditTitle");
  const quickNameInput = document.getElementById("quickNameInput");
  const quickTextInput = document.getElementById("quickTextInput");
  const quickBorderInput = document.getElementById("quickBorderInput");
  const quickPromptInput = document.getElementById("quickPromptInput");
  const quickEditDone = document.getElementById("quickEditDone");
  const quickEditDelete = document.getElementById("quickEditDelete");
  const quickBackupBtn = document.getElementById("quickBackupBtn");
  const quickRestoreBtn = document.getElementById("quickRestoreBtn");
  const quickCopyBtn = document.getElementById("quickCopyBtn");
  const quickRestoreBox = document.getElementById("quickRestoreBox");
  const quickRestoreText = document.getElementById("quickRestoreText");
  const quickRestoreLoad = document.getElementById("quickRestoreLoad");
  const quickRestoreCancel = document.getElementById("quickRestoreCancel");
  const quickRestoreFile = document.getElementById("quickRestoreFile");
  const quickMsg = document.getElementById("quickMsg");
  const saveImgBtn = document.getElementById("saveImgBtn");
  const copyPromptBtn = document.getElementById("copyPromptBtn");
  const imgStrip = document.getElementById("imgStrip");
  const imgLoadingText = document.getElementById("imgLoadingText");
  const staticNotice = document.getElementById("staticNotice");
  const hfDetails = document.getElementById("hfDetails");
  const hfTokenInput = document.getElementById("hfTokenInput");
  const hfSaveBtn = document.getElementById("hfSaveBtn");
  const hfStatus = document.getElementById("hfStatus");
  const modelPreset = document.getElementById("modelPreset");
  const hfHelpPip = document.getElementById("hfHelpPip");
  const hfHelpLink = document.getElementById("hfHelpLink");
  const hfHelpCard = document.getElementById("hfHelpCard");
  const genStatus = document.getElementById("genStatus");
  const subjCount = document.getElementById("subjCount");

  let upscalePrefix = "";
  let upscaleSuffix = "";

  let currentResolution = aspectPreset.value || "512x512";
  let imageCount = Math.min(Math.max(parseInt(amountPreset.value, 10) || 1, 1), 6);
  const HF_KEY = "padded_hf_token";
  function getHfToken() {
    try {
      const v = window.localStorage ? window.localStorage.getItem(HF_KEY) : null;
      return (v || "").trim();
    } catch (e) {
      return "";
    }
  }
  function setHfToken(v) {
    try {
      if (!window.localStorage) return false;
      if (!v) window.localStorage.removeItem(HF_KEY);
      else window.localStorage.setItem(HF_KEY, v);
      return true;
    } catch (e) {
      return false;
    }
  }
  const DEV_SEC_KEY = "padded_dev_quota_seconds";
  const DEV_START_KEY = "padded_dev_quota_start";
  const DEV_CAP_SEC = 2400;
  const DEV_WINDOW_MS = 86400000;
  let devOverConfirmed = false;
  let genTimer = null;
  let genStart = 0;
  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + "m " + (r < 10 ? "0" + r : "" + r) + "s";
  }
  function getDevQuota() {
    let total = 0;
    let start = 0;
    try {
      total = parseFloat(window.localStorage.getItem(DEV_SEC_KEY)) || 0;
      start = parseInt(window.localStorage.getItem(DEV_START_KEY), 10) || 0;
    } catch (e) {
      total = 0;
      start = 0;
    }
    const now = Date.now();
    if (!start || now - start >= DEV_WINDOW_MS) {
      total = 0;
      start = now;
      try {
        window.localStorage.setItem(DEV_SEC_KEY, "0");
        window.localStorage.setItem(DEV_START_KEY, String(start));
      } catch (e) {}
    }
    return { total: total, start: start };
  }
  function addDevQuota(elapsed) {
    const q = getDevQuota();
    const next = q.total + Math.max(0, Number(elapsed) || 0);
    try {
      window.localStorage.setItem(DEV_SEC_KEY, String(next));
      window.localStorage.setItem(DEV_START_KEY, String(q.start));
    } catch (e) {}
    return next;
  }
  function setStatus(text, warn) {
    if (!genStatus) return;
    genStatus.hidden = false;
    genStatus.textContent = text;
    try {
      if (warn) genStatus.className = "gen-status warn";
      else genStatus.className = "gen-status";
    } catch (e) {}
  }
  function applyAmountLock() {
    const isDev = currentEngine() === "dev";
    try {
      if (isDev) {
        amountPreset.value = "1";
        imageCount = 1;
        for (let i = 0; i < amountPreset.options.length; i++) {
          const op = amountPreset.options[i];
          op.disabled = op.value !== "1";
        }
        setStatus("Locked to 1 image on Flux.1 [Dev] to protect Hugging Face ZeroGPU daily quotas and prevent extra inference billing (up to 6 available on Perchance Schnell).", false);
      } else {
        for (let j = 0; j < amountPreset.options.length; j++) {
          amountPreset.options[j].disabled = false;
        }
        if (genStatus && genStatus.textContent.indexOf("Locked to 1 image on Flux.1") === 0) {
          genStatus.hidden = true;
          genStatus.textContent = "";
        }
      }
    } catch (e) {}
  }
  function startGenTimer(fn) {
    try {
      if (genTimer) clearInterval(genTimer);
    } catch (e) {}
    genStart = performance.now();
    genTimer = setInterval(fn, 100);
  }
  function stopGenTimer() {
    try {
      if (genTimer) clearInterval(genTimer);
    } catch (e) {}
    genTimer = null;
    return (performance.now() - genStart) / 1000;
  }
  function parseRes(res) {
    const p = String(res || "512x512").split("x");
    return { w: parseInt(p[0], 10) || 512, h: parseInt(p[1], 10) || 512 };
  }
  imgLoading.hidden = true;
  imgLoading.style.display = "none";
  imgStrip.hidden = true;
  imgStrip.style.display = "none";
  outputImg.hidden = true;
  outputImg.style.display = "none";
  const staticMode = isStaticHost || !hasImageRuntime();
  let hfToken = "";
  try {
    hfToken = getHfToken();
  } catch (e) {
    hfToken = "";
  }
  if (staticMode && modelPreset) modelPreset.value = "dev";
  function currentEngine() {
    return modelPreset && modelPreset.value === "dev" ? "dev" : "schnell";
  }
  function updateGenerateLabel() {
    const eng = currentEngine();
    if (eng === "dev") {
      if (hfToken) generateBtn.textContent = "Generate FLUX.1-dev";
      else generateBtn.textContent = "Copy Final Prompt";
    } else if (staticMode) generateBtn.textContent = "Copy Final Prompt";
    else generateBtn.textContent = "Generate Artwork";
  }
  function updateStaticUI() {
    const eng = currentEngine();
    if (hfDetails) {
      const showHf = eng === "dev";
      hfDetails.hidden = !showHf;
      if (!showHf && hfHelpCard) hfHelpCard.hidden = true;
      if (showHf && !hfToken) hfDetails.open = true;
    }
    if (hfSaveBtn) hfSaveBtn.textContent = hfToken ? "Clear" : "Save";
    if (hfStatus) hfStatus.textContent = hfToken ? "Token saved in this browser." : "";
    if (!staticNotice) return;
    if (staticMode && (eng === "schnell" || !hfToken)) {
      staticNotice.hidden = false;
      staticNotice.style.display = "block";
      imgPlaceholder.style.display = "none";
    } else {
      staticNotice.hidden = true;
      staticNotice.style.display = "none";
    }
    if (hfTokenInput && !hfToken && !hfTokenInput.value) hfTokenInput.value = "";
  }
  function revealHfTokenBox(focusIt) {
    if (hfDetails) {
      hfDetails.hidden = false;
      hfDetails.open = true;
    }
    if (focusIt && !hfToken && hfTokenInput && typeof hfTokenInput.focus === "function") {
      try {
        hfTokenInput.focus();
      } catch (e) {
      }
    }
  }
  function toggleHfHelp(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (!hfHelpCard) return;
    hfHelpCard.hidden = !hfHelpCard.hidden;
  }
  updateGenerateLabel();
  updateStaticUI();
  applyAmountLock();
  if (currentEngine() === "dev" && !hfToken) revealHfTokenBox(true);
  if (modelPreset) modelPreset.addEventListener("change", function () {
    updateGenerateLabel();
    updateStaticUI();
    applyAmountLock();
    if (currentEngine() === "dev" && !getHfToken()) revealHfTokenBox(true);
    refresh();
  });
  if (hfHelpPip) hfHelpPip.addEventListener("click", toggleHfHelp);
  if (hfHelpLink) hfHelpLink.addEventListener("click", toggleHfHelp);
  if (hfSaveBtn) hfSaveBtn.addEventListener("click", function () {
    if (hfToken) {
      hfToken = "";
      setHfToken("");
      if (hfTokenInput) hfTokenInput.value = "";
    } else {
      const v = hfTokenInput ? hfTokenInput.value.trim() : "";
      if (!v) {
        if (hfStatus) hfStatus.textContent = "Paste a token first.";
        return;
      }
      hfToken = v;
      setHfToken(v);
      if (hfTokenInput) hfTokenInput.value = "";
    }
    updateGenerateLabel();
    updateStaticUI();
    refresh();
  });

  function refresh() {
    if (mainPrompt) {
      const sv = mainPrompt.value || "";
      const sp = sv.trim() ? sv.trim().split(/\s+/) : [];
      if (sp.length > CORE_CAP) {
        mainPrompt.value = sp.slice(0, CORE_CAP).join(" ");
      }
    }
    const level = parseInt(slashLevel.value, 10) || 1;
    const count = injectorCount(level);
    const appendix = injectorAppendix(level);
    const core = mainPrompt.value || "";
    const head = buildUpscaleBox(upscalePrefix, core, upscaleSuffix);
    const tail = wrapUpPrompt.value || "";
    const auto = autoAppendToggle.checked;

    levelLabel.textContent = "Level " + level + ": " + count + "x /\\";
    spacerPreviewLabel.textContent = "Appended Token Spacer Preview (" + count + " x /\\):";
    spacerPreview.textContent = appendix;
    imgBadge.textContent = (currentEngine() === "dev" ? "Flux.1 [Dev] + " : "Flux.1 [Schnell] + ") + count + "x /\\ Injector · " + currentResolution;

    const budget = computeBudget(head, tail, level, auto);
    baseTokensEl.textContent = budget.sTokens + " tokens";
    try {
      if (budget.sTokens > 77) baseTokensEl.classList.add("over");
      else baseTokensEl.classList.remove("over");
      if (budget.total > 1024) totalTokensEl.classList.add("over");
      else totalTokensEl.classList.remove("over");
    } catch (e) {}
    if (subjCount) {
      subjCount.textContent = countWords(core) + " / 50 core | " + budget.sTokens + " / 77 upscaled";
    }
    injectorTokensEl.textContent = budget.injTokens + " tokens";
    wrapTokensEl.textContent = budget.mTokens + " tokens";
    totalTokensEl.textContent = budget.total + " tokens";
    if (budget.warn) {
      boundWarn.textContent = budget.warn;
      boundWarn.hidden = false;
    } else {
      boundWarn.textContent = "";
      boundWarn.hidden = true;
    }
    saveImgBtn.disabled = outputImg.hidden || !outputImg.src;

    const finalPrompt = buildFinalPrompt(head, tail, level, auto);
    let html = "";
    if (head.trim() !== "") html += escapeHtml(head);
    if (auto)
      html += (html ? "\n" : "") + '<span class="inj">' + escapeHtml(appendix) + "</span>";
    if (tail.trim() !== "")
      html += (html ? (auto ? "" : "\n") : "") + '<span class="tail">' + escapeHtml(tail.trim()) + "</span>";
    finalPromptPreview.innerHTML = html;

    return { level, count, appendix, head, tail, finalPrompt };
  }

  mainPrompt.addEventListener("input", refresh);
  wrapUpPrompt.addEventListener("input", refresh);
  slashLevel.addEventListener("input", refresh);
  autoAppendToggle.addEventListener("change", refresh);

  function appendPreset(selectEl) {
    const phrase = selectEl.value;
    if (!phrase) return;
    if (selectEl === stylePreset) {
      upscalePrefix = truncateWords(appendPresetValue(upscalePrefix, phrase), 12);
    } else {
      upscaleSuffix = truncateWords(appendPresetValue(upscaleSuffix, phrase), 15);
    }
    selectEl.selectedIndex = 0;
    refresh();
  }
  stylePreset.addEventListener("change", function () {
    appendPreset(stylePreset);
  });
  atmospherePreset.addEventListener("change", function () {
    appendPreset(atmospherePreset);
  });
  aspectPreset.addEventListener("change", function () {
    currentResolution = aspectPreset.value || "512x512";
    refresh();
  });
  amountPreset.addEventListener("change", function () {
    if (currentEngine() === "dev") {
      amountPreset.value = "1";
      imageCount = 1;
      applyAmountLock();
      return;
    }
    imageCount = Math.min(Math.max(parseInt(amountPreset.value, 10) || 1, 1), 6);
  });
  theoryPipBtn.addEventListener("click", function () {
    theoryPip.hidden = !theoryPip.hidden;
    if (theoryPip.hidden && tldrModule) tldrModule.hidden = true;
    if (theoryPip.hidden) pauseReadAloud();
  });
  if (tldrLink && tldrModule) {
    tldrLink.addEventListener("click", function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      tldrModule.hidden = !tldrModule.hidden;
      if (tldrModule.hidden) pauseReadAloud();
    });
  }
  if (tldrClose && tldrModule) {
    tldrClose.addEventListener("click", function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      tldrModule.hidden = true;
      pauseReadAloud();
    });
  }

  function pauseReadAloud() {
    try {
      const a = document.getElementById("tutorialReadAloud");
      if (a && !a.paused) a.pause();
    } catch (e) {}
  }

  const QUICK_KEY = "padded-art-injection:quicks";
  const QUICK_MAX = 99;
  let quickSlots = [];
  try {
    const raw = window.localStorage ? window.localStorage.getItem(QUICK_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) quickSlots = parsed.slice(0, QUICK_MAX);
    }
  } catch (e) {}

  function persistQuicks() {
    try {
      if (window.localStorage) window.localStorage.setItem(QUICK_KEY, JSON.stringify(quickSlots));
    } catch (e) {}
  }

  function readProfile() {
    return {
      s: mainPrompt.value || "",
      prefix: upscalePrefix || "",
      suffix: upscaleSuffix || "",
      level: parseInt(slashLevel.value, 10) || 1,
      tail: wrapUpPrompt.value || "",
      auto: autoAppendToggle.checked,
      resolution: aspectPreset.value || "512x512",
      count: Math.min(Math.max(parseInt(amountPreset.value, 10) || 1, 1), 6),
    };
  }

  function applyProfile(p) {
    mainPrompt.value = (p && p.s) || "";
    upscalePrefix = truncateWords((p && p.prefix) || "", 12);
    upscaleSuffix = truncateWords((p && p.suffix) || "", 15);
    slashLevel.value = String((p && p.level) || 1);
    wrapUpPrompt.value = (p && p.tail) || "";
    autoAppendToggle.checked = !p || p.auto !== false;
    aspectPreset.value = (p && p.resolution) || "512x512";
    amountPreset.value = String(Math.min(Math.max(parseInt(p && p.count, 10) || 1, 1), 6));
    currentResolution = aspectPreset.value;
    imageCount = Math.min(Math.max(parseInt(amountPreset.value, 10) || 1, 1), 6);
    refresh();
  }

  function slotLabel(p, i) {
    const nm = String((p && p.name) || "").replace(/^\d+\s*:\s*/, "").trim();
    return nm ? i + 1 + ": " + nm : "Quick " + (i + 1);
  }

  function slotProfile(p) {
    const d = {
      s: (p && p.s) || "",
      prefix: (p && p.prefix) || "",
      suffix: (p && p.suffix) || "",
      level: (p && p.level) || 1,
      tail: (p && p.tail) || "",
      auto: !p || p.auto !== false,
      resolution: (p && p.resolution) || "512x512",
      count: (p && p.count) || 1,
    };
    if (p && typeof p.final === "string" && p.final !== "") d.final = p.final;
    return d;
  }

  function quickDefaultPrompt(p) {
    const d = slotProfile(p);
    return buildFinalPrompt(buildUpscaleBox(d.prefix, d.s, d.suffix), d.tail, d.level, d.auto);
  }

  function quickEffectivePrompt(p) {
    if (p && typeof p.final === "string" && p.final !== "") return p.final;
    return quickDefaultPrompt(p);
  }

  function quickBackupText(p, i) {
    const d = slotProfile(p);
    const nm = String((p && p.name) || "").replace(/^\d+\s*:\s*/, "").trim();
    return (
      "Padded Quick style: " + (nm || slotLabel(p, i)) +
      "\nText color: " + ((p && p.textcolor) || "#ffffff") +
      "\nBorder color: " + ((p && p.bordercolor) || "#ffffff") +
      "\n---prompt---\n" + JSON.stringify(d)
    );
  }

  function parseQuickBackup(raw) {
    const s = String(raw === undefined || raw === null ? "" : raw);
    try {
      const d = JSON.parse(s);
      if (d && typeof d === "object") {
        return {
          profile: {
            s: typeof d.s === "string" ? d.s : "",
            prefix: typeof d.prefix === "string" ? d.prefix : "",
            suffix: typeof d.suffix === "string" ? d.suffix : "",
            level: parseInt(d.level, 10) || 1,
            tail: typeof d.tail === "string" ? d.tail : "",
            auto: d.auto !== false,
            resolution: typeof d.resolution === "string" ? d.resolution : "512x512",
            count: parseInt(d.count, 10) || 1,
            final: typeof d.final === "string" ? d.final : "",
          },
          name: typeof d.name === "string" ? d.name : null,
          textcolor: typeof d.textcolor === "string" ? d.textcolor : null,
          bordercolor: typeof d.bordercolor === "string" ? d.bordercolor : null,
        };
      }
    } catch (e) {}
    const firstLine = s.split(/\r?\n/, 1)[0] || "";
    if (/^padded quick style\s*:/i.test(firstLine)) {
      const lines = s.split(/\r?\n/);
      const name = (lines[0].slice(lines[0].indexOf(":") + 1).trim()) || null;
      let tc = null, bc = null, pi = -1;
      for (let i = 1; i < lines.length; i++) {
        if (/^---prompt---\s*$/.test(lines[i])) { pi = i; break; }
        const m = lines[i].match(/^(text color|border color)\s*:\s*(#[0-9a-fA-F]{6})\s*$/i);
        if (m) { if (/^text/i.test(m[1])) tc = m[2]; else bc = m[2]; }
      }
      const rest = pi >= 0 ? lines.slice(pi + 1).join("\n") : "";
      let profile = null;
      try {
        const d = JSON.parse(rest);
        if (d && typeof d === "object") {
          profile = {
            s: typeof d.s === "string" ? d.s : "",
            prefix: typeof d.prefix === "string" ? d.prefix : "",
            suffix: typeof d.suffix === "string" ? d.suffix : "",
            level: parseInt(d.level, 10) || 1,
            tail: typeof d.tail === "string" ? d.tail : "",
            auto: d.auto !== false,
            resolution: typeof d.resolution === "string" ? d.resolution : "512x512",
            count: parseInt(d.count, 10) || 1,
            final: typeof d.final === "string" ? d.final : "",
          };
        }
      } catch (e) {}
      if (!profile) profile = { s: rest, level: 1, tail: "", auto: true, resolution: "512x512", count: 1, final: "" };
      return { profile, name, textcolor: tc, bordercolor: bc };
    }
    if (s.trim() !== "") {
      return {
        profile: { final: s.trim(), s: null, level: null, tail: null, auto: null, resolution: null, count: null },
        name: null,
        textcolor: null,
        bordercolor: null,
        isRawPrompt: true,
      };
    }
    return null;
  }

  function downloadQuickFile(text, filename) {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    try { URL.revokeObjectURL(url); } catch (e) {}
  }

  function quickPreview(p) {
    const s = String(
      ((p && typeof p.final === "string" && p.final !== "" ? p.final : (p && p.s)) || "")
    ).trim();
    return s ? s.slice(0, 80) : "Level " + ((p && p.level) || 1);
  }

  function flashQuickMsg(text) {
    quickMsg.textContent = text;
    quickMsg.hidden = false;
    setTimeout(function () {
      quickMsg.hidden = true;
    }, 2400);
  }

  function styleQuickBtn(btn, p, i) {
    btn.innerHTML = "";
    const lab = document.createElement("span");
    lab.id = "quick" + (i + 1) + "buttonp";
    lab.textContent = slotLabel(p, i);
    lab.style.color = (p && p.textcolor) || "#ffffff";
    btn.appendChild(lab);
    btn.style.borderColor = (p && p.bordercolor) || "";
    btn.title = slotLabel(p, i) + " — " + quickPreview(p);
  }

  function liveQuickTile(i) {
    const p = quickSlots[i];
    if (!p) return;
    const btn = document.getElementById("quick" + (i + 1) + "button");
    const gear = document.getElementById("quick" + (i + 1) + "customizeli");
    if (btn) styleQuickBtn(btn, p, i);
    if (gear) gear.style.color = p.textcolor || "#ffffff";
  }

  function renderQuicks() {
    const olds = quickGrid.querySelectorAll('.quick-slot[data-slot]');
    for (const o of olds) o.remove();
    for (let i = 0; i < quickSlots.length; i++) {
      const cell = document.createElement("div");
      cell.className = "quick-slot";
      cell.dataset.slot = String(i + 1);
      const gear = document.createElement("button");
      gear.type = "button";
      gear.id = "quick" + (i + 1) + "customizeli";
      gear.className = "quick-gear";
      gear.textContent = "⚙️";
      gear.title = "Edit style " + (i + 1);
      gear.style.color = (quickSlots[i] && quickSlots[i].textcolor) || "#ffffff";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "quick" + (i + 1) + "button";
      btn.className = "quick-btn";
      styleQuickBtn(btn, quickSlots[i], i);
      (function (idx) {
        gear.addEventListener("click", function () {
          openQuickEdit(idx);
        });
        btn.addEventListener("click", function () {
          loadQuick(idx);
        });
      })(i);
      cell.appendChild(gear);
      cell.appendChild(btn);
      quickGrid.insertBefore(cell, quickWipeTile);
    }
    quickWipeBtn.disabled = quickSlots.length === 0;
    if (quickWipeBtn.dataset.armed === "yes") disarmWipe();
  }

  let wipeTimer = null;

  function disarmWipe() {
    try {
      if (wipeTimer) {
        clearTimeout(wipeTimer);
        wipeTimer = null;
      }
    } catch (e) {}
    if (quickWipeBtn.isConnected) {
      quickWipeBtn.dataset.armed = "";
      quickWipeBtn.classList.remove("armed");
      quickWipeBtn.innerHTML = "🚫 Delete<br>History";
    }
  }

  function loadQuick(i) {
    const p = quickSlots[i];
    if (!p) return;
    if (typeof p.final === "string" && p.final !== "") {
      mainPrompt.value = p.final;
      upscalePrefix = "";
      upscaleSuffix = "";
      wrapUpPrompt.value = "";
      autoAppendToggle.checked = false;
      aspectPreset.value = p.resolution || "512x512";
      amountPreset.value = String(p.count || 1);
      currentResolution = aspectPreset.value;
      imageCount = Math.min(Math.max(parseInt(amountPreset.value, 10) || 1, 1), 6);
      refresh();
    } else {
      applyProfile(p);
    }
    flashQuickMsg(slotLabel(p, i) + " — generating…");
    generate();
  }

  let editingSlot = -1;

  function openQuickEdit(i) {
    const p = quickSlots[i];
    if (!p) {
      flashQuickMsg("Save a profile to that slot first, then edit it.");
      return;
    }
    editingSlot = i;
    quickEditTitle.textContent = slotLabel(p, i);
    quickNameInput.value = String(p.name || "").replace(/^\d+\s*:\s*/, "");
    quickNameInput.placeholder = "Quick " + (i + 1);
    quickTextInput.value = p.textcolor || "#ffffff";
    quickBorderInput.value = p.bordercolor || "#ffffff";
    quickPromptInput.value = quickEffectivePrompt(p);
    quickEditDelete.dataset.armed = "";
    quickEditDelete.textContent = "🗑️ Delete";
    quickRestoreBox.hidden = true;
    quickRestoreText.value = "";
    quickEdit.hidden = false;
  }

  function quickColorInput() {
    if (editingSlot < 0 || !quickSlots[editingSlot]) return;
    const p = quickSlots[editingSlot];
    p.textcolor = quickTextInput.value || "#ffffff";
    p.bordercolor = quickBorderInput.value || "#ffffff";
    persistQuicks();
    liveQuickTile(editingSlot);
  }

  function quickNameInputLive() {
    if (editingSlot < 0 || !quickSlots[editingSlot]) return;
    quickSlots[editingSlot].name = String(quickNameInput.value || "").trim().slice(0, 24);
    persistQuicks();
    liveQuickTile(editingSlot);
    quickEditTitle.textContent = slotLabel(quickSlots[editingSlot], editingSlot);
  }

  quickTextInput.addEventListener("input", quickColorInput);
  quickBorderInput.addEventListener("input", quickColorInput);
  quickNameInput.addEventListener("input", quickNameInputLive);

  function applyQuickBackup(parsed) {
    if (!parsed || !parsed.profile) return false;
    if (editingSlot < 0 || !quickSlots[editingSlot]) return false;
    const p = quickSlots[editingSlot];
    const d = parsed.profile;
    if (parsed.isRawPrompt) {
      p.final = d.final;
      quickPromptInput.value = quickEffectivePrompt(p);
      persistQuicks();
      renderQuicks();
      quickEditTitle.textContent = slotLabel(p, editingSlot);
      return true;
    }
    p.s = typeof d.s === "string" ? d.s : "";
    p.prefix = typeof d.prefix === "string" ? d.prefix : "";
    p.suffix = typeof d.suffix === "string" ? d.suffix : "";
    p.level = parseInt(d.level, 10) || 1;
    p.tail = typeof d.tail === "string" ? d.tail : "";
    p.auto = d.auto !== false;
    p.resolution = typeof d.resolution === "string" ? d.resolution : "512x512";
    p.count = parseInt(d.count, 10) || 1;
    if (typeof d.final === "string" && d.final !== "") p.final = d.final;
    else delete p.final;
    if (parsed.name !== null && parsed.name !== undefined) {
      p.name = String(parsed.name).replace(/^\d+\s*:\s*/, "").trim().slice(0, 24);
      quickNameInput.value = p.name;
    }
    if (parsed.textcolor) { p.textcolor = parsed.textcolor; quickTextInput.value = parsed.textcolor; }
    if (parsed.bordercolor) { p.bordercolor = parsed.bordercolor; quickBorderInput.value = parsed.bordercolor; }
    quickPromptInput.value = quickEffectivePrompt(p);
    persistQuicks();
    renderQuicks();
    quickEditTitle.textContent = slotLabel(p, editingSlot);
    return true;
  }

  function toggleQuickRestore() {
    quickRestoreBox.hidden = !quickRestoreBox.hidden;
    if (!quickRestoreBox.hidden) quickRestoreText.focus();
    else quickRestoreText.value = "";
  }

  quickBackupBtn.addEventListener("click", function () {
    if (editingSlot < 0 || !quickSlots[editingSlot]) return;
    const text = quickBackupText(quickSlots[editingSlot], editingSlot);
    downloadQuickFile(text, "quick" + (editingSlot + 1) + "-backup.txt");
    copyText(text);
    flashQuickMsg("Backup downloaded + copied.");
  });

  quickCopyBtn.addEventListener("click", function () {
    if (editingSlot < 0 || !quickSlots[editingSlot]) return;
    const p = quickSlots[editingSlot];
    const edited = String(quickPromptInput.value || "");
    const text = edited !== "" ? edited : quickEffectivePrompt(p);
    if (!text.trim()) {
      flashQuickMsg("Nothing to copy — prompt is empty.");
      return;
    }
    copyText(text).then(function (ok) {
      flashQuickMsg(ok ? "Copied prompt." : "Copy failed — select the prompt text manually.");
    });
  });

  quickRestoreBtn.addEventListener("click", toggleQuickRestore);
  quickRestoreCancel.addEventListener("click", toggleQuickRestore);

  quickRestoreLoad.addEventListener("click", function () {
    if (!quickRestoreText.value.trim()) return;
    const parsed = parseQuickBackup(quickRestoreText.value);
    if (!parsed) {
      flashQuickMsg("Could not read that text — paste a Quick backup or a plain prompt and try again.");
      return;
    }
    applyQuickBackup(parsed);
    quickRestoreText.value = "";
    quickRestoreBox.hidden = true;
    flashQuickMsg("Backup loaded into this button.");
  });

  quickRestoreFile.addEventListener("click", function (ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    const fi = document.createElement("input");
    fi.type = "file";
    fi.accept = ".json,.txt";
    fi.style.display = "none";
    document.body.appendChild(fi);
    fi.addEventListener("change", function () {
      const file = fi.files && fi.files[0];
      if (fi.parentNode) fi.parentNode.removeChild(fi);
      if (!file) return;
      const rd = new FileReader();
      rd.onload = function (e) {
        const parsed = parseQuickBackup(e.target && e.target.result);
        if (!parsed) {
          flashQuickMsg("Could not read that backup file.");
          return;
        }
        applyQuickBackup(parsed);
        quickRestoreBox.hidden = true;
        flashQuickMsg("Backup file loaded into this button.");
      };
      rd.readAsText(file);
    });
    fi.click();
  });

  quickEditDone.addEventListener("click", function () {
    if (editingSlot < 0 || !quickSlots[editingSlot]) {
      quickEdit.hidden = true;
      return;
    }
    const p = quickSlots[editingSlot];
    p.name = String(quickNameInput.value || "").replace(/^\d+\s*:\s*/, "").trim().slice(0, 24);
    p.textcolor = quickTextInput.value || "#ffffff";
    p.bordercolor = quickBorderInput.value || "#ffffff";
    const editedPrompt = String(quickPromptInput.value || "");
    if (editedPrompt !== "" && editedPrompt !== quickDefaultPrompt(p)) p.final = editedPrompt;
    else delete p.final;
    persistQuicks();
    renderQuicks();
    quickEdit.hidden = true;
    quickRestoreBox.hidden = true;
    quickRestoreText.value = "";
    editingSlot = -1;
    flashQuickMsg("Style updated.");
  });

  quickEditDelete.addEventListener("click", function () {
    if (editingSlot < 0 || !quickSlots[editingSlot]) return;
    if (quickEditDelete.dataset.armed === "yes") {
      quickSlots.splice(editingSlot, 1);
      persistQuicks();
      editingSlot = -1;
      quickEditDelete.dataset.armed = "";
      quickEditDelete.textContent = "🗑️ Delete";
      quickEdit.hidden = true;
      renderQuicks();
      flashQuickMsg("Deleted — later styles shifted up.");
      return;
    }
    quickEditDelete.dataset.armed = "yes";
    quickEditDelete.textContent = "Sure?";
    setTimeout(function () {
      if (quickEditDelete.isConnected) {
        quickEditDelete.dataset.armed = "";
        quickEditDelete.textContent = "🗑️ Delete";
      }
    }, 5000);
  });

  quickWipeBtn.addEventListener("click", function () {
    if (quickSlots.length === 0) return;
    if (quickWipeBtn.dataset.armed === "yes") {
      try {
        if (wipeTimer) {
          clearTimeout(wipeTimer);
          wipeTimer = null;
        }
      } catch (e) {}
      quickSlots = [];
      try {
        if (window.localStorage) window.localStorage.removeItem(QUICK_KEY);
      } catch (e) {}
      quickEdit.hidden = true;
      editingSlot = -1;
      disarmWipe();
      renderQuicks();
      flashQuickMsg("Entire history deleted.");
      return;
    }
    quickWipeBtn.dataset.armed = "yes";
    quickWipeBtn.classList.add("armed");
    quickWipeBtn.innerHTML = "⚠️ Sure?";
    quickWipeBtn.title = "Tap again to permanently delete all saved quick styles";
    flashQuickMsg(
      "Tap Delete History again to erase all " +
        quickSlots.length +
        " styles. This cannot be undone."
    );
    try {
      if (wipeTimer) clearTimeout(wipeTimer);
    } catch (e) {}
    wipeTimer = setTimeout(disarmWipe, 30000);
  });

  quickSaveBtn.addEventListener("click", function () {
    const p = readProfile();
    if (!p.s.trim() && !p.tail.trim()) {
      flashQuickMsg("Please create a prompt profile first — type a subject or wrap-up, then save.");
      return;
    }
    if (quickSlots.length >= QUICK_MAX) {
      flashQuickMsg("Quick slots are full — 99 max.");
      return;
    }
    quickSlots.push(p);
    persistQuicks();
    renderQuicks();
    flashQuickMsg("Saved as " + slotLabel(p, quickSlots.length - 1) + ".");
  });
  renderQuicks();
  saveImgBtn.addEventListener("click", saveImage);
  copyPromptBtn.addEventListener("click", copyPromptFromBar);

  try {
    if (window.root && root.defaultPrompt && !mainPrompt.value) {
      mainPrompt.value = String(root.defaultPrompt.evaluateItem || root.defaultPrompt);
    }
  } catch (e) {
  }

  let state = refresh();
  setInterval(function () {
    const cur =
      slashLevel.value +
      "|" +
      autoAppendToggle.checked +
      "|" +
      mainPrompt.value +
      "|" +
      wrapUpPrompt.value;
    if (cur !== refresh._last) {
      refresh._last = cur;
      state = refresh();
    }
  }, 300);

  function stampNow() {
    const d = new Date();
    function pad2(n) {
      n = String(n);
      while (n.length < 2) n = "0" + n;
      return n;
    }
    return (
      d.getFullYear() +
      pad2(d.getMonth() + 1) +
      pad2(d.getDate()) +
      "-" +
      pad2(d.getHours()) +
      pad2(d.getMinutes()) +
      pad2(d.getSeconds())
    );
  }

  function saveImage() {
    if (outputImg.hidden || !outputImg.src) {
      alert("Generate an image first.");
      return;
    }
    let ext = "png";
    const src = outputImg.src || "";
    if (src.indexOf("data:image/") === 0) {
      const semi = src.indexOf(";");
      const mime = (semi > 11 ? src.slice(11, semi) : "").toLowerCase();
      if (mime === "image/jpeg") ext = "jpg";
      else if (mime === "image/png") ext = "png";
      else if (mime === "image/webp") ext = "webp";
      else if (mime === "image/gif") ext = "gif";
    }
    const a = document.createElement("a");
    a.href = outputImg.src;
    a.download = "padded-art-injection-" + stampNow() + "." + ext;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function copyPromptFromBar() {
    const r = refresh();
    if (!r.finalPrompt.trim()) {
      alert("Type a prompt first.");
      return;
    }
    copyPromptBtn.disabled = true;
    const ok = await copyText(r.finalPrompt);
    copyPromptBtn.textContent = ok ? "Copied!" : "Copy failed — select preview text";
    setTimeout(function () {
      copyPromptBtn.textContent = "✂️ Copy Prompt";
      copyPromptBtn.disabled = false;
    }, 1600);
  }

  async function copyFinalPrompt() {
    const r = refresh();
    if (!r.finalPrompt.trim()) {
      alert("Type a prompt first.");
      return false;
    }
    const ok = await copyText(r.finalPrompt);
    generateBtn.textContent = ok ? "Copied!" : "Copy failed — select preview text";
    setTimeout(function () {
      updateGenerateLabel();
    }, 1600);
    return ok;
  }

  function showMade(url) {
    outputImg.src = url;
    outputImg.hidden = false;
    outputImg.style.display = "block";
    imgPlaceholder.style.display = "none";
    if (staticNotice) {
      staticNotice.hidden = true;
      staticNotice.style.display = "none";
    }
    saveImgBtn.disabled = false;
  }

  function renderStrip(urls) {
    imgStrip.innerHTML = "";
    if (urls.length < 2) {
      imgStrip.hidden = true;
      imgStrip.style.display = "none";
      return;
    }
    urls.forEach(function (url, i) {
      const im = document.createElement("img");
      im.src = url;
      im.alt = "variant " + (i + 1);
      if (i === 0) im.className = "sel";
      im.addEventListener("click", function () {
        showMade(url);
        const kids = imgStrip.querySelectorAll("img");
        for (const k of kids) k.classList.remove("sel");
        im.classList.add("sel");
      });
      imgStrip.appendChild(im);
    });
    imgStrip.hidden = false;
    imgStrip.style.display = "flex";
  }

  async function generate() {
    try {
      hfToken = getHfToken();
    } catch (e) {
    }
    updateStaticUI();
    updateGenerateLabel();
    const eng = currentEngine();
    if (eng === "dev") {
      if (!hfToken) {
        if (hfStatus) hfStatus.textContent = "Paste a token first, or switch Engine to Schnell.";
        revealHfTokenBox(false);
        if (hfHelpCard) hfHelpCard.hidden = true;
        const copied = await copyFinalPrompt();
        revealHfTokenBox(true);
        return copied;
      }
      const quotaPre = getDevQuota();
      if (quotaPre.total >= DEV_CAP_SEC) {
        setStatus("Warning: 40-minute daily ZeroGPU allowance reached (" + fmtClock(quotaPre.total) + " logged). Further Hugging Face Pro runs may trigger pay-as-you-go billing ($1 per 10 extra mins).", true);
        if (!devOverConfirmed) {
          devOverConfirmed = true;
          const goOn = confirm("24h Dev quota exceeded (" + fmtClock(quotaPre.total) + " logged). Continue with Dev anyway? Cancel switches back to Perchance Schnell.");
          if (!goOn) {
            try {
              modelPreset.value = "schnell";
            } catch (e) {}
            updateGenerateLabel();
            updateStaticUI();
            applyAmountLock();
            refresh();
            return false;
          }
        }
      }
      applyAmountLock();
      const r = refresh();
      const finalPrompt = r.finalPrompt;
      if (!finalPrompt.trim()) {
        alert("Type a prompt first.");
        return;
      }
      try {
        window.__lastFinalPrompt = finalPrompt;
        console.log("[injector] raw finalPrompt (" + finalPrompt.length + " chars, " + ((finalPrompt.match(/\\/g) || []).length) + " backslashes):");
        console.log(finalPrompt);
        console.log("[injector] JSON:", JSON.stringify(finalPrompt));
      } catch (e9) {}
      const total = 1;
      const made = [];
      generateBtn.disabled = true;
      generateBtn.textContent = "Generating…";
      imgLoading.hidden = false;
      imgLoading.style.display = "flex";
      let devElapsed = 0;
      const quotaBase = getDevQuota().total;
      startGenTimer(function () {
        const el = (performance.now() - genStart) / 1000;
        const shown = quotaBase + el;
        const live = "Generating Dev... " + el.toFixed(1) + "s | 24h Dev: " + fmtClock(shown) + " / 40m 00s";
        generateBtn.textContent = live;
        imgLoadingText.textContent = live;
        setStatus(live, shown >= DEV_CAP_SEC);
      });
      try {
        const res = parseRes(currentResolution);
        const w = res.w;
        const h = res.h;
        const spaceBase = "https://black-forest-labs-flux-1-dev.hf.space/gradio_api/call/infer";

        const fallbackUrl = "https://router.huggingface.co/fal-ai/fal-ai/flux/dev";
        const hasHfToken = !!(hfToken && String(hfToken).indexOf("hf_") === 0);
        const hasAnyToken = !!(hfToken && String(hfToken).trim() !== "");
        const authOrJsonHeaders = function () {
          const hdrs = { "Content-Type": "application/json" };
          if (hfToken) hdrs.Authorization = "Bearer " + hfToken;
          return hdrs;
        };
        const resolveSpaceFileUrl = function (u) {
          if (!u) return null;
          if (/^https?:\/\//i.test(u)) return u;
          if (u.indexOf("data:") === 0) return u;
          if (u.charAt(0) === "/") return "https://black-forest-labs-flux-1-dev.hf.space" + u;
          return "https://black-forest-labs-flux-1-dev.hf.space/" + u;
        };
        const extractCompleteImageUrl = function (raw) {
          try {
            const parsed = JSON.parse(raw);
            const stack = [parsed];
            while (stack.length) {
              const cur = stack.pop();
              if (typeof cur === "string") continue;
              if (Array.isArray(cur)) {
                for (let si = cur.length - 1; si >= 0; si--) stack.push(cur[si]);
              } else if (cur && typeof cur === "object") {
                if (typeof cur.url === "string" && cur.url) return cur.url;
                for (const kk in cur) {
                  if (Object.prototype.hasOwnProperty.call(cur, kk)) stack.push(cur[kk]);
                }
              }
            }
            const flat = JSON.stringify(parsed);
            const m = flat.match(/https?:\/\/[^\s"'\\]+/);
            if (m) return m[0];
          } catch (e0) {
            try {
              const m2 = String(raw).match(/https?:\/\/[^\s"'\\]+/);
              if (m2) return m2[0];
            } catch (e1) {}
          }
          return null;
        };
        const generateViaSpace = async function (promptText) {
          const postResp = await fetch(spaceBase, {
            method: "POST",
            headers: authOrJsonHeaders(),
            body: JSON.stringify({ data: [promptText, 0, true, w, h, 3.5, 28] })
          });
          if (!postResp.ok) {
            let t = "";
            try { t = await postResp.text(); } catch (e2) {}
            throw new Error(t ? t.slice(0, 200) : "Space request failed: " + postResp.status);
          }
          let event_id = "";
          try {
            const j = await postResp.json();
            event_id = (j && (j.event_id || j.eventId)) || "";
          } catch (e3) {
            throw new Error("Space returned invalid JSON");
          }
          if (!event_id) throw new Error("Space did not return event_id");
          const sseResp = await fetch(spaceBase + "/" + event_id, {
            headers: hfToken ? { Authorization: "Bearer " + hfToken, Accept: "text/event-stream" } : { Accept: "text/event-stream" }
          });
          if (!sseResp.ok) {
            let t2 = "";
            try { t2 = await sseResp.text(); } catch (e4) {}
            throw new Error(t2 ? t2.slice(0, 200) : "Space result failed: " + sseResp.status);
          }
          const sseText = await sseResp.text();
          const lines = sseText.split(/\r?\n/);
          let curEvent = "";
          for (let li = 0; li < lines.length; li++) {
            const line = lines[li];
            if (line.indexOf("event:") === 0) {
              curEvent = line.slice(6).trim();
            } else if (line.indexOf("data:") === 0) {
              const payload = line.slice(5).trim();
              if (!payload || payload === "[DONE]") continue;
              if (curEvent === "complete") {
                const found = extractCompleteImageUrl(payload);
                if (found) return resolveSpaceFileUrl(found);
              }
            }
          }
          for (let ri = lines.length - 1; ri >= 0; ri--) {
            if (lines[ri].indexOf("data:") === 0) {
              const payload2 = lines[ri].slice(5).trim();
              if (!payload2 || payload2 === "[DONE]") continue;
              const found2 = extractCompleteImageUrl(payload2);
              if (found2) return resolveSpaceFileUrl(found2);
            }
          }
          throw new Error("Space returned no image (queue limit?)");
        };
        const generateViaFallback = async function (promptText) {
          const resp = await fetch(fallbackUrl, {
            method: "POST",
            headers: authOrJsonHeaders(),
            body: JSON.stringify({ prompt: promptText, image_size: { width: w, height: h }, enable_safety_checker: false })
          });
          if (!resp.ok) {
            let msg = "Fallback request failed: " + resp.status;
            try {
              const t3 = await resp.text();
              if (t3) msg = t3.slice(0, 200);
            } catch (e5) {
            }
            throw new Error(msg);
          }
          const out = await resp.json();
          const first = out && out.images && out.images[0];
          const fromUrl = first && (first.url || (typeof first === "string" ? first : null));
          const imageUrl = fromUrl || (out && out.images && out.images[0] && out.images[0].url);
          if (!imageUrl) throw new Error("Fallback returned no image");
          return imageUrl;
        };
        for (let k = 0; k < total; k++) {
          imgLoadingText.textContent = total > 1 ? "Generating image " + (k + 1) + "/" + total + "…" : "Generating…";
          let url = null;
          try {
            url = await generateViaSpace(finalPrompt);
          } catch (spaceErr) {
            console.warn("Space generate failed, trying fallback", spaceErr);
            if (hasHfToken || hasAnyToken) {
              url = await generateViaFallback(finalPrompt);
            } else {
              throw spaceErr;
            }
          }
          if (url) made.push(url);
        }
        if (made.length) {
          renderStrip(made);
          showMade(made[0]);
        }
      } catch (e) {
        alert("Generation failed: " + (e && e.message ? e.message : e));
      } finally {
        try {
          devElapsed = stopGenTimer();
          const logged = addDevQuota(devElapsed);
          if (logged >= DEV_CAP_SEC) {
            setStatus("Warning: 40-minute daily ZeroGPU allowance reached (" + fmtClock(logged) + " logged). Further Hugging Face Pro runs may trigger pay-as-you-go billing ($1 per 10 extra mins).", true);
          } else {
            setStatus("Last Dev run: " + devElapsed.toFixed(1) + "s | 24h Logged: " + fmtClock(logged) + " / 40m 00s", false);
          }
        } catch (e7) {}
        imgLoading.hidden = true;
        imgLoading.style.display = "none";
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Artwork";
      }
      return;
    }
    if (!hasImageRuntime()) return copyFinalPrompt();
    const r = refresh();
    const finalPrompt = r.finalPrompt;
    if (!finalPrompt.trim()) {
      alert("Type a prompt first.");
      return;
    }
    try {
      window.__lastFinalPrompt = finalPrompt;
      console.log("[injector] raw finalPrompt (" + finalPrompt.length + " chars, " + ((finalPrompt.match(/\\/g) || []).length) + " backslashes):");
      console.log(finalPrompt);
      console.log("[injector] JSON:", JSON.stringify(finalPrompt));
    } catch (e9b) {}
    const total = Math.min(Math.max(imageCount || 1, 1), 6);
    const made = [];
    generateBtn.disabled = true;
    generateBtn.textContent = "Generating…";
    imgLoading.hidden = false;
    imgLoading.style.display = "flex";
    let schnellElapsed = 0;
    startGenTimer(function () {
      const el = (performance.now() - genStart) / 1000;
      const liveS = "Generating Schnell (" + total + " images)... " + el.toFixed(1) + "s";
      generateBtn.textContent = liveS;
      setStatus(liveS, false);
      imgLoadingText.textContent = liveS;
    });
    try {
      for (let k = 0; k < total; k++) {
        const result = await root.generateImage(finalPrompt, { resolution: currentResolution });
        const url = (result && (result.dataUrl || result.url)) || null;
        if (url) made.push(url);
        else if (result && result.canvas) {
          try {
            made.push(result.canvas.toDataURL());
          } catch (e2) {}
        }
      }
      if (made.length) {
        renderStrip(made);
        showMade(made[0]);
      }
    } catch (e) {
      if (!made.length) alert("Generation failed: " + (e && e.message ? e.message : e));
      else {
        renderStrip(made);
        showMade(made[0]);
      }
    } finally {
      try {
        schnellElapsed = stopGenTimer();
        setStatus("Schnell finished " + total + " images in " + schnellElapsed.toFixed(1) + "s", false);
      } catch (e8) {}
      imgLoading.hidden = true;
      imgLoading.style.display = "none";
      generateBtn.disabled = false;
      updateGenerateLabel();
    }
  }

  generateBtn.addEventListener("click", generate);

  window.appendPreset = appendPreset;
  window.__injector = {
    refresh,
    injectorAppendix,
    injectorCount,
    buildFinalPrompt,
    generate,
    appendPreset,
    copyFinalPrompt,
    computeBudget,
    countWords,
    isStaticHost,
    getHfToken: getHfToken,
    updateGenerateLabel: updateGenerateLabel,
    updateStaticUI: updateStaticUI,
    getEngine: currentEngine,
    getResolution: function () {
      return currentResolution;
    },
    getCount: function () {
      return imageCount;
    },
    applyProfile: applyProfile,
    readProfile: readProfile,
  };
  return { refresh, generate };
}

// Perchance replays DOMContentLoaded; boot either way.
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}
