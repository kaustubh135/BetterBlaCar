import type { Coordinates, LocationSuggestion } from "../types";

export interface NominatimSearchOptions {
  countryCode?: string;
  viewbox?: string;
  fetchFn?: typeof fetch;
}

/**
 * Computes a padded geographic bounding box (viewbox) around a search's origin and destination
 * so Nominatim prioritizes stops within the active travel corridor.
 */
export function computeCorridorViewbox(
  searchCoordinates?: { departure: Coordinates; arrival: Coordinates },
  padDeg = 1.0
): string | undefined {
  if (!searchCoordinates) return undefined;
  const minLon = Math.min(searchCoordinates.departure.longitude, searchCoordinates.arrival.longitude) - padDeg;
  const maxLon = Math.max(searchCoordinates.departure.longitude, searchCoordinates.arrival.longitude) + padDeg;
  const minLat = Math.min(searchCoordinates.departure.latitude, searchCoordinates.arrival.latitude) - padDeg;
  const maxLat = Math.max(searchCoordinates.departure.latitude, searchCoordinates.arrival.latitude) + padDeg;
  return `${minLon.toFixed(4)},${maxLat.toFixed(4)},${maxLon.toFixed(4)},${minLat.toFixed(4)}`;
}

/**
 * Geocodes a place query via OpenStreetMap Nominatim into LocationSuggestion items
 * with direct lat/lng coordinates.
 */
export async function geocodeNominatim(
  rawQuery: string,
  options: NominatimSearchOptions = {}
): Promise<LocationSuggestion[]> {
  const q = rawQuery.trim();
  if (!q) return [];

  const params = new URLSearchParams({
    q,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
  });
  if (options.countryCode && options.countryCode.length === 2) {
    params.set("countrycodes", options.countryCode);
  }
  if (options.viewbox) {
    params.set("viewbox", options.viewbox);
  }

  const fetchImpl = options.fetchFn ?? fetch;
  const res = await fetchImpl(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: {
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Geocoder returned HTTP ${res.status}`);
  }

  const items = (await res.json()) as Array<{
    place_id?: number;
    lat?: string;
    lon?: string;
    name?: string;
    display_name?: string;
  }>;

  const suggestions: LocationSuggestion[] = [];
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx]!;
    const lat = Number(item.lat);
    const lon = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const display = item.display_name ?? item.name ?? q;
    const parts = display.split(",").map((s) => s.trim());
    const mainText = item.name || parts[0] || display;
    const secondaryText = parts.slice(1, 4).join(", ");
    suggestions.push({
      id: `nom:${item.place_id ?? idx}`,
      address: secondaryText ? `${mainText}, ${secondaryText}` : mainText,
      mainText,
      secondaryText,
      precise: true,
      types: ["GEOCODER"],
      coordinates: { latitude: lat, longitude: lon },
    });
  }

  return suggestions;
}

/**
 * Lightweight Nominatim reverse geocoder to show a friendly suburb/area label
 * while the user positions a pickup or dropoff pin on the map.
 */
export async function reverseGeocodeNominatim(
  coords: Coordinates,
  fetchFn?: typeof fetch
): Promise<string | null> {
  const params = new URLSearchParams({
    lat: coords.latitude.toFixed(6),
    lon: coords.longitude.toFixed(6),
    format: "jsonv2",
    zoom: "16",
    addressdetails: "1",
  });
  const fetchImpl = fetchFn ?? fetch;
  const res = await fetchImpl(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    name?: string;
    display_name?: string;
    address?: Record<string, string | undefined>;
  };
  const addr = data.address;
  const primary =
    data.name ||
    addr?.neighbourhood ||
    addr?.suburb ||
    addr?.quarter ||
    addr?.road ||
    addr?.town ||
    addr?.city_district;
  const city = addr?.city || addr?.town || addr?.county || addr?.state_district;
  if (primary && city && primary.toLowerCase() !== city.toLowerCase()) {
    return `${primary}, ${city}`;
  }
  if (primary) return primary;
  if (city) return city;
  if (data.display_name) {
    return data.display_name.split(",").slice(0, 2).map((s) => s.trim()).join(", ");
  }
  return null;
}
