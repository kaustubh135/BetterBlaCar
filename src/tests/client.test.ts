import { describe, expect, it, vi } from "vitest";
import { BlaBlaCarClient, buildServerFacetKey } from "../core/adapters/blablacar-client";
import { ClientCache } from "../core/cache/route-cache";

describe("BlaBlaCarClient safety & rate limiting", () => {
  it("trips circuit breaker on HTTP 403 DataDome challenge and stops subsequent requests", async () => {
    const transport = vi.fn(async () => ({
      status: 403,
      ok: false,
      contentType: "text/html;charset=utf-8",
      bodyText: "<script src='https://ct.captcha-delivery.com/c.js'></script>",
    }));

    const client = new BlaBlaCarClient({
      transport,
      cache: new ClientCache(),
      minDelayMs: 0,
    });

    await expect(client.getRideRoute("ride-1")).rejects.toThrow(/403/);
    expect(client.getHealth().circuitBreakerTripped).toBe(true);

    // Second call must abort immediately without calling transport
    await expect(client.getRideRoute("ride-2")).rejects.toThrow(/Paused/);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("caches fetched /ride-route responses locally to prevent duplicate requests", async () => {
    const transport = vi.fn(async () => ({
      status: 200,
      ok: true,
      contentType: "application/json",
      bodyText: JSON.stringify({
        route: {
          pins: [
            {
              pin_type: "ACTIVE",
              place: {
                city: "Mumbai",
                address: "Goregaon",
                coordinates: { latitude: 19.166, longitude: 72.852 },
              },
            },
          ],
          legs: [{ leg_type: "ACTIVE", steps: ["_p~iF~ps|U_ulLnnqC"] }],
        },
      }),
    }));

    const client = new BlaBlaCarClient({
      transport,
      cache: new ClientCache(),
      minDelayMs: 0,
    });

    const first = await client.getRideRoute("ride-cached");
    const second = await client.getRideRoute("ride-cached");
    expect(first?.rideId).toBe("ride-cached");
    expect(second?.decodedPath).toHaveLength(2);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("serializes active server-side facet flags into /trip/search/map queries cleanly", async () => {
    const transport = vi.fn(async () => ({
      status: 200,
      ok: true,
      contentType: "application/json",
      bodyText: JSON.stringify({
        search_uuid: "u-facets",
        results_map: { trips_count: 0, trips: [] },
      }),
    }));

    const client = new BlaBlaCarClient({
      transport,
      cache: new ClientCache(),
      minDelayMs: 0,
    });

    expect(
      buildServerFacetKey({
        power: false,
        electric_vehicle: true,
        smokers: false,
        pets: true,
      })
    ).toBe("electric_vehicle|pets");

    await client.fetchSearchMap(
      {
        fromLabel: "Goregaon",
        toLabel: "Kharadi",
        departureDate: "2026-12-12",
        requestedSeats: 1,
        supply: "CARPOOLING",
        searchCoordinates: {
          departure: { latitude: 19.166256, longitude: 72.852569 },
          arrival: { latitude: 18.553931, longitude: 73.947625 },
        },
        pageUrl: "https://www.blablacar.in/search",
      },
      {
        power: true,
        electric_vehicle: true,
        smokers: false,
        pets: false,
      }
    );

    const calledUrl = new URL((transport.mock.calls[0] as unknown as [string])[0]);
    expect(calledUrl.searchParams.get("f[power]")).toBe("true");
    expect(calledUrl.searchParams.get("f[electric_vehicle]")).toBe("true");
    expect(calledUrl.searchParams.get("f[smokers]")).toBeNull();
    expect(calledUrl.searchParams.get("f[pets]")).toBeNull();
  });

  it("fetches and caches /ride/v3 details lazily with trip source and id", async () => {
    const transport = vi.fn(async () => ({
      status: 200,
      ok: true,
      contentType: "application/json",
      bodyText: JSON.stringify({
        trip_conditions: [
          {
            driver: {
              profile: { info: [] },
              preferences: [
                { type: "VEHICLE", label: "Grey Tata Nexon EV" },
                { type: "ELECTRIC_VEHICLE", label: "Electric vehicle" },
              ],
            },
          },
        ],
      }),
    }));

    const client = new BlaBlaCarClient({
      transport,
      cache: new ClientCache(),
      minDelayMs: 0,
    });

    const first = await client.getRideDetails(
      { id: "ride-ev-1", source: "CARPOOLING" },
      { requestedSeats: 2, searchUuid: "su-1" }
    );
    const second = await client.getRideDetails(
      { id: "ride-ev-1", source: "CARPOOLING" },
      { requestedSeats: 2, searchUuid: "su-1" }
    );
    expect(first?.vehicle).toBe("Grey Tata Nexon EV");
    expect(first?.isElectric).toBe(true);
    expect(second?.vehicle).toBe("Grey Tata Nexon EV");
    expect(transport).toHaveBeenCalledTimes(1);

    const calledUrl = new URL((transport.mock.calls[0] as unknown as [string])[0]);
    expect(calledUrl.pathname).toBe("/ride/v3");
    expect(calledUrl.searchParams.get("id")).toBe("ride-ev-1");
    expect(calledUrl.searchParams.get("source")).toBe("CARPOOLING");
    expect(calledUrl.searchParams.get("requested_seats")).toBe("2");
    expect(calledUrl.searchParams.get("search_uuid")).toBe("su-1");
  });
});
