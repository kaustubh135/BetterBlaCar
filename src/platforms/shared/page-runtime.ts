import { extractSsrCacheFromScriptText } from "../../core/adapters/blablacar-parser";
import type { CapturedHeaders } from "../../core/types";

export type ResolvedAuthMode = "guest" | "authenticated";

export interface EdgeFetchResponse {
  status: number;
  ok: boolean;
  bodyText: string;
  contentType?: string;
  error?: string;
}

export interface PageRuntimeCallbacks {
  onUrlChanged?: (href: string) => void;
  onCapturedHeaders?: (headers: CapturedHeaders) => void;
  onAuthSignal?: (authMode: ResolvedAuthMode) => void;
  onSsrCache?: (cache: unknown) => void;
  onPassiveApiResponse?: (
    endpoint: "search_v9" | "search_map" | "ride_route" | "ride_details",
    url: string,
    payload: unknown
  ) => void;
}

export interface PageRuntimeHandle {
  nativeFetch: typeof fetch;
  readSsrCache: () => unknown | null;
  emitInitHints: () => void;
  executeEdgeFetch: (url: string, headers: Record<string, string>) => Promise<EdgeFetchResponse>;
}

function readCookie(name: string): string | undefined {
  try {
    const m = new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(document.cookie);
    return m?.[1] ? decodeURIComponent(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

export function isAllowedEdgeUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" && /^edge\.blablacar\.[a-z.]+$/i.test(parsed.hostname)
    );
  } catch {
    return false;
  }
}

function getAuthSecureUserUrl(): string {
  const authHost = window.location.hostname.replace(/^www\./, "auth.");
  return `https://${authHost}/secure-user`;
}

/**
 * Installs passive BlaBlaCar fetch/navigation hooks in the page MAIN world and provides a
 * safe same-origin edge fetch executor (reused cleanly by both Extension page-hook and Userscript).
 */
export function createPageRuntime(callbacks: PageRuntimeCallbacks): PageRuntimeHandle {
  const w = window as unknown as Record<string, unknown>;
  const nativeFetch = window.fetch.bind(window);

  let savedSsrCache: unknown = null;
  let lastAuthHeader: string | null = null;
  let lastCapturedHeaders: CapturedHeaders = {};
  let lastAuthMode: ResolvedAuthMode | null = null;
  let installed = false;

  const notifyHeaders = (next: CapturedHeaders) => {
    if (Object.keys(next).length === 0) return;
    lastCapturedHeaders = { ...lastCapturedHeaders, ...next };
    callbacks.onCapturedHeaders?.(lastCapturedHeaders);
  };

  const notifyAuthMode = (mode: ResolvedAuthMode) => {
    lastAuthMode = mode;
    callbacks.onAuthSignal?.(mode);
  };

  function captureRequestMeta(input: RequestInfo | URL, init?: RequestInit) {
    const merged = new Headers(input instanceof Request ? input.headers : undefined);
    if (init?.headers) {
      new Headers(init.headers).forEach((v, k) => merged.set(k, v));
    }

    const auth = merged.get("authorization");
    if (auth && /^Bearer\s+/i.test(auth)) {
      lastAuthHeader = auth;
    }

    const captured: CapturedHeaders = {};
    const client = merged.get("x-client");
    const locale = merged.get("x-locale");
    const currency = merged.get("x-currency");
    const visitor = merged.get("x-visitor-id") ?? readCookie("vstr_id");

    if (client) captured["x-client"] = client;
    if (locale) captured["x-locale"] = locale;
    if (currency) captured["x-currency"] = currency;
    if (visitor) captured["x-visitor-id"] = visitor;

    notifyHeaders(captured);
  }

  function readSsrCache(): unknown | null {
    if (savedSsrCache) return savedSsrCache;

    const rawCache = w["__INFRASTRUCTURE__cache"];
    if (rawCache && typeof rawCache === "object" && Object.keys(rawCache).length > 0) {
      try {
        savedSsrCache = JSON.parse(JSON.stringify(rawCache));
        return savedSsrCache;
      } catch {
        // Fall through to inline <script> tag fallback
      }
    }

    const scripts = document.scripts;
    for (let i = 0; i < scripts.length; i++) {
      const txt = scripts[i]?.textContent;
      if (txt && txt.includes('window["__INFRASTRUCTURE__cache"]=')) {
        const parsed = extractSsrCacheFromScriptText(txt);
        if (parsed) {
          savedSsrCache = parsed;
          return savedSsrCache;
        }
      }
    }

    return null;
  }

  async function refreshTokenViaSecureUser(): Promise<EdgeFetchResponse> {
    const headers: Record<string, string> = {
      "x-client": lastCapturedHeaders["x-client"] ?? "SPA|1.0.0",
      "x-locale": lastCapturedHeaders["x-locale"] ?? "en_IN",
      "x-currency": lastCapturedHeaders["x-currency"] ?? "INR",
    };
    const visitor = lastCapturedHeaders["x-visitor-id"] ?? readCookie("vstr_id");
    if (visitor) headers["x-visitor-id"] = visitor;

    const res = await nativeFetch(getAuthSecureUserUrl(), {
      method: "GET",
      credentials: "include",
      headers,
    });
    const bodyText = await res.text();
    const contentType = res.headers.get("content-type") ?? undefined;
    if (res.ok) {
      try {
        const data = JSON.parse(bodyText) as {
          applicationToken?: { accessToken?: string };
          authentificationToken?: { accessToken?: string };
        };
        const token =
          data.authentificationToken?.accessToken ?? data.applicationToken?.accessToken;
        if (token) {
          lastAuthHeader = `Bearer ${token}`;
          notifyAuthMode(data.authentificationToken?.accessToken ? "authenticated" : "guest");
        }
      } catch {
        // Ignore parse failures
      }
    }
    return { ok: res.ok, status: res.status, bodyText, contentType };
  }

  async function executeEdgeFetch(
    url: string,
    headers: Record<string, string>
  ): Promise<EdgeFetchResponse> {
    if (!isAllowedEdgeUrl(url)) {
      return {
        status: 400,
        ok: false,
        bodyText: "",
        error: "Disallowed request target",
      };
    }

    try {
      if (!lastAuthHeader) {
        try {
          const authRes = await refreshTokenViaSecureUser();
          if (authRes.status === 403 || authRes.status === 429) {
            return authRes;
          }
        } catch {
          // Proceed to edge request and rely on 401 refresh flow if needed
        }
      }

      const buildReqHeaders = () => {
        const h: Record<string, string> = { ...headers };
        if (!h["x-visitor-id"]) {
          const v = lastCapturedHeaders["x-visitor-id"] ?? readCookie("vstr_id");
          if (v) h["x-visitor-id"] = v;
        }
        if (lastAuthHeader && !h["Authorization"] && !h["authorization"]) {
          h["Authorization"] = lastAuthHeader;
        }
        return h;
      };

      let res = await nativeFetch(url, {
        method: "GET",
        credentials: "include",
        headers: buildReqHeaders(),
      });

      if (res.status === 401) {
        const authRes = await refreshTokenViaSecureUser();
        if (authRes.ok && lastAuthHeader) {
          res = await nativeFetch(url, {
            method: "GET",
            credentials: "include",
            headers: buildReqHeaders(),
          });
        } else if (authRes.status === 403 || authRes.status === 429) {
          return authRes;
        }
      }

      const bodyText = await res.text();
      return {
        status: res.status,
        ok: res.ok,
        bodyText,
        contentType: res.headers.get("content-type") ?? undefined,
      };
    } catch (err) {
      return {
        status: 0,
        ok: false,
        bodyText: "",
        error: err instanceof Error ? err.message : "Network error",
      };
    }
  }

  function installHooksOnce() {
    if (installed) return;
    installed = true;

    window.fetch = async function patchedFetch(
      input: RequestInfo | URL,
      init?: RequestInit
    ): Promise<Response> {
      const urlStr =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;

      if (urlStr.includes("edge.blablacar.") || urlStr.includes("auth.blablacar.")) {
        captureRequestMeta(input, init);
      }

      const response = await nativeFetch(input, init);

      try {
        if (response.ok) {
          if (urlStr.includes("edge.blablacar.") && urlStr.includes("/trip/search/v9")) {
            const clone = response.clone();
            void clone.json().then((payload) => {
              callbacks.onPassiveApiResponse?.("search_v9", urlStr, payload);
            });
          } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/trip/search/map")) {
            const clone = response.clone();
            void clone.json().then((payload) => {
              callbacks.onPassiveApiResponse?.("search_map", urlStr, payload);
            });
          } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/ride-route")) {
            const clone = response.clone();
            void clone.json().then((payload) => {
              callbacks.onPassiveApiResponse?.("ride_route", urlStr, payload);
            });
          } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/ride/v3")) {
            const clone = response.clone();
            void clone.json().then((payload) => {
              callbacks.onPassiveApiResponse?.("ride_details", urlStr, payload);
            });
          } else if (urlStr.includes("auth.blablacar.") && urlStr.includes("/secure-user")) {
            const clone = response.clone();
            void clone.json().then(
              (payload: {
                applicationToken?: { accessToken?: string };
                authentificationToken?: { accessToken?: string };
              }) => {
                const token =
                  payload?.authentificationToken?.accessToken ??
                  payload?.applicationToken?.accessToken;
                if (token) {
                  lastAuthHeader = `Bearer ${token}`;
                }
                notifyAuthMode(
                  payload?.authentificationToken?.accessToken ? "authenticated" : "guest"
                );
              }
            );
          }
        }
      } catch {
        // Never interfere with the host page's fetch resolution
      }

      return response;
    };

    const origPushState = history.pushState.bind(history);
    history.pushState = function (...args) {
      const res = origPushState(...args);
      callbacks.onUrlChanged?.(window.location.href);
      return res;
    };

    const origReplaceState = history.replaceState.bind(history);
    history.replaceState = function (...args) {
      const res = origReplaceState(...args);
      callbacks.onUrlChanged?.(window.location.href);
      return res;
    };

    window.addEventListener("popstate", () => {
      callbacks.onUrlChanged?.(window.location.href);
    });
  }

  function emitInitHints() {
    const visitor = readCookie("vstr_id");
    if (visitor && !lastCapturedHeaders["x-visitor-id"]) {
      notifyHeaders({ "x-visitor-id": visitor });
    } else if (Object.keys(lastCapturedHeaders).length > 0) {
      callbacks.onCapturedHeaders?.(lastCapturedHeaders);
    }

    if (lastAuthMode) {
      callbacks.onAuthSignal?.(lastAuthMode);
    }

    const cache = readSsrCache();
    if (cache) {
      callbacks.onSsrCache?.(cache);
    }
  }

  installHooksOnce();

  return {
    nativeFetch,
    readSsrCache,
    emitInitHints,
    executeEdgeFetch,
  };
}
