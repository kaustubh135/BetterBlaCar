import type { HttpResponsePayload } from "../../core/adapters/blablacar-client";
import { geocodeNominatim } from "../../core/adapters/nominatim";
import type { LocationSuggestion } from "../../core/types";
import { mountBetterBlaCarOverlay } from "../shared/overlay-controller";
import {
  CHANNEL_ISOLATED_TO_MAIN,
  CHANNEL_MAIN_TO_ISOLATED,
  type IsolatedToMainMessage,
  type MainToIsolatedMessage,
} from "./bridge-protocol";

(() => {
  if (document.getElementById("betterblacar-shadow-host")) return;

  const pendingRequests = new Map<
    string,
    { resolve: (res: HttpResponsePayload) => void; reject: (err: Error) => void }
  >();
  let reqCounter = 0;

  function sendToMain(msg: IsolatedToMainMessage) {
    window.postMessage(msg, window.location.origin);
  }

  function bridgeTransport(
    url: string,
    headers: Record<string, string>
  ): Promise<HttpResponsePayload> {
    const requestId = `bbc_${Date.now()}_${++reqCounter}`;
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        pendingRequests.delete(requestId);
        reject(new Error("Timed out waiting for page fetch bridge"));
      }, 25000);

      pendingRequests.set(requestId, {
        resolve: (res) => {
          window.clearTimeout(timer);
          resolve(res);
        },
        reject: (err) => {
          window.clearTimeout(timer);
          reject(err);
        },
      });

      sendToMain({
        channel: CHANNEL_ISOLATED_TO_MAIN,
        type: "FETCH_REQUEST",
        requestId,
        url,
        headers,
      });
    });
  }

  function geocodeViaBackground(
    query: string,
    countryCode?: string,
    viewbox?: string
  ): Promise<LocationSuggestion[]> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: "GEOCODE_NOMINATIM", query, countryCode, viewbox },
        (res?: { ok?: boolean; results?: LocationSuggestion[] }) => {
          if (chrome.runtime.lastError || !res?.ok || !Array.isArray(res.results)) {
            // Fall back to direct CORS fetch if background host permission was withheld (e.g. Firefox MV3)
            void geocodeNominatim(query, { countryCode, viewbox })
              .then(resolve)
              .catch(() => resolve([]));
            return;
          }
          resolve(res.results);
        }
      );
    });
  }

  function openInGuestIncognito(): Promise<{
    ok: boolean;
    extensionEnabledInIncognito?: boolean;
    error?: string;
  }> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: "OPEN_INCOGNITO_SEARCH", url: window.location.href },
        (res?: { ok?: boolean; extensionEnabledInIncognito?: boolean; error?: string }) => {
          if (chrome.runtime.lastError || !res) {
            resolve({
              ok: false,
              error: chrome.runtime.lastError?.message ?? "Could not reach extension background.",
            });
            return;
          }
          resolve({
            ok: Boolean(res.ok),
            extensionEnabledInIncognito: res.extensionEnabledInIncognito,
            error: res.error,
          });
        }
      );
    });
  }

  const controller = mountBetterBlaCarOverlay({
    transport: bridgeTransport,
    geocodeNominatim: geocodeViaBackground,
    inIncognito: Boolean(chrome.extension?.inIncognitoContext),
    onOpenIncognito: openInGuestIncognito,
  });

  window.addEventListener("message", (event: MessageEvent) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const msg = event.data as MainToIsolatedMessage | undefined;
    if (!msg || msg.channel !== CHANNEL_MAIN_TO_ISOLATED) return;

    switch (msg.type) {
      case "URL_CHANGED":
        controller.handleUrlChanged(msg.href);
        break;
      case "CAPTURED_HEADERS":
        controller.handleCapturedHeaders(msg.headers);
        break;
      case "AUTH_SIGNAL":
        controller.handleAuthMode(msg.authMode);
        break;
      case "SSR_CACHE":
        controller.handleSsrCache(msg.cache);
        break;
      case "API_PASSIVE_RESPONSE":
        controller.handlePassiveApiResponse(msg.endpoint, msg.url, msg.payload);
        break;
      case "FETCH_RESPONSE": {
        const pending = pendingRequests.get(msg.requestId);
        if (!pending) break;
        pendingRequests.delete(msg.requestId);
        if (msg.error && msg.status === 0) {
          pending.reject(new Error(msg.error));
        } else {
          pending.resolve({
            status: msg.status,
            ok: msg.ok,
            bodyText: msg.bodyText,
            contentType: msg.contentType,
          });
        }
        break;
      }
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "TOGGLE_OVERLAY") {
      sendResponse(controller.toggleOverlay());
      return true;
    }
    if (message?.type === "GET_STATUS") {
      sendResponse(controller.getStatusSnapshot());
      return true;
    }
    return false;
  });

  sendToMain({ channel: CHANNEL_ISOLATED_TO_MAIN, type: "REQUEST_INIT" });
})();
