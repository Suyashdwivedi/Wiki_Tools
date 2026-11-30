// Moved out of popup.html: Manifest V3 blocks inline scripts in extension pages.
const STORAGE_KEY = "cw_voice_typer_settings_v1";
const toggleEl = document.getElementById("toggleMode");
const langEl = document.getElementById("langSelect");

chrome.storage.local.get([STORAGE_KEY], (res) => {
  const cfg = Object.assign({ enabled: true, lang: "en-IN" }, res[STORAGE_KEY] || {});
  toggleEl.checked = Boolean(cfg.enabled);
  langEl.value = cfg.lang;
});

function persist() {
  chrome.storage.local.get([STORAGE_KEY], (res) => {
    const cfg = Object.assign({ enabled: true, lang: "en-IN" }, res[STORAGE_KEY] || {});
    cfg.enabled = toggleEl.checked;
    cfg.lang = langEl.value;
    chrome.storage.local.set({ [STORAGE_KEY]: cfg });
  });
}

toggleEl.addEventListener("change", persist);
langEl.addEventListener("change", persist);
