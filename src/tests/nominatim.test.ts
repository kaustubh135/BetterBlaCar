import { describe, expect, it, vi } from "vitest";
import { computeCorridorViewbox, geocodeNominatim } from "../core/adapters/nominatim";

describe("nominatim geocoding adapter", () => {
  it("computes a padded viewbox around search origin and destination", () => {
    const viewbox = computeCorridorViewbox(
      {
        departure: { latitude: 19.1663, longitude: 72.8526 },
        arrival: { latitude: 18.5539, longitude: 73.9476 },
      },
      1.0
    );
    expect(viewbox).toBe("71.8526,20.1663,74.9476,17.5539");
    expect(computeCorridorViewbox(undefined)).toBeUndefined();
  });

  it("queries Nominatim cleanly with country/viewbox params and normalizes results", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => [
        {
          place_id: 101,
          lat: "19.0559",
          lon: "73.0182",
          name: "Juinagar",
          display_name: "Juinagar, Navi Mumbai, Thane, Maharashtra, India",
        },
        {
          place_id: 102,
          lat: "invalid",
          lon: "73.0",
          name: "Bad",
        },
      ],
    })) as unknown as typeof fetch;

    const results = await geocodeNominatim("Juinagar", {
      countryCode: "in",
      viewbox: "71.85,20.16,74.94,17.55",
      fetchFn: fetchMock,
    });

    expect(results).toHaveLength(1);
    expect(results[0]!).toMatchObject({
      id: "nom:101",
      mainText: "Juinagar",
      secondaryText: "Navi Mumbai, Thane, Maharashtra",
      coordinates: { latitude: 19.0559, longitude: 73.0182 },
    });

    const calledUrl = new URL((fetchMock as unknown as ReturnType<typeof vi.fn>).mock.calls[0]![0]);
    expect(calledUrl.searchParams.get("countrycodes")).toBe("in");
    expect(calledUrl.searchParams.get("viewbox")).toBe("71.85,20.16,74.94,17.55");
  });
});
