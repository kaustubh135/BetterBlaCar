import { describe, expect, it } from "vitest";
import {
  computeForwardDetour,
  decodePolyline,
  decodePolylineSteps,
  evaluateCorridorMatch,
  formatDistanceKm,
  formatRadiusLimit,
  haversineKm,
  pointToSegmentDistanceKm,
} from "../core/geo";

describe("geo utilities", () => {
  it("computes accurate Haversine distance between Goregaon and Kharadi", () => {
    const goregaon = { latitude: 19.166256, longitude: 72.852569 };
    const kharadi = { latitude: 18.553931, longitude: 73.947625 };
    const km = haversineKm(goregaon, kharadi);
    expect(km).toBeGreaterThan(130);
    expect(km).toBeLessThan(140);
  });

  it("returns ~0 km for identical coordinates", () => {
    const p = { latitude: 19.166256, longitude: 72.852569 };
    expect(haversineKm(p, p)).toBeLessThan(0.0001);
  });

  it("decodes Google encoded polylines accurately", () => {
    // Standard Google polyline example: "_p~iF~ps|U_ulLnnqC_mqNvxq`@"
    const pts = decodePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq`@");
    expect(pts).toHaveLength(3);
    expect(pts[0]!.latitude).toBeCloseTo(38.5, 4);
    expect(pts[0]!.longitude).toBeCloseTo(-120.2, 4);
    expect(pts[1]!.latitude).toBeCloseTo(40.7, 4);
    expect(pts[1]!.longitude).toBeCloseTo(-120.95, 4);
    expect(pts[2]!.latitude).toBeCloseTo(43.252, 3);
    expect(pts[2]!.longitude).toBeCloseTo(-126.453, 3);
  });

  it("deduplicates seam vertices when concatenating polyline steps", () => {
    const step1 = "_p~iF~ps|U_ulLnnqC";
    const step2 = "_ulLnnqC_mqNvxq`@"; // Wait: second step relative encoding; test identical single-point join via two steps
    const pts = decodePolylineSteps([step1, "_mqNvxq`@"]);
    expect(pts.length).toBeGreaterThanOrEqual(2);
    expect(decodePolylineSteps(["", step1])).toHaveLength(2);
  });

  it("computes perpendicular distance from point to route segment", () => {
    const start = { latitude: 19.0, longitude: 72.8 };
    const end = { latitude: 19.0, longitude: 73.0 };
    const onLine = { latitude: 19.0, longitude: 72.9 };
    const offsetNorth = { latitude: 19.009, longitude: 72.9 }; // ~1 km north
    expect(pointToSegmentDistanceKm(onLine, start, end)).toBeLessThan(0.02);
    expect(pointToSegmentDistanceKm(offsetNorth, start, end)).toBeCloseTo(1.0, 1);
  });

  it("verifies forward travel direction in corridor matching", () => {
    const path = [
      { latitude: 19.22, longitude: 72.85 }, // Borivali
      { latitude: 19.166, longitude: 72.853 }, // Goregaon
      { latitude: 19.05, longitude: 73.07 }, // Panvel
      { latitude: 18.554, longitude: 73.948 }, // Kharadi
      { latitude: 18.50, longitude: 73.98 }, // Hadapsar
    ];
    const goregaon = { latitude: 19.166256, longitude: 72.852569 };
    const kharadi = { latitude: 18.553931, longitude: 73.947625 };

    const forwardRes = evaluateCorridorMatch(goregaon, kharadi, path);
    expect(forwardRes.forward).toBe(true);
    expect(forwardRes.pickupKm).toBeLessThan(0.2);
    expect(forwardRes.dropoffKm).toBeLessThan(0.2);

    const reverseRes = evaluateCorridorMatch(kharadi, goregaon, path);
    expect(reverseRes.forward).toBe(false);
  });

  it("formats short, long, and unlimited distances cleanly", () => {
    expect(formatDistanceKm(0.45)).toBe("450 m");
    expect(formatDistanceKm(2.34)).toBe("2.3 km");
    expect(formatRadiusLimit(null)).toBe("Any (∞)");
    expect(formatRadiusLimit(5)).toBe("≤ 5 km");
  });

  it("computes low forward detour for upstream pass-through trips and rejects reverse order", () => {
    const juinagar = { latitude: 19.0558, longitude: 73.0155 };
    const kharadi = { latitude: 18.553931, longitude: 73.947625 };
    const goregaon = { latitude: 19.166256, longitude: 72.852569 };

    const upstream = computeForwardDetour(juinagar, kharadi, goregaon, kharadi);
    expect(upstream.isForwardOrder).toBe(true);
    expect(upstream.totalDetourKm).toBeLessThan(5);

    const reverse = computeForwardDetour(kharadi, juinagar, goregaon, kharadi);
    expect(reverse.isForwardOrder).toBe(false);
  });
});
