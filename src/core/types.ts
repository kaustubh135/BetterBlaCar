export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationAnchor {
  name: string;
  coordinates: Coordinates;
  placeId?: string;
}

export interface AmenityItem {
  id: string;
  label: string;
}

export interface NormalizedEndpoint {
  location: string;
  secondaryLocation?: string;
  time: string; // HH:mm
  coordinates: Coordinates;
}

export interface DriverInfo {
  name: string;
  rating: number | null;
  avatarUrl?: string;
  verified: boolean;
  superDriver: boolean;
}

export interface NormalizedTrip {
  id: string;
  source: string;
  tripUrl: string;
  departure: NormalizedEndpoint;
  arrival: NormalizedEndpoint;
  durationLabel: string;
  durationMinutes: number | null;
  priceAmount: number | null;
  priceFormatted: string;
  driver: DriverInfo;
  amenities: AmenityItem[];
  hasInstantBooking: boolean;
  hasAirConditioning: boolean;
  hasMax2InBack: boolean;
  hasVerifiedDriver: boolean;
  isFull: boolean;
  fromSource: "map" | "search_v9" | "ssr";
}

export interface RoutePin {
  pinType: string;
  city: string;
  address: string;
  coordinates: Coordinates;
  mapUrl?: string;
}

export interface RideRoute {
  rideId: string;
  fetchedAt: number;
  pins: RoutePin[];
  polylines: string[];
  decodedPath: Coordinates[];
}

export interface RidePreference {
  type: string;
  label: string;
}

export interface RideDetails {
  rideId: string;
  fetchedAt: number;
  vehicle?: string;
  isElectric: boolean;
  preferences: RidePreference[];
  driverMessage?: string;
}

export interface ScoredTrip extends NormalizedTrip {
  pickupDistanceKm: number;
  dropoffDistanceKm: number;
  corridorPickupKm: number | null;
  corridorDropoffKm: number | null;
  corridorForward: boolean | null;
  effectivePickupKm: number;
  effectiveDropoffKm: number;
  combinedScoreKm: number;
  maxEndpointKm: number;
  pickupAddress: string | null;
  dropoffAddress: string | null;
}

export interface AreaOption {
  name: string;
  count: number;
}

export interface SearchContext {
  fromLabel: string;
  toLabel: string;
  fromPlaceId?: string;
  toPlaceId?: string;
  departureDate: string;
  requestedSeats: number;
  supply: string;
  searchUuid?: string;
  searchFlowUuid?: string;
  searchCoordinates?: {
    departure: Coordinates;
    arrival: Coordinates;
  };
  pageUrl: string;
}

export type SortMode =
  | "COMBINED"
  | "PICKUP_DIST"
  | "DROPOFF_DIST"
  | "MAX_ENDPOINT"
  | "DEPARTURE_TIME"
  | "PRICE";

export type TimeWindow = "ALL" | "BEFORE_06" | "06_12" | "12_18" | "AFTER_18";

export type ServerFacetKey = "power" | "electric_vehicle" | "smokers" | "pets";

export type ServerFacetState = Record<ServerFacetKey, boolean>;

export interface FilterState {
  /** Maximum distance from pickup anchor in km, or null for Unlimited (Any). */
  maxPickupKm: number | null;
  /** Maximum distance from dropoff anchor in km, or null for Unlimited (Any). */
  maxDropoffKm: number | null;
  useCorridorMatch: boolean;
  verifiedOnly: boolean;
  instantBookingOnly: boolean;
  acOnly: boolean;
  max2BackOnly: boolean;
  maxPrice: number | null;
  timeWindow: TimeWindow;
  /** Optional custom departure start time in minutes since midnight (0..1439). */
  departureTimeMin: number | null;
  /** Optional custom departure end time in minutes since midnight (0..1439). */
  departureTimeMax: number | null;
  sortBy: SortMode;
  serverFacets: ServerFacetState;
  /** Multi-select filter on trip.departure.location (empty = any). */
  selectedDepartureAreas: string[];
  /** Multi-select filter on trip.arrival.location (empty = any). */
  selectedArrivalAreas: string[];
  /** Case-insensitive filter on departure area + loaded pickup pin street address. */
  departureAddressQuery: string;
  /** Case-insensitive filter on arrival area + loaded dropoff pin street address. */
  arrivalAddressQuery: string;
}

export type AuthMode = "guest" | "authenticated" | "unknown";

export interface SessionHealth {
  authMode: AuthMode;
  circuitBreakerTripped: boolean;
  lastStatus: number | null;
  lastError: string | null;
  requestsMade: number;
  hasCapturedHeaders: boolean;
}

export interface CapturedHeaders {
  "x-client"?: string;
  "x-locale"?: string;
  "x-currency"?: string;
  "x-visitor-id"?: string;
}

export interface LocationSuggestion {
  id: string;
  address: string;
  mainText: string;
  secondaryText?: string;
  precise: boolean;
  types: string[];
  /** Present when resolved directly by a geocoder (e.g. Nominatim fallback). */
  coordinates?: Coordinates;
}

export interface SavedPlace {
  id: string;
  name: string;
  secondaryText?: string;
  coordinates: Coordinates;
  placeId?: string;
}

export interface RecentSearch {
  id: string;
  from: SavedPlace;
  to: SavedPlace;
  departureDate: string;
  requestedSeats: number;
  searchedAt: number;
}
