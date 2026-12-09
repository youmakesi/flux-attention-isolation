import {
  injectorCount,
  injectorAppendix,
  countWords,
  escapeHtml,
  buildFinalPrompt,
  appendPresetValue,
  computeBudget,
} from "./attention-injector.js";

export const isStaticHost =
  typeof window !== "undefined" &&
  typeof window.location !== "undefined" &&
  window.location.hostname.includes("github.io");

export function hasImageRuntime() {
  try {
    return !!(window.root && typeof window.root.generateImage === "function");
  } catch (e) {
    return false;
  }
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

  let currentResolution = aspectPreset.value || "512x512";
  let imageCount = parseInt(amountPreset.value, 10) || 1;

  const staticMode = isStaticHost || !hasImageRuntime();
  if (staticMode) {
    generateBtn.textContent = "Copy Final Prompt";
    imgPlaceholder.innerHTML =
      "<span>Static preview mode (GitHub Pages).<br />Assemble the sandwich, then copy it into any image model.</span>";
  }

  function refresh() {
    const level = parseInt(slashLevel.value, 10) || 1;
    const count = injectorCount(level);
    const appendix = injectorAppendix(level);
    const head = mainPrompt.value || "";
    const tail = wrapUpPrompt.value || "";
    const auto = autoAppendToggle.checked;

    levelLabel.textContent = "Level " + level + ": " + count + "x /\\";
    spacerPreviewLabel.textContent = "Appended Token Spacer Preview (" + count + " x /\\):";
    spacerPreview.textContent = appendix;
    imgBadge.textContent = "Flux.1 [Dev] + " + count + "x /\\ Injector · " + currentResolution;

    const budget = computeBudget(head, tail, level, auto);
    baseTokensEl.textContent = budget.sTokens + " tokens";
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
      html += (html ? "\n" : "") + '<span class="tail">' + escapeHtml(tail.trim()) + "</span>";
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
    wrapUpPrompt.value = appendPresetValue(wrapUpPrompt.value, phrase);
    selectEl.selectedIndex = 0;
    wrapUpPrompt.dispatchEvent(new Event("input"));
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
    imageCount = parseInt(amountPreset.value, 10) || 1;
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
      level: parseInt(slashLevel.value, 10) || 1,
      tail: wrapUpPrompt.value || "",
      auto: autoAppendToggle.checked,
      resolution: aspectPreset.value || "512x512",
      count: parseInt(amountPreset.value, 10) || 1,
    };
  }

  function applyProfile(p) {
    mainPrompt.value = (p && p.s) || "";
    slashLevel.value = String((p && p.level) || 1);
    wrapUpPrompt.value = (p && p.tail) || "";
    autoAppendToggle.checked = !p || p.auto !== false;
    aspectPreset.value = (p && p.resolution) || "512x512";
    amountPreset.value = String((p && p.count) || 1);
    currentResolution = aspectPreset.value;
    imageCount = parseInt(amountPreset.value, 10) || 1;
    refresh();
  }

  function slotLabel(p, i) {
    const nm = String((p && p.name) || "").replace(/^\d+\s*:\s*/, "").trim();
    return nm ? i + 1 + ": " + nm : "Quick " + (i + 1);
  }

  function slotProfile(p) {
    const d = {
      s: (p && p.s) || "",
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
    return buildFinalPrompt(d.s, d.tail, d.level, d.auto);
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
      wrapUpPrompt.value = "";
      autoAppendToggle.checked = false;
      aspectPreset.value = p.resolution || "512x512";
      amountPreset.value = String(p.count || 1);
      currentResolution = aspectPreset.value;
      imageCount = parseInt(amountPreset.value, 10) || 1;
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
      generateBtn.textContent = staticMode ? "Copy Final Prompt" : "Generate Artwork";
    }, 1600);
    return ok;
  }

  function showMade(url) {
    outputImg.src = url;
    outputImg.hidden = false;
    imgPlaceholder.style.display = "none";
    saveImgBtn.disabled = false;
  }

  function renderStrip(urls) {
    imgStrip.innerHTML = "";
    if (urls.length < 2) {
      imgStrip.hidden = true;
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
  }

  async function generate() {
    if (isStaticHost || !hasImageRuntime()) return copyFinalPrompt();
    const r = refresh();
    const finalPrompt = r.finalPrompt;
    if (!finalPrompt.trim()) {
      alert("Type a prompt first.");
      return;
    }
    const total = imageCount;
    const made = [];
    generateBtn.disabled = true;
    generateBtn.textContent = "Generating…";
    imgLoading.hidden = false;
    try {
      for (let k = 0; k < total; k++) {
        imgLoadingText.textContent =
          total > 1 ? "Generating image " + (k + 1) + "/" + total + "…" : "Generating… (10–40s)";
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
      console.warn("generateImage failed", e);
      if (!made.length) alert("Generation failed: " + (e && e.message ? e.message : e));
      else {
        renderStrip(made);
        showMade(made[0]);
      }
    } finally {
      imgLoading.hidden = true;
      generateBtn.disabled = false;
      generateBtn.textContent = staticMode ? "Copy Final Prompt" : "Generate Artwork";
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
