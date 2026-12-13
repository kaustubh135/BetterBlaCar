import type { Coordinates } from "./types";

const EARTH_RADIUS_KM = 6371.0088;
const DEG_TO_RAD = Math.PI / 180;

/**
 * Great-circle Haversine distance between two WGS-84 coordinates in kilometers.
 */
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const lat1 = a.latitude * DEG_TO_RAD;
  const lat2 = b.latitude * DEG_TO_RAD;
  const dLat = (b.latitude - a.latitude) * DEG_TO_RAD;
  const dLon = (b.longitude - a.longitude) * DEG_TO_RAD;

  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Decodes a Google Encoded Polyline string into an array of Coordinates.
 * Standard precision = 5 (1e-5 degrees, ~1.1m), matching Google Maps & BlaBlaCar ride-route steps.
 */
export function decodePolyline(encoded: string, precision = 5): Coordinates[] {
  const coords: Coordinates[] = [];
  if (!encoded) return coords;

  const factor = Math.pow(10, precision);
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      if (index >= encoded.length) break;
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dLat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dLat;

    shift = 0;
    result = 0;
    do {
      if (index >= encoded.length) break;
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dLng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dLng;

    coords.push({
      latitude: lat / factor,
      longitude: lng / factor,
    });
  }

  return coords;
}

/**
 * Decodes and concatenates multiple polyline step strings, deduplicating consecutive identical points.
 */
export function decodePolylineSteps(steps: string[]): Coordinates[] {
  const combined: Coordinates[] = [];
  for (const step of steps) {
    const pts = decodePolyline(step);
    for (const pt of pts) {
      const last = combined[combined.length - 1];
      if (
        !last ||
        Math.abs(last.latitude - pt.latitude) > 1e-6 ||
        Math.abs(last.longitude - pt.longitude) > 1e-6
      ) {
        combined.push(pt);
      }
    }
  }
  return combined;
}

export interface SegmentProjection {
  /** Perpendicular/shortest distance (km) from point to finite segment [0, 1]. */
  perpKm: number;
  /** Unclamped normalized projection along start -> end (0 = start, 1 = end). */
  t: number;
}

/**
 * Projects a point onto the line through start -> end using a local equirectangular approximation.
 */
export function projectPointOntoSegment(
  point: Coordinates,
  start: Coordinates,
  end: Coordinates
): SegmentProjection {
  const meanLatRad = ((start.latitude + end.latitude + point.latitude) / 3) * DEG_TO_RAD;
  const kmPerDegLat = EARTH_RADIUS_KM * DEG_TO_RAD;
  const kmPerDegLon = kmPerDegLat * Math.cos(meanLatRad);

  const px = (point.longitude - start.longitude) * kmPerDegLon;
  const py = (point.latitude - start.latitude) * kmPerDegLat;
  const dx = (end.longitude - start.longitude) * kmPerDegLon;
  const dy = (end.latitude - start.latitude) * kmPerDegLat;

  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-12) {
    return { perpKm: Math.hypot(px, py), t: 0 };
  }

  const t = (px * dx + py * dy) / lenSq;
  const clampedT = Math.max(0, Math.min(1, t));
  return {
    perpKm: Math.hypot(px - clampedT * dx, py - clampedT * dy),
    t,
  };
}

/**
 * Shortest distance (km) from a point to a line segment using local equirectangular projection.
 * Accurate to within fractions of a percent at intra-city / inter-city scales.
 */
export function pointToSegmentDistanceKm(
  point: Coordinates,
  start: Coordinates,
  end: Coordinates
): number {
  return projectPointOntoSegment(point, start, end).perpKm;
}

export interface ForwardDetourMetrics {
  totalDetourKm: number;
  tPickup: number;
  tDropoff: number;
  isForwardOrder: boolean;
}

/**
 * Estimates whether a driver's trip (tripStart -> tripEnd) heads past the user's
 * pickup and dropoff in forward order, and how much straight-line detour that adds.
 */
export function computeForwardDetour(
  origin: Coordinates,
  destination: Coordinates,
  tripStart: Coordinates,
  tripEnd: Coordinates
): ForwardDetourMetrics {
  const pickProj = projectPointOntoSegment(origin, tripStart, tripEnd);
  const dropProj = projectPointOntoSegment(destination, tripStart, tripEnd);
  const directDriverKm = haversineKm(tripStart, tripEnd);
  const viaUserKm =
    haversineKm(tripStart, origin) +
    haversineKm(origin, destination) +
    haversineKm(destination, tripEnd);

  return {
    totalDetourKm: Math.max(0, viaUserKm - directDriverKm),
    tPickup: pickProj.t,
    tDropoff: dropProj.t,
    isForwardOrder: pickProj.t <= dropProj.t,
  };
}

export interface PolylineMatch {
  distanceKm: number;
  segmentIndex: number;
}

/**
 * Computes minimum distance from a target point to any segment along a decoded polyline path.
 */
export function minDistanceToPolyline(point: Coordinates, path: Coordinates[]): PolylineMatch {
  if (path.length === 0) {
    return { distanceKm: Number.POSITIVE_INFINITY, segmentIndex: -1 };
  }
  if (path.length === 1) {
    return { distanceKm: haversineKm(point, path[0]!), segmentIndex: 0 };
  }

  let bestDist = Number.POSITIVE_INFINITY;
  let bestIdx = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const d = pointToSegmentDistanceKm(point, path[i]!, path[i + 1]!);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }

  return { distanceKm: bestDist, segmentIndex: bestIdx };
}

/**
 * Checks how closely a route polyline passes near BOTH origin and destination,
 * and verifies that the closest approach to origin occurs before (or at) the closest approach to destination.
 */
export function evaluateCorridorMatch(
  origin: Coordinates,
  destination: Coordinates,
  path: Coordinates[]
): { pickupKm: number; dropoffKm: number; forward: boolean } {
  if (path.length === 0) {
    return {
      pickupKm: Number.POSITIVE_INFINITY,
      dropoffKm: Number.POSITIVE_INFINITY,
      forward: false,
    };
  }
  const origMatch = minDistanceToPolyline(origin, path);
  const destMatch = minDistanceToPolyline(destination, path);
  return {
    pickupKm: origMatch.distanceKm,
    dropoffKm: destMatch.distanceKm,
    forward: origMatch.segmentIndex <= destMatch.segmentIndex,
  };
}

export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km)) return "—";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function formatRadiusLimit(km: number | null): string {
  return km === null ? "Any (∞)" : `≤ ${km} km`;
}
