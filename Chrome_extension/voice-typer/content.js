(() => {
  if (window.__cwVoiceTyperLoaded) return;
  window.__cwVoiceTyperLoaded = true;

  const STORAGE_KEY = "cw_voice_typer_settings_v1";

  const LANGUAGES = [
    { code: "en-US", label: "EN (US)" },
    { code: "en-GB", label: "EN (UK)" },
    { code: "en-IN", label: "EN (IN)" },
    { code: "hi-IN", label: "HI (हिन्दी)" },
    { code: "mr-IN", label: "MR (मराठी)" },
    { code: "bn-IN", label: "BN (বাংলা)" },
    { code: "ta-IN", label: "TA (தமிழ்)" },
    { code: "te-IN", label: "TE (తెలుగు)" },
    { code: "gu-IN", label: "GU (ગુજરાતી)" },
    { code: "kn-IN", label: "KN (ಕನ್ನಡ)" },
    { code: "ml-IN", label: "ML (മലയാളം)" },
    { code: "pa-IN", label: "PA (ਪੰਜਾਬੀ)" },
    { code: "ur-PK", label: "UR (اردو)" },
    { code: "es-ES", label: "ES" },
    { code: "fr-FR", label: "FR" },
    { code: "de-DE", label: "DE" },
    { code: "it-IT", label: "IT" },
    { code: "pt-BR", label: "PT (BR)" },
    { code: "ru-RU", label: "RU" },
    { code: "ar-SA", label: "AR" },
    { code: "ja-JP", label: "JA" },
    { code: "ko-KR", label: "KO" },
    { code: "zh-CN", label: "ZH" }
  ];

  const WIKI_LANG_MAP = {
    english: "en-US",
    en: "en-US",
    hindi: "hi-IN",
    hi: "hi-IN",
    marathi: "mr-IN",
    mr: "mr-IN",
    bengali: "bn-IN",
    bn: "bn-IN",
    tamil: "ta-IN",
    ta: "ta-IN",
    telugu: "te-IN",
    te: "te-IN",
    gujarati: "gu-IN",
    gu: "gu-IN",
    kannada: "kn-IN",
    kn: "kn-IN",
    malayalam: "ml-IN",
    ml: "ml-IN",
    punjabi: "pa-IN",
    pa: "pa-IN",
    urdu: "ur-PK",
    ur: "ur-PK",
    spanish: "es-ES",
    es: "es-ES",
    french: "fr-FR",
    fr: "fr-FR",
    german: "de-DE",
    de: "de-DE",
    italian: "it-IT",
    it: "it-IT",
    portuguese: "pt-BR",
    pt: "pt-BR",
    russian: "ru-RU",
    ru: "ru-RU",
    arabic: "ar-SA",
    ar: "ar-SA",
    japanese: "ja-JP",
    ja: "ja-JP",
    korean: "ko-KR",
    ko: "ko-KR",
    chinese: "zh-CN",
    zh: "zh-CN"
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    lang: "en-IN",
    position: null
  };

  let settings = { ...DEFAULT_SETTINGS };
  let activeField = null;
  let lastTargetField = null;
  let recognition = null;
  let isListening = false;
  let manualStop = false;
  let statusTimer = null;
  let live = null; // in-progress (interim) text being shown in a field

  let hostEl, toggleBtn, micBtn, langSelect, statusEl, dragHandle;

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const MIC_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>';
  const STOP_SVG =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

  const WIDGET_CSS = `
    :host {
      all: initial;
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    *, *::before, *::after { box-sizing: border-box; }
    .wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .bar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      width: max-content;
      background: #fff;
      border: 1px solid #a2a9b1;
      border-radius: 999px;
      padding: 3px 6px 3px 4px;
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.16);
      user-select: none;
    }
    .handle {
      cursor: grab;
      padding: 2px 3px;
      font-size: 11px;
      line-height: 1;
      color: #54595d;
      border-radius: 4px;
      touch-action: none;
    }
    .handle:active { cursor: grabbing; background: #eaecf0; }
    button, select {
      font-family: inherit;
      margin: 0;
      min-width: 0;
      min-height: 0;
    }
    .toggle {
      border: 1px solid #a2a9b1;
      background: #f8f9fa;
      color: #202122;
      border-radius: 999px;
      padding: 2px 8px;
      height: 22px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      cursor: pointer;
    }
    .toggle.on { background: #eaf3ff; border-color: #36c; color: #2a4b8d; }
    .mic {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: #36c;
      color: #fff;
      cursor: pointer;
      transition: background-color .15s ease;
    }
    .mic:hover:not(:disabled) { background: #447ff5; }
    .mic:disabled { background: #c8ccd1; color: #72777d; cursor: not-allowed; }
    .mic.listening { background: #d73333; animation: pulse 1.4s infinite; }
    @keyframes pulse {
      0%   { box-shadow: 0 0 0 0 rgba(215, 51, 51, .45); }
      70%  { box-shadow: 0 0 0 8px rgba(215, 51, 51, 0); }
      100% { box-shadow: 0 0 0 0 rgba(215, 51, 51, 0); }
    }
    select {
      width: 82px;
      height: 24px;
      border: 1px solid #a2a9b1;
      border-radius: 6px;
      background: #f8f9fa;
      color: #202122;
      font-size: 11px;
      padding: 0 2px 0 4px;
      cursor: pointer;
      text-overflow: ellipsis;
    }
    .status {
      max-width: 220px;
      background: rgba(32, 33, 34, .92);
      color: #fff;
      font-size: 11px;
      line-height: 1.3;
      padding: 4px 8px;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, .18);
      word-break: break-word;
      transition: opacity .25s ease;
    }
    .status.hidden { opacity: 0; pointer-events: none; }
  `;

  function loadSettings(callback) {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        const saved = res && res[STORAGE_KEY] ? res[STORAGE_KEY] : {};
        settings = { ...DEFAULT_SETTINGS, ...saved };
        callback();
      });
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        settings = { ...DEFAULT_SETTINGS, ...saved };
      } catch (_) {}
      callback();
    }
  }

  function saveSettings() {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ [STORAGE_KEY]: settings });
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (_) {}
    }
  }

  function setStatus(text, sticky = false) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.remove("hidden");
    clearTimeout(statusTimer);
    if (!sticky) {
      statusTimer = setTimeout(() => statusEl.classList.add("hidden"), 4000);
    }
  }

  // Any normal text box on the page is a valid dictation target
  // (Title, Caption, Description, Categories, etc).
  function isEditableElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (el.closest("#cw-voice-widget")) return false;
    if (el.disabled || el.readOnly) return false;

    if (el.tagName === "TEXTAREA") return true;
    if (el.tagName === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      return ["text", "search", "url"].includes(type);
    }
    if (el.isContentEditable) return true;
    return false;
  }

  function isCaptionOrDescriptionField(el) {
    const label = [
      el.getAttribute("aria-label"),
      el.getAttribute("placeholder"),
      el.getAttribute("name"),
      el.id
    ].join(" ").toLowerCase();
    if (/title/.test(label)) return false;
    if (/caption|description/.test(label)) return true;
    const container = el.closest(".mwe-upwiz-caption, .mwe-upwiz-description, .mwe-upwiz-details-fieldname");
    return Boolean(container);
  }

  function detectNearbyWikiLanguage(el) {
    if (!el) return null;
    const scope =
      el.closest(".mwe-upwiz-caption, .mwe-upwiz-description, .oo-ui-panelLayout, .mwe-upwiz-details-fieldname") ||
      el.parentElement;
    if (!scope) return null;

    const select = scope.querySelector("select");
    if (select) {
      const selectedOption = select.options[select.selectedIndex];
      const text = ((selectedOption && selectedOption.textContent) || select.value || "")
        .trim()
        .toLowerCase();
      if (WIKI_LANG_MAP[text]) return WIKI_LANG_MAP[text];
    }

    const combo = scope.querySelector('[role="combobox"], .oo-ui-dropdownWidget');
    if (combo) {
      const text = (combo.textContent || "").trim().toLowerCase();
      for (const [key, code] of Object.entries(WIKI_LANG_MAP)) {
        if (text === key || text.startsWith(key + " ")) return code;
      }
    }
    return null;
  }

  function setNativeValue(el, value) {
    const proto =
      el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, value);
    else el.value = value;
  }

  function insertTextIntoField(el, spokenText) {
    if (!el || !document.contains(el)) return false;
    const clean = (spokenText || "").trim();
    if (!clean) return false;

    // Make sure the field has focus (the widget may have taken it).
    try { el.focus({ preventScroll: true }); } catch (_) {}

    if (el.isContentEditable) {
      const sel = window.getSelection();
      if (!sel.rangeCount || !el.contains(sel.anchorNode)) {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      const existing = el.textContent || "";
      const prefix = existing && !/\s$/.test(existing) ? " " : "";
      if (!document.execCommand("insertText", false, prefix + clean)) {
        el.textContent = existing + prefix + clean;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return true;
    }

    const currentVal = el.value || "";
    const start = typeof el.selectionStart === "number" ? el.selectionStart : currentVal.length;
    const end = typeof el.selectionEnd === "number" ? el.selectionEnd : currentVal.length;
    const before = currentVal.slice(0, start);
    const after = currentVal.slice(end);
    const insertion = (before.length > 0 && !/\s$/.test(before) ? " " : "") + clean;

    // Preferred: behaves like real typing, so OOUI/MediaWiki widgets pick it up.
    let done = false;
    try {
      done = document.execCommand("insertText", false, insertion);
    } catch (_) {}

    if (!done || el.value === currentVal) {
      setNativeValue(el, before + insertion + after);
      const caret = (before + insertion).length;
      try { el.setSelectionRange(caret, caret); } catch (_) {}
      el.dispatchEvent(
        new InputEvent("input", { bubbles: true, inputType: "insertText", data: insertion })
      );
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return true;
  }

  function highlightTarget(el) {
    document
      .querySelectorAll(".cw-target-highlight")
      .forEach((node) => node.classList.remove("cw-target-highlight"));
    if (el) el.classList.add("cw-target-highlight");
  }

  // ---- Live (interim) typing: show words as you speak, then finalize ----

  function isEnglish(lang) {
    return /^en/i.test(lang || "");
  }

  // Spoken punctuation for English: "comma", "full stop", "question mark".
  function applySpokenPunctuation(text) {
    if (!isEnglish(settings.lang)) return text;
    return text
      .replace(/\s*\b(?:full stop|period)\b\s*/gi, ". ")
      .replace(/\s*\bquestion mark\b\s*/gi, "? ")
      .replace(/\s*\bcomma\b\s*/gi, ", ")
      .replace(/\s{2,}/g, " ");
  }

  function revertLive() {
    if (live && live.el && document.contains(live.el)) {
      setNativeValue(live.el, live.base);
      live.el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    live = null;
  }

  function applyLive(rawText, commit) {
    const target = activeField || lastTargetField;
    if (!target || !document.contains(target)) return false;

    let text = applySpokenPunctuation(rawText).trim();
    if (!text) return true;

    if (target.isContentEditable) {
      if (commit) return insertTextIntoField(target, text);
      return true; // no live preview for rich-text boxes
    }

    if (live && live.el !== target) revertLive();

    if (!live) {
      const val = target.value || "";
      const start = typeof target.selectionStart === "number" ? target.selectionStart : val.length;
      const end = typeof target.selectionEnd === "number" ? target.selectionEnd : val.length;
      live = { el: target, base: val, before: val.slice(0, start), after: val.slice(end) };
    }

    const { before, after } = live;
    if (/^[a-z]/.test(text) && (!before.trim() || /[.!?]\s*$/.test(before))) {
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    const noSpaceBefore = /^[,.;:!?]/.test(text);
    const prefix = before.length > 0 && !/\s$/.test(before) && !noSpaceBefore ? " " : "";
    const inserted = prefix + text;

    try { target.focus({ preventScroll: true }); } catch (_) {}
    setNativeValue(target, before + inserted + after);
    const caret = (before + inserted).length;
    try { target.setSelectionRange(caret, caret); } catch (_) {}
    target.dispatchEvent(
      new InputEvent("input", { bubbles: true, inputType: "insertText", data: inserted })
    );
    if (commit) {
      target.dispatchEvent(new Event("change", { bubbles: true }));
      live = null;
    }
    return true;
  }

  function buildRecognition() {
    if (!SpeechRecognition) return null;

    const rec = new SpeechRecognition();
    rec.lang = settings.lang;
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      isListening = true;
      updateUI();
      setStatus(`Listening (${settings.lang})...`, true);
    };

    rec.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = (result[0] && result[0].transcript) || "";
        if (result.isFinal) finalTranscript += transcript;
        else interimTranscript += transcript;
      }

      if (finalTranscript.trim()) {
        if (applyLive(finalTranscript, true)) {
          setStatus(`Added: "${finalTranscript.trim()}"`);
        } else {
          setStatus("Click a text box first.");
        }
      }
      if (interimTranscript.trim()) {
        applyLive(interimTranscript, false);
      }
    };

    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        manualStop = true;
        isListening = false;
        updateUI();
        setStatus("Mic permission blocked.");
      } else if (event.error === "no-speech") {
        setStatus("No speech detected...");
      } else if (event.error !== "aborted") {
        setStatus(`Error: ${event.error}`);
      }
    };

    rec.onend = () => {
      const wasListening = isListening;
      isListening = false;
      live = null; // keep whatever text is already in the box
      updateUI();

      if (!manualStop && wasListening && settings.enabled) {
        try {
          rec.lang = settings.lang;
          rec.start();
        } catch (_) {}
      } else {
        setStatus(settings.enabled ? "Ready. Click a box or the mic." : "OFF: voice typing paused.");
      }
    };

    return rec;
  }

  function startListening(targetEl) {
    if (!settings.enabled) {
      setStatus("Toggle is OFF.");
      return;
    }
    if (!SpeechRecognition) {
      setStatus("Speech API unsupported in this browser.");
      return;
    }

    if (targetEl) {
      lastTargetField = targetEl;
      activeField = targetEl;
      highlightTarget(targetEl);
    }

    if (!recognition) recognition = buildRecognition();
    if (!recognition) return;

    manualStop = false;
    recognition.lang = settings.lang;

    if (!isListening) {
      try { recognition.start(); } catch (_) {}
    }
  }

  function stopListening() {
    manualStop = true;
    isListening = false;
    live = null;
    if (recognition) {
      try { recognition.stop(); } catch (_) {}
    }
    updateUI();
    setStatus(settings.enabled ? "Mic paused." : "OFF.");
  }

  function toggleListening() {
    if (isListening) {
      stopListening();
    } else {
      const target = activeField || lastTargetField;
      if (!target) setStatus("Click a text box first, then press the mic.");
      startListening(target);
    }
  }

  function setEnabled(next) {
    settings.enabled = Boolean(next);
    saveSettings();
    if (!settings.enabled && isListening) stopListening();
    updateUI();
    setStatus(settings.enabled ? "ON: click a box to dictate." : "OFF (saved).");
  }

  function setLanguage(nextLang) {
    settings.lang = nextLang;
    saveSettings();
    if (langSelect && langSelect.value !== nextLang) langSelect.value = nextLang;
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) {}
      recognition.lang = nextLang;
      setTimeout(() => {
        if (!manualStop && settings.enabled) {
          try { recognition.start(); } catch (_) {}
        }
      }, 200);
    }
    setStatus(`Language: ${nextLang}`);
  }

  function updateUI() {
    if (!toggleBtn || !micBtn) return;
    toggleBtn.textContent = settings.enabled ? "ON" : "OFF";
    toggleBtn.classList.toggle("on", settings.enabled);
    micBtn.disabled = !settings.enabled || !SpeechRecognition;
    micBtn.classList.toggle("listening", isListening);
    micBtn.innerHTML = isListening ? STOP_SVG : MIC_SVG;
    micBtn.title = isListening ? "Stop voice typing" : "Start voice typing";
  }

  function makeDraggable(container, handle) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    handle.addEventListener("pointerdown", (e) => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      const rect = container.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const maxX = window.innerWidth - container.offsetWidth - 4;
      const maxY = window.innerHeight - container.offsetHeight - 4;
      container.style.left = `${Math.max(4, Math.min(maxX, e.clientX - offsetX))}px`;
      container.style.top = `${Math.max(4, Math.min(maxY, e.clientY - offsetY))}px`;
      container.style.right = "auto";
      container.style.bottom = "auto";
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      const rect = container.getBoundingClientRect();
      settings.position = { left: Math.round(rect.left), top: Math.round(rect.top) };
      saveSettings();
    };
    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
  }

  function keepInViewport() {
    if (!hostEl || hostEl.style.left === "") return;
    const rect = hostEl.getBoundingClientRect();
    const maxX = Math.max(4, window.innerWidth - rect.width - 4);
    const maxY = Math.max(4, window.innerHeight - rect.height - 4);
    hostEl.style.left = `${Math.max(4, Math.min(maxX, rect.left))}px`;
    hostEl.style.top = `${Math.max(4, Math.min(maxY, rect.top))}px`;
  }

  function createFloatingWidget() {
    if (document.getElementById("cw-voice-widget")) return;

    hostEl = document.createElement("div");
    hostEl.id = "cw-voice-widget";

    if (settings.position && typeof settings.position.left === "number") {
      hostEl.style.left = `${settings.position.left}px`;
      hostEl.style.top = `${settings.position.top}px`;
      hostEl.style.right = "auto";
      hostEl.style.bottom = "auto";
    }

    // Shadow DOM isolates the widget from Commons' button/select CSS.
    const root = hostEl.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = WIDGET_CSS;

    const wrap = document.createElement("div");
    wrap.className = "wrap";

    const bar = document.createElement("div");
    bar.className = "bar";

    dragHandle = document.createElement("span");
    dragHandle.className = "handle";
    dragHandle.title = "Drag";
    dragHandle.textContent = "\u22EE\u22EE";

    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "toggle";
    toggleBtn.title = "Turn voice typing on/off";
    toggleBtn.addEventListener("click", () => setEnabled(!settings.enabled));

    micBtn = document.createElement("button");
    micBtn.type = "button";
    micBtn.className = "mic";
    micBtn.addEventListener("click", toggleListening);

    langSelect = document.createElement("select");
    langSelect.title = "Dictation language";
    LANGUAGES.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang.code;
      opt.textContent = lang.label;
      langSelect.appendChild(opt);
    });
    langSelect.value = settings.lang;
    langSelect.addEventListener("change", (e) => setLanguage(e.target.value));

    // Keep focus in the page's text box when pressing widget buttons.
    [dragHandle, toggleBtn, micBtn].forEach((node) =>
      node.addEventListener("mousedown", (e) => e.preventDefault())
    );

    bar.append(dragHandle, toggleBtn, micBtn, langSelect);

    statusEl = document.createElement("div");
    statusEl.className = "status hidden";

    wrap.append(bar, statusEl);
    root.append(style, wrap);
    document.body.appendChild(hostEl);

    makeDraggable(hostEl, dragHandle);
    window.addEventListener("resize", keepInViewport);
    updateUI();
    setStatus(settings.enabled ? "Click a box to dictate." : "OFF.");
  }

  function bindFieldListeners() {
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.isTrusted && live && e.target === live.el) live = null;
      },
      true
    );
    document.addEventListener(
      "focusin",
      (e) => {
        const target = e.target;
        if (!isEditableElement(target)) return;

        activeField = target;
        lastTargetField = target;
        highlightTarget(target);

        if (isCaptionOrDescriptionField(target)) {
          const nearbyLang = detectNearbyWikiLanguage(target);
          const sameBase =
            nearbyLang && nearbyLang.split("-")[0] === settings.lang.split("-")[0];
          if (nearbyLang && !sameBase) setLanguage(nearbyLang);
        }

        if (settings.enabled && SpeechRecognition && !isListening) {
          startListening(target);
        }
      },
      true
    );
  }

  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes[STORAGE_KEY]) {
        const updated = changes[STORAGE_KEY].newValue || {};
        const prevLang = settings.lang;
        const keepPos = settings.position;
        settings = { ...DEFAULT_SETTINGS, ...updated, position: updated.position || keepPos };
        if (langSelect) langSelect.value = settings.lang;
        if (!settings.enabled && isListening) {
          stopListening();
        } else if (settings.enabled && prevLang !== settings.lang && isListening) {
          setLanguage(settings.lang);
        }
        updateUI();
      }
    });
  }

  loadSettings(() => {
    createFloatingWidget();
    bindFieldListeners();
  });
})();
