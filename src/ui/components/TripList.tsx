import { useEffect, useRef, useState } from "preact/hooks";
import { formatDistanceKm } from "../../core/geo";
import type { RideRoute, ScoredTrip } from "../../core/types";

interface TripListProps {
  trips: ScoredTrip[];
  selectedTripId: string | null;
  scrollToSelectedToken: number;
  isListVisible: boolean;
  routesById: ReadonlyMap<string, RideRoute>;
  loadingRouteIds: ReadonlySet<string>;
  corridorCandidates: ScoredTrip[];
  pickupOnlyCount: number;
  dropoffOnlyCount: number;
  isScanningCorridor: boolean;
  isLoadingInitial: boolean;
  isLoadingFacet: boolean;
  canFetchMoreRoutes: boolean;
  isBatchFetchingRoutes: boolean;
  hasAddressFilter: boolean;
  onSelectTrip: (trip: ScoredTrip) => void;
  onFetchRoute: (trip: ScoredTrip) => void;
  onOpenExternalUrl?: (url: string) => void;
  onScanCorridorRoutes: () => void;
  onBatchFetchRoutes: () => void;
  onWidenRadius: () => void;
  onShowAnyRadius: () => void;
}

interface TripCardProps {
  trip: ScoredTrip;
  isSelected: boolean;
  route: RideRoute | undefined;
  isLoadingRoute: boolean;
  isPreview?: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  onSelectTrip: (trip: ScoredTrip) => void;
  onFetchRoute: (trip: ScoredTrip) => void;
  onOpenExternalUrl?: (url: string) => void;
}

function TripCard({
  trip,
  isSelected,
  route,
  isLoadingRoute,
  isPreview = false,
  cardRef,
  onSelectTrip,
  onFetchRoute,
  onOpenExternalUrl,
}: TripCardProps) {
  const hasCorridor =
    trip.corridorPickupKm !== null &&
    trip.corridorDropoffKm !== null &&
    trip.corridorForward === true;
  const promotedViaCorridor =
    hasCorridor &&
    (trip.corridorPickupKm! < trip.pickupDistanceKm - 0.5 ||
      trip.corridorDropoffKm! < trip.dropoffDistanceKm - 0.5);

  const showPickupAddress =
    trip.pickupAddress &&
    trip.pickupAddress.toLowerCase() !== trip.departure.location.toLowerCase();
  const showDropoffAddress =
    trip.dropoffAddress &&
    trip.dropoffAddress.toLowerCase() !== trip.arrival.location.toLowerCase();

  return (
    <div
      ref={cardRef}
      class={`bbc-card ${isSelected ? "selected" : ""} ${isPreview ? "bbc-card-preview" : ""}`}
      onClick={() => onSelectTrip(trip)}
    >
      <div class="bbc-card-top">
        <div class="bbc-time-line">
          <span class="bbc-times">{trip.departure.time}</span>
          <span class="bbc-duration-track">── {trip.durationLabel || "trip"} ──▶</span>
          <span class="bbc-times">{trip.arrival.time}</span>
        </div>
        <div class="bbc-price">{trip.priceFormatted}</div>
      </div>

      <div class="bbc-endpoints">
        <div class="bbc-ep-row">
          <span class="bbc-ep-name">
            ● {trip.departure.location}
            {trip.departure.secondaryLocation ? `, ${trip.departure.secondaryLocation}` : ""}
          </span>
          <span class="bbc-dist-badge bbc-dist-origin" title="Distance from your pickup point">
            {formatDistanceKm(trip.pickupDistanceKm)}
          </span>
        </div>
        {showPickupAddress && (
          <div class="bbc-loaded-address" title={trip.pickupAddress!}>
            📍 {trip.pickupAddress}
          </div>
        )}

        <div class="bbc-ep-row">
          <span class="bbc-ep-name">
            ■ {trip.arrival.location}
            {trip.arrival.secondaryLocation ? `, ${trip.arrival.secondaryLocation}` : ""}
          </span>
          <span class="bbc-dist-badge bbc-dist-dest" title="Distance from your dropoff point">
            {formatDistanceKm(trip.dropoffDistanceKm)}
          </span>
        </div>
        {showDropoffAddress && (
          <div class="bbc-loaded-address" title={trip.dropoffAddress!}>
            🏁 {trip.dropoffAddress}
          </div>
        )}

        {promotedViaCorridor && (
          <div class="bbc-corridor-strip">
            ✨ Passes {formatDistanceKm(trip.corridorPickupKm!)} /{" "}
            {formatDistanceKm(trip.corridorDropoffKm!)} from your stops (trip listed from{" "}
            {trip.departure.location})
          </div>
        )}

        {!promotedViaCorridor && hasCorridor && (
          <div class="bbc-ep-row" style={{ marginTop: "2px" }}>
            <span style={{ color: "#5b21b6", fontSize: "11px", fontWeight: 600 }}>
              Exact BlaBlaCar route verified:
            </span>
            <span class="bbc-dist-badge bbc-dist-corridor">
              {formatDistanceKm(trip.corridorPickupKm!)} /{" "}
              {formatDistanceKm(trip.corridorDropoffKm!)}
            </span>
          </div>
        )}

        {isPreview && !hasCorridor && (
          <div class="bbc-preview-note">
            Outside endpoint radius — likely passes along highway (click Verify to check exact
            BlaBlaCar route)
          </div>
        )}
      </div>

      <div class="bbc-card-footer">
        <div class="bbc-driver">
          {trip.driver.avatarUrl && (
            <img class="bbc-avatar" src={trip.driver.avatarUrl} alt="" loading="lazy" />
          )}
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {trip.driver.name}
            {trip.driver.rating !== null ? ` · ★ ${trip.driver.rating.toFixed(1)}` : ""}
            {trip.hasVerifiedDriver ? " ✓" : ""}
          </span>
          <span class="bbc-amenity-icons">
            {trip.hasAirConditioning && <span title="Air conditioning">❄️</span>}
            {trip.hasMax2InBack && <span title="Max. 2 in the back">🪑2</span>}
            {trip.hasInstantBooking && <span title="Instant Booking">⚡</span>}
          </span>
        </div>

        <div class="bbc-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            class={`bbc-btn bbc-btn-sm ${route ? "bbc-btn-route-ready" : ""}`}
            disabled={isLoadingRoute}
            onClick={() => onFetchRoute(trip)}
          >
            {isLoadingRoute ? "..." : route ? "✓ Route" : isPreview ? "Verify Route" : "Route"}
          </button>
          <a
            class="bbc-btn bbc-btn-sm bbc-btn-primary"
            href={trip.tripUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={
              onOpenExternalUrl
                ? (e) => {
                    e.preventDefault();
                    onOpenExternalUrl(trip.tripUrl);
                  }
                : undefined
            }
          >
            Book ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export function TripList({
  trips,
  selectedTripId,
  scrollToSelectedToken,
  isListVisible,
  routesById,
  loadingRouteIds,
  corridorCandidates,
  pickupOnlyCount,
  dropoffOnlyCount,
  isScanningCorridor,
  isLoadingInitial,
  isLoadingFacet,
  canFetchMoreRoutes,
  isBatchFetchingRoutes,
  hasAddressFilter,
  onSelectTrip,
  onFetchRoute,
  onOpenExternalUrl,
  onScanCorridorRoutes,
  onBatchFetchRoutes,
  onWidenRadius,
  onShowAnyRadius,
}: TripListProps) {
  const [showNearbyPreview, setShowNearbyPreview] = useState(false);
  const cardElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const lastScrolledTokenRef = useRef(0);

  useEffect(() => {
    if (
      scrollToSelectedToken <= 0 ||
      scrollToSelectedToken === lastScrolledTokenRef.current ||
      !selectedTripId
    ) {
      return;
    }
    const cardEl = cardElsRef.current.get(selectedTripId);
    if (cardEl && cardEl.offsetParent !== null) {
      lastScrolledTokenRef.current = scrollToSelectedToken;
      cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [scrollToSelectedToken, selectedTripId, isListVisible, trips]);

  if (isLoadingInitial && trips.length === 0) {
    return (
      <div class="bbc-empty">
        <p style={{ margin: "0 0 6px", fontWeight: 700 }}>Loading all available rides...</p>
        <p style={{ margin: 0, color: "#64748b" }}>
          Fetching the full corridor map from BlaBlaCar in 1 clean request.
        </p>
      </div>
    );
  }

  const previewTrips = corridorCandidates.slice(0, 25);

  if (trips.length === 0) {
    return (
      <>
        <div class="bbc-empty">
          <p style={{ margin: "0 0 8px", fontWeight: 700 }}>
            {isLoadingFacet
              ? "Fetching rides matching your selected options..."
              : hasAddressFilter
                ? "No loaded rides match your distance, area, and address filters."
                : "No rides start and end within both distance limits."}
          </p>
          {!isLoadingFacet && (
            <>
              <p style={{ margin: "0 0 10px", color: "#475569", fontSize: "12px" }}>
                <strong>{pickupOnlyCount}</strong> match your Pickup alone ·{" "}
                <strong>{dropoffOnlyCount}</strong> match your Dropoff alone ·{" "}
                <strong>{corridorCandidates.length}</strong> likely pass nearby on route
              </p>
              <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                {corridorCandidates.length > 0 && (
                  <button
                    type="button"
                    class="bbc-btn bbc-btn-primary"
                    disabled={isScanningCorridor}
                    onClick={onScanCorridorRoutes}
                  >
                    {isScanningCorridor
                      ? "Checking routes..."
                      : `Check Next 8 On-Route (${corridorCandidates.length} candidates)`}
                  </button>
                )}
                {corridorCandidates.length > 0 && (
                  <button
                    type="button"
                    class="bbc-btn"
                    onClick={() => setShowNearbyPreview((prev) => !prev)}
                  >
                    {showNearbyPreview
                      ? "Hide Nearby Preview"
                      : `Preview Nearby / Corridor (${corridorCandidates.length}, 0 req)`}
                  </button>
                )}
                <button type="button" class="bbc-btn" onClick={onWidenRadius}>
                  Widen to 12 km
                </button>
                <button type="button" class="bbc-btn" onClick={onShowAnyRadius}>
                  Show Any (∞)
                </button>
              </div>
            </>
          )}
        </div>

        {showNearbyPreview && previewTrips.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div class="bbc-preview-header">
              Top {previewTrips.length} Nearby / On-Route Candidates (unverified endpoints — 0 extra
              requests)
            </div>
            {previewTrips.map((trip) => (
              <TripCard
                key={`preview-${trip.id}`}
                trip={trip}
                isSelected={trip.id === selectedTripId}
                route={routesById.get(trip.id)}
                isLoadingRoute={loadingRouteIds.has(trip.id)}
                isPreview
                onSelectTrip={onSelectTrip}
                onFetchRoute={onFetchRoute}
                onOpenExternalUrl={onOpenExternalUrl}
              />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {isLoadingFacet && (
        <div class="bbc-loading-banner">Updating rides for extra BlaBlaCar filters...</div>
      )}

      {hasAddressFilter && canFetchMoreRoutes && (
        <div class="bbc-preview-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
          <span>Tip: Driver street addresses load per route.</span>
          <button
            type="button"
            class="bbc-btn bbc-btn-xs bbc-btn-primary"
            disabled={isBatchFetchingRoutes}
            onClick={onBatchFetchRoutes}
          >
            {isBatchFetchingRoutes ? "Fetching..." : "Load Next 5 Addresses"}
          </button>
        </div>
      )}

      {trips.map((trip) => (
        <TripCard
          key={trip.id}
          trip={trip}
          isSelected={trip.id === selectedTripId}
          route={routesById.get(trip.id)}
          isLoadingRoute={loadingRouteIds.has(trip.id)}
          cardRef={(el) => {
            if (el) cardElsRef.current.set(trip.id, el);
            else cardElsRef.current.delete(trip.id);
          }}
          onSelectTrip={onSelectTrip}
          onFetchRoute={onFetchRoute}
          onOpenExternalUrl={onOpenExternalUrl}
        />
      ))}

      {corridorCandidates.length > 0 && (
        <div class="bbc-onroute-card">
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a" }}>
            Want more rides passing near your stops? ({corridorCandidates.length} candidates)
          </div>
          <div style={{ fontSize: "11px", color: "#475569", lineHeight: 1.4 }}>
            Checks exact BlaBlaCar routes for drivers starting nearby (+8 km) or earlier on the
            highway (e.g., Borivali/Goregaon) who pass near your pickup and dropoff.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            <button
              type="button"
              class="bbc-btn bbc-btn-sm bbc-btn-primary"
              disabled={isScanningCorridor}
              onClick={onScanCorridorRoutes}
            >
              {isScanningCorridor
                ? "Checking BlaBlaCar routes..."
                : `Check Next 8 On-Route (${corridorCandidates.length} left)`}
            </button>
            <button
              type="button"
              class="bbc-btn bbc-btn-sm"
              onClick={() => setShowNearbyPreview((prev) => !prev)}
            >
              {showNearbyPreview ? "Hide Preview" : `Preview Candidates (0 req)`}
            </button>
          </div>

          {showNearbyPreview && previewTrips.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
              {previewTrips.map((trip) => (
                <TripCard
                  key={`preview-${trip.id}`}
                  trip={trip}
                  isSelected={trip.id === selectedTripId}
                  route={routesById.get(trip.id)}
                  isLoadingRoute={loadingRouteIds.has(trip.id)}
                  isPreview
                  onSelectTrip={onSelectTrip}
                  onFetchRoute={onFetchRoute}
                  onOpenExternalUrl={onOpenExternalUrl}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
