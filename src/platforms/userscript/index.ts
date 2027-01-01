import type { HttpResponsePayload } from "../../core/adapters/blablacar-client";
import { geocodeNominatim } from "../../core/adapters/nominatim";
import type { AuthMode, CapturedHeaders } from "../../core/types";
import { mountBetterBlaCarOverlay, type OverlayController } from "../shared/overlay-controller";
import { createPageRuntime } from "../shared/page-runtime";

(() => {
  const w = window as unknown as Record<string, unknown>;
  if (w.__BETTERBLACAR_USERSCRIPT_LOADED__) return;
  w.__BETTERBLACAR_USERSCRIPT_LOADED__ = true;

  let controller: OverlayController | null = null;
  let pendingHref: string | null = null;
  let pendingHeaders: CapturedHeaders | null = null;
  let pendingAuthMode: AuthMode | null = null;
  let pendingSsrCache: unknown = null;
  const pendingPassiveResponses: Array<{
    endpoint: "search_v9" | "search_map" | "ride_route" | "ride_details";
    url: string;
    payload: unknown;
  }> = [];

  const runtime = createPageRuntime({
    onUrlChanged: (href) => {
      if (controller) controller.handleUrlChanged(href);
      else pendingHref = href;
    },
    onCapturedHeaders: (headers) => {
      if (controller) controller.handleCapturedHeaders(headers);
      else pendingHeaders = headers;
    },
    onAuthSignal: (mode) => {
      if (controller) controller.handleAuthMode(mode);
      else pendingAuthMode = mode;
    },
    onSsrCache: (cache) => {
      if (controller) controller.handleSsrCache(cache);
      else pendingSsrCache = cache;
    },
    onPassiveApiResponse: (endpoint, url, payload) => {
      if (controller) controller.handlePassiveApiResponse(endpoint, url, payload);
      else pendingPassiveResponses.push({ endpoint, url, payload });
    },
  });

  async function inProcessTransport(
    url: string,
    headers: Record<string, string>
  ): Promise<HttpResponsePayload> {
    const res = await runtime.executeEdgeFetch(url, headers);
    if (res.error && res.status === 0) {
      throw new Error(res.error);
    }
    return {
      status: res.status,
      ok: res.ok,
      bodyText: res.bodyText,
      contentType: res.contentType,
    };
  }

  function mountUi() {
    if (controller || document.getElementById("betterblacar-shadow-host")) return;

    controller = mountBetterBlaCarOverlay({
      transport: inProcessTransport,
      geocodeNominatim: (query, countryCode, viewbox) =>
        geocodeNominatim(query, {
          countryCode,
          viewbox,
          fetchFn: runtime.nativeFetch,
        }),
      inIncognito: false,
    });

    if (pendingHeaders) controller.handleCapturedHeaders(pendingHeaders);
    if (pendingAuthMode) controller.handleAuthMode(pendingAuthMode);
    if (pendingSsrCache) controller.handleSsrCache(pendingSsrCache);
    while (pendingPassiveResponses.length > 0) {
      const evt = pendingPassiveResponses.shift()!;
      controller.handlePassiveApiResponse(evt.endpoint, evt.url, evt.payload);
    }
    controller.handleUrlChanged(pendingHref ?? window.location.href);
    runtime.emitInitHints();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUi, { once: true });
  } else {
    mountUi();
  }
})();
