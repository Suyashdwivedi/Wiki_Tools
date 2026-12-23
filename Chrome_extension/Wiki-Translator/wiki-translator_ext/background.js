importScripts("languages.js");

const DEFAULT_LANG = LANG_BY_CODE["hi"] || { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" };
const ENGLISH_WIKI_CODES = new Set(["en", "simple", "test", "test2"]);

function detectLangFromUrl(url) {
  try {
    const parts = new URL(url).hostname.split(".");
    if (parts.length >= 3 && parts[1] === "wikipedia") {
      const sub = parts[0];
      if (ENGLISH_WIKI_CODES.has(sub)) return null;
      return LANG_BY_WIKI[sub] || null;
    }
  } catch (_) {}
  return null;
}

async function getEffectiveLang(tabId, url) {
  const fromUrl = detectLangFromUrl(url);
  if (fromUrl) return fromUrl;
  return new Promise(resolve => {
    chrome.storage.local.get("targetLang", ({ targetLang }) => {
      resolve(LANG_BY_CODE[targetLang] || DEFAULT_LANG);
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateSelection",
    title: "Translate to " + DEFAULT_LANG.flag + " " + DEFAULT_LANG.name,
    contexts: ["selection"]
  });
});

async function refreshContextMenu(tabId, url) {
  if (!url || url.startsWith("chrome://")) return;
  try {
    const lang = await getEffectiveLang(tabId, url);
    chrome.contextMenus.update("translateSelection", {
      title: "Translate to " + lang.flag + " " + lang.name
    });
  } catch (_) {}
}

chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId, tab => {
    if (tab?.url) refreshContextMenu(tabId, tab.url);
  });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url) refreshContextMenu(tabId, changeInfo.url);
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "translateSelection" && info.selectionText && tab?.id) {
    const lang = await getEffectiveLang(tab.id, tab.url);
    chrome.tabs.sendMessage(
      tab.id,
      { action: "translateText", text: info.selectionText, lang },
      () => {
        if (chrome.runtime.lastError) {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (text, langObj) => {
              window.__wtPendingTranslation = { text, lang: langObj };
            },
            args: [info.selectionText, lang]
          }).then(() => {
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ["content.js"]
            });
          });
        }
      }
    );
  }
});

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "getPageLang") {
    chrome.tabs.query({ active: true, currentWindow: true }, async tabs => {
      if (!tabs[0]?.url) {
        sendResponse(DEFAULT_LANG);
        return;
      }
      try {
        const lang = await getEffectiveLang(tabs[0].id, tabs[0].url);
        sendResponse(lang || DEFAULT_LANG);
      } catch (_) {
        sendResponse(DEFAULT_LANG);
      }
    });
    return true;
  }

  if (req.action === "updateLang") {
    chrome.storage.local.set({ targetLang: req.lang });
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs[0]) refreshContextMenu(tabs[0].id, tabs[0].url);
    });
  }
});
