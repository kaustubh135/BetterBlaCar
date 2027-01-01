import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { BlaBlaCarClient, buildServerFacetKey } from "../../core/adapters/blablacar-client";
import {
  collectAreaOptions,
  DEFAULT_FILTER_STATE,
  filterAndSortTrips,
  getCorridorCandidates,
  scoreTrips,
} from "../../core/filters";
import { evaluateCorridorMatch, formatDistanceKm, formatRadiusLimit } from "../../core/geo";
import type {
  Coordinates,
  FilterState,
  LocationAnchor,
  LocationSuggestion,
  NormalizedTrip,
  RideRoute,
  ScoredTrip,
  SearchContext,
  ServerFacetState,
  SessionHealth,
} from "../../core/types";
import { DiagnosticsBar } from "./DiagnosticsBar";
import { FilterSidebar } from "./FilterSidebar";
import { RouteMap } from "./RouteMap";
import { TripList } from "./TripList";

export interface AppControllerState {
  isSearchPage: boolean;
  context: SearchContext | null;
  trips: NormalizedTrip[];
  totalAvailableCount: number | null;
}

interface AppProps {
  client: BlaBlaCarClient;
  state: AppControllerState;
  isOpen: boolean;
  inIncognito?: boolean;
  backLabel?: string;
  onToggleOpen: (open: boolean) => void;
  onOpenExternalUrl?: (url: string) => void;
  onShowNativeWebView?: () => void;
  onHaptic?: (kind: "tap" | "success") => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
  onSyncTrips: (
    incoming: NormalizedTrip[],
    totalCount?: number,
    resolvedCoords?: { departure: Coordinates; arrival: Coordinates }
  ) => void;
  onSearchPlaces: (query: string) => Promise<LocationSuggestion[]>;
  onResolvePlace: (
    suggestion: LocationSuggestion
  ) => Promise<{ name: string; coordinates: Coordinates } | null>;
  onOpenIncognito?: () => Promise<{
    ok: boolean;
    extensionEnabledInIncognito?: boolean;
    error?: string;
  }>;
}

interface CachedFacetDataset {
  trips: NormalizedTrip[];
  totalCount: number;
}

export function App({
  client,
  state,
  isOpen,
  inIncognito = false,
  backLabel = "Back to BlaBlaCar",
  onToggleOpen,
  onOpenExternalUrl,
  onShowNativeWebView,
  onHaptic,
  onRegisterBackHandler,
  onSyncTrips,
  onSearchPlaces,
  onResolvePlace,
  onOpenIncognito,
}: AppProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [customOrigin, setCustomOrigin] = useState<LocationAnchor | null>(null);
  const [customDest, setCustomDest] = useState<LocationAnchor | null>(null);
  const [pinMode, setPinMode] = useState<"none" | "origin" | "destination">("none");
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [scrollToSelectedToken, setScrollToSelectedToken] = useState(0);
  const [routesById, setRoutesById] = useState<Map<string, RideRoute>>(() => new Map());
  const [failedRouteIds, setFailedRouteIds] = useState<Set<string>>(() => new Set());
  const [loadingRouteIds, setLoadingRouteIds] = useState<Set<string>>(() => new Set());
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [isLoadingFacet, setIsLoadingFacet] = useState(false);
  const [isBatchFetching, setIsBatchFetching] = useState(false);
  const [isScanningCorridor, setIsScanningCorridor] = useState(false);
  const [mobileTab, setMobileTab] = useState<"list" | "map" | "filters">("list");
  const [health, setHealth] = useState<SessionHealth>(() => client.getHealth());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [facetCache, setFacetCache] = useState<Map<string, CachedFacetDataset>>(() => new Map());

  const routesByIdRef = useRef(routesById);
  routesByIdRef.current = routesById;
  const autoLoadedContextsRef = useRef<Set<string>>(new Set());
  const inFlightFacetKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => client.onHealthChange(setHealth), [client]);

  useEffect(() => {
    if (!onRegisterBackHandler) return;
    const handler = (): boolean => {
      if (pinMode !== "none") {
        setPinMode("none");
        return true;
      }
      if (mobileTab !== "list") {
        setMobileTab("list");
        return true;
      }
      if (selectedTripId) {
        setSelectedTripId(null);
        return true;
      }
      return false;
    };
    onRegisterBackHandler(handler);
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, pinMode, mobileTab, selectedTripId]);

  const contextKey = `${state.context?.fromPlaceId ?? state.context?.fromLabel ?? ""}|${state.context?.toPlaceId ?? state.context?.toLabel ?? ""}|${state.context?.departureDate ?? ""}|${state.context?.requestedSeats ?? 1}`;

  // Reset per-search custom state and area/address filters when search URL changes
  useEffect(() => {
    setCustomOrigin(null);
    setCustomDest(null);
    setSelectedTripId(null);
    setScrollToSelectedToken(0);
    setFailedRouteIds(new Set());
    setStatusMessage(null);
    setFacetCache(new Map());
    inFlightFacetKeysRef.current.clear();
    setFilters((f) => ({
      ...f,
      selectedDepartureAreas: [],
      selectedArrivalAreas: [],
      departureAddressQuery: "",
      arrivalAddressQuery: "",
    }));
  }, [contextKey]);

  const originAnchor: LocationAnchor | null = useMemo(() => {
    if (customOrigin) return customOrigin;
    if (state.context?.searchCoordinates?.departure) {
      return {
        name: state.context.fromLabel,
        coordinates: state.context.searchCoordinates.departure,
        placeId: state.context.fromPlaceId,
      };
    }
    return null;
  }, [customOrigin, state.context]);

  const destAnchor: LocationAnchor | null = useMemo(() => {
    if (customDest) return customDest;
    if (state.context?.searchCoordinates?.arrival) {
      return {
        name: state.context.toLabel,
        coordinates: state.context.searchCoordinates.arrival,
        placeId: state.context.toPlaceId,
      };
    }
    return null;
  }, [customDest, state.context]);

  const resolveContextWithCoords = useCallback(async (): Promise<{
    ctx: SearchContext;
    resolvedCoords?: { departure: Coordinates; arrival: Coordinates };
  } | null> => {
    if (!state.context) return null;
    let ctx = state.context;
    let resolvedCoords = ctx.searchCoordinates;
    if (!resolvedCoords && ctx.fromPlaceId && ctx.toPlaceId) {
      const [dep, arr] = await Promise.all([
        client.resolvePlaceCoordinates(ctx.fromPlaceId),
        client.resolvePlaceCoordinates(ctx.toPlaceId),
      ]);
      if (dep && arr) {
        resolvedCoords = { departure: dep.coordinates, arrival: arr.coordinates };
        ctx = { ...ctx, searchCoordinates: resolvedCoords };
      }
    }
    if (!ctx.searchCoordinates) return null;
    return { ctx, resolvedCoords };
  }, [client, state.context]);

  const activeFacetKey = useMemo(
    () => buildServerFacetKey(filters.serverFacets),
    [filters.serverFacets]
  );

  const loadUnfilteredMapRides = useCallback(async () => {
    if (!state.context) return;
    setIsLoadingAll(true);
    setStatusMessage(null);
    try {
      const prepared = await resolveContextWithCoords();
      if (!prepared) {
        autoLoadedContextsRef.current.delete(contextKey);
        throw new Error("Waiting for BlaBlaCar search coordinates...");
      }
      const res = await client.fetchSearchMap(prepared.ctx);
      onSyncTrips(res.trips, res.totalCount, prepared.resolvedCoords);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : "Failed to load map rides.");
    } finally {
      setIsLoadingAll(false);
    }
  }, [client, state.context, contextKey, resolveContextWithCoords, onSyncTrips]);

  const loadFacetedMapRides = useCallback(
    async (facetKey: string, facets: ServerFacetState, force = false) => {
      const fullKey = `${contextKey}::${facetKey}`;
      if (!force && (facetCache.has(fullKey) || inFlightFacetKeysRef.current.has(fullKey))) {
        return;
      }
      inFlightFacetKeysRef.current.add(fullKey);
      setIsLoadingFacet(true);
      setStatusMessage(null);
      try {
        const prepared = await resolveContextWithCoords();
        if (!prepared) {
          throw new Error("Waiting for BlaBlaCar search coordinates...");
        }
        const res = await client.fetchSearchMap(prepared.ctx, facets);
        setFacetCache((prev) => {
          const next = new Map(prev);
          next.set(fullKey, { trips: res.trips, totalCount: res.totalCount });
          return next;
        });
      } catch (err) {
        setStatusMessage(err instanceof Error ? err.message : "Failed to load filtered rides.");
      } finally {
        inFlightFacetKeysRef.current.delete(fullKey);
        setIsLoadingFacet(false);
      }
    },
    [contextKey, facetCache, resolveContextWithCoords, client]
  );

  // Auto-load all rides (1 /trip/search/map request) when user opens BetterBlaCar panel
  useEffect(() => {
    if (!isOpen || !state.context || activeFacetKey !== "") return;
    const hasCoordsOrIds = Boolean(
      state.context.searchCoordinates ||
        (state.context.fromPlaceId && state.context.toPlaceId)
    );
    if (!hasCoordsOrIds || isLoadingAll || client.getHealth().circuitBreakerTripped) return;

    const alreadyHasAllSsrOrMap =
      state.trips.some((t) => t.fromSource === "map") ||
      (state.totalAvailableCount !== null && state.trips.length >= state.totalAvailableCount);
    if (alreadyHasAllSsrOrMap || autoLoadedContextsRef.current.has(contextKey)) return;

    autoLoadedContextsRef.current.add(contextKey);
    void loadUnfilteredMapRides();
  }, [
    isOpen,
    state.context,
    state.trips,
    state.totalAvailableCount,
    activeFacetKey,
    contextKey,
    isLoadingAll,
    client,
    loadUnfilteredMapRides,
  ]);

  // Auto-fetch Tier B server facets when toggled on (cached in memory by active facet key)
  useEffect(() => {
    if (!isOpen || !state.context || activeFacetKey === "") return;
    if (client.getHealth().circuitBreakerTripped) return;
    void loadFacetedMapRides(activeFacetKey, filters.serverFacets);
  }, [
    isOpen,
    state.context,
    activeFacetKey,
    filters.serverFacets,
    client,
    loadFacetedMapRides,
  ]);

  const activeFacetEntry = activeFacetKey
    ? facetCache.get(`${contextKey}::${activeFacetKey}`)
    : undefined;

  const sourceTrips = useMemo(() => {
    if (activeFacetKey === "") return state.trips;
    if (activeFacetEntry) return activeFacetEntry.trips;
    return isLoadingFacet ? [] : state.trips;
  }, [activeFacetKey, activeFacetEntry, isLoadingFacet, state.trips]);

  const totalSourceCount =
    activeFacetKey !== "" && activeFacetEntry
      ? activeFacetEntry.totalCount
      : (state.totalAvailableCount ?? sourceTrips.length);

  const { departureAreas, arrivalAreas } = useMemo(
    () => collectAreaOptions(sourceTrips),
    [sourceTrips]
  );

  const scoredTrips = useMemo(() => {
    if (!originAnchor || !destAnchor) return [];
    return scoreTrips(
      sourceTrips,
      originAnchor.coordinates,
      destAnchor.coordinates,
      routesById,
      filters.useCorridorMatch
    );
  }, [sourceTrips, originAnchor, destAnchor, routesById, filters.useCorridorMatch]);

  const filteredTrips = useMemo(
    () => filterAndSortTrips(scoredTrips, filters),
    [scoredTrips, filters]
  );

  const { pickupOnlyCount, dropoffOnlyCount } = useMemo(() => {
    let pick = 0;
    let drop = 0;
    for (const t of scoredTrips) {
      if (filters.maxPickupKm === null || t.effectivePickupKm <= filters.maxPickupKm) pick++;
      if (filters.maxDropoffKm === null || t.effectiveDropoffKm <= filters.maxDropoffKm) drop++;
    }
    return { pickupOnlyCount: pick, dropoffOnlyCount: drop };
  }, [scoredTrips, filters.maxPickupKm, filters.maxDropoffKm]);

  const checkedRouteIds = useMemo(() => {
    const merged = new Set(routesById.keys());
    for (const id of failedRouteIds) merged.add(id);
    return merged;
  }, [routesById, failedRouteIds]);

  const corridorCandidates = useMemo(() => {
    if (!originAnchor || !destAnchor) return [];
    return getCorridorCandidates(
      scoredTrips,
      filters,
      checkedRouteIds,
      originAnchor.coordinates,
      destAnchor.coordinates
    );
  }, [scoredTrips, filters, checkedRouteIds, originAnchor, destAnchor]);

  const selectedTrip = useMemo(
    () => filteredTrips.find((t) => t.id === selectedTripId) ?? null,
    [filteredTrips, selectedTripId]
  );

  const handleRefresh = useCallback(() => {
    setFailedRouteIds(new Set());
    if (activeFacetKey !== "") {
      void loadFacetedMapRides(activeFacetKey, filters.serverFacets, true);
    } else {
      void loadUnfilteredMapRides();
    }
  }, [activeFacetKey, filters.serverFacets, loadFacetedMapRides, loadUnfilteredMapRides]);

  const handleFetchRoute = useCallback(
    async (
      trip: ScoredTrip,
      selectOnLoad = true
    ): Promise<{ route: RideRoute | null; error: string | null }> => {
      if (selectOnLoad) setSelectedTripId(trip.id);
      const existing = routesByIdRef.current.get(trip.id);
      if (existing) return { route: existing, error: null };

      setLoadingRouteIds((prev) => new Set(prev).add(trip.id));
      if (selectOnLoad) setStatusMessage(null);
      try {
        const route = await client.getRideRoute(trip.id);
        if (route && route.decodedPath.length > 0) {
          setRoutesById((prev) => {
            const next = new Map(prev);
            next.set(trip.id, route);
            return next;
          });
          return { route, error: null };
        }
        setFailedRouteIds((prev) => new Set(prev).add(trip.id));
        const emptyMsg = "No route polyline returned for this ride.";
        if (selectOnLoad) setStatusMessage(emptyMsg);
        return { route: null, error: emptyMsg };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not load route.";
        if (!client.getHealth().circuitBreakerTripped) {
          setFailedRouteIds((prev) => new Set(prev).add(trip.id));
        }
        if (selectOnLoad) setStatusMessage(msg);
        return { route: null, error: msg };
      } finally {
        setLoadingRouteIds((prev) => {
          const next = new Set(prev);
          next.delete(trip.id);
          return next;
        });
      }
    },
    [client]
  );

  const handleBatchFetchRoutes = useCallback(async () => {
    const candidates = filteredTrips.filter((t) => !routesByIdRef.current.has(t.id)).slice(0, 5);
    if (candidates.length === 0) return;

    setIsBatchFetching(true);
    setStatusMessage(`Fetching BlaBlaCar routes for top ${candidates.length} rides...`);
    let lastError: string | null = null;
    try {
      for (const trip of candidates) {
        if (client.getHealth().circuitBreakerTripped) break;
        const { error } = await handleFetchRoute(trip, false);
        if (error) lastError = error;
      }
      setStatusMessage(lastError);
    } finally {
      setIsBatchFetching(false);
    }
  }, [filteredTrips, client, handleFetchRoute]);

  const handleScanCorridorRoutes = useCallback(async () => {
    const batch = corridorCandidates.slice(0, 8);
    if (batch.length === 0) return;

    setIsScanningCorridor(true);
    setStatusMessage(`Checking BlaBlaCar routes for ${batch.length} nearby / corridor rides...`);
    let fetchedCount = 0;
    let promotedCount = 0;
    let lastError: string | null = null;
    try {
      for (const trip of batch) {
        if (client.getHealth().circuitBreakerTripped) break;
        const { route, error } = await handleFetchRoute(trip, false);
        if (error) {
          lastError = error;
          continue;
        }
        if (route && originAnchor && destAnchor) {
          fetchedCount += 1;
          const match = evaluateCorridorMatch(
            originAnchor.coordinates,
            destAnchor.coordinates,
            route.decodedPath
          );
          const effPick = filters.useCorridorMatch
            ? Math.min(trip.pickupDistanceKm, match.forward ? match.pickupKm : trip.pickupDistanceKm)
            : trip.pickupDistanceKm;
          const effDrop = filters.useCorridorMatch
            ? Math.min(trip.dropoffDistanceKm, match.forward ? match.dropoffKm : trip.dropoffDistanceKm)
            : trip.dropoffDistanceKm;
          const passesPick = filters.maxPickupKm === null || effPick <= filters.maxPickupKm;
          const passesDrop = filters.maxDropoffKm === null || effDrop <= filters.maxDropoffKm;
          if (passesPick && passesDrop) {
            promotedCount += 1;
          }
        }
      }

      if (lastError && fetchedCount === 0) {
        setStatusMessage(`Route check failed: ${lastError}`);
      } else if (promotedCount > 0) {
        setStatusMessage(
          `Checked ${fetchedCount} route${fetchedCount === 1 ? "" : "s"}: added ${promotedCount} matching pass-through ride${promotedCount === 1 ? "" : "s"}!`
        );
      } else {
        const remaining = Math.max(0, corridorCandidates.length - batch.length);
        setStatusMessage(
          `Checked ${fetchedCount} route${fetchedCount === 1 ? "" : "s"}: none passed within ${formatRadiusLimit(filters.maxPickupKm)} pickup and ${formatRadiusLimit(filters.maxDropoffKm)} dropoff (${remaining} left${lastError ? ` · error: ${lastError}` : ""}).`
        );
      }
    } finally {
      setIsScanningCorridor(false);
    }
  }, [corridorCandidates, client, handleFetchRoute, originAnchor, destAnchor, filters]);

  const handleMapPickAnchor = useCallback(
    (target: "origin" | "destination", coords: Coordinates) => {
      const label = `Pinned (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`;
      if (target === "origin") {
        setCustomOrigin({ name: label, coordinates: coords });
      } else {
        setCustomDest({ name: label, coordinates: coords });
      }
      setPinMode("none");
    },
    []
  );

  const handleSelectSuggestion = useCallback(
    async (target: "origin" | "destination", suggestion: LocationSuggestion) => {
      const resolved = await onResolvePlace(suggestion);
      if (!resolved) {
        throw new Error("Could not resolve coordinates for that place.");
      }
      const anchor: LocationAnchor = {
        name: suggestion.mainText || resolved.name,
        coordinates: resolved.coordinates,
        placeId: suggestion.id.startsWith("nom:") ? undefined : suggestion.id,
      };
      if (target === "origin") setCustomOrigin(anchor);
      else setCustomDest(anchor);
    },
    [onResolvePlace]
  );

  const handleOpenIncognito = useCallback(async () => {
    if (!onOpenIncognito) return;
    const res = await onOpenIncognito();
    if (!res.ok) {
      setStatusMessage(res.error ?? "Could not open Incognito window.");
    } else if (res.extensionEnabledInIncognito === false) {
      setStatusMessage(
        "Opened in Incognito. Enable 'Allow in Incognito' in chrome://extensions → BetterBlaCar so the filter panel loads inside it."
      );
    }
  }, [onOpenIncognito]);

  if (!state.isSearchPage) {
    return null;
  }

  if (!isOpen) {
    return (
      <button type="button" class="bbc-fab" onClick={() => onToggleOpen(true)}>
        <span>BetterBlaCar Filter &amp; Map</span>
      </button>
    );
  }

  const canFetchMoreRoutes = filteredTrips.some((t) => !routesById.has(t.id));
  const hasAddressFilter = Boolean(
    filters.departureAddressQuery.trim() || filters.arrivalAddressQuery.trim()
  );
  const pickupLimitText = formatRadiusLimit(filters.maxPickupKm);
  const dropoffLimitText = formatRadiusLimit(filters.maxDropoffKm);

  return (
    <div class="bbc-overlay">
      {/* Uncluttered Header */}
      <header class="bbc-header">
        <div class="bbc-brand">
          <div class="bbc-logo-dot">BB</div>
          <div style={{ minWidth: 0 }}>
            <div class="bbc-route-title">
              {originAnchor?.name ?? state.context?.fromLabel ?? "Origin"} →{" "}
              {destAnchor?.name ?? state.context?.toLabel ?? "Destination"}
            </div>
            <div class="bbc-route-sub">
              {state.context?.departureDate || "Upcoming"} ·{" "}
              {isLoadingAll || isLoadingFacet
                ? "Loading rides..."
                : `${filteredTrips.length} matched · ${totalSourceCount} total`}
            </div>
          </div>
        </div>

        <div class="bbc-header-actions">
          <DiagnosticsBar
            health={health}
            loadedCount={sourceTrips.length}
            totalAvailableCount={totalSourceCount}
            matchedCount={filteredTrips.length}
            routesCachedCount={routesById.size}
            inIncognito={inIncognito}
            onResetCircuitBreaker={() => client.resetCircuitBreaker()}
            onOpenIncognito={onOpenIncognito ? () => void handleOpenIncognito() : undefined}
          />
          {onOpenIncognito && !inIncognito && (
            <button
              type="button"
              class="bbc-btn bbc-btn-sm"
              title="Open this search in a Guest Incognito window (0% link to your signed-in account)"
              onClick={() => void handleOpenIncognito()}
            >
              🕶 Incognito
            </button>
          )}
          <button
            type="button"
            class="bbc-btn bbc-btn-sm"
            title="Reload all rides from BlaBlaCar"
            disabled={
              isLoadingAll ||
              isLoadingFacet ||
              (!state.context?.searchCoordinates &&
                !(state.context?.fromPlaceId && state.context?.toPlaceId))
            }
            onClick={handleRefresh}
          >
            {isLoadingAll || isLoadingFacet ? "..." : "↻"}
          </button>
          <button type="button" class="bbc-btn bbc-btn-sm" onClick={() => onToggleOpen(false)}>
            {backLabel}
          </button>
        </div>
      </header>

      {health.circuitBreakerTripped && (
        <div class="bbc-alert-bar">
          <span>{health.lastError ?? "Requests paused automatically."}</span>
          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
            {onShowNativeWebView && (
              <button
                type="button"
                class="bbc-btn bbc-btn-xs"
                onClick={onShowNativeWebView}
              >
                Open Page
              </button>
            )}
            <button
              type="button"
              class="bbc-btn bbc-btn-xs"
              onClick={() => client.resetCircuitBreaker()}
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {statusMessage && !health.circuitBreakerTripped && (
        <div class="bbc-status-bar">{statusMessage}</div>
      )}

      {/* Mobile View Switcher + Summary Strip */}
      <div class="bbc-mobile-tabs">
        <button
          type="button"
          class={`bbc-tab-btn ${mobileTab === "list" ? "active" : ""}`}
          onClick={() => setMobileTab("list")}
        >
          Rides ({filteredTrips.length})
        </button>
        <button
          type="button"
          class={`bbc-tab-btn ${mobileTab === "map" ? "active" : ""}`}
          onClick={() => setMobileTab("map")}
        >
          Map
        </button>
        <button
          type="button"
          class={`bbc-tab-btn ${mobileTab === "filters" ? "active" : ""}`}
          onClick={() => setMobileTab("filters")}
        >
          Filters
        </button>
      </div>
      <div class="bbc-mobile-summary">
        Pickup {pickupLimitText} · Dropoff {dropoffLimitText}
      </div>

      {/* Main Responsive Workspace */}
      <main class="bbc-main">
        <aside
          class={`bbc-pane bbc-filters-pane ${
            mobileTab !== "filters" ? "bbc-hidden-mobile" : ""
          }`}
        >
          <FilterSidebar
            filters={filters}
            originAnchor={originAnchor}
            destAnchor={destAnchor}
            hasCustomAnchors={Boolean(customOrigin || customDest)}
            pinMode={pinMode}
            isBatchFetchingRoutes={isBatchFetching}
            canFetchMoreRoutes={canFetchMoreRoutes}
            corridorCandidatesCount={corridorCandidates.length}
            isScanningCorridor={isScanningCorridor}
            isLoadingFacet={isLoadingFacet}
            departureAreas={departureAreas}
            arrivalAreas={arrivalAreas}
            routesCachedCount={routesById.size}
            onChangeFilters={setFilters}
            onTogglePinMode={(mode) => {
              setPinMode((prev) => {
                const next = prev === mode ? "none" : mode;
                if (next !== "none") {
                  setMobileTab("map");
                }
                return next;
              });
            }}
            onSearchSuggestions={onSearchPlaces}
            onSelectSuggestion={handleSelectSuggestion}
            onBatchFetchRoutes={() => void handleBatchFetchRoutes()}
            onScanCorridorRoutes={() => void handleScanCorridorRoutes()}
            onResetAnchors={() => {
              setCustomOrigin(null);
              setCustomDest(null);
              setPinMode("none");
            }}
          />
        </aside>

        <section
          class={`bbc-pane bbc-list-pane ${mobileTab !== "list" ? "bbc-hidden-mobile" : ""}`}
        >
          {!originAnchor || !destAnchor ? (
            <div class="bbc-empty">
              Waiting for BlaBlaCar search coordinates... Perform or reload a search on BlaBlaCar to
              initialize your pickup and dropoff pins.
            </div>
          ) : (
            <TripList
              trips={filteredTrips}
              selectedTripId={selectedTripId}
              scrollToSelectedToken={scrollToSelectedToken}
              isListVisible={mobileTab === "list"}
              routesById={routesById}
              loadingRouteIds={loadingRouteIds}
              corridorCandidates={corridorCandidates}
              pickupOnlyCount={pickupOnlyCount}
              dropoffOnlyCount={dropoffOnlyCount}
              isScanningCorridor={isScanningCorridor}
              isLoadingInitial={isLoadingAll && state.trips.length === 0}
              isLoadingFacet={isLoadingFacet}
              canFetchMoreRoutes={canFetchMoreRoutes}
              isBatchFetchingRoutes={isBatchFetching}
              hasAddressFilter={hasAddressFilter}
              onSelectTrip={(trip) => {
                onHaptic?.("tap");
                setSelectedTripId(trip.id);
              }}
              onFetchRoute={(trip) => {
                onHaptic?.("tap");
                void handleFetchRoute(trip);
              }}
              onOpenExternalUrl={onOpenExternalUrl}
              onScanCorridorRoutes={() => void handleScanCorridorRoutes()}
              onBatchFetchRoutes={() => void handleBatchFetchRoutes()}
              onWidenRadius={() =>
                setFilters((f) => ({ ...f, maxPickupKm: 12, maxDropoffKm: 12 }))
              }
              onShowAnyRadius={() =>
                setFilters((f) => ({ ...f, maxPickupKm: null, maxDropoffKm: null }))
              }
            />
          )}
        </section>

        <section class={`bbc-map-pane ${mobileTab !== "map" ? "bbc-hidden-mobile" : ""}`}>
          <RouteMap
            originAnchor={originAnchor}
            destAnchor={destAnchor}
            maxPickupKm={filters.maxPickupKm}
            maxDropoffKm={filters.maxDropoffKm}
            trips={filteredTrips}
            selectedTripId={selectedTripId}
            routesById={routesById}
            pinMode={pinMode}
            onSelectTrip={(trip) => {
              setSelectedTripId(trip.id);
              setScrollToSelectedToken((n) => n + 1);
              if (!failedRouteIds.has(trip.id)) {
                void handleFetchRoute(trip);
              }
            }}
            onMapPickAnchor={handleMapPickAnchor}
          />

          {selectedTrip && mobileTab === "map" && (
            <div class="bbc-mobile-map-card">
              <div class="bbc-mobile-map-head">
                <div class="bbc-mobile-map-times">
                  <span>
                    {selectedTrip.departure.time} → {selectedTrip.arrival.time}
                  </span>
                  {selectedTrip.durationLabel && (
                    <span class="bbc-mobile-map-dur">({selectedTrip.durationLabel})</span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                  <span style={{ fontWeight: 800, fontSize: "14px", color: "#0f172a" }}>
                    {selectedTrip.priceFormatted}
                  </span>
                  <button
                    type="button"
                    class="bbc-icon-close"
                    aria-label="Close ride details"
                    onClick={() => setSelectedTripId(null)}
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div class="bbc-endpoints" style={{ gap: "3px" }}>
                <div class="bbc-ep-row">
                  <span class="bbc-ep-name">
                    ● {selectedTrip.departure.location}
                    {selectedTrip.departure.secondaryLocation
                      ? `, ${selectedTrip.departure.secondaryLocation}`
                      : ""}
                  </span>
                  <span class="bbc-dist-badge bbc-dist-origin">
                    {formatDistanceKm(selectedTrip.effectivePickupKm)}
                  </span>
                </div>
                {selectedTrip.pickupAddress &&
                  selectedTrip.pickupAddress.toLowerCase() !==
                    selectedTrip.departure.location.toLowerCase() && (
                    <div class="bbc-loaded-address" title={selectedTrip.pickupAddress}>
                      📍 {selectedTrip.pickupAddress}
                    </div>
                  )}

                <div class="bbc-ep-row">
                  <span class="bbc-ep-name">
                    ■ {selectedTrip.arrival.location}
                    {selectedTrip.arrival.secondaryLocation
                      ? `, ${selectedTrip.arrival.secondaryLocation}`
                      : ""}
                  </span>
                  <span class="bbc-dist-badge bbc-dist-dest">
                    {formatDistanceKm(selectedTrip.effectiveDropoffKm)}
                  </span>
                </div>
                {selectedTrip.dropoffAddress &&
                  selectedTrip.dropoffAddress.toLowerCase() !==
                    selectedTrip.arrival.location.toLowerCase() && (
                    <div class="bbc-loaded-address" title={selectedTrip.dropoffAddress}>
                      🏁 {selectedTrip.dropoffAddress}
                    </div>
                  )}
              </div>

              <div class="bbc-mobile-map-foot">
                <div class="bbc-mobile-map-driver">
                  <span>
                    {selectedTrip.driver.name}
                    {selectedTrip.driver.rating !== null
                      ? ` · ★ ${selectedTrip.driver.rating.toFixed(1)}`
                      : ""}
                    {selectedTrip.hasVerifiedDriver ? " ✓" : ""}
                  </span>
                  {loadingRouteIds.has(selectedTrip.id) ? (
                    <span class="bbc-mobile-map-route-tag">Loading route…</span>
                  ) : routesById.has(selectedTrip.id) ? (
                    <span class="bbc-mobile-map-route-tag is-ready">✓ Route</span>
                  ) : null}
                </div>
                <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                  <button
                    type="button"
                    class="bbc-btn bbc-btn-xs"
                    onClick={() => {
                      setScrollToSelectedToken((n) => n + 1);
                      setMobileTab("list");
                    }}
                  >
                    Details
                  </button>
                  <a
                    class="bbc-btn bbc-btn-xs bbc-btn-primary"
                    href={selectedTrip.tripUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={
                      onOpenExternalUrl
                        ? (e) => {
                            e.preventDefault();
                            onHaptic?.("tap");
                            onOpenExternalUrl(selectedTrip.tripUrl);
                          }
                        : undefined
                    }
                  >
                    Book ↗
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
