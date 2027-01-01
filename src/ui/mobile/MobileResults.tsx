import L from "leaflet";
import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { BlaBlaCarClient, buildServerFacetKey } from "../../core/adapters/blablacar-client";
import { reverseGeocodeNominatim } from "../../core/adapters/nominatim";
import {
  collectAreaOptions,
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
  RideDetails,
  RideRoute,
  ScoredTrip,
  SearchContext,
  ServerFacetState,
  SessionHealth,
  SortMode,
} from "../../core/types";
import type { AppControllerState } from "../components/App";
import {
  countActiveSheetFilters,
  createDefaultAndroidFilters,
  FilterSheet,
  formatTimeRangeLabel,
  type SheetMode,
} from "./FilterSheet";
import {
  IconAC,
  IconBack,
  IconCar,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCollapse,
  IconExpand,
  IconExternal,
  IconInstant,
  IconMax2,
  IconRoute,
  IconSettings,
  IconSliders,
  IconStar,
  IconTarget,
  IconVerified,
} from "./icons";
import { SettingsSheet } from "./SettingsSheet";
import type { AndroidAppSettings } from "../../platforms/shared/platform-bridge";

interface MobileResultsProps {
  client: BlaBlaCarClient;
  state: AppControllerState;
  settings: AndroidAppSettings;
  onSaveSettings: (next: AndroidAppSettings) => void;
  onBackToSearch: () => void;
  onOpenExternalUrl: (url: string) => void;
  onShowNativeWebView: () => void;
  onResetGuestSession?: () => void;
  onHaptic?: (kind: "tap" | "success") => void;
  onRegisterBackHandler: (handler: (() => boolean) | null) => void;
  onSyncTrips: (
    incoming: NormalizedTrip[],
    totalCount?: number,
    resolvedCoords?: { departure: Coordinates; arrival: Coordinates }
  ) => void;
  onSearchPlaces: (query: string) => Promise<LocationSuggestion[]>;
  onResolvePlace: (
    suggestion: LocationSuggestion
  ) => Promise<{ name: string; coordinates: Coordinates } | null>;
}

interface CachedFacetDataset {
  trips: NormalizedTrip[];
  totalCount: number;
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "D";
  return clean.slice(0, 1).toUpperCase();
}

function RideFeatureBadges({
  trip,
  details,
  isSelected,
  isLoadingDetails,
  onCheckCar,
}: {
  trip: ScoredTrip;
  details: RideDetails | null | undefined;
  isSelected: boolean;
  isLoadingDetails: boolean;
  onCheckCar: () => void;
}) {
  const badges: Array<{
    key: string;
    className: string;
    label: string;
    title: string;
    icon: preact.ComponentChildren;
  }> = [];

  if (trip.hasVerifiedDriver) {
    badges.push({
      key: "verified",
      className: "is-verified",
      label: "Verified",
      title: "Verified driver",
      icon: <IconVerified size={11} />,
    });
  }
  if (trip.driver.superDriver) {
    badges.push({
      key: "super",
      className: "is-super",
      label: "Super",
      title: "Super driver",
      icon: <IconStar size={11} filled />,
    });
  }
  if (trip.hasAirConditioning) {
    badges.push({
      key: "ac",
      className: "is-ac",
      label: "AC",
      title: "Air conditioning",
      icon: <IconAC size={11} />,
    });
  }
  if (trip.hasMax2InBack) {
    badges.push({
      key: "max2",
      className: "is-max2",
      label: "Max 2",
      title: "Max 2 in the back",
      icon: <IconMax2 size={11} />,
    });
  }
  if (trip.hasInstantBooking) {
    badges.push({
      key: "instant",
      className: "is-instant",
      label: "Instant",
      title: "Instant booking",
      icon: <IconInstant size={11} />,
    });
  }
  if (details?.isElectric) {
    badges.push({
      key: "ev",
      className: "is-ev",
      label: "EV",
      title: "Electric vehicle",
      icon: <IconInstant size={11} />,
    });
  }

  const hasCarLabel = Boolean(details?.vehicle);
  const showCarMissing = details !== undefined && details !== null && !hasCarLabel && isSelected;
  const showCarButton = (details === undefined || details === null) && isSelected;
  const carRetryLabel = details === null ? "Retry car" : "Show car";

  if (badges.length === 0 && !hasCarLabel && !showCarMissing && !showCarButton) return null;

  return (
    <div class="te-feat-row" aria-label="Ride features">
      {badges.map((b) => (
        <span key={b.key} class={`te-feat ${b.className}`} title={b.title} aria-label={b.title}>
          {b.icon}
          <span>{b.label}</span>
        </span>
      ))}
      {hasCarLabel && (
        <span class="te-feat is-car" title={`Car: ${details!.vehicle}`} aria-label={`Car: ${details!.vehicle}`}>
          <IconCar size={11} />
          <span>{details!.vehicle}</span>
        </span>
      )}
      {showCarMissing && (
        <span class="te-feat is-car-empty" title="Driver did not list a car">
          <IconCar size={11} />
          <span>Car not listed</span>
        </span>
      )}
      {showCarButton && (
        <button
          type="button"
          class="te-car-btn"
          disabled={isLoadingDetails}
          onClick={(e) => {
            e.stopPropagation();
            onCheckCar();
          }}
        >
          {isLoadingDetails ? <span class="te-spinner te-spinner-sm" /> : <IconCar size={11} />}
          <span>{isLoadingDetails ? "Checking…" : carRetryLabel}</span>
        </button>
      )}
    </div>
  );
}

function shortDateLabel(iso: string | undefined): string {
  if (!iso) return "Upcoming";
  const d = new Date();
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
      dt.getDate()
    ).padStart(2, "0")}`;
  if (iso === fmt(d)) return "Today";
  const t = new Date(d);
  t.setDate(t.getDate() + 1);
  if (iso === fmt(t)) return "Tomorrow";
  return iso;
}

/**
 * Option C — Live Map Card + Feed (Transit Editorial Android UI).
 */
export function MobileResults({
  client,
  state,
  settings,
  onSaveSettings,
  onBackToSearch,
  onOpenExternalUrl,
  onShowNativeWebView,
  onResetGuestSession,
  onHaptic,
  onRegisterBackHandler,
  onSyncTrips,
  onSearchPlaces,
  onResolvePlace,
}: MobileResultsProps) {
  const [filters, setFilters] = useState<FilterState>(() => createDefaultAndroidFilters(settings));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customOrigin, setCustomOrigin] = useState<LocationAnchor | null>(null);
  const [customDest, setCustomDest] = useState<LocationAnchor | null>(null);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [routesById, setRoutesById] = useState<Map<string, RideRoute>>(() => new Map());
  const [detailsById, setDetailsById] = useState<Map<string, RideDetails | null>>(() => new Map());
  const [loadingDetailIds, setLoadingDetailIds] = useState<Set<string>>(() => new Set());
  const [failedRouteIds, setFailedRouteIds] = useState<Set<string>>(() => new Set());
  const [loadingRouteIds, setLoadingRouteIds] = useState<Set<string>>(() => new Set());
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [completedContexts, setCompletedContexts] = useState<Set<string>>(() => new Set());
  const [isLoadingFacet, setIsLoadingFacet] = useState(false);
  const [isBatchFetching, setIsBatchFetching] = useState(false);
  const [isScanningCorridor, setIsScanningCorridor] = useState(false);
  const [scanProgress, setScanProgress] = useState<{
    done: number;
    total: number;
    found: number;
  } | null>(null);
  const [health, setHealth] = useState<SessionHealth>(() => client.getHealth());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState<SheetMode>("none");
  const [routeSheetOpen, setRouteSheetOpen] = useState(false);
  const [confirmAllOpen, setConfirmAllOpen] = useState(false);
  const [pendingBatchTarget, setPendingBatchTarget] = useState<number | "all">("all");
  const [scanScope, setScanScope] = useState<"all" | "list" | "outside">("all");
  const [customBatchCount, setCustomBatchCount] = useState("");
  const [focusedTripId, setFocusedTripId] = useState<string | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [mapHeightPx, setMapHeightPx] = useState(176);
  const [isResizingMap, setIsResizingMap] = useState(false);
  const [pinMode, setPinMode] = useState<"none" | "origin" | "destination">("none");
  const [pinDraftCoords, setPinDraftCoords] = useState<Coordinates | null>(null);
  const [pinDraftLabel, setPinDraftLabel] = useState<string>("");
  const [pinResolving, setPinResolving] = useState(false);
  const [pinDragging, setPinDragging] = useState(false);
  const [facetCache, setFacetCache] = useState<Map<string, CachedFacetDataset>>(() => new Map());

  const routesByIdRef = useRef(routesById);
  routesByIdRef.current = routesById;
  const detailsByIdRef = useRef(detailsById);
  detailsByIdRef.current = detailsById;
  const failedRouteIdsRef = useRef(failedRouteIds);
  failedRouteIdsRef.current = failedRouteIds;
  const onHapticRef = useRef(onHaptic);
  onHapticRef.current = onHaptic;
  const mapExpandedRef = useRef(mapExpanded);
  mapExpandedRef.current = mapExpanded;
  const cardElsRef = useRef<Map<string, HTMLElement>>(new Map());
  const pendingScrollTripIdRef = useRef<string | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const pinReturnSheetRef = useRef<SheetMode>("none");
  const cancelScanRef = useRef(false);
  const dragStartRef = useRef<{ y: number; height: number } | null>(null);
  const reverseTimerRef = useRef<number | null>(null);
  const reverseSeqRef = useRef(0);
  const autoLoadedContextsRef = useRef<Set<string>>(new Set());
  const inFlightFacetKeysRef = useRef<Set<string>>(new Set());

  // Leaflet refs
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const hasFitBoundsRef = useRef(false);
  const pinModeRef = useRef(pinMode);
  pinModeRef.current = pinMode;

  useEffect(() => client.onHealthChange(setHealth), [client]);

  useEffect(() => {
    const handler = (): boolean => {
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (routeSheetOpen) {
        setConfirmAllOpen(false);
        setRouteSheetOpen(false);
        return true;
      }
      if (sheetMode !== "none") {
        setSheetMode("none");
        return true;
      }
      if (pinMode !== "none") {
        const returnTo = pinReturnSheetRef.current;
        pinReturnSheetRef.current = "none";
        setPinMode("none");
        setMapExpanded(false);
        if (returnTo !== "none") {
          setSheetMode(returnTo);
        }
        return true;
      }
      if (mapExpanded) {
        setMapExpanded(false);
        return true;
      }
      return false;
    };
    onRegisterBackHandler(handler);
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, settingsOpen, routeSheetOpen, sheetMode, pinMode, mapExpanded]);

  const contextKey = `${state.context?.fromPlaceId ?? state.context?.fromLabel ?? ""}|${state.context?.toPlaceId ?? state.context?.toLabel ?? ""}|${state.context?.departureDate ?? ""}|${state.context?.requestedSeats ?? 1}`;

  useEffect(() => {
    setCustomOrigin(null);
    setCustomDest(null);
    setSelectedTripId(null);
    setFailedRouteIds(new Set());
    setStatusMessage(null);
    setFacetCache(new Map());
    inFlightFacetKeysRef.current.clear();
    hasFitBoundsRef.current = false;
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
        throw new Error("Resolving search coordinates...");
      }
      const res = await client.fetchSearchMap(prepared.ctx);
      onSyncTrips(res.trips, res.totalCount, prepared.resolvedCoords);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : "Could not load rides.");
    } finally {
      setIsLoadingAll(false);
      setCompletedContexts((prev) => {
        if (prev.has(contextKey)) return prev;
        const next = new Set(prev);
        next.add(contextKey);
        return next;
      });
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
      try {
        const prepared = await resolveContextWithCoords();
        if (!prepared) throw new Error("Waiting for search coordinates...");
        const res = await client.fetchSearchMap(prepared.ctx, facets);
        setFacetCache((prev) => {
          const next = new Map(prev);
          next.set(fullKey, { trips: res.trips, totalCount: res.totalCount });
          return next;
        });
      } catch (err) {
        setStatusMessage(err instanceof Error ? err.message : "Could not update filtered rides.");
      } finally {
        inFlightFacetKeysRef.current.delete(fullKey);
        setIsLoadingFacet(false);
      }
    },
    [contextKey, facetCache, resolveContextWithCoords, client]
  );

  useEffect(() => {
    if (!state.context || activeFacetKey !== "") return;
    const hasCoordsOrIds = Boolean(
      state.context.searchCoordinates || (state.context.fromPlaceId && state.context.toPlaceId)
    );
    if (!hasCoordsOrIds || isLoadingAll || client.getHealth().circuitBreakerTripped) return;
    const alreadyLoaded =
      state.trips.some((t) => t.fromSource === "map") ||
      (state.totalAvailableCount !== null && state.trips.length >= state.totalAvailableCount);
    if (alreadyLoaded || autoLoadedContextsRef.current.has(contextKey)) return;
    autoLoadedContextsRef.current.add(contextKey);
    void loadUnfilteredMapRides();
  }, [
    state.context,
    state.trips,
    state.totalAvailableCount,
    activeFacetKey,
    contextKey,
    isLoadingAll,
    client,
    loadUnfilteredMapRides,
  ]);

  useEffect(() => {
    if (!state.context || activeFacetKey === "") return;
    if (client.getHealth().circuitBreakerTripped) return;
    void loadFacetedMapRides(activeFacetKey, filters.serverFacets);
  }, [state.context, activeFacetKey, filters.serverFacets, client, loadFacetedMapRides]);

  const activeFacetEntry = activeFacetKey
    ? facetCache.get(`${contextKey}::${activeFacetKey}`)
    : undefined;
  const sourceTrips =
    activeFacetKey === ""
      ? state.trips
      : activeFacetEntry
        ? activeFacetEntry.trips
        : isLoadingFacet
          ? []
          : state.trips;
  const initialLoadPending =
    Boolean(state.context) &&
    activeFacetKey === "" &&
    state.trips.length === 0 &&
    !health.circuitBreakerTripped &&
    !statusMessage &&
    (isLoadingAll || !completedContexts.has(contextKey));
  const showFeedSkeleton = initialLoadPending || (isLoadingFacet && sourceTrips.length === 0);
  const isFeedUpdating = isLoadingAll || isLoadingFacet;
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
    let p = 0;
    let d = 0;
    for (const t of scoredTrips) {
      if (filters.maxPickupKm === null || t.effectivePickupKm <= filters.maxPickupKm) p++;
      if (filters.maxDropoffKm === null || t.effectiveDropoffKm <= filters.maxDropoffKm) d++;
    }
    return { pickupOnlyCount: p, dropoffOnlyCount: d };
  }, [scoredTrips, filters.maxPickupKm, filters.maxDropoffKm]);

  const checkedRouteIds = useMemo(() => {
    const m = new Set(routesById.keys());
    for (const id of failedRouteIds) m.add(id);
    return m;
  }, [routesById, failedRouteIds]);

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];
    if (filters.maxPrice !== null) labels.push(`≤ ₹${filters.maxPrice}`);
    const tl = formatTimeRangeLabel(filters);
    if (tl) labels.push(tl);
    if (filters.acOnly) labels.push("AC");
    if (filters.max2BackOnly) labels.push("Max 2");
    if (filters.instantBookingOnly) labels.push("Instant");
    if (filters.verifiedOnly) labels.push("Verified");
    if (filters.selectedDepartureAreas.length > 0) {
      labels.push(`${filters.selectedDepartureAreas.length} pickup area`);
    }
    if (filters.selectedArrivalAreas.length > 0) {
      labels.push(`${filters.selectedArrivalAreas.length} dropoff area`);
    }
    if (filters.departureAddressQuery.trim() || filters.arrivalAddressQuery.trim()) {
      labels.push("Address text");
    }
    return labels;
  }, [filters]);

  const filteredCorridorCandidates = useMemo(() => {
    if (!originAnchor || !destAnchor) return [];
    return getCorridorCandidates(
      scoredTrips,
      filters,
      checkedRouteIds,
      originAnchor.coordinates,
      destAnchor.coordinates
    );
  }, [scoredTrips, filters, checkedRouteIds, originAnchor, destAnchor]);

  const allCorridorCandidates = useMemo(() => {
    if (!originAnchor || !destAnchor || activeFilterLabels.length === 0) {
      return filteredCorridorCandidates;
    }
    return getCorridorCandidates(
      scoredTrips,
      filters,
      checkedRouteIds,
      originAnchor.coordinates,
      destAnchor.coordinates,
      { ignoreMetadataFilters: true }
    );
  }, [
    scoredTrips,
    filters,
    checkedRouteIds,
    originAnchor,
    destAnchor,
    activeFilterLabels.length,
    filteredCorridorCandidates,
  ]);

  const uncheckedFilteredTrips = useMemo(
    () => filteredTrips.filter((t) => !checkedRouteIds.has(t.id)),
    [filteredTrips, checkedRouteIds]
  );

  const allUncheckedTrips = useMemo(() => {
    const ordered: ScoredTrip[] = [];
    const seen = new Set<string>();
    for (const t of allCorridorCandidates) {
      if (!checkedRouteIds.has(t.id) && !seen.has(t.id)) {
        seen.add(t.id);
        ordered.push(t);
      }
    }
    const rest = scoredTrips
      .filter((t) => !checkedRouteIds.has(t.id) && !seen.has(t.id))
      .sort((a, b) => a.combinedScoreKm - b.combinedScoreKm);
    for (const t of rest) ordered.push(t);
    return ordered;
  }, [allCorridorCandidates, scoredTrips, checkedRouteIds]);

  const uncheckedOutsideTrips = useMemo(() => {
    const inListIds = new Set(filteredTrips.map((t) => t.id));
    return allUncheckedTrips.filter((t) => !inListIds.has(t.id));
  }, [allUncheckedTrips, filteredTrips]);

  const corridorCandidates =
    scanScope === "list"
      ? uncheckedFilteredTrips
      : scanScope === "outside"
        ? uncheckedOutsideTrips
        : allUncheckedTrips;

  const scrollAndPulseCard = useCallback((tripId: string) => {
    window.requestAnimationFrame(() => {
      const el = cardElsRef.current.get(tripId);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setFocusedTripId(tripId);
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = window.setTimeout(() => {
        setFocusedTripId((cur) => (cur === tripId ? null : cur));
        focusTimerRef.current = null;
      }, 1200);
    });
  }, []);

  const focusRideFromMap = useCallback(
    (tripId: string) => {
      setSelectedTripId(tripId);
      pendingScrollTripIdRef.current = tripId;
      if (!mapExpandedRef.current) {
        pendingScrollTripIdRef.current = null;
        scrollAndPulseCard(tripId);
      }
    },
    [scrollAndPulseCard]
  );

  useEffect(() => {
    if (!mapExpanded && pendingScrollTripIdRef.current) {
      const id = pendingScrollTripIdRef.current;
      pendingScrollTripIdRef.current = null;
      scrollAndPulseCard(id);
    }
  }, [mapExpanded, scrollAndPulseCard]);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
    };
  }, []);

  const exitPinPicker = useCallback(() => {
    const returnTo = pinReturnSheetRef.current;
    pinReturnSheetRef.current = "none";
    setPinMode("none");
    setMapExpanded(false);
    if (returnTo !== "none") {
      setSheetMode(returnTo);
    }
  }, []);

  const selectedTrip = useMemo(
    () => filteredTrips.find((t) => t.id === selectedTripId) ?? null,
    [filteredTrips, selectedTripId]
  );

  const handleFetchDetails = useCallback(
    async (trip: ScoredTrip) => {
      if (detailsByIdRef.current.get(trip.id)) return;
      onHapticRef.current?.("tap");
      setLoadingDetailIds((prev) => new Set(prev).add(trip.id));
      try {
        const details = await client.getRideDetails(trip, state.context ?? undefined);
        setDetailsById((prev) => {
          const next = new Map(prev);
          next.set(trip.id, details);
          return next;
        });
        if (!details) {
          setStatusMessage("Car info unavailable in this ride's response.");
        } else if (details.vehicle) {
          onHapticRef.current?.("success");
        }
      } catch (err) {
        setStatusMessage(err instanceof Error ? err.message : "Could not load car details.");
        if (!client.getHealth().circuitBreakerTripped) {
          setDetailsById((prev) => {
            const next = new Map(prev);
            next.set(trip.id, null);
            return next;
          });
        }
      } finally {
        setLoadingDetailIds((prev) => {
          const next = new Set(prev);
          next.delete(trip.id);
          return next;
        });
      }
    },
    [client, state.context]
  );

  const handleFetchRoute = useCallback(
    async (
      trip: ScoredTrip,
      selectOnLoad = true,
      deferStateUpdate = false
    ): Promise<{ route: RideRoute | null; error: string | null }> => {
      if (selectOnLoad) setSelectedTripId(trip.id);
      const existing = routesByIdRef.current.get(trip.id);
      if (existing) return { route: existing, error: null };

      if (!deferStateUpdate) {
        setLoadingRouteIds((prev) => new Set(prev).add(trip.id));
      }
      try {
        const route = await client.getRideRoute(trip.id);
        if (route && route.decodedPath.length > 0) {
          if (!deferStateUpdate) {
            setRoutesById((prev) => {
              const next = new Map(prev);
              next.set(trip.id, route);
              return next;
            });
            onHapticRef.current?.("success");
          }
          return { route, error: null };
        }
        if (!deferStateUpdate) {
          setFailedRouteIds((prev) => new Set(prev).add(trip.id));
        }
        return { route: null, error: "No route geometry available." };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not load route.";
        if (!deferStateUpdate && !client.getHealth().circuitBreakerTripped) {
          setFailedRouteIds((prev) => new Set(prev).add(trip.id));
        }
        if (selectOnLoad) setStatusMessage(msg);
        return { route: null, error: msg };
      } finally {
        if (!deferStateUpdate) {
          setLoadingRouteIds((prev) => {
            const next = new Set(prev);
            next.delete(trip.id);
            return next;
          });
        }
      }
    },
    [client]
  );

  const handleBatchFetchRoutes = useCallback(async () => {
    const batch = filteredTrips.filter((t) => !routesByIdRef.current.has(t.id)).slice(0, 5);
    if (batch.length === 0) return;
    setIsBatchFetching(true);
    setStatusMessage(`Loading addresses for top ${batch.length} rides...`);
    const fetchedRoutes = new Map<string, RideRoute>();
    const failedIds = new Set<string>();
    try {
      for (const trip of batch) {
        if (client.getHealth().circuitBreakerTripped) break;
        const { route } = await handleFetchRoute(trip, false, true);
        if (route) fetchedRoutes.set(trip.id, route);
        else if (!client.getHealth().circuitBreakerTripped) failedIds.add(trip.id);
      }
      if (fetchedRoutes.size > 0) {
        setRoutesById((prev) => {
          const next = new Map(prev);
          for (const [id, r] of fetchedRoutes) next.set(id, r);
          return next;
        });
      }
      if (failedIds.size > 0) {
        setFailedRouteIds((prev) => {
          const next = new Set(prev);
          for (const id of failedIds) next.add(id);
          return next;
        });
      }
      setStatusMessage(null);
    } finally {
      setIsBatchFetching(false);
    }
  }, [filteredTrips, client, handleFetchRoute]);

  const handleScanCorridorRoutes = useCallback(
    async (requestedCount: number | "all") => {
      const batch =
        requestedCount === "all"
          ? corridorCandidates.slice()
          : corridorCandidates.slice(0, requestedCount);
      if (batch.length === 0) return;
      cancelScanRef.current = false;
      setConfirmAllOpen(false);
      setRouteSheetOpen(false);
      setIsScanningCorridor(true);
      setScanProgress({ done: 0, total: batch.length, found: 0 });
      setStatusMessage(null);
      const bufferedRoutes = new Map<string, RideRoute>();
      const bufferedFailed = new Set<string>();
      let fetched = 0;
      let promoted = 0;
      try {
        for (const trip of batch) {
          if (cancelScanRef.current || client.getHealth().circuitBreakerTripped) break;
          const { route } = await handleFetchRoute(trip, false, true);
          fetched++;
          if (route && originAnchor && destAnchor) {
            bufferedRoutes.set(trip.id, route);
            const m = evaluateCorridorMatch(
              originAnchor.coordinates,
              destAnchor.coordinates,
              route.decodedPath
            );
            const effPick = filters.useCorridorMatch
              ? Math.min(trip.pickupDistanceKm, m.forward ? m.pickupKm : trip.pickupDistanceKm)
              : trip.pickupDistanceKm;
            const effDrop = filters.useCorridorMatch
              ? Math.min(trip.dropoffDistanceKm, m.forward ? m.dropoffKm : trip.dropoffDistanceKm)
              : trip.dropoffDistanceKm;
            if (
              (filters.maxPickupKm === null || effPick <= filters.maxPickupKm) &&
              (filters.maxDropoffKm === null || effDrop <= filters.maxDropoffKm)
            ) {
              promoted++;
            }
          } else if (!client.getHealth().circuitBreakerTripped) {
            bufferedFailed.add(trip.id);
          }
          setScanProgress({ done: fetched, total: batch.length, found: promoted });
        }

        // Flush once at the end so the map never flashes/redraws during the batch scan.
        if (bufferedRoutes.size > 0) {
          setRoutesById((prev) => {
            const next = new Map(prev);
            for (const [id, r] of bufferedRoutes) next.set(id, r);
            return next;
          });
        }
        if (bufferedFailed.size > 0) {
          setFailedRouteIds((prev) => {
            const next = new Set(prev);
            for (const id of bufferedFailed) next.add(id);
            return next;
          });
        }

        const stoppedNote = cancelScanRef.current ? " (stopped)" : "";
        setStatusMessage(
          promoted > 0
            ? `Checked ${fetched}/${batch.length}${stoppedNote} — added ${promoted} matching on-route ride${promoted === 1 ? "" : "s"}.`
            : `Checked ${fetched}/${batch.length}${stoppedNote} — none passed both limits.`
        );
      } finally {
        cancelScanRef.current = false;
        setScanProgress(null);
        setIsScanningCorridor(false);
      }
    },
    [corridorCandidates, client, handleFetchRoute, originAnchor, destAnchor, filters]
  );

  const handleMapResizeStart = (e: PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    dragStartRef.current = { y: e.clientY, height: mapHeightPx };
    setIsResizingMap(true);
  };

  const handleMapResizeMove = (e: PointerEvent) => {
    if (!dragStartRef.current) return;
    const maxH = Math.round((window.innerHeight || 800) * 0.6);
    const next = Math.max(108, Math.min(maxH, dragStartRef.current.height + (e.clientY - dragStartRef.current.y)));
    setMapHeightPx(next);
  };

  const handleMapResizeEnd = () => {
    dragStartRef.current = null;
    setIsResizingMap(false);
  };

  const handleSelectSuggestion = useCallback(
    async (target: "origin" | "destination", s: LocationSuggestion) => {
      const resolved = await onResolvePlace(s);
      if (!resolved) return;
      const anchor: LocationAnchor = {
        name: s.mainText || resolved.name,
        coordinates: resolved.coordinates,
        placeId: s.id.startsWith("nom:") ? undefined : s.id,
      };
      if (target === "origin") setCustomOrigin(anchor);
      else setCustomDest(anchor);
      hasFitBoundsRef.current = false;
    },
    [onResolvePlace]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;
    const map = L.map(el, {
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true,
      renderer: L.canvas({ padding: 0.5, tolerance: 12 }),
    }).setView([18.85, 73.4], 9);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on("click", (evt: L.LeafletMouseEvent) => {
      if (pinModeRef.current !== "none") {
        map.panTo(evt.latlng, { animate: true });
      }
    });

    map.on("dragstart", () => {
      if (pinModeRef.current !== "none") {
        setPinDragging(true);
      }
    });

    map.on("dragend", () => {
      setPinDragging(false);
    });

    map.on("moveend", () => {
      if (pinModeRef.current !== "none") {
        const c = map.getCenter();
        setPinDraftCoords({ latitude: c.lat, longitude: c.lng });
      }
    });

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      hasFitBoundsRef.current = false;
    };
  }, []);

  const originLat = originAnchor?.coordinates.latitude ?? null;
  const originLng = originAnchor?.coordinates.longitude ?? null;
  const destLat = destAnchor?.coordinates.latitude ?? null;
  const destLng = destAnchor?.coordinates.longitude ?? null;
  const originAnchorRef = useRef(originAnchor);
  originAnchorRef.current = originAnchor;
  const destAnchorRef = useRef(destAnchor);
  destAnchorRef.current = destAnchor;

  // Refit map smoothly when expanding/collapsing — and zoom onto target stop when picking a pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const id = window.setTimeout(() => {
      map.invalidateSize();
      if (pinMode !== "none") {
        const targetAnchor = pinMode === "origin" ? originAnchorRef.current : destAnchorRef.current;
        if (targetAnchor) {
          map.setView(
            [targetAnchor.coordinates.latitude, targetAnchor.coordinates.longitude],
            Math.max(map.getZoom(), 13),
            { animate: false }
          );
          setPinDraftCoords(targetAnchor.coordinates);
          setPinDraftLabel(targetAnchor.name);
        } else {
          const c = map.getCenter();
          setPinDraftCoords({ latitude: c.lat, longitude: c.lng });
          setPinDraftLabel("");
        }
        return;
      }
      if (originLat !== null && originLng !== null && destLat !== null && destLng !== null) {
        map.fitBounds(
          L.latLngBounds([
            [originLat, originLng],
            [destLat, destLng],
          ]),
          { padding: mapExpanded ? [44, 44] : [26, 26], maxZoom: 12 }
        );
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [mapExpanded, pinMode, originLat, originLng, destLat, destLng]);

  // Debounced reverse geocoding for the floating center pin
  useEffect(() => {
    if (pinMode === "none" || !pinDraftCoords) return;
    if (reverseTimerRef.current !== null) {
      window.clearTimeout(reverseTimerRef.current);
    }
    const seq = ++reverseSeqRef.current;
    setPinResolving(true);
    reverseTimerRef.current = window.setTimeout(() => {
      void reverseGeocodeNominatim(pinDraftCoords)
        .then((label) => {
          if (seq !== reverseSeqRef.current) return;
          if (label) setPinDraftLabel(label);
        })
        .catch(() => {
          // Keep coordinates fallback silently if offline
        })
        .finally(() => {
          if (seq === reverseSeqRef.current) setPinResolving(false);
        });
    }, 450);
    return () => {
      if (reverseTimerRef.current !== null) {
        window.clearTimeout(reverseTimerRef.current);
      }
    };
  }, [pinMode, pinDraftCoords?.latitude, pinDraftCoords?.longitude]);

  const selectedRoute = selectedTripId ? routesById.get(selectedTripId) : undefined;

  // Draw pins, radius circles, and coral route strictly for the selected ride (no bulk redraw flicker)
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    const pts: L.LatLngExpression[] = [];

    if (originAnchor) {
      const c: L.LatLngExpression = [
        originAnchor.coordinates.latitude,
        originAnchor.coordinates.longitude,
      ];
      pts.push(c);
      if (filters.maxPickupKm !== null) {
        L.circle(c, {
          radius: filters.maxPickupKm * 1000,
          color: "#0f7650",
          weight: 1.5,
          fillColor: "#0f7650",
          fillOpacity: 0.09,
          dashArray: "4 4",
        }).addTo(group);
      }
      L.circleMarker(c, {
        radius: 7,
        color: "#ffffff",
        weight: 2,
        fillColor: "#0f7650",
        fillOpacity: 1,
      }).addTo(group);
    }

    if (destAnchor) {
      const c: L.LatLngExpression = [
        destAnchor.coordinates.latitude,
        destAnchor.coordinates.longitude,
      ];
      pts.push(c);
      if (filters.maxDropoffKm !== null) {
        L.circle(c, {
          radius: filters.maxDropoffKm * 1000,
          color: "#3346b0",
          weight: 1.5,
          fillColor: "#3346b0",
          fillOpacity: 0.09,
          dashArray: "4 4",
        }).addTo(group);
      }
      L.circleMarker(c, {
        radius: 7,
        color: "#ffffff",
        weight: 2,
        fillColor: "#3346b0",
        fillOpacity: 1,
      }).addTo(group);
    }

    const visible = filteredTrips.slice(0, 300);
    const ordered = visible
      .map((trip) => ({ trip, isSelected: trip.id === selectedTripId }))
      .sort((a, b) => Number(a.isSelected) - Number(b.isSelected));
    const hasSel = ordered.some((e) => e.isSelected);

    for (const { trip, isSelected } of ordered) {
      const dep: L.LatLngExpression = [
        trip.departure.coordinates.latitude,
        trip.departure.coordinates.longitude,
      ];
      const arr: L.LatLngExpression = [
        trip.arrival.coordinates.latitude,
        trip.arrival.coordinates.longitude,
      ];
      if (isSelected) {
        if (selectedRoute && selectedRoute.decodedPath.length > 1) {
          const latLngs: L.LatLngExpression[] = selectedRoute.decodedPath.map((p) => [
            p.latitude,
            p.longitude,
          ]);
          L.polyline(latLngs, { color: "#ffffff", weight: 7.5, opacity: 0.95 }).addTo(group);
          const line = L.polyline(latLngs, {
            color: "#d9482b",
            weight: 4,
            opacity: 1,
          })
            .on("click", () => {
              onHapticRef.current?.("tap");
              focusRideFromMap(trip.id);
            })
            .addTo(group);
          line.bringToFront();
        } else {
          L.polyline([dep, arr], {
            color: "#d9482b",
            weight: 2.5,
            dashArray: "6 6",
            opacity: 0.85,
          }).addTo(group);
        }
      }

      L.circleMarker(dep, {
        radius: isSelected ? 6.5 : 4,
        color: "#ffffff",
        weight: isSelected ? 2 : 1,
        fillColor: isSelected ? "#d9482b" : "#0f7650",
        fillOpacity: isSelected ? 1 : hasSel ? 0.45 : 0.72,
      })
        .on("click", () => {
          onHapticRef.current?.("tap");
          focusRideFromMap(trip.id);
          if (!failedRouteIdsRef.current.has(trip.id)) void handleFetchRoute(trip);
        })
        .addTo(group);

      L.circleMarker(arr, {
        radius: isSelected ? 6.5 : 4,
        color: "#ffffff",
        weight: isSelected ? 2 : 1,
        fillColor: isSelected ? "#d9482b" : "#3346b0",
        fillOpacity: isSelected ? 1 : hasSel ? 0.45 : 0.72,
      })
        .on("click", () => {
          onHapticRef.current?.("tap");
          focusRideFromMap(trip.id);
          if (!failedRouteIdsRef.current.has(trip.id)) void handleFetchRoute(trip);
        })
        .addTo(group);
    }

    if (!hasFitBoundsRef.current && pts.length >= 2) {
      map.fitBounds(L.latLngBounds(pts), { padding: [26, 26], maxZoom: 12 });
      hasFitBoundsRef.current = true;
    }
  }, [
    originLat,
    originLng,
    destLat,
    destLng,
    filters.maxPickupKm,
    filters.maxDropoffKm,
    filteredTrips,
    selectedTripId,
    selectedRoute,
    handleFetchRoute,
    focusRideFromMap,
  ]);

  const radiusActive = filters.maxPickupKm !== null || filters.maxDropoffKm !== null;
  const radiusLabel =
    filters.maxPickupKm === null && filters.maxDropoffKm === null
      ? "Any km"
      : filters.maxPickupKm === filters.maxDropoffKm
        ? formatRadiusLimit(filters.maxPickupKm)
        : `${formatRadiusLimit(filters.maxPickupKm)} / ${formatRadiusLimit(filters.maxDropoffKm)}`;

  const priceLabel = filters.maxPrice !== null ? `≤ ₹${filters.maxPrice}` : "Price";
  const timeLabel = formatTimeRangeLabel(filters) ?? "Time";
  const extraCount = countActiveSheetFilters(filters);
  const canFetchMoreRoutes = filteredTrips.some((t) => !routesById.has(t.id));

  const handleFitBounds = () => {
    if (!mapRef.current || !originAnchor || !destAnchor) return;
    mapRef.current.fitBounds(
      L.latLngBounds([
        [originAnchor.coordinates.latitude, originAnchor.coordinates.longitude],
        [destAnchor.coordinates.latitude, destAnchor.coordinates.longitude],
      ]),
      { padding: [44, 44], maxZoom: 12 }
    );
  };

  return (
    <div class="te-shell">
      <header class="te-results-hero">
        {/* Compact Route Pill */}
        <div class="te-search-pill">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
            <button
              type="button"
              class="te-pill-back"
              aria-label="Back to search"
              onClick={onBackToSearch}
            >
              <IconBack size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <div class="te-pill-route">
                {originAnchor?.name ?? state.context?.fromLabel ?? "Origin"} →{" "}
                {destAnchor?.name ?? state.context?.toLabel ?? "Destination"}
              </div>
              <div class="te-pill-meta">
                {shortDateLabel(state.context?.departureDate)} ·{" "}
                {state.context?.requestedSeats ?? 1} seat
                {(state.context?.requestedSeats ?? 1) === 1 ? "" : "s"} ·{" "}
                {isFeedUpdating ? "Loading…" : `${totalSourceCount} rides`}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
            {health.circuitBreakerTripped && (
              <button
                type="button"
                class="te-guest-pill is-danger"
                onClick={() => setSheetMode("session")}
              >
                <i class="te-dot" style={{ background: "var(--te-danger)" }} />
                Paused
              </button>
            )}
            <button
              type="button"
              class="te-icon-btn"
              title="Settings"
              aria-label="Settings"
              onClick={() => setSettingsOpen(true)}
            >
              <IconSettings size={16} />
            </button>
          </div>
        </div>

        {/* Option C: Adjustable Rounded Live Hero Map Card (Expands Fullscreen on Tap) */}
        <div
          class={`te-map-card ${mapExpanded ? "is-expanded" : ""}`}
          style={mapExpanded ? undefined : { height: `${mapHeightPx}px` }}
        >
          <div ref={mapElRef} class="te-map-canvas" />

          {!mapExpanded && isFeedUpdating && (
            <div class="te-map-loading-pill" role="status" aria-live="polite">
              <span class="te-spinner te-spinner-sm" style={{ color: "var(--te-route)" }} />
              <span>{isLoadingFacet ? "Updating map…" : "Loading rides…"}</span>
            </div>
          )}

          {!mapExpanded ? (
            <>
              <button
                type="button"
                class="te-map-fab-fit"
                aria-label="Fit pickup and dropoff on map"
                onClick={() => {
                  onHaptic?.("tap");
                  handleFitBounds();
                }}
              >
                <IconTarget size={12} />
                <span>Fit</span>
              </button>
              <button
                type="button"
                class="te-map-fab"
                onClick={() => {
                  onHaptic?.("tap");
                  setMapExpanded(true);
                }}
              >
                <span>Expand Map</span>
                <IconExpand size={12} />
              </button>
            </>
          ) : (
            <>
              <div class="te-map-top-bar">
                {pinMode !== "none" ? (
                  <>
                    <button
                      type="button"
                      class="te-map-float-btn"
                      onClick={exitPinPicker}
                    >
                      <IconClose size={14} />
                      <span>Cancel</span>
                    </button>
                    <span class={`te-pin-mode-pill ${pinMode === "origin" ? "pick" : "drop"}`}>
                      <i class="te-dot" style={{ background: "#fff" }} />
                      {pinMode === "origin" ? "Setting pickup" : "Setting dropoff"}
                    </span>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      class="te-map-float-btn dark"
                      onClick={() => {
                        setPinMode("none");
                        setMapExpanded(false);
                      }}
                    >
                      <IconCollapse size={14} />
                      <span>List</span>
                    </button>
                    <button type="button" class="te-map-float-btn" onClick={handleFitBounds}>
                      <IconTarget size={14} />
                      <span>Fit</span>
                    </button>
                  </>
                )}
              </div>

              {pinMode !== "none" && (
                <>
                  <div class={`te-center-pin ${pinDragging ? "dragging" : ""}`} aria-hidden="true">
                    <div class={`te-center-pin-head ${pinMode === "origin" ? "pick" : "drop"}`}>
                      <div class="te-center-pin-core" />
                    </div>
                    <div class="te-center-pin-shadow" />
                  </div>

                  <div class="te-pin-confirm-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                      <div style={{ minWidth: 0 }}>
                        <div class={`te-pin-confirm-tag ${pinMode === "origin" ? "pick" : "drop"}`}>
                          <i
                            class="te-dot"
                            style={{
                              background:
                                pinMode === "origin" ? "var(--te-pickup)" : "var(--te-dropoff)",
                            }}
                          />
                          {pinMode === "origin" ? "New pickup point" : "New dropoff point"}
                        </div>
                        <div class="te-pin-confirm-place">
                          {pinDraftLabel ? (
                            pinDraftLabel
                          ) : pinResolving ? (
                            <span class="te-inline-loader">
                              <span
                                class="te-spinner te-spinner-sm"
                                style={{
                                  color:
                                    pinMode === "origin"
                                      ? "var(--te-pickup)"
                                      : "var(--te-dropoff)",
                                }}
                              />
                              <span>Finding location…</span>
                            </span>
                          ) : (
                            "Drag map to place pin"
                          )}
                        </div>
                        {pinDraftCoords && (
                          <div class="te-pin-confirm-coords te-inline-loader">
                            {pinResolving && (
                              <span
                                class="te-spinner te-spinner-sm"
                                style={{
                                  color:
                                    pinMode === "origin"
                                      ? "var(--te-pickup)"
                                      : "var(--te-dropoff)",
                                }}
                              />
                            )}
                            <span>
                              {pinResolving ? "Updating address · " : ""}
                              {pinDraftCoords.latitude.toFixed(4)},{" "}
                              {pinDraftCoords.longitude.toFixed(4)}
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        class="te-icon-btn"
                        aria-label="Recenter on current pin"
                        onClick={() => {
                          const anchor = pinMode === "origin" ? originAnchor : destAnchor;
                          if (anchor && mapRef.current) {
                            mapRef.current.panTo([
                              anchor.coordinates.latitude,
                              anchor.coordinates.longitude,
                            ]);
                          }
                        }}
                      >
                        <IconTarget size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      class={`te-pin-confirm-btn ${pinMode === "origin" ? "pick" : "drop"}`}
                      disabled={!pinDraftCoords}
                      onClick={() => {
                        if (!pinDraftCoords) return;
                        const label =
                          pinDraftLabel.trim() ||
                          `Pinned (${pinDraftCoords.latitude.toFixed(3)}, ${pinDraftCoords.longitude.toFixed(3)})`;
                        if (pinMode === "origin") {
                          setCustomOrigin({ name: label, coordinates: pinDraftCoords });
                        } else {
                          setCustomDest({ name: label, coordinates: pinDraftCoords });
                        }
                        onHapticRef.current?.("success");
                        hasFitBoundsRef.current = false;
                        exitPinPicker();
                      }}
                    >
                      {pinMode === "origin" ? "Set pickup here" : "Set dropoff here"}
                    </button>
                  </div>
                </>
              )}

              {pinMode === "none" && selectedTrip && (
                <div class="te-map-detail-card">
                  <div class="te-ride-top">
                    <div class="te-ride-times">
                      <span class="te-time-big">{selectedTrip.departure.time}</span>
                      <span class="te-time-dur">{selectedTrip.durationLabel || "trip"} →</span>
                      <span class="te-time-big">{selectedTrip.arrival.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span class="te-price">{selectedTrip.priceFormatted}</span>
                      <button
                        type="button"
                        class="te-icon-btn"
                        style={{ width: "28px", height: "28px" }}
                        aria-label="Dismiss ride details"
                        onClick={() => setSelectedTripId(null)}
                      >
                        <IconClose size={13} />
                      </button>
                    </div>
                  </div>
                  <div class="te-timeline">
                    <span class="te-stop-glyph pick" />
                    <span class="te-tl-name">
                      {selectedTrip.departure.location}
                      {selectedTrip.pickupAddress &&
                        selectedTrip.pickupAddress.toLowerCase() !==
                          selectedTrip.departure.location.toLowerCase() && (
                          <span class="te-tl-addr"> · {selectedTrip.pickupAddress}</span>
                        )}
                    </span>
                    <span class="te-dist pick">
                      {formatDistanceKm(selectedTrip.effectivePickupKm)}
                    </span>

                    <span class="te-stop-glyph drop" />
                    <span class="te-tl-name">
                      {selectedTrip.arrival.location}
                      {selectedTrip.dropoffAddress &&
                        selectedTrip.dropoffAddress.toLowerCase() !==
                          selectedTrip.arrival.location.toLowerCase() && (
                          <span class="te-tl-addr"> · {selectedTrip.dropoffAddress}</span>
                        )}
                    </span>
                    <span class="te-dist drop">
                      {formatDistanceKm(selectedTrip.effectiveDropoffKm)}
                    </span>
                  </div>
                  <RideFeatureBadges
                    trip={selectedTrip}
                    details={detailsById.get(selectedTrip.id)}
                    isSelected={true}
                    isLoadingDetails={loadingDetailIds.has(selectedTrip.id)}
                    onCheckCar={() => void handleFetchDetails(selectedTrip)}
                  />
                  {detailsById.get(selectedTrip.id)?.driverMessage && (
                    <div class="te-car-note">{detailsById.get(selectedTrip.id)!.driverMessage}</div>
                  )}
                  <div class="te-ride-foot">
                    <div class="te-driver">
                      <span class="te-avatar">{getInitials(selectedTrip.driver.name)}</span>
                      <span class="te-driver-name">{selectedTrip.driver.name}</span>
                      {selectedTrip.driver.rating !== null && (
                        <span class="te-driver-rating">
                          <IconStar size={11} filled />
                          {selectedTrip.driver.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <div class="te-ride-actions">
                      <button
                        type="button"
                        class={`te-btn-soft ${routesById.has(selectedTrip.id) ? "ready" : ""}`}
                        disabled={loadingRouteIds.has(selectedTrip.id)}
                        onClick={() => void handleFetchRoute(selectedTrip)}
                      >
                        {loadingRouteIds.has(selectedTrip.id) ? (
                          <span class="te-spinner te-spinner-sm" />
                        ) : routesById.has(selectedTrip.id) ? (
                          <IconCheck size={12} />
                        ) : (
                          <IconRoute size={12} />
                        )}
                        <span>Route</span>
                      </button>
                      <button
                        type="button"
                        class="te-btn-dark"
                        onClick={() => onOpenExternalUrl(selectedTrip.tripUrl)}
                      >
                        <span>Book</span>
                        <IconExternal size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Drag handle to resize the inline map card vertically (double-tap toggles compact/tall) */}
        <div
          class={`te-map-resize-handle ${isResizingMap ? "dragging" : ""}`}
          role="separator"
          aria-label="Drag to resize map height"
          onPointerDown={handleMapResizeStart}
          onPointerMove={handleMapResizeMove}
          onPointerUp={handleMapResizeEnd}
          onPointerCancel={handleMapResizeEnd}
          onDblClick={() => setMapHeightPx((h) => (h < 250 ? 310 : 176))}
        >
          <span class="te-map-resize-bar" />
        </div>

        {/* Instant 1-Tap Quick-Filter Chip Rail */}
        <div class="te-chip-rail">
          <button
            type="button"
            class={`te-qchip ${radiusActive ? "active" : ""}`}
            onClick={() => setSheetMode("radius")}
          >
            <span>{radiusLabel}</span>
            <IconChevronDown size={13} />
          </button>

          <button
            type="button"
            class={`te-qchip ${filters.maxPrice !== null ? "active" : ""}`}
            onClick={() => setSheetMode("price")}
          >
            <span>{priceLabel}</span>
            <IconChevronDown size={13} />
          </button>

          <button
            type="button"
            class={`te-qchip ${timeLabel !== "Time" ? "active" : ""}`}
            onClick={() => setSheetMode("time")}
          >
            <span>{timeLabel}</span>
            <IconChevronDown size={13} />
          </button>

          <button
            type="button"
            class={`te-qchip ${extraCount > 0 ? "active" : ""}`}
            onClick={() => setSheetMode("all")}
          >
            <IconSliders size={13} />
            <span>Filters</span>
            {extraCount > 0 && <span class="te-qchip-badge">{extraCount}</span>}
          </button>
        </div>
      </header>

      {isFeedUpdating && !showFeedSkeleton && (
        <div class="te-progress-rail" aria-hidden="true">
          <div class="te-progress-indeterminate" />
        </div>
      )}

      {/* Scrolling Ride Feed */}
      <main class="te-scroll">
        <div class="te-feed">
          {health.circuitBreakerTripped && (
            <div class="te-alert">
              <div>{health.lastError ?? "Requests paused automatically."}</div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  class="te-btn-dark"
                  style={{ flex: 1, justifyContent: "center", minHeight: "36px" }}
                  onClick={onShowNativeWebView}
                >
                  Open BlaBlaCar page
                </button>
                <button
                  type="button"
                  class="te-btn-soft"
                  style={{ minHeight: "36px" }}
                  onClick={() => client.resetCircuitBreaker()}
                >
                  Resume
                </button>
              </div>
            </div>
          )}

          {statusMessage && !health.circuitBreakerTripped && (
            <div class="te-banner">{statusMessage}</div>
          )}

          <div class="te-feed-bar">
            <span class="te-count te-inline-loader">
              {showFeedSkeleton ? (
                <>
                  <span class="te-spinner te-spinner-sm" style={{ color: "var(--te-route)" }} />
                  <span>{isLoadingFacet ? "Updating rides…" : "Finding rides…"}</span>
                </>
              ) : isLoadingFacet ? (
                <>
                  <span class="te-spinner te-spinner-sm" style={{ color: "var(--te-route)" }} />
                  <span>Updating rides…</span>
                </>
              ) : isLoadingAll ? (
                <>
                  <span class="te-spinner te-spinner-sm" style={{ color: "var(--te-route)" }} />
                  <span>
                    {filteredTrips.length} match{filteredTrips.length === 1 ? "" : "es"}
                  </span>
                </>
              ) : (
                `${filteredTrips.length} match${filteredTrips.length === 1 ? "" : "es"}`
              )}
            </span>
            <select
              class="te-sort-select"
              aria-label="Sort rides"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: (e.target as HTMLSelectElement).value as SortMode,
                }))
              }
            >
              <option value="COMBINED">Closest first</option>
              <option value="PICKUP_DIST">Nearest pickup</option>
              <option value="DROPOFF_DIST">Nearest dropoff</option>
              <option value="DEPARTURE_TIME">Earliest time</option>
              <option value="PRICE">Lowest price</option>
            </select>
          </div>

          {isScanningCorridor && scanProgress ? (
            <div class="te-onroute-strip is-progress" role="status" aria-live="polite">
              <span class="te-inline-loader">
                <span class="te-spinner te-spinner-sm" style={{ color: "var(--te-route)" }} />
                <span>
                  Checking routes <strong>{scanProgress.done}/{scanProgress.total}</strong>
                  {scanProgress.found > 0 ? ` · ${scanProgress.found} found` : ""}…
                </span>
              </span>
              <button
                type="button"
                class="te-onroute-action"
                onClick={() => {
                  cancelScanRef.current = true;
                }}
              >
                Stop
              </button>
              <div class="te-onroute-bar" aria-hidden="true">
                <i
                  style={{
                    width: `${Math.min(100, Math.round((scanProgress.done / Math.max(1, scanProgress.total)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ) : showFeedSkeleton ? null : radiusActive && filteredCorridorCandidates.length > 0 ? (
            <div class="te-onroute-strip">
              <span>
                <strong>
                  {filteredCorridorCandidates.length} extra car
                  {filteredCorridorCandidates.length === 1 ? "" : "s"}
                </strong>{" "}
                beyond{" "}
                {filters.maxPickupKm === filters.maxDropoffKm
                  ? filters.maxPickupKm !== null
                    ? `${filters.maxPickupKm} km`
                    : "your limit"
                  : "your limit"}{" "}
                may pass on-route
              </span>
              <button
                type="button"
                class="te-onroute-action"
                onClick={() => {
                  setConfirmAllOpen(false);
                  setRouteSheetOpen(true);
                }}
              >
                Check routes
              </button>
            </div>
          ) : allUncheckedTrips.length > 0 ? (
            <div class={radiusActive ? "te-onroute-strip is-locked" : "te-onroute-strip"}>
              <span>
                {radiusActive ? (
                  <>
                    No extra filtered candidates · <strong>{allUncheckedTrips.length}</strong>{" "}
                    unchecked rides total
                  </>
                ) : (
                  <>
                    Check routes for <strong>{allUncheckedTrips.length}</strong> rides to spot closer
                    pickups
                  </>
                )}
              </span>
              <button
                type="button"
                class="te-onroute-action"
                onClick={() => {
                  setConfirmAllOpen(false);
                  setRouteSheetOpen(true);
                }}
              >
                {radiusActive ? "Check more" : "Check routes"}
              </button>
            </div>
          ) : null}

          {showFeedSkeleton && (
            <div aria-label="Loading rides" role="status" style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
              <div class="te-loading-banner">
                <span class="te-spinner" />
                <span>
                  {isLoadingFacet
                    ? "Syncing filtered rides from BlaBlaCar…"
                    : "Finding rides near your stops…"}
                </span>
              </div>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} class="te-skel-card" aria-hidden="true">
                  <div class="te-skel-row">
                    <div class="te-skel-block" style={{ width: "145px", height: "18px" }} />
                    <div class="te-skel-block" style={{ width: "64px", height: "18px" }} />
                  </div>
                  <div class="te-skel-line">
                    <div class="te-skel-circle" style={{ width: "9px", height: "9px" }} />
                    <div class="te-skel-block" style={{ width: i % 2 === 0 ? "72%" : "58%", height: "13px" }} />
                    <div class="te-skel-block" style={{ width: "44px", height: "16px", borderRadius: "6px" }} />
                  </div>
                  <div class="te-skel-line">
                    <div class="te-skel-block" style={{ width: "9px", height: "9px", borderRadius: "2px" }} />
                    <div class="te-skel-block" style={{ width: i % 2 === 0 ? "62%" : "78%", height: "13px" }} />
                    <div class="te-skel-block" style={{ width: "44px", height: "16px", borderRadius: "6px" }} />
                  </div>
                  <div class="te-skel-foot">
                    <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                      <div class="te-skel-circle" style={{ width: "24px", height: "24px" }} />
                      <div class="te-skel-block" style={{ width: "86px", height: "13px" }} />
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <div class="te-skel-block" style={{ width: "62px", height: "30px", borderRadius: "9px" }} />
                      <div class="te-skel-block" style={{ width: "62px", height: "30px", borderRadius: "9px" }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!showFeedSkeleton && !isLoadingAll && filteredTrips.length === 0 && (
            <div class="te-empty">
              <div class="te-empty-title">No rides match right now</div>
              <div class="te-empty-sub">
                {pickupOnlyCount} match pickup alone · {dropoffOnlyCount} match dropoff alone.
              </div>
              <div class="te-pill-group" style={{ justifyContent: "center" }}>
                {corridorCandidates.length > 0 && (
                  <button
                    type="button"
                    class="te-btn-dark"
                    style={{ minHeight: "38px" }}
                    onClick={() => {
                      setConfirmAllOpen(false);
                      setRouteSheetOpen(true);
                    }}
                  >
                    Check on-route ({corridorCandidates.length})
                  </button>
                )}
                <button
                  type="button"
                  class="te-btn-soft"
                  style={{ minHeight: "38px" }}
                  onClick={() => setFilters((f) => ({ ...f, maxPickupKm: 12, maxDropoffKm: 12 }))}
                >
                  Widen to 12 km
                </button>
                <button
                  type="button"
                  class="te-btn-soft"
                  style={{ minHeight: "38px" }}
                  onClick={() => setFilters(createDefaultAndroidFilters())}
                >
                  Reset filters
                </button>
              </div>
            </div>
          )}

          {filteredTrips.map((trip) => {
            const isSelected = trip.id === selectedTripId;
            const hasRoute = routesById.has(trip.id);
            const isLoadingRoute = loadingRouteIds.has(trip.id);
            const promoted =
              trip.corridorForward === true &&
              trip.corridorPickupKm !== null &&
              trip.corridorDropoffKm !== null &&
              (trip.corridorPickupKm < trip.pickupDistanceKm - 0.5 ||
                trip.corridorDropoffKm < trip.dropoffDistanceKm - 0.5);

            return (
              <article
                key={trip.id}
                ref={(el) => {
                  if (el) cardElsRef.current.set(trip.id, el);
                  else cardElsRef.current.delete(trip.id);
                }}
                class={`te-ride ${isSelected ? "selected" : ""} ${focusedTripId === trip.id ? "is-focused" : ""}`}
                onClick={() => {
                  onHaptic?.("tap");
                  setSelectedTripId(trip.id);
                }}
              >
                <div class="te-ride-top">
                  <div class="te-ride-times">
                    <span class="te-time-big">{trip.departure.time}</span>
                    <span class="te-time-dur">{trip.durationLabel || "trip"} →</span>
                    <span class="te-time-big">{trip.arrival.time}</span>
                  </div>
                  <span class="te-price">{trip.priceFormatted}</span>
                </div>

                <div class="te-timeline">
                  <span class="te-stop-glyph pick" />
                  <span class="te-tl-name">
                    {trip.departure.location}
                    {trip.pickupAddress &&
                    trip.pickupAddress.toLowerCase() !== trip.departure.location.toLowerCase() ? (
                      <span class="te-tl-addr"> · {trip.pickupAddress}</span>
                    ) : trip.departure.secondaryLocation ? (
                      <span class="te-tl-addr"> · {trip.departure.secondaryLocation}</span>
                    ) : null}
                  </span>
                  <span class="te-dist pick">{formatDistanceKm(trip.effectivePickupKm)}</span>

                  <span class="te-stop-glyph drop" />
                  <span class="te-tl-name">
                    {trip.arrival.location}
                    {trip.dropoffAddress &&
                    trip.dropoffAddress.toLowerCase() !== trip.arrival.location.toLowerCase() ? (
                      <span class="te-tl-addr"> · {trip.dropoffAddress}</span>
                    ) : trip.arrival.secondaryLocation ? (
                      <span class="te-tl-addr"> · {trip.arrival.secondaryLocation}</span>
                    ) : null}
                  </span>
                  <span class="te-dist drop">{formatDistanceKm(trip.effectiveDropoffKm)}</span>
                </div>

                {promoted && (
                  <div class="te-corridor-tag">
                    Passes {formatDistanceKm(trip.corridorPickupKm!)} /{" "}
                    {formatDistanceKm(trip.corridorDropoffKm!)} from your stops
                  </div>
                )}

                <RideFeatureBadges
                  trip={trip}
                  details={detailsById.get(trip.id)}
                  isSelected={isSelected}
                  isLoadingDetails={loadingDetailIds.has(trip.id)}
                  onCheckCar={() => void handleFetchDetails(trip)}
                />
                {isSelected && detailsById.get(trip.id)?.driverMessage && (
                  <div class="te-car-note">{detailsById.get(trip.id)!.driverMessage}</div>
                )}

                <div class="te-ride-foot">
                  <div class="te-driver">
                    <span class="te-avatar">{getInitials(trip.driver.name)}</span>
                    <span class="te-driver-name">{trip.driver.name}</span>
                    {trip.driver.rating !== null && (
                      <span class="te-driver-rating">
                        <IconStar size={11} filled />
                        {trip.driver.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div class="te-ride-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      class={`te-btn-soft ${hasRoute ? "ready" : ""}`}
                      disabled={isLoadingRoute}
                      onClick={() => {
                        onHaptic?.("tap");
                        void handleFetchRoute(trip);
                      }}
                    >
                      {isLoadingRoute ? (
                        <span class="te-spinner te-spinner-sm" />
                      ) : hasRoute ? (
                        <IconCheck size={12} />
                      ) : (
                        <IconRoute size={12} />
                      )}
                      <span>Route</span>
                    </button>
                    <button
                      type="button"
                      class="te-btn-dark"
                      onClick={() => {
                        onHaptic?.("tap");
                        onOpenExternalUrl(trip.tripUrl);
                      }}
                    >
                      <span>Book</span>
                      <IconExternal size={12} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <FilterSheet
        mode={sheetMode}
        filters={filters}
        matchedCount={filteredTrips.length}
        loadedCount={sourceTrips.length}
        totalAvailableCount={totalSourceCount}
        routesCachedCount={routesById.size}
        health={health}
        originAnchor={originAnchor}
        destAnchor={destAnchor}
        hasCustomAnchors={Boolean(customOrigin || customDest)}
        departureAreas={departureAreas}
        arrivalAreas={arrivalAreas}
        isBatchFetchingRoutes={isBatchFetching}
        canFetchMoreRoutes={canFetchMoreRoutes}
        isLoadingFacet={isLoadingFacet}
        onClose={() => setSheetMode("none")}
        onChangeFilters={setFilters}
        onResetFilters={() => setFilters(createDefaultAndroidFilters())}
        onPickPinOnMap={(target) => {
          pinReturnSheetRef.current = sheetMode;
          setSheetMode("none");
          setPinMode(target);
          setMapExpanded(true);
        }}
        onSearchSuggestions={onSearchPlaces}
        onSelectSuggestion={handleSelectSuggestion}
        onResetAnchors={() => {
          setCustomOrigin(null);
          setCustomDest(null);
          setPinMode("none");
          hasFitBoundsRef.current = false;
        }}
        onBatchFetchRoutes={() => void handleBatchFetchRoutes()}
        onResetCircuitBreaker={() => client.resetCircuitBreaker()}
        onResetGuestSession={onResetGuestSession}
        onShowNativeWebView={onShowNativeWebView}
      />

      <SettingsSheet
        open={settingsOpen}
        settings={settings}
        showApplyNow={true}
        onClose={() => setSettingsOpen(false)}
        onSave={(next, applyNow) => {
          onSaveSettings(next);
          if (applyNow) {
            setFilters((prev) => ({
              ...prev,
              maxPickupKm: next.defaultMaxPickupKm,
              maxDropoffKm: next.defaultMaxDropoffKm,
              maxPrice: next.defaultMaxPrice,
              sortBy: next.defaultSortBy,
              acOnly: next.defaultAcOnly,
              max2BackOnly: next.defaultMax2BackOnly,
              instantBookingOnly: next.defaultInstantBookingOnly,
              verifiedOnly: next.defaultVerifiedOnly,
              useCorridorMatch: next.defaultUseCorridorMatch,
            }));
          }
        }}
        onResetSession={onResetGuestSession}
        onShowBlaBlaCarPage={onShowNativeWebView}
      />

      {/* Flexible On-Route Batch Picker & Warning Sheet */}
      {routeSheetOpen && (
        <div
          class="te-backdrop"
          onClick={() => {
            setConfirmAllOpen(false);
            setRouteSheetOpen(false);
          }}
        >
          <div
            class="te-sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Check on-route rides"
          >
            <div class="te-grabber" />
            <div class="te-sheet-head">
              <span class="te-sheet-title">Check on-route rides</span>
              <button
                type="button"
                class="te-icon-btn"
                aria-label="Close"
                onClick={() => {
                  setConfirmAllOpen(false);
                  setRouteSheetOpen(false);
                }}
              >
                <IconClose size={15} />
              </button>
            </div>

            <div class="te-sheet-body">
              <div class="te-explain-box">
                <strong>Why check routes?</strong>
                <span>
                  BlaBlaCar only shows where each ride starts and ends. Checking routes shows the
                  full road trip so you can find cars passing near your stops along the way.
                </span>
              </div>

              <div class="te-fs-sec" style={{ gap: "6px" }}>
                <span class="te-batch-divider">Which rides to check</span>
                <div class="te-seg-group" role="tablist" aria-label="Choose which rides to check">
                  {(
                    [
                      { key: "all", label: "All rides", count: allUncheckedTrips.length },
                      { key: "list", label: "Your list", count: uncheckedFilteredTrips.length },
                      { key: "outside", label: "Not in list", count: uncheckedOutsideTrips.length },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={scanScope === opt.key}
                      class={`te-seg-btn ${scanScope === opt.key ? "active" : ""}`}
                      onClick={() => {
                        setConfirmAllOpen(false);
                        setScanScope(opt.key);
                      }}
                    >
                      <span>{opt.label}</span>
                      <strong>{opt.count}</strong>
                    </button>
                  ))}
                </div>
                <span class="te-seg-hint">
                  {scanScope === "all"
                    ? `${allUncheckedTrips.length} rides haven't been checked yet — nearby pass-throughs are checked first.`
                    : scanScope === "list"
                      ? `Checks only the ${uncheckedFilteredTrips.length} rides shown in your filtered list.`
                      : `Checks the ${uncheckedOutsideTrips.length} rides outside your filters to see if any pass near your stops.`}
                </span>
              </div>

              {corridorCandidates.length === 0 ? (
                <div class="te-banner">
                  {scanScope === "list"
                    ? "Every ride in your list is already checked. Tap All rides or Not in list above to check more."
                    : scanScope === "outside"
                      ? "No unchecked rides outside your current list."
                      : "Every loaded ride has already been checked."}
                </div>
              ) : !confirmAllOpen ? (
                <>
                  {corridorCandidates.length > 15 && (
                    <>
                      <span class="te-batch-divider">Quick batch</span>
                      <div class="te-batch-grid">
                        {[
                          { count: 15, note: "Recommended (~18s)", rec: true },
                          { count: 30, note: "~36s", rec: false },
                          { count: 50, note: "~1 min", rec: false },
                        ]
                          .filter((opt) => opt.count < corridorCandidates.length)
                          .map((opt) => (
                            <button
                              key={opt.count}
                              type="button"
                              class={`te-batch-btn ${opt.rec ? "recommended" : ""}`}
                              onClick={() => void handleScanCorridorRoutes(opt.count)}
                            >
                              <strong>Top {opt.count}</strong>
                              <span>{opt.note}</span>
                            </button>
                          ))}
                      </div>
                    </>
                  )}

                  {corridorCandidates.length > 1 && (
                    <div class="te-custom-batch">
                      <span>Check top</span>
                      <input
                        type="number"
                        min="1"
                        max={corridorCandidates.length}
                        class="te-input"
                        placeholder={`e.g. ${Math.min(10, corridorCandidates.length)}`}
                        value={customBatchCount}
                        onInput={(e) => {
                          e.stopPropagation();
                          setCustomBatchCount((e.target as HTMLInputElement).value);
                        }}
                        onKeyDown={(e) => e.stopPropagation()}
                      />
                      <button
                        type="button"
                        class="te-btn-soft"
                        style={{ minHeight: "38px", padding: "0 14px" }}
                        disabled={
                          !customBatchCount.trim() ||
                          !Number.isFinite(Number(customBatchCount)) ||
                          Number(customBatchCount) < 1
                        }
                        onClick={() => {
                          const n = Math.min(
                            corridorCandidates.length,
                            Math.max(1, Math.floor(Number(customBatchCount)))
                          );
                          if (n > 30) {
                            setPendingBatchTarget(n);
                            setConfirmAllOpen(true);
                          } else {
                            void handleScanCorridorRoutes(n);
                          }
                        }}
                      >
                        Go
                      </button>
                    </div>
                  )}

                  <span class="te-batch-divider">Or check all in this selection</span>
                  {corridorCandidates.length > 30 ? (
                    <button
                      type="button"
                      class="te-batch-all-btn"
                      onClick={() => {
                        setPendingBatchTarget("all");
                        setConfirmAllOpen(true);
                      }}
                    >
                      <span>Check all {corridorCandidates.length} routes</span>
                      <span>
                        ~{Math.max(1, Math.round((corridorCandidates.length * 1.2) / 60))} min
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      class="te-cta"
                      style={{ minHeight: "42px", fontSize: "13px" }}
                      onClick={() => void handleScanCorridorRoutes("all")}
                    >
                      Check all {corridorCandidates.length} routes (~
                      {Math.max(1, Math.round(corridorCandidates.length * 1.2))}s)
                    </button>
                  )}
                </>
              ) : (() => {
                const warnCount =
                  pendingBatchTarget === "all"
                    ? corridorCandidates.length
                    : Math.min(corridorCandidates.length, pendingBatchTarget);
                return (
                <div class="te-warn-box">
                  <strong style={{ fontSize: "13px" }}>
                    Warning: High request volume ({warnCount} rides)
                  </strong>
                  <div>
                    Checking{" "}
                    {pendingBatchTarget === "all" ? (
                      <>
                        all <strong>{warnCount}</strong> routes
                      </>
                    ) : (
                      <>
                        the top <strong>{warnCount}</strong> routes
                      </>
                    )}{" "}
                    takes roughly{" "}
                    <strong>{Math.max(1, Math.round((warnCount * 1.2) / 60))} min</strong> and may
                    trigger temporary BlaBlaCar verification checks (<code>403</code>/
                    <code>429</code>) on your phone&apos;s IP address.{" "}
                    <strong>We recommend checking 15–30 rides at a time</strong> (you can always
                    stop anytime or fetch the next batch).
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "2px" }}>
                    <button
                      type="button"
                      class="te-cta"
                      style={{ minHeight: "42px", fontSize: "13px" }}
                      onClick={() => void handleScanCorridorRoutes(15)}
                    >
                      Check 15 instead (Recommended)
                    </button>
                    <button
                      type="button"
                      class="te-btn-soft"
                      style={{ justifyContent: "center", minHeight: "40px", color: "#8f2d18" }}
                      onClick={() => void handleScanCorridorRoutes(pendingBatchTarget)}
                    >
                      {pendingBatchTarget === "all"
                        ? `Check all ${warnCount} anyway`
                        : `Check top ${warnCount} anyway`}
                    </button>
                  </div>
                </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
