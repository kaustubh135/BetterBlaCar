import type { Coordinates, SearchContext } from "../types";

export function isBlaBlaCarSearchUrl(href: string): boolean {
  try {
    const url = new URL(href);
    return url.pathname === "/search" || url.pathname.startsWith("/search-car-sharing");
  } catch {
    return false;
  }
}

export function parseSearchContextFromUrl(
  href: string,
  fallbackCoords?: { departure: Coordinates; arrival: Coordinates }
): SearchContext | null {
  try {
    const url = new URL(href);
    if (!isBlaBlaCarSearchUrl(href)) return null;
    const p = url.searchParams;

    const fromLabel = p.get("fn") ?? "Origin";
    const toLabel = p.get("tn") ?? "Destination";
    const departureDate = p.get("db") ?? "";
    const seatsRaw = parseInt(p.get("seats") ?? "1", 10);
    const requestedSeats = Number.isFinite(seatsRaw) && seatsRaw >= 1 ? seatsRaw : 1;
    const supply = (p.get("transport_type") ?? p.get("supply") ?? "CARPOOLING").toUpperCase();

    return {
      fromLabel,
      toLabel,
      fromPlaceId: p.get("from_place_id") ?? undefined,
      toPlaceId: p.get("to_place_id") ?? undefined,
      departureDate,
      requestedSeats,
      supply: supply === "ALL" ? "ALL" : "CARPOOLING",
      searchUuid: p.get("search_uuid") ?? undefined,
      searchFlowUuid: p.get("search_flow_uuid") ?? undefined,
      searchCoordinates: fallbackCoords,
      pageUrl: href,
    };
  } catch {
    return null;
  }
}
