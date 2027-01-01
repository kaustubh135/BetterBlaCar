import { h, render } from "preact";
import leafletCss from "leaflet/dist/leaflet.css?raw";
import editorialCss from "../../ui/mobile/editorial.css?raw";
import { BlaBlaCarClient, type HttpResponsePayload } from "../../core/adapters/blablacar-client";
import { computeCorridorViewbox, geocodeNominatim } from "../../core/adapters/nominatim";
import {
  parseRideDetailsResponse,
  parseRideRouteResponse,
  parseSearchMapResponse,
  parseSearchV9Response,
  parseSsrCache,
} from "../../core/adapters/blablacar-parser";
import {
  isBlaBlaCarSearchUrl,
  parseSearchContextFromUrl,
} from "../../core/adapters/search-context";
import { ClientCache } from "../../core/cache/route-cache";
import { mergeTrips } from "../../core/filters";
import type {
  Coordinates,
  LocationSuggestion,
  NormalizedTrip,
  RecentSearch,
  SavedPlace,
  SearchContext,
  SessionHealth,
} from "../../core/types";
import type { AppControllerState } from "../../ui/components/App";
import { MobileResults } from "../../ui/mobile/MobileResults";
import { SearchHome } from "../../ui/mobile/SearchHome";
import { createPageRuntime } from "../shared/page-runtime";
import {
  DEFAULT_ANDROID_SETTINGS,
  getAndroidBridge,
  loadPersistedJson,
  normalizeAndroidSettings,
  parseSafeAreaInsets,
  savePersistedJson,
  type AndroidAppSettings,
  type SafeAreaInsets,
} from "../shared/platform-bridge";

const STORAGE_FAVORITES = "bbc_android_favorites_v1";
const STORAGE_RECENTS = "bbc_android_recents_v1";
const STORAGE_SETTINGS = "bbc_android_settings_v1";
const MAX_RECENTS = 8;

type AppScreen = "home" | "results";

function buildSearchPageUrl(params: {
  from: SavedPlace;
  to: SavedPlace;
  departureDate: string;
  requestedSeats: number;
}): string {
  const url = new URL("https://www.blablacar.in/search");
  url.searchParams.set("fn", params.from.name);
  url.searchParams.set("tn", params.to.name);
  if (params.departureDate) url.searchParams.set("db", params.departureDate);
  url.searchParams.set("seats", String(params.requestedSeats || 1));
  if (params.from.placeId) url.searchParams.set("from_place_id", params.from.placeId);
  if (params.to.placeId) url.searchParams.set("to_place_id", params.to.placeId);
  url.searchParams.set("transport_type", "CARPOOLING");
  url.searchParams.set("search_origin", "SEARCH");
  return url.toString();
}

function sameSavedPlace(a: SavedPlace, b: SavedPlace): boolean {
  return (
    a.id === b.id ||
    (a.name.toLowerCase() === b.name.toLowerCase() &&
      Math.abs(a.coordinates.latitude - b.coordinates.latitude) < 0.002 &&
      Math.abs(a.coordinates.longitude - b.coordinates.longitude) < 0.002)
  );
}

(() => {
  const w = window as unknown as Record<string, unknown>;
  if (w.__BETTERBLACAR_ANDROID_LOADED__) return;
  w.__BETTERBLACAR_ANDROID_LOADED__ = true;

  const bridge = getAndroidBridge();
  const cache = new ClientCache();
  const webOrigin = "https://www.blablacar.in";
  const edgeBaseUrl = "https://edge.blablacar.in";

  let mounted = false;
  let host: HTMLDivElement | null = null;
  let mountNode: HTMLDivElement | null = null;
  let screen: AppScreen = "home";
  let webViewRevealed = false;
  let appBackHandler: (() => boolean) | null = null;

  let favorites: SavedPlace[] = loadPersistedJson<SavedPlace[]>(STORAGE_FAVORITES, [], bridge);
  let recentSearches: RecentSearch[] = loadPersistedJson<RecentSearch[]>(
    STORAGE_RECENTS,
    [],
    bridge
  );
  let settings: AndroidAppSettings = normalizeAndroidSettings(
    loadPersistedJson<Partial<AndroidAppSettings>>(STORAGE_SETTINGS, DEFAULT_ANDROID_SETTINGS, bridge)
  );

  let state: AppControllerState = {
    isSearchPage: false,
    context: null,
    trips: [],
    totalAvailableCount: null,
  };
  let cachedCoords: { departure: Coordinates; arrival: Coordinates } | undefined;

  const runtime = createPageRuntime({
    onUrlChanged: (href) => {
      if (isBlaBlaCarSearchUrl(href) && screen === "results" && state.context?.pageUrl === href) {
        return;
      }
      if (isBlaBlaCarSearchUrl(href) && webViewRevealed) {
        openFromSharedUrl(href);
      }
    },
    onCapturedHeaders: (headers) => {
      client.updateCapturedHeaders(headers);
    },
    onAuthSignal: (mode) => {
      client.setAuthMode(mode);
    },
    onSsrCache: (rawCache) => {
      if (screen !== "results") return;
      const parsed = parseSsrCache(rawCache, webOrigin);
      if (!parsed) return;
      if (parsed.searchCoordinates) cachedCoords = parsed.searchCoordinates;
      state = {
        ...state,
        context: state.context
          ? {
              ...state.context,
              searchCoordinates: state.context.searchCoordinates ?? parsed.searchCoordinates,
              searchUuid: state.context.searchUuid ?? parsed.searchUuid,
              searchFlowUuid: state.context.searchFlowUuid ?? parsed.searchFlowUuid,
            }
          : null,
        trips: mergeTrips(state.trips, parsed.trips),
        totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount,
      };
      renderUi();
    },
    onPassiveApiResponse: (endpoint, url, payload) => {
      if (endpoint === "ride_route") {
        try {
          const rideId = new URL(url).searchParams.get("rideId");
          if (rideId) {
            const route = parseRideRouteResponse(rideId, payload);
            if (route) void cache.putRoute(route);
          }
        } catch {
          // Ignore malformed URL
        }
        return;
      }
      if (endpoint === "ride_details") {
        try {
          const rideId = new URL(url).searchParams.get("id");
          if (rideId) {
            const details = parseRideDetailsResponse(rideId, payload);
            if (details) void cache.putRideDetails(details);
          }
        } catch {
          // Ignore malformed URL
        }
        return;
      }
      if (screen !== "results") return;
      if (endpoint === "search_v9") {
        const parsed = parseSearchV9Response(
          payload,
          "search_v9",
          state.context ?? undefined,
          webOrigin
        );
        if (parsed.searchCoordinates && !state.context?.searchCoordinates) {
          cachedCoords = parsed.searchCoordinates;
        }
        state = {
          ...state,
          context: state.context
            ? {
                ...state.context,
                searchCoordinates: state.context.searchCoordinates ?? parsed.searchCoordinates,
                searchUuid: parsed.searchUuid ?? state.context.searchUuid,
                searchFlowUuid: parsed.searchFlowUuid ?? state.context.searchFlowUuid,
              }
            : null,
          trips: mergeTrips(state.trips, parsed.trips),
          totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount,
        };
        renderUi();
      } else if (endpoint === "search_map") {
        const hasFacetQuery = /[?&]f(?:%5B|\[)/i.test(url);
        if (!hasFacetQuery) {
          const parsed = parseSearchMapResponse(payload, state.context ?? undefined, webOrigin);
          syncTrips(parsed.trips, parsed.totalCount || undefined);
        }
      }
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

  const client = new BlaBlaCarClient({
    transport: inProcessTransport,
    cache,
    minDelayMs: 1200,
    edgeBaseUrl,
    webOrigin,
  });

  let health: SessionHealth = client.getHealth();
  client.onHealthChange((next) => {
    health = next;
    renderUi();
  });

  function applySafeArea(insets: SafeAreaInsets) {
    if (!host) return;
    host.style.setProperty("--bbc-safe-top", `${insets.top}px`);
    host.style.setProperty("--bbc-safe-right", `${insets.right}px`);
    host.style.setProperty("--bbc-safe-bottom", `${insets.bottom}px`);
    host.style.setProperty("--bbc-safe-left", `${insets.left}px`);
  }

  function syncTrips(
    incoming: NormalizedTrip[],
    totalCount?: number,
    resolvedCoords?: { departure: Coordinates; arrival: Coordinates }
  ) {
    if (resolvedCoords) cachedCoords = resolvedCoords;
    state = {
      ...state,
      context:
        state.context && resolvedCoords && !state.context.searchCoordinates
          ? { ...state.context, searchCoordinates: resolvedCoords }
          : state.context,
      trips: mergeTrips(state.trips, incoming),
      totalAvailableCount: totalCount ?? state.totalAvailableCount,
    };
    renderUi();
  }

  async function searchPlacesWithFallback(query: string): Promise<LocationSuggestion[]> {
    const viewbox = computeCorridorViewbox(state.context?.searchCoordinates);
    try {
      const nom = await geocodeNominatim(query, {
        countryCode: "in",
        viewbox,
        fetchFn: runtime.nativeFetch,
      });
      if (nom.length > 0) return nom;
    } catch {
      // Fall back to BlaBlaCar /location/suggestions
    }
    try {
      return await client.suggestLocations(query);
    } catch {
      return [];
    }
  }

  async function resolveSuggestionWithFallback(
    suggestion: LocationSuggestion
  ): Promise<{ name: string; coordinates: Coordinates } | null> {
    if (suggestion.coordinates) {
      return {
        name: suggestion.mainText || suggestion.address,
        coordinates: suggestion.coordinates,
      };
    }
    try {
      const resolved = await client.resolvePlaceCoordinates(suggestion.id);
      if (resolved) return resolved;
    } catch {
      // Fall through to Nominatim
    }
    const fallback = await geocodeNominatim(suggestion.address || suggestion.mainText, {
      countryCode: "in",
      viewbox: computeCorridorViewbox(state.context?.searchCoordinates),
      fetchFn: runtime.nativeFetch,
    }).catch(() => []);
    const first = fallback[0];
    if (!first?.coordinates) return null;
    return {
      name: suggestion.mainText || first.mainText,
      coordinates: first.coordinates,
    };
  }

  function showNativeWebView(visible: boolean) {
    webViewRevealed = visible;
    if (host) {
      host.style.display = visible ? "none" : "";
    }
    bridge?.setWebViewVisible?.(visible);
    bridge?.notifyUiState?.(visible ? "webview" : screen);
  }

  function handleOpenExternalUrl(url: string) {
    if (bridge?.openExternalUrlWithMode) {
      bridge.openExternalUrlWithMode(url, settings.bookLinkMode);
    } else if (bridge) {
      bridge.openExternalUrl(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function handleSaveSettings(next: AndroidAppSettings) {
    bridge?.haptic?.("success");
    settings = normalizeAndroidSettings(next);
    savePersistedJson(STORAGE_SETTINGS, settings, bridge);
    renderUi();
  }

  function handleToggleFavorite(place: SavedPlace) {
    bridge?.haptic?.("tap");
    const exists = favorites.some((f) => sameSavedPlace(f, place));
    favorites = exists ? favorites.filter((f) => !sameSavedPlace(f, place)) : [place, ...favorites];
    savePersistedJson(STORAGE_FAVORITES, favorites, bridge);
    renderUi();
  }

  function handleRemoveRecent(id: string) {
    recentSearches = recentSearches.filter((r) => r.id !== id);
    savePersistedJson(STORAGE_RECENTS, recentSearches, bridge);
    renderUi();
  }

  function handleSubmitSearch(params: {
    from: SavedPlace;
    to: SavedPlace;
    departureDate: string;
    requestedSeats: number;
  }) {
    bridge?.haptic?.("tap");
    const dedupeKey = `${params.from.name.toLowerCase()}|${params.to.name.toLowerCase()}`;
    const entry: RecentSearch = {
      id: `${Date.now()}`,
      from: params.from,
      to: params.to,
      departureDate: params.departureDate,
      requestedSeats: params.requestedSeats,
      searchedAt: Date.now(),
    };
    recentSearches = [
      entry,
      ...recentSearches.filter(
        (r) => `${r.from.name.toLowerCase()}|${r.to.name.toLowerCase()}` !== dedupeKey
      ),
    ].slice(0, MAX_RECENTS);
    savePersistedJson(STORAGE_RECENTS, recentSearches, bridge);

    const ctx: SearchContext = {
      fromLabel: params.from.name,
      toLabel: params.to.name,
      fromPlaceId: params.from.placeId,
      toPlaceId: params.to.placeId,
      departureDate: params.departureDate,
      requestedSeats: params.requestedSeats,
      supply: "CARPOOLING",
      searchCoordinates: {
        departure: params.from.coordinates,
        arrival: params.to.coordinates,
      },
      pageUrl: buildSearchPageUrl(params),
    };
    cachedCoords = ctx.searchCoordinates;
    state = {
      isSearchPage: true,
      context: ctx,
      trips: [],
      totalAvailableCount: null,
    };
    screen = "results";
    showNativeWebView(false);
    bridge?.notifyUiState?.("results");
    renderUi();
  }

  function openFromSharedUrl(rawUrl: string): string | null {
    try {
      const parsedUrl = new URL(rawUrl);
      if (parsedUrl.protocol !== "https:" || !/blablacar\.[a-z.]+$/i.test(parsedUrl.hostname)) {
        return "Please paste a valid https://www.blablacar.in/search?... link.";
      }
      const ctx = parseSearchContextFromUrl(rawUrl);
      if (!ctx) {
        return "That link isn't a BlaBlaCar search results URL.";
      }
      cachedCoords = undefined;
      state = {
        isSearchPage: true,
        context: ctx,
        trips: [],
        totalAvailableCount: null,
      };
      screen = "results";
      showNativeWebView(false);
      bridge?.notifyUiState?.("results");
      renderUi();

      if (ctx.fromPlaceId && ctx.toPlaceId) {
        void Promise.all([
          client.resolvePlaceCoordinates(ctx.fromPlaceId),
          client.resolvePlaceCoordinates(ctx.toPlaceId),
        ])
          .then(([dep, arr]) => {
            if (!dep || !arr || state.context?.pageUrl !== rawUrl) return;
            syncTrips([], undefined, { departure: dep.coordinates, arrival: arr.coordinates });
          })
          .catch(() => {
            // Surface error cleanly inside App if needed
          });
      }
      return null;
    } catch {
      return "Please paste a valid https://www.blablacar.in/search?... link.";
    }
  }

  function renderUi() {
    if (!mountNode) return;
    if (screen === "home") {
      render(
        h(SearchHome, {
          health,
          settings,
          favorites,
          recentSearches,
          onSearchSuggestions: searchPlacesWithFallback,
          onResolvePlace: resolveSuggestionWithFallback,
          onSubmitSearch: handleSubmitSearch,
          onOpenSearchUrl: openFromSharedUrl,
          onToggleFavorite: handleToggleFavorite,
          onRemoveRecent: handleRemoveRecent,
          onSaveSettings: handleSaveSettings,
          onResetGuestSession: bridge?.resetGuestSession
            ? () => bridge.resetGuestSession?.()
            : undefined,
          onShowBlaBlaCarPage: () => showNativeWebView(true),
        }),
        mountNode
      );
      return;
    }

    render(
      h(MobileResults, {
        client,
        state,
        settings,
        onSaveSettings: handleSaveSettings,
        onBackToSearch: () => {
          screen = "home";
          bridge?.notifyUiState?.("home");
          renderUi();
        },
        onOpenExternalUrl: handleOpenExternalUrl,
        onShowNativeWebView: () => showNativeWebView(true),
        onResetGuestSession: bridge?.resetGuestSession
          ? () => bridge.resetGuestSession?.()
          : undefined,
        onHaptic: (kind) => bridge?.haptic?.(kind),
        onRegisterBackHandler: (handler) => {
          appBackHandler = handler;
        },
        onSyncTrips: syncTrips,
        onSearchPlaces: searchPlacesWithFallback,
        onResolvePlace: resolveSuggestionWithFallback,
      }),
      mountNode
    );
  }

  w.__BETTERBLACAR_SET_SAFE_AREA__ = (raw: string) => {
    applySafeArea(parseSafeAreaInsets(raw));
  };

  w.__BETTERBLACAR_HIDE_WEBVIEW__ = () => {
    showNativeWebView(false);
    renderUi();
  };

  w.__BETTERBLACAR_OPEN_SHARED_URL__ = (rawUrl: string) => {
    openFromSharedUrl(rawUrl);
  };

  w.__BETTERBLACAR_HANDLE_BACK__ = (): boolean => {
    if (webViewRevealed) {
      showNativeWebView(false);
      return true;
    }
    if (screen === "results") {
      if (appBackHandler?.()) {
        return true;
      }
      screen = "home";
      bridge?.notifyUiState?.("home");
      renderUi();
      return true;
    }
    return false;
  };

  function mountUi() {
    if (mounted) return;
    const parent = document.documentElement || document.body;
    if (!parent) {
      window.setTimeout(mountUi, 16);
      return;
    }
    mounted = true;

    const existing = document.getElementById("betterblacar-shadow-host");
    if (existing) existing.remove();

    host = document.createElement("div");
    host.id = "betterblacar-shadow-host";
    parent.appendChild(host);

    applySafeArea(parseSafeAreaInsets(bridge?.getSafeAreaInsets?.()));

    const shadow = host.attachShadow({ mode: "open" });

    const leafletStyle = document.createElement("style");
    leafletStyle.textContent = leafletCss;
    shadow.appendChild(leafletStyle);

    const appStyle = document.createElement("style");
    appStyle.textContent = editorialCss;
    shadow.appendChild(appStyle);

    mountNode = document.createElement("div");
    shadow.appendChild(mountNode);

    runtime.emitInitHints();

    const sharedUrl = bridge?.getInitialSharedUrl?.() ?? "";
    if (sharedUrl) {
      bridge?.clearInitialSharedUrl?.();
      const err = openFromSharedUrl(sharedUrl);
      if (!err) return;
    }

    if (isBlaBlaCarSearchUrl(window.location.href)) {
      const err = openFromSharedUrl(window.location.href);
      if (!err) return;
    }

    bridge?.notifyUiState?.("home");
    renderUi();
  }

  mountUi();
})();
