import { createPageRuntime } from "../shared/page-runtime";
import {
  CHANNEL_ISOLATED_TO_MAIN,
  CHANNEL_MAIN_TO_ISOLATED,
  type IsolatedToMainMessage,
  type MainToIsolatedMessage,
} from "./bridge-protocol";

(() => {
  const w = window as unknown as Record<string, unknown>;
  if (w.__BETTERBLACAR_MAIN_HOOKED__) return;
  w.__BETTERBLACAR_MAIN_HOOKED__ = true;

  function postToIsolated(msg: MainToIsolatedMessage) {
    window.postMessage(msg, window.location.origin);
  }

  const runtime = createPageRuntime({
    onUrlChanged: (href) => {
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "URL_CHANGED",
        href,
      });
    },
    onCapturedHeaders: (headers) => {
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "CAPTURED_HEADERS",
        headers,
      });
    },
    onAuthSignal: (authMode) => {
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "AUTH_SIGNAL",
        authMode,
      });
    },
    onSsrCache: (cache) => {
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "SSR_CACHE",
        cache,
      });
    },
    onPassiveApiResponse: (endpoint, url, payload) => {
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "API_PASSIVE_RESPONSE",
        endpoint,
        url,
        payload,
      });
    },
  });

  window.addEventListener("message", async (event: MessageEvent) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const msg = event.data as IsolatedToMainMessage | undefined;
    if (!msg || msg.channel !== CHANNEL_ISOLATED_TO_MAIN) return;

    if (msg.type === "REQUEST_INIT") {
      runtime.emitInitHints();
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "URL_CHANGED",
        href: window.location.href,
      });
      return;
    }

    if (msg.type === "FETCH_REQUEST") {
      const res = await runtime.executeEdgeFetch(msg.url, msg.headers);
      postToIsolated({
        channel: CHANNEL_MAIN_TO_ISOLATED,
        type: "FETCH_RESPONSE",
        requestId: msg.requestId,
        status: res.status,
        ok: res.ok,
        bodyText: res.bodyText,
        contentType: res.contentType,
        error: res.error,
      });
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => runtime.emitInitHints(), { once: true });
  } else {
    runtime.emitInitHints();
  }
})();
