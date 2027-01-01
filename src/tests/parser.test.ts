import { describe, expect, it } from "vitest";
import {
  extractSsrCacheFromScriptText,
  parseRideDetailsResponse,
  parseRideRouteResponse,
  parseSearchMapResponse,
  parseSearchV9Response,
  parseSsrCache,
} from "../core/adapters/blablacar-parser";
import { parseSearchContextFromUrl } from "../core/adapters/search-context";

describe("BlaBlaCar parser adapters", () => {
  it("parses /trip/search/map snake_case responses accurately", () => {
    const payload = {
      search_uuid: "uuid-map-1",
      results_map: {
        trips_count: 2,
        trips: [
          {
            multimodal_id: { source: "CARPOOLING", id: "trip-abc" },
            travel_details: {
              itinerary: {
                departure: {
                  primary_location: "Goregaon East",
                  time: "21:30",
                  coordinates: { latitude: 19.165, longitude: 72.86 },
                },
                arrival: {
                  primary_location: "Kharadi",
                  time: "01:00",
                  coordinates: { latitude: 18.552, longitude: 73.941 },
                },
                total_duration: { label: "3h30" },
              },
              amenities: [
                { id: "AUTOMATIC_APPROVAL", label: "Instant Booking" },
                { id: "AIR_CONDITIONING", label: "Air conditioning" },
                { id: "TWO_MAX_IN_THE_BACK", label: "Max. 2 in the back" },
              ],
              provider: {
                profiles: [
                  {
                    driver: {
                      name: "Test Driver",
                      rating: "4.9",
                      status: { verified: {} },
                    },
                  },
                ],
              },
            },
            price: {
              tokenized_price: [
                { token_type: "CURRENCY", token: "₹" },
                { token_type: "INTEGER", token: "480" },
                { token_type: "FRACTION", token: ".00" },
              ],
            },
          },
        ],
      },
    };

    const res = parseSearchMapResponse(payload, { requestedSeats: 2 });
    expect(res.totalCount).toBe(2);
    expect(res.searchUuid).toBe("uuid-map-1");
    expect(res.trips).toHaveLength(1);
    const t = res.trips[0]!;
    expect(t.id).toBe("trip-abc");
    expect(t.priceAmount).toBe(480);
    expect(t.priceFormatted).toBe("₹480.00");
    expect(t.durationMinutes).toBe(210);
    expect(t.hasInstantBooking).toBe(true);
    expect(t.hasAirConditioning).toBe(true);
    expect(t.hasMax2InBack).toBe(true);
    expect(t.hasVerifiedDriver).toBe(true);
    expect(t.tripUrl).toContain("id=trip-abc");
    expect(t.tripUrl).toContain("requested_seats=2");
  });

  it("parses camelCase SSR __INFRASTRUCTURE__cache and raw /trip/search/v9 responses", () => {
    const ssrCache = {
      '/trip/search/v9?{"departure_date":"2026-12-11"}': {
        value: {
          searchUUID: "ssr-uuid",
          searchFlowUUID: "flow-uuid",
          resultsContent: {
            map: {
              searchCoordinates: {
                departure: { latitude: 19.166256, longitude: 72.852569 },
                arrival: { latitude: 18.553931, longitude: 73.947625 },
              },
              tripsCount: 150,
            },
            pagination: { nextPageCursor: "cGFnZT0x" },
            searchItems: [
              { type: "SUMMARY_HEADER", id: "SUMMARY_HEADER_0" },
              {
                type: "TRIP",
                multimodalId: { source: "CARPOOLING", id: "trip-ssr-1" },
                travelDetails: {
                  itinerary: {
                    departure: {
                      primaryLocation: "Mumbai",
                      time: "06:30",
                      coordinates: { latitude: 19.17, longitude: 72.86 },
                    },
                    arrival: {
                      primaryLocation: "Pune",
                      time: "09:45",
                      coordinates: { latitude: 18.56, longitude: 73.94 },
                    },
                    totalDuration: { label: "3h15" },
                  },
                  amenities: [],
                  provider: {
                    profiles: [{ type: "DRIVER", name: "Alex", rating: "4.8" }],
                  },
                },
                price: {
                  tokenizedPrice: [
                    { type: "CURRENCY", value: "₹" },
                    { type: "INTEGER", value: "450" },
                  ],
                },
              },
            ],
          },
        },
      },
    };

    const parsed = parseSsrCache(ssrCache);
    expect(parsed).not.toBeNull();
    expect(parsed!.searchCoordinates?.departure.latitude).toBeCloseTo(19.166256, 5);
    expect(parsed!.trips).toHaveLength(1);
    expect(parsed!.trips[0]!.driver.name).toBe("Alex");
    expect(parsed!.trips[0]!.priceAmount).toBe(450);
    expect(parsed!.nextPageCursor).toBe("cGFnZT0x");

    const v9Raw = parseSearchV9Response({
      search_uuid: "raw-1",
      results: {
        search_items: [],
        map: {
          search_coordinates: {
            departure: { latitude: 19.1, longitude: 72.8 },
            arrival: { latitude: 18.5, longitude: 73.9 },
          },
        },
      },
    });
    expect(v9Raw.searchCoordinates?.arrival.longitude).toBe(73.9);
  });

  it("parses /ride-route response pins and encoded polylines", () => {
    const route = parseRideRouteResponse("r1", {
      route: {
        pins: [
          {
            pin_type: "ACTIVE",
            place: {
              city: "Mumbai",
              address: "Goregaon East",
              coordinates: { latitude: 19.1701, longitude: 72.8602 },
            },
          },
          {
            pin_type: "ARRIVAL",
            place: {
              city: "Pune",
              address: "Kharadi",
              coordinates: { latitude: 18.5539, longitude: 73.9476 },
            },
          },
        ],
        legs: [{ leg_type: "ACTIVE", steps: ["_p~iF~ps|U_ulLnnqC"] }],
      },
    });

    expect(route).not.toBeNull();
    expect(route!.pins).toHaveLength(2);
    expect(route!.decodedPath).toHaveLength(2);
  });

  it("parses BlaBlaCar /search URL parameters into SearchContext", () => {
    const ctx = parseSearchContextFromUrl(
      "https://www.blablacar.in/search?fn=Goregaon&tn=Kharadi&db=2026-12-11&seats=2&from_place_id=abc&to_place_id=def&transport_type=CARPOOLING"
    );
    expect(ctx).not.toBeNull();
    expect(ctx!.fromLabel).toBe("Goregaon");
    expect(ctx!.toLabel).toBe("Kharadi");
    expect(ctx!.requestedSeats).toBe(2);
    expect(ctx!.fromPlaceId).toBe("abc");
  });

  it("parses /ride/v3 trip_conditions driver vehicle model, EV preference, and driver note", () => {
    const details = parseRideDetailsResponse("ride-car-1", {
      trip_conditions: [
        { single_fare: { code: "STANDARD" } },
        {
          driver: {
            profile: {
              info: [
                { cancellation_rate: { code: "NEVER", label: "Never cancels" } },
                { driver_message: { message: "Leaving strictly on time from West Express Hwy." } },
              ],
            },
            preferences: [
              { type: "NO_SMOKING", label: "No smoking" },
              { type: "VEHICLE", label: "White Hyundai Creta" },
              { type: "ELECTRIC_VEHICLE", label: "Electric vehicle" },
            ],
          },
        },
      ],
    });

    expect(details).not.toBeNull();
    expect(details!.vehicle).toBe("White Hyundai Creta");
    expect(details!.isElectric).toBe(true);
    expect(details!.driverMessage).toBe("Leaving strictly on time from West Express Hwy.");

    const noCar = parseRideDetailsResponse("ride-car-2", {
      trip_conditions: [
        {
          driver: {
            profile: { info: [] },
            preferences: [{ type: "NO_PETS", label: "No pets" }],
          },
        },
      ],
    });
    expect(noCar).not.toBeNull();
    expect(noCar!.vehicle).toBeUndefined();
    expect(noCar!.isElectric).toBe(false);

    const carrierOnly = parseRideDetailsResponse("ride-car-3", {
      trip_conditions: [
        {
          vehicles_information: {
            carriers: [{ vehicle: { title: "AC Volvo Multi-Axle" } }],
          },
        },
      ],
    });
    expect(carrierOnly?.vehicle).toBe("AC Volvo Multi-Axle");
  });

  it("extracts SSR __INFRASTRUCTURE__cache containing undefined values from script text", () => {
    const scriptText =
      'window["__INFRASTRUCTURE__cache"]={"/trip/search/v9?foo=1":{"value":{"searchUUID":"u1","showMore":undefined}}};window["__OTHER"]=1;';
    const extracted = extractSsrCacheFromScriptText(scriptText) as Record<string, any>;
    expect(extracted).not.toBeNull();
    expect(extracted['/trip/search/v9?foo=1'].value.searchUUID).toBe("u1");
    expect(extracted['/trip/search/v9?foo=1'].value.showMore).toBeNull();
  });
});
