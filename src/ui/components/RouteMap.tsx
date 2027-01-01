import L from "leaflet";
import { useEffect, useRef } from "preact/hooks";
import { formatDistanceKm, formatRadiusLimit } from "../../core/geo";
import type { Coordinates, LocationAnchor, RideRoute, ScoredTrip } from "../../core/types";

interface RouteMapProps {
  originAnchor: LocationAnchor | null;
  destAnchor: LocationAnchor | null;
  maxPickupKm: number | null;
  maxDropoffKm: number | null;
  trips: ScoredTrip[];
  selectedTripId: string | null;
  routesById: ReadonlyMap<string, RideRoute>;
  pinMode: "none" | "origin" | "destination";
  onSelectTrip: (trip: ScoredTrip) => void;
  onMapPickAnchor: (target: "origin" | "destination", coords: Coordinates) => void;
}

const ROUTE_COLORS = ["#0284c7", "#7c3aed", "#059669", "#d97706", "#db2777"];

function clipText(text: string, maxLen = 48): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function buildTripTooltipEl(
  trip: ScoredTrip,
  focus: "pickup" | "dropoff" | "route"
): HTMLElement {
  const fromBase = trip.departure.secondaryLocation
    ? `${trip.departure.location}, ${trip.departure.secondaryLocation}`
    : trip.departure.location;
  const toBase = trip.arrival.secondaryLocation
    ? `${trip.arrival.location}, ${trip.arrival.secondaryLocation}`
    : trip.arrival.location;
  const fromLabel =
    trip.pickupAddress &&
    !trip.pickupAddress.toLowerCase().includes(trip.departure.location.toLowerCase())
      ? clipText(`${fromBase} · ${trip.pickupAddress}`, 56)
      : clipText(trip.pickupAddress || fromBase, 56);
  const toLabel =
    trip.dropoffAddress &&
    !trip.dropoffAddress.toLowerCase().includes(trip.arrival.location.toLowerCase())
      ? clipText(`${toBase} · ${trip.dropoffAddress}`, 56)
      : clipText(trip.dropoffAddress || toBase, 56);

  const box = document.createElement("div");
  box.style.lineHeight = "1.35";

  const title = document.createElement("div");
  title.style.fontWeight = "700";
  title.textContent = `${fromLabel} → ${toLabel}`;

  const sub = document.createElement("div");
  sub.style.fontSize = "11px";
  const baseMeta = `${trip.driver.name} · ${trip.departure.time}→${trip.arrival.time} · ${trip.priceFormatted}`;
  if (focus === "pickup") {
    sub.textContent = `${baseMeta} (${formatDistanceKm(trip.pickupDistanceKm)} from pickup)`;
  } else if (focus === "dropoff") {
    sub.textContent = `${baseMeta} (${formatDistanceKm(trip.dropoffDistanceKm)} from dropoff)`;
  } else {
    sub.textContent = baseMeta;
  }

  box.appendChild(title);
  box.appendChild(sub);
  return box;
}

export function RouteMap({
  originAnchor,
  destAnchor,
  maxPickupKm,
  maxDropoffKm,
  trips,
  selectedTripId,
  routesById,
  pinMode,
  onSelectTrip,
  onMapPickAnchor,
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const hasFitBoundsRef = useRef(false);

  const pinModeRef = useRef(pinMode);
  pinModeRef.current = pinMode;

  const originAnchorRef = useRef(originAnchor);
  originAnchorRef.current = originAnchor;

  const destAnchorRef = useRef(destAnchor);
  destAnchorRef.current = destAnchor;

  const onPickRef = useRef(onMapPickAnchor);
  onPickRef.current = onMapPickAnchor;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true,
      renderer: L.canvas({ padding: 0.5, tolerance: 10 }),
    }).setView([18.85, 73.4], 9);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on("click", (evt: L.LeafletMouseEvent) => {
      if (pinModeRef.current !== "none") {
        onPickRef.current(pinModeRef.current, {
          latitude: evt.latlng.lat,
          longitude: evt.latlng.lng,
        });
      }
    });

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      if (!hasFitBoundsRef.current && el.clientWidth > 0 && el.clientHeight > 0) {
        const pts: L.LatLngExpression[] = [];
        if (originAnchorRef.current) {
          pts.push([
            originAnchorRef.current.coordinates.latitude,
            originAnchorRef.current.coordinates.longitude,
          ]);
        }
        if (destAnchorRef.current) {
          pts.push([
            destAnchorRef.current.coordinates.latitude,
            destAnchorRef.current.coordinates.longitude,
          ]);
        }
        if (pts.length >= 2) {
          map.fitBounds(L.latLngBounds(pts), { padding: [36, 36], maxZoom: 12 });
          hasFitBoundsRef.current = true;
        }
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      hasFitBoundsRef.current = false;
    };
  }, []);

  // Update cursor when pin placement mode is active
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = pinMode !== "none" ? "crosshair" : "";
  }, [pinMode]);

  // Redraw anchors, radius circles, ride markers, and route polylines
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints: L.LatLngExpression[] = [];

    if (originAnchor) {
      const c: L.LatLngExpression = [
        originAnchor.coordinates.latitude,
        originAnchor.coordinates.longitude,
      ];
      boundsPoints.push(c);

      if (maxPickupKm !== null) {
        L.circle(c, {
          radius: maxPickupKm * 1000,
          color: "#16a34a",
          weight: 1.5,
          fillColor: "#22c55e",
          fillOpacity: 0.08,
          dashArray: "5 5",
        }).addTo(group);
      }

      L.circleMarker(c, {
        radius: 8,
        color: "#14532d",
        weight: 2,
        fillColor: "#22c55e",
        fillOpacity: 1,
      })
        .bindTooltip(`Pickup: ${originAnchor.name} (${formatRadiusLimit(maxPickupKm)})`, {
          direction: "top",
        })
        .addTo(group);
    }

    if (destAnchor) {
      const c: L.LatLngExpression = [
        destAnchor.coordinates.latitude,
        destAnchor.coordinates.longitude,
      ];
      boundsPoints.push(c);

      if (maxDropoffKm !== null) {
        L.circle(c, {
          radius: maxDropoffKm * 1000,
          color: "#2563eb",
          weight: 1.5,
          fillColor: "#3b82f6",
          fillOpacity: 0.08,
          dashArray: "5 5",
        }).addTo(group);
      }

      L.circleMarker(c, {
        radius: 8,
        color: "#1e3a8a",
        weight: 2,
        fillColor: "#3b82f6",
        fillOpacity: 1,
      })
        .bindTooltip(`Dropoff: ${destAnchor.name} (${formatRadiusLimit(maxDropoffKm)})`, {
          direction: "top",
        })
        .addTo(group);
    }

    // Draw unselected trips first, and draw the selected trip last so it never gets buried
    // underneath an overlapping route along the same highway.
    const visibleTrips = trips.slice(0, 400);
    const orderedEntries = visibleTrips
      .map((trip, idx) => ({ trip, idx, isSelected: trip.id === selectedTripId }))
      .sort((a, b) => Number(a.isSelected) - Number(b.isSelected));

    const hasSelection = orderedEntries.some((entry) => entry.isSelected);

    for (const { trip, idx, isSelected } of orderedEntries) {
      const depLatLng: L.LatLngExpression = [
        trip.departure.coordinates.latitude,
        trip.departure.coordinates.longitude,
      ];
      const arrLatLng: L.LatLngExpression = [
        trip.arrival.coordinates.latitude,
        trip.arrival.coordinates.longitude,
      ];
      boundsPoints.push(depLatLng, arrLatLng);

      const route = routesById.get(trip.id);
      const color = isSelected ? "#e11d48" : ROUTE_COLORS[idx % ROUTE_COLORS.length]!;

      if (route && route.decodedPath.length > 1) {
        const latLngs: L.LatLngExpression[] = route.decodedPath.map((pt) => [
          pt.latitude,
          pt.longitude,
        ]);

        if (isSelected) {
          // Subtle white casing makes the selected route pop clearly over overlapping lines
          L.polyline(latLngs, {
            color: "#ffffff",
            weight: 8,
            opacity: 0.9,
          }).addTo(group);
        }

        const line = L.polyline(latLngs, {
          color,
          weight: isSelected ? 5 : 3,
          opacity: isSelected ? 0.98 : hasSelection ? 0.35 : 0.7,
        })
          .bindTooltip(buildTripTooltipEl(trip, "route"), { sticky: true })
          .on("click", () => onSelectTrip(trip))
          .addTo(group);

        if (isSelected) line.bringToFront();

        for (const pin of route.pins) {
          L.circleMarker([pin.coordinates.latitude, pin.coordinates.longitude], {
            radius: isSelected ? 5 : 4,
            color: "#ffffff",
            weight: 1.5,
            fillColor: color,
            fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9,
          })
            .bindTooltip(
              `${trip.departure.location} → ${trip.arrival.location} · ${pin.city}: ${pin.address}`,
              { direction: "top" }
            )
            .on("click", () => onSelectTrip(trip))
            .addTo(group);
        }
      } else if (isSelected) {
        // Draw dashed connector until full driving polyline is loaded
        L.polyline([depLatLng, arrLatLng], {
          color: "#e11d48",
          weight: 2.5,
          dashArray: "6 6",
          opacity: 0.8,
        }).addTo(group);
      }

      const depMarker = L.circleMarker(depLatLng, {
        radius: isSelected ? 7 : 5,
        color: "#ffffff",
        weight: 1.5,
        fillColor: isSelected ? "#e11d48" : "#16a34a",
        fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9,
      });
      depMarker
        .bindTooltip(buildTripTooltipEl(trip, "pickup"), { direction: "top" })
        .on("click", () => onSelectTrip(trip))
        .addTo(group);

      const arrMarker = L.circleMarker(arrLatLng, {
        radius: isSelected ? 7 : 5,
        color: "#ffffff",
        weight: 1.5,
        fillColor: isSelected ? "#e11d48" : "#2563eb",
        fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9,
      });
      arrMarker
        .bindTooltip(buildTripTooltipEl(trip, "dropoff"), { direction: "top" })
        .on("click", () => onSelectTrip(trip))
        .addTo(group);
    }

    const el = containerRef.current;
    if (
      !hasFitBoundsRef.current &&
      boundsPoints.length >= 2 &&
      el &&
      el.clientWidth > 0 &&
      el.clientHeight > 0
    ) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 12 });
      hasFitBoundsRef.current = true;
    }
  }, [
    originAnchor,
    destAnchor,
    maxPickupKm,
    maxDropoffKm,
    trips,
    selectedTripId,
    routesById,
    onSelectTrip,
  ]);

  function handleFitRoute() {
    const map = mapRef.current;
    if (!map) return;
    const pts: L.LatLngExpression[] = [];
    if (originAnchor) {
      pts.push([originAnchor.coordinates.latitude, originAnchor.coordinates.longitude]);
    }
    if (destAnchor) {
      pts.push([destAnchor.coordinates.latitude, destAnchor.coordinates.longitude]);
    }
    if (pts.length >= 2) {
      map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 13 });
    }
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={containerRef} class="bbc-map-container" />

      <div class="bbc-map-toolbar">
        <button type="button" class="bbc-btn bbc-btn-sm" onClick={handleFitRoute}>
          Fit Route Bounds
        </button>
        {pinMode !== "none" && (
          <span class="bbc-pill bbc-pill-amber">
            Click anywhere on map to place {pinMode} pin
          </span>
        )}
      </div>

      <div class="bbc-map-legend">
        <span>
          <i class="bbc-dot" style={{ background: "#22c55e" }} />
          Pickup
        </span>
        <span>
          <i class="bbc-dot" style={{ background: "#3b82f6" }} />
          Dropoff
        </span>
        <span>
          <span style={{ color: "#e11d48", fontWeight: 700, marginRight: "4px" }}>━━</span>
          BlaBlaCar Route
        </span>
      </div>
    </div>
  );
}
