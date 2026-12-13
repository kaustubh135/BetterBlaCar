import { geocodeNominatim } from "../../core/adapters/nominatim";

chrome.runtime.onInstalled.addListener(() => {
  // Ready for future background sync or preference migrations
});

function checkIncognitoAccess(cb: (allowed: boolean) => void) {
  if (typeof chrome.extension?.isAllowedIncognitoAccess === "function") {
    chrome.extension.isAllowedIncognitoAccess(cb);
  } else {
    cb(true);
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GEOCODE_NOMINATIM" && typeof message.query === "string") {
    const q = message.query.trim();
    if (!q) {
      sendResponse({ ok: true, results: [] });
      return false;
    }

    geocodeNominatim(q, {
      countryCode: typeof message.countryCode === "string" ? message.countryCode : undefined,
      viewbox: typeof message.viewbox === "string" ? message.viewbox : undefined,
    })
      .then((results) => {
        sendResponse({ ok: true, results });
      })
      .catch((err) => {
        sendResponse({
          ok: false,
          results: [],
          error: err instanceof Error ? err.message : "Geocoding failed",
        });
      });

    return true;
  }

  if (message?.type === "OPEN_INCOGNITO_SEARCH" && typeof message.url === "string") {
    const targetUrl = message.url;
    if (!/^https:\/\/www\.blablacar\.[a-z.]+\//i.test(targetUrl)) {
      sendResponse({ ok: false, error: "Invalid BlaBlaCar URL." });
      return false;
    }

    if (typeof chrome.windows?.create !== "function") {
      sendResponse({
        ok: false,
        error: "Private window launch is unavailable on mobile browsers; open a Private tab manually from your browser menu.",
      });
      return false;
    }

    checkIncognitoAccess((allowed) => {
      chrome.windows.create(
        {
          url: targetUrl,
          incognito: true,
        },
        (win) => {
          if (chrome.runtime.lastError || !win) {
            sendResponse({
              ok: false,
              extensionEnabledInIncognito: allowed,
              error:
                chrome.runtime.lastError?.message ??
                "Could not open an Incognito window (check browser Private/Incognito permissions).",
            });
            return;
          }
          sendResponse({
            ok: true,
            extensionEnabledInIncognito: allowed,
          });
        }
      );
    });
    return true;
  }

  return false;
});
