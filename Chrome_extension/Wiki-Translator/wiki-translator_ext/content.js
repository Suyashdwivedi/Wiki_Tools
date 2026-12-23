let popup = null;
let floatBtn = null;
let currentLang = null;
let extraLang = null;
let currentTab = "wiki";
let activeSelection = null;
let popupResizeObserver = null; // watches the box height so it never leaves the screen

const WIKI_LANGS = {
  ne:{code:"ne",name:"Nepali",native:"नेपाली",flag:"🇳🇵"},
  hi:{code:"hi",name:"Hindi",native:"हिन्दी",flag:"🇮🇳"},
  mr:{code:"mr",name:"Marathi",native:"मराठी",flag:"🇮🇳"},
  bn:{code:"bn",name:"Bengali",native:"বাংলা",flag:"🇧🇩"},
  gu:{code:"gu",name:"Gujarati",native:"ગુજરાતી",flag:"🇮🇳"},
  ta:{code:"ta",name:"Tamil",native:"தமிழ்",flag:"🇮🇳"},
  te:{code:"te",name:"Telugu",native:"తెలుగు",flag:"🇮🇳"},
  kn:{code:"kn",name:"Kannada",native:"ಕನ್ನಡ",flag:"🇮🇳"},
  ml:{code:"ml",name:"Malayalam",native:"മലയാളം",flag:"🇮🇳"},
  pa:{code:"pa",name:"Punjabi",native:"ਪੰਜਾਬੀ",flag:"🇮🇳"},
  ur:{code:"ur",name:"Urdu",native:"اردو",flag:"🇵🇰"},
  sa:{code:"sa",name:"Sanskrit",native:"संस्कृतम्",flag:"🇮🇳"},
  or:{code:"or",name:"Odia",native:"ଓଡ଼ିଆ",flag:"🇮🇳"},
  as:{code:"as",name:"Assamese",native:"অসমীয়া",flag:"🇮🇳"},
  mai:{code:"mai",name:"Maithili",native:"मैथिली",flag:"🇮🇳"},
  bho:{code:"bho",name:"Bhojpuri",native:"भोजपुरी",flag:"🇮🇳"},
  doi:{code:"doi",name:"Dogri",native:"डोगरी",flag:"🇮🇳"},
  sd:{code:"sd",name:"Sindhi",native:"سنڌي",flag:"🇵🇰"},
  si:{code:"si",name:"Sinhala",native:"සිංහල",flag:"🇱🇰"},
  bo:{code:"bo",name:"Tibetan",native:"བོད་ཡིག",flag:"🇨🇳"},
  ar:{code:"ar",name:"Arabic",native:"العربية",flag:"🇸🇦"},
  fa:{code:"fa",name:"Persian",native:"فارسی",flag:"🇮🇷"},
  iw:{code:"iw",name:"Hebrew",native:"עברית",flag:"🇮🇱"},
  hy:{code:"hy",name:"Armenian",native:"Հայերեն",flag:"🇦🇲"},
  ka:{code:"ka",name:"Georgian",native:"ქართული",flag:"🇬🇪"},
  az:{code:"az",name:"Azerbaijani",native:"Azərbaycan",flag:"🇦🇿"},
  kk:{code:"kk",name:"Kazakh",native:"Қазақша",flag:"🇰🇿"},
  ky:{code:"ky",name:"Kyrgyz",native:"Кыргызча",flag:"🇰🇬"},
  uz:{code:"uz",name:"Uzbek",native:"Oʻzbek",flag:"🇺🇿"},
  tk:{code:"tk",name:"Turkmen",native:"Türkmen",flag:"🇹🇲"},
  tg:{code:"tg",name:"Tajik",native:"Тоҷикӣ",flag:"🇹🇯"},
  mn:{code:"mn",name:"Mongolian",native:"Монгол",flag:"🇲🇳"},
  ru:{code:"ru",name:"Russian",native:"Русский",flag:"🇷🇺"},
  uk:{code:"uk",name:"Ukrainian",native:"Українська",flag:"🇺🇦"},
  fr:{code:"fr",name:"French",native:"Français",flag:"🇫🇷"},
  de:{code:"de",name:"German",native:"Deutsch",flag:"🇩🇪"},
  es:{code:"es",name:"Spanish",native:"Español",flag:"🇪🇸"},
  it:{code:"it",name:"Italian",native:"Italiano",flag:"🇮🇹"},
  pt:{code:"pt",name:"Portuguese",native:"Português",flag:"🇧🇷"},
  ja:{code:"ja",name:"Japanese",native:"日本語",flag:"🇯🇵"},
  ko:{code:"ko",name:"Korean",native:"한국어",flag:"🇰🇷"},
  "zh-CN":{code:"zh-CN",name:"Chinese (S)",native:"中文(简)",flag:"🇨🇳"},
  zh:{code:"zh-CN",name:"Chinese (S)",native:"中文(简)",flag:"🇨🇳"},
  "zh-TW":{code:"zh-TW",name:"Chinese (T)",native:"中文(繁)",flag:"🇹🇼"},
  vi:{code:"vi",name:"Vietnamese",native:"Tiếng Việt",flag:"🇻🇳"},
  th:{code:"th",name:"Thai",native:"ภาษาไทย",flag:"🇹🇭"},
  id:{code:"id",name:"Indonesian",native:"Bahasa Indonesia",flag:"🇮🇩"},
  ms:{code:"ms",name:"Malay",native:"Bahasa Melayu",flag:"🇲🇾"},
  sw:{code:"sw",name:"Swahili",native:"Kiswahili",flag:"🇰🇪"},
  am:{code:"am",name:"Amharic",native:"አማርኛ",flag:"🇪🇹"},
  yo:{code:"yo",name:"Yoruba",native:"Yorùbá",flag:"🇳🇬"},
  ha:{code:"ha",name:"Hausa",native:"Hausa",flag:"🇳🇬"},
  zu:{code:"zu",name:"Zulu",native:"isiZulu",flag:"🇿🇦"},
  tr:{code:"tr",name:"Turkish",native:"Türkçe",flag:"🇹🇷"},
  pl:{code:"pl",name:"Polish",native:"Polski",flag:"🇵🇱"},
  nl:{code:"nl",name:"Dutch",native:"Nederlands",flag:"🇳🇱"},
  sv:{code:"sv",name:"Swedish",native:"Svenska",flag:"🇸🇪"},
  no:{code:"no",name:"Norwegian",native:"Norsk",flag:"🇳🇴"},
  da:{code:"da",name:"Danish",native:"Dansk",flag:"🇩🇰"},
  fi:{code:"fi",name:"Finnish",native:"Suomi",flag:"🇫🇮"},
  el:{code:"el",name:"Greek",native:"Ελληνικά",flag:"🇬🇷"},
  cs:{code:"cs",name:"Czech",native:"Čeština",flag:"🇨🇿"},
  sk:{code:"sk",name:"Slovak",native:"Slovenčina",flag:"🇸🇰"},
  hu:{code:"hu",name:"Hungarian",native:"Magyar",flag:"🇭🇺"},
  ro:{code:"ro",name:"Romanian",native:"Română",flag:"🇷🇴"},
  bg:{code:"bg",name:"Bulgarian",native:"Български",flag:"🇧🇬"},
  sr:{code:"sr",name:"Serbian",native:"Српски",flag:"🇷🇸"},
  hr:{code:"hr",name:"Croatian",native:"Hrvatski",flag:"🇭🇷"},
  new:{code:"ne",name:"Newar",native:"नेपाल भाषा",flag:"🇳🇵"},
  awa:{code:"hi",name:"Awadhi",native:"अवधी",flag:"🇮🇳"},
  hne:{code:"hi",name:"Chhattisgarhi",native:"छत्तीसगढ़ी",flag:"🇮🇳"},
  raj:{code:"hi",name:"Rajasthani",native:"राजस्थानी",flag:"🇮🇳"},
  dty:{code:"ne",name:"Doteli",native:"डोटेली",flag:"🇳🇵"},
  sah:{code:"ru",name:"Sakha",native:"Саха тыла",flag:"🇷🇺"},
  ba:{code:"ru",name:"Bashkir",native:"Башҡортса",flag:"🇷🇺"},
  cv:{code:"ru",name:"Chuvash",native:"Чӑвашла",flag:"🇷🇺"},
  ce:{code:"ru",name:"Chechen",native:"Нохчийн",flag:"🇷🇺"},
  azb:{code:"az",name:"S. Azerbaijani",native:"تۆرکجه",flag:"🇮🇷"},
  mzn:{code:"fa",name:"Mazanderani",native:"مازِرونی",flag:"🇮🇷"},
  glk:{code:"fa",name:"Gilaki",native:"گیلکی",flag:"🇮🇷"},
  tcy:{code:"kn",name:"Tulu",native:"ತುಳು",flag:"🇮🇳"},
  nn:{code:"no",name:"Norwegian Nynorsk",native:"Nynorsk",flag:"🇳🇴"},
  nb:{code:"no",name:"Norwegian Bokmål",native:"Bokmål",flag:"🇳🇴"}
};

const EXTRA_LANG_OPTIONS = [
  {group:"🇮🇳 Indic", langs:[
    {code:"hi",name:"Hindi",native:"हिन्दी",flag:"🇮🇳"},
    {code:"bn",name:"Bengali",native:"বাংলা",flag:"🇧🇩"},
    {code:"ta",name:"Tamil",native:"தமிழ்",flag:"🇮🇳"},
    {code:"te",name:"Telugu",native:"తెలుగు",flag:"🇮🇳"},
    {code:"mr",name:"Marathi",native:"मराठी",flag:"🇮🇳"},
    {code:"gu",name:"Gujarati",native:"ગુજરાતી",flag:"🇮🇳"},
    {code:"kn",name:"Kannada",native:"ಕನ್ನಡ",flag:"🇮🇳"},
    {code:"ml",name:"Malayalam",native:"മലയാളം",flag:"🇮🇳"},
    {code:"pa",name:"Punjabi",native:"ਪੰਜਾਬੀ",flag:"🇮🇳"},
    {code:"ur",name:"Urdu",native:"اردو",flag:"🇵🇰"},
    {code:"ne",name:"Nepali",native:"नेपाली",flag:"🇳🇵"},
    {code:"si",name:"Sinhala",native:"සිංහල",flag:"🇱🇰"},
    {code:"or",name:"Odia",native:"ଓଡ଼ିଆ",flag:"🇮🇳"},
    {code:"sa",name:"Sanskrit",native:"संस्कृतम्",flag:"🇮🇳"}
  ]},
  {group:"🌍 European", langs:[
    {code:"fr",name:"French",native:"Français",flag:"🇫🇷"},
    {code:"de",name:"German",native:"Deutsch",flag:"🇩🇪"},
    {code:"es",name:"Spanish",native:"Español",flag:"🇪🇸"},
    {code:"it",name:"Italian",native:"Italiano",flag:"🇮🇹"},
    {code:"pt",name:"Portuguese",native:"Português",flag:"🇧🇷"},
    {code:"ru",name:"Russian",native:"Русский",flag:"🇷🇺"},
    {code:"pl",name:"Polish",native:"Polski",flag:"🇵🇱"},
    {code:"nl",name:"Dutch",native:"Nederlands",flag:"🇳🇱"},
    {code:"tr",name:"Turkish",native:"Türkçe",flag:"🇹🇷"},
    {code:"uk",name:"Ukrainian",native:"Українська",flag:"🇺🇦"},
    {code:"el",name:"Greek",native:"Ελληνικά",flag:"🇬🇷"},
    {code:"sv",name:"Swedish",native:"Svenska",flag:"🇸🇪"},
    {code:"cs",name:"Czech",native:"Čeština",flag:"🇨🇿"}
  ]},
  {group:"🌏 East Asian", langs:[
    {code:"zh-CN",name:"Chinese (Simplified)",native:"中文(简)",flag:"🇨🇳"},
    {code:"zh-TW",name:"Chinese (Traditional)",native:"中文(繁)",flag:"🇹🇼"},
    {code:"ja",name:"Japanese",native:"日本語",flag:"🇯🇵"},
    {code:"ko",name:"Korean",native:"한국어",flag:"🇰🇷"},
    {code:"vi",name:"Vietnamese",native:"Tiếng Việt",flag:"🇻🇳"},
    {code:"th",name:"Thai",native:"ภาษาไทย",flag:"🇹🇭"},
    {code:"id",name:"Indonesian",native:"Bahasa Indonesia",flag:"🇮🇩"},
    {code:"ms",name:"Malay",native:"Bahasa Melayu",flag:"🇲🇾"}
  ]},
  {group:"🌍 Middle East & Central Asia", langs:[
    {code:"ar",name:"Arabic",native:"العربية",flag:"🇸🇦"},
    {code:"fa",name:"Persian",native:"فارسی",flag:"🇮🇷"},
    {code:"iw",name:"Hebrew",native:"עברית",flag:"🇮🇱"},
    {code:"kk",name:"Kazakh",native:"Қазақша",flag:"🇰🇿"},
    {code:"uz",name:"Uzbek",native:"Oʻzbek",flag:"🇺🇿"},
    {code:"az",name:"Azerbaijani",native:"Azərbaycan",flag:"🇦🇿"}
  ]},
  {group:"🌍 African", langs:[
    {code:"sw",name:"Swahili",native:"Kiswahili",flag:"🇰🇪"},
    {code:"am",name:"Amharic",native:"አማርኛ",flag:"🇪🇹"},
    {code:"yo",name:"Yoruba",native:"Yorùbá",flag:"🇳🇬"},
    {code:"ha",name:"Hausa",native:"Hausa",flag:"🇳🇬"},
    {code:"zu",name:"Zulu",native:"isiZulu",flag:"🇿🇦"}
  ]}
];

const ENGLISH_WIKI_CODES = new Set(["en", "simple", "test", "test2"]);
const DEFAULT_EXTRA = { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" };

function detectPageLang() {
  const parts = location.hostname.split(".");
  if (parts.length >= 3 && parts[1] === "wikipedia") {
    const sub = parts[0];
    if (ENGLISH_WIKI_CODES.has(sub)) return null;
    return WIKI_LANGS[sub] || null;
  }
  return null;
}

(function initLang() {
  const detected = detectPageLang();
  if (detected) currentLang = detected;
  chrome.storage.local.get(["targetLang", "extraLang"], ({ targetLang, extraLang: savedExtra }) => {
    if (!currentLang) {
      currentLang = WIKI_LANGS[targetLang] || DEFAULT_EXTRA;
    }
    extraLang = findLangByCode(savedExtra) || DEFAULT_EXTRA;
  });
})();

function findLangByCode(code) {
  if (!code) return null;
  for (const group of EXTRA_LANG_OPTIONS) {
    const found = group.langs.find(item => item.code === code);
    if (found) return found;
  }
  return null;
}

let lastMouseX = 0;
let lastMouseY = 0;
document.addEventListener("mousemove", e => {
  lastMouseX = e.pageX;
  lastMouseY = e.pageY;
}, { passive: true });

function captureSelectionSnapshot(fallbackText = "") {
  const el = document.activeElement;
  if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) {
    const raw = el.value.substring(el.selectionStart, el.selectionEnd);
    const trimmed = raw.trim();
    if (trimmed.length >= 2) {
      return {
        kind: "input",
        text: trimmed,
        el,
        start: el.selectionStart,
        end: el.selectionEnd,
        editable: !el.readOnly && !el.disabled,
        rect: { left: lastMouseX, top: lastMouseY, height: 0, right: lastMouseX }
      };
    }
  }

  const sel = window.getSelection();
  const selText = sel ? sel.toString().trim() : "";
  if (sel && sel.rangeCount > 0 && selText.length >= 2) {
    const range = sel.getRangeAt(0).cloneRange();
    const container = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
    const isEditable = Boolean(container && container.closest('[contenteditable="true"], [contenteditable=""]'));
    const rect = range.getBoundingClientRect();
    const safeRect = (!rect.width && !rect.height)
      ? { left: lastMouseX, top: lastMouseY, height: 0, right: lastMouseX }
      : rect;

    return {
      kind: "dom",
      text: selText,
      range,
      editable: isEditable,
      rect: safeRect
    };
  }

  if (fallbackText && fallbackText.trim().length >= 2) {
    return {
      kind: "none",
      text: fallbackText.trim(),
      editable: false,
      rect: { left: lastMouseX, top: lastMouseY, height: 0, right: lastMouseX }
    };
  }

  return null;
}

function restoreSelectionVisual(snap) {
  if (!snap) return;
  if (snap.kind === "input" && snap.el && snap.el.isConnected) {
    snap.el.focus();
    snap.el.setSelectionRange(snap.start, snap.end);
  } else if (snap.kind === "dom" && snap.range) {
    try {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(snap.range.cloneRange());
    } catch (_) {}
  }
}

function replaceSelectionWithText(newText) {
  if (!activeSelection || !newText) return false;

  if (activeSelection.kind === "input") {
    const { el, start, end, editable } = activeSelection;
    if (!editable || !el || !el.isConnected) return false;
    const before = el.value.slice(0, start);
    const after = el.value.slice(end);
    el.focus();
    el.value = before + newText + after;
    const nextPos = start + newText.length;
    el.setSelectionRange(nextPos, nextPos);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  if (activeSelection.kind === "dom") {
    const { range, editable } = activeSelection;
    if (!editable || !range) return false;
    try {
      range.deleteContents();
      const textNode = document.createTextNode(newText);
      range.insertNode(textNode);

      const sel = window.getSelection();
      sel.removeAllRanges();
      const afterRange = document.createRange();
      afterRange.setStartAfter(textNode);
      afterRange.collapse(true);
      sel.addRange(afterRange);
      return true;
    } catch (_) {
      return false;
    }
  }

  return false;
}

function fetchTranslation(text, targetCode, cb) {
  fetch(
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
      encodeURIComponent(targetCode) +
      "&dt=t&q=" +
      encodeURIComponent(text)
  )
    .then(r => r.json())
    .then(data => {
      let out = "";
      if (data && data[0]) {
        out = data[0].map(item => item[0]).filter(Boolean).join("");
      }
      cb(null, out || "");
    })
    .catch(err => cb(err.message, null));
}

function buildPopup(anchorX, anchorY, text, snap) {
  // Stop watching the previous box before it is replaced
  if (popupResizeObserver) {
    popupResizeObserver.disconnect();
    popupResizeObserver = null;
  }
  if (popup) {
    popup.remove();
    popup = null;
  }

  const wikLang = currentLang || DEFAULT_EXTRA;
  const extLang = extraLang || DEFAULT_EXTRA;
  const isEngWiki = ENGLISH_WIKI_CODES.has(location.hostname.split(".")[0]);
  const wikiTabLabel = wikLang.native || wikLang.name;
  const canReplace = Boolean(snap && snap.editable);

  let dropdownHtml = '<select id="wt-extra-select">';
  for (const grp of EXTRA_LANG_OPTIONS) {
    dropdownHtml += `<optgroup label="${grp.group}">`;
    for (const lang of grp.langs) {
      const selected = lang.code === extLang.code ? " selected" : "";
      dropdownHtml += `<option value="${lang.code}"${selected}>${lang.flag} ${lang.name} · ${lang.native}</option>`;
    }
    dropdownHtml += "</optgroup>";
  }
  dropdownHtml += "</select>";

  popup = document.createElement("div");
  popup.id = "wt-popup";
  popup.innerHTML = `
    <div class="wt-header">
      <button class="wt-tab" id="wt-tab-en">🇬🇧 English</button>
      ${!isEngWiki ? `<button class="wt-tab wt-tab-active" id="wt-tab-wiki">${wikLang.flag} ${wikiTabLabel}</button>` : ""}
      <button class="wt-tab${isEngWiki ? " wt-tab-active" : ""}" id="wt-tab-extra">${extLang.flag} ${extLang.name}</button>
      <button class="wt-close-btn" id="wt-close">✕</button>
    </div>
    <div class="wt-body">
      <div class="wt-selection-note">
        <span>Selected: <strong>${escapeHtml(truncateText(text, 70))}</strong></span>
        <span class="wt-selection-pill">${canReplace ? "Editable selection held" : "Read-only text (Copy mode)"}</span>
      </div>
      <div id="wt-en-panel" style="display:none">
        <div class="wt-loading" id="wt-en-loading"><div class="wt-spinner"></div><span>Translating…</span></div>
        <p class="wt-tgt-text" id="wt-en-text"></p>
      </div>
      ${!isEngWiki ? `
      <div id="wt-wiki-panel">
        <div class="wt-loading" id="wt-wiki-loading"><div class="wt-spinner"></div><span>Translating…</span></div>
        <p class="wt-tgt-text" id="wt-wiki-text"></p>
      </div>` : ""}
      <div id="wt-extra-panel" style="display:${isEngWiki ? "block" : "none"}">
        <div class="wt-loading" id="wt-extra-loading"><div class="wt-spinner"></div><span>Translating…</span></div>
        <p class="wt-tgt-text" id="wt-extra-text"></p>
      </div>
    </div>
    <div class="wt-footer">
      <button class="wt-copy-btn" id="wt-copy">📋 Copy</button>
      <button class="wt-replace-btn" id="wt-replace" ${canReplace ? "" : 'title="Select inside an input, textarea, or editable field to replace in-place"'}>↩️ Replace</button>
      ${dropdownHtml}
      <button class="wt-fullpage-btn" id="wt-fullpage">Full page</button>
      <span class="wt-brand">G Translate</span>
    </div>
  `;

  // Add the box to the page, place it near the selection, then enable dragging
  document.body.appendChild(popup);
  positionPopup(anchorX, anchorY);
  makePopupDraggable(popup);

  // Keep mouse-wheel scrolling inside the box, so pages like Google Sheets do not scroll instead
  popup.addEventListener("wheel", e => e.stopPropagation(), { passive: true });

  // Translations arrive later and make the box taller, so pull it back on screen when its size changes
  popupResizeObserver = new ResizeObserver(() => {
    if (popup) movePopupTo(popup.offsetLeft, popup.offsetTop);
  });
  popupResizeObserver.observe(popup);

  restoreSelectionVisual(snap);
  currentTab = isEngWiki ? "extra" : "wiki";

  popup.querySelector("#wt-tab-en").addEventListener("click", () => setTab("en"));
  if (!isEngWiki) {
    popup.querySelector("#wt-tab-wiki").addEventListener("click", () => setTab("wiki"));
  }
  popup.querySelector("#wt-tab-extra").addEventListener("click", () => setTab("extra"));
  popup.querySelector("#wt-close").addEventListener("click", closePopup);

  popup.querySelector("#wt-copy").addEventListener("click", () => {
    const activeText = getActiveTranslationText();
    if (!activeText) return;
    navigator.clipboard.writeText(activeText).then(() => {
      const btn = popup.querySelector("#wt-copy");
      if (btn) btn.textContent = "✅ Copied!";
      setTimeout(closePopup, 800);
    }).catch(() => closePopup());
  });

  popup.querySelector("#wt-replace").addEventListener("click", () => {
    const activeText = getActiveTranslationText();
    if (!activeText) return;
    const btn = popup.querySelector("#wt-replace");
    const didReplace = replaceSelectionWithText(activeText);
    if (didReplace) {
      if (btn) btn.textContent = "✅ Replaced!";
      setTimeout(closePopup, 600);
    } else {
      navigator.clipboard.writeText(activeText).catch(() => {});
      if (btn) btn.textContent = "📋 Copied";
    }
  });

  popup.querySelector("#wt-fullpage").addEventListener("click", () => {
    const targetCode = currentLang?.code || "hi";
    window.open(
      "https://translate.google.com/translate?sl=auto&tl=" +
        targetCode +
        "&u=" +
        encodeURIComponent(location.href),
      "_blank"
    );
  });

  popup.querySelector("#wt-extra-select").addEventListener("change", e => {
    const nextLang = findLangByCode(e.target.value);
    if (!nextLang) return;
    extraLang = nextLang;
    chrome.storage.local.set({ extraLang: nextLang.code });
    const tabBtn = popup.querySelector("#wt-tab-extra");
    if (tabBtn) tabBtn.textContent = nextLang.flag + " " + nextLang.name;

    const loadingEl = popup.querySelector("#wt-extra-loading");
    const textEl = popup.querySelector("#wt-extra-text");
    if (loadingEl) loadingEl.style.display = "flex";
    if (textEl) textEl.textContent = "";
    setTab("extra");

    fetchTranslation(text, nextLang.code, (err, result) => {
      if (!popup) return;
      popup.querySelector("#wt-extra-loading").style.display = "none";
      popup.querySelector("#wt-extra-text").textContent = (err || !result)
        ? "⚠️ Translation failed."
        : result;
    });
  });

  fetchTranslation(text, "en", (err, result) => {
    if (!popup) return;
    popup.querySelector("#wt-en-loading").style.display = "none";
    popup.querySelector("#wt-en-text").textContent = (err || !result) ? "⚠️ Translation failed." : result;
  });

  if (!isEngWiki) {
    fetchTranslation(text, wikLang.code, (err, result) => {
      if (!popup) return;
      popup.querySelector("#wt-wiki-loading").style.display = "none";
      popup.querySelector("#wt-wiki-text").textContent = (err || !result) ? "⚠️ Translation failed." : result;
    });
  }

  fetchTranslation(text, extLang.code, (err, result) => {
    if (!popup) return;
    popup.querySelector("#wt-extra-loading").style.display = "none";
    popup.querySelector("#wt-extra-text").textContent = (err || !result) ? "⚠️ Translation failed." : result;
  });
}

function getActiveTranslationText() {
  if (!popup) return "";
  const map = { en: "#wt-en-text", wiki: "#wt-wiki-text", extra: "#wt-extra-text" };
  const val = (popup.querySelector(map[currentTab])?.textContent || "").trim();
  if (!val || val.startsWith("⚠️")) return "";
  return val;
}

function setTab(which) {
  if (!popup) return;
  currentTab = which;
  popup.querySelector(".wt-body").scrollTop = 0; // each tab starts from the first line
  const panels = { en: "wt-en-panel", wiki: "wt-wiki-panel", extra: "wt-extra-panel" };
  const tabs = { en: "wt-tab-en", wiki: "wt-tab-wiki", extra: "wt-tab-extra" };
  for (const [key, panelId] of Object.entries(panels)) {
    const panel = popup.querySelector("#" + panelId);
    const tab = popup.querySelector("#" + tabs[key]);
    if (panel) panel.style.display = key === which ? "block" : "none";
    if (tab) tab.classList.toggle("wt-tab-active", key === which);
  }
}

function closePopup() {
  // Release the size watcher together with the box
  if (popupResizeObserver) {
    popupResizeObserver.disconnect();
    popupResizeObserver = null;
  }
  if (popup) {
    popup.remove();
    popup = null;
  }
  activeSelection = null;
}

function showFloatBtn(snap) {
  removeFloatBtn();
  const lang = currentLang || { flag: "🌐", name: "Translate" };
  const rect = snap.rect;
  const x = Math.max(4, rect.left + window.scrollX - 36);
  const y = rect.top + window.scrollY + (rect.height / 2) - 14;

  floatBtn = document.createElement("button");
  floatBtn.id = "wt-floatbtn";
  floatBtn.title = "Translate to " + lang.name;
  floatBtn.innerHTML = `
    <span style="font-size:13px;font-weight:700;color:#fff;line-height:1">T</span>
    <span style="font-size:10px;position:absolute;bottom:-1px;right:-1px">${lang.flag}</span>`;

  floatBtn.style.cssText = `
    position: absolute;
    z-index: 2147483646;
    left: ${x}px;
    top: ${y}px;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 6px;
    background: linear-gradient(135deg, #1a73e8, #12b5cb);
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  `;

  document.body.appendChild(floatBtn);

  floatBtn.addEventListener("mousedown", e => {
    e.preventDefault();
    e.stopPropagation();
  });

  floatBtn.addEventListener("click", e => {
    e.stopPropagation();
    const freshSnap = captureSelectionSnapshot(snap.text) || snap;
    activeSelection = freshSnap;
    removeFloatBtn();
    if (freshSnap && freshSnap.text) {
      buildPopup(x, y, freshSnap.text, freshSnap);
    }
  });
}

function removeFloatBtn() {
  if (floatBtn) {
    floatBtn.remove();
    floatBtn = null;
  }
}

document.addEventListener("mouseup", e => {
  // Clicks and scrollbar drags inside the translation box must not create a new "T" button
  if (popup && popup.contains(e.target)) return;
  // Releasing on the "T" button itself must not recreate it on top of the opened box
  if (floatBtn && floatBtn.contains(e.target)) return;
  setTimeout(() => {
    const detected = detectPageLang();
    if (detected) currentLang = detected;
    const snap = captureSelectionSnapshot();
    if (!snap) {
      removeFloatBtn();
      return;
    }
    showFloatBtn(snap);
  }, 30);
});

document.addEventListener("mousedown", e => {
  if (floatBtn && !floatBtn.contains(e.target)) {
    removeFloatBtn();
  }
});

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "translateText" && req.text) {
    if (req.lang) currentLang = req.lang;
    else {
      const detected = detectPageLang();
      if (detected) currentLang = detected;
    }
    const snap = captureSelectionSnapshot(req.text);
    activeSelection = snap;
    const x = lastMouseX + window.scrollX;
    const y = lastMouseY + window.scrollY + 20;
    removeFloatBtn();
    buildPopup(x, y, req.text, snap);
    sendResponse({ ok: true });
  }
});

if (window.__wtPendingTranslation) {
  const { text, lang } = window.__wtPendingTranslation;
  currentLang = lang;
  delete window.__wtPendingTranslation;
  const snap = captureSelectionSnapshot(text);
  activeSelection = snap;
  buildPopup(window.scrollX + 80, window.scrollY + 160, text, snap);
}

// Move the box to (left, top) in screen coordinates, keeping all of it visible
function movePopupTo(left, top) {
  if (!popup) return;
  const maxLeft = document.documentElement.clientWidth - popup.offsetWidth - 8;
  const maxTop = window.innerHeight - popup.offsetHeight - 8;
  popup.style.left = Math.max(8, Math.min(left, maxLeft)) + "px";
  popup.style.top = Math.max(8, Math.min(top, maxTop)) + "px";
}

// First placement: below the selection, or above it if there is not enough room
function positionPopup(x, y) {
  if (!popup) return;
  // x and y are page coordinates; the box is fixed, so convert to screen coordinates
  const screenX = x - window.scrollX;
  const screenY = y - window.scrollY;
  const height = popup.offsetHeight || 200;
  const fitsBelow = screenY + 14 + height <= window.innerHeight;
  movePopupTo(screenX - 20, fitsBelow ? screenY + 14 : screenY - height - 40);
}

// Let the user drag the box by its top bar (tabs and close button still click normally)
function makePopupDraggable(box) {
  const handle = box.querySelector(".wt-header");
  let drag = null; // distance between the pointer and the box corner while dragging

  handle.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.target.closest("button")) return; // left button on empty bar only
    drag = { dx: e.clientX - box.offsetLeft, dy: e.clientY - box.offsetTop };
    handle.setPointerCapture(e.pointerId); // keep receiving moves even over iframes
    e.preventDefault(); // keeps the page's text selection, so Replace still works
  });

  handle.addEventListener("pointermove", e => {
    if (drag) movePopupTo(e.clientX - drag.dx, e.clientY - drag.dy);
  });

  // Finish dragging on release or if the browser cancels the pointer
  const stop = () => { drag = null; };
  handle.addEventListener("pointerup", stop);
  handle.addEventListener("pointercancel", stop);
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function truncateText(s, maxLen) {
  return s.length > maxLen ? s.slice(0, maxLen) + "…" : s;
}
