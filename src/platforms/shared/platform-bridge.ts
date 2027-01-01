/**
 * Optional native bridge exposed by the Android Kotlin WebView shell on `window.BetterBlaCarNative`.
 * Extensions and Userscripts leave this undefined and continue working unchanged.
 */
export interface AndroidNativeBridge {
  openExternalUrl: (url: string) => void;
  openExternalUrlWithMode?: (url: string, mode: string) => void;
  haptic?: (kind: string) => void;
  resetGuestSession?: () => void;
  setWebViewVisible?: (visible: boolean) => void;
  notifyUiState?: (state: string) => void;
  getInitialSharedUrl?: () => string;
  clearInitialSharedUrl?: () => void;
  saveLocalJson?: (key: string, json: string) => void;
  loadLocalJson?: (key: string) => string;
  getSafeAreaInsets?: () => string;
}

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function getAndroidBridge(): AndroidNativeBridge | null {
  if (typeof window === "undefined") return null;
  const candidate = (window as unknown as { BetterBlaCarNative?: AndroidNativeBridge })
    .BetterBlaCarNative;
  if (!candidate || typeof candidate.openExternalUrl !== "function") return null;
  return candidate;
}

export function parseSafeAreaInsets(raw: string | undefined): SafeAreaInsets {
  const zero: SafeAreaInsets = { top: 0, right: 0, bottom: 0, left: 0 };
  if (!raw) return zero;
  try {
    const parsed = JSON.parse(raw) as Partial<SafeAreaInsets>;
    return {
      top: Number.isFinite(parsed.top) ? Math.max(0, Number(parsed.top)) : 0,
      right: Number.isFinite(parsed.right) ? Math.max(0, Number(parsed.right)) : 0,
      bottom: Number.isFinite(parsed.bottom) ? Math.max(0, Number(parsed.bottom)) : 0,
      left: Number.isFinite(parsed.left) ? Math.max(0, Number(parsed.left)) : 0,
    };
  } catch {
    return zero;
  }
}

export function loadPersistedJson<T>(
  key: string,
  fallback: T,
  bridge: AndroidNativeBridge | null
): T {
  try {
    const raw = bridge?.loadLocalJson?.(key) || localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function savePersistedJson<T>(
  key: string,
  value: T,
  bridge: AndroidNativeBridge | null
): void {
  try {
    const json = JSON.stringify(value);
    if (bridge?.saveLocalJson) {
      bridge.saveLocalJson(key, json);
    } else {
      localStorage.setItem(key, json);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export type BookLinkMode = "app" | "browser";

export interface AndroidAppSettings {
  bookLinkMode: BookLinkMode;
  defaultMaxPickupKm: number | null;
  defaultMaxDropoffKm: number | null;
  defaultMaxPrice: number | null;
  defaultSortBy: "COMBINED" | "PICKUP_DIST" | "DROPOFF_DIST" | "MAX_ENDPOINT" | "DEPARTURE_TIME" | "PRICE";
  defaultAcOnly: boolean;
  defaultMax2BackOnly: boolean;
  defaultInstantBookingOnly: boolean;
  defaultVerifiedOnly: boolean;
  defaultUseCorridorMatch: boolean;
}

export const DEFAULT_ANDROID_SETTINGS: AndroidAppSettings = {
  bookLinkMode: "app",
  defaultMaxPickupKm: null,
  defaultMaxDropoffKm: null,
  defaultMaxPrice: null,
  defaultSortBy: "COMBINED",
  defaultAcOnly: false,
  defaultMax2BackOnly: false,
  defaultInstantBookingOnly: false,
  defaultVerifiedOnly: false,
  defaultUseCorridorMatch: true,
};

const VALID_SORT_MODES = new Set<AndroidAppSettings["defaultSortBy"]>([
  "COMBINED",
  "PICKUP_DIST",
  "DROPOFF_DIST",
  "MAX_ENDPOINT",
  "DEPARTURE_TIME",
  "PRICE",
]);

function normalizeKmOrNull(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function normalizeAndroidSettings(raw: Partial<AndroidAppSettings> | null | undefined): AndroidAppSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_ANDROID_SETTINGS };
  const sort =
    raw.defaultSortBy && VALID_SORT_MODES.has(raw.defaultSortBy)
      ? raw.defaultSortBy
      : DEFAULT_ANDROID_SETTINGS.defaultSortBy;
  return {
    bookLinkMode: raw.bookLinkMode === "browser" ? "browser" : "app",
    defaultMaxPickupKm: normalizeKmOrNull(raw.defaultMaxPickupKm),
    defaultMaxDropoffKm: normalizeKmOrNull(raw.defaultMaxDropoffKm),
    defaultMaxPrice: normalizeKmOrNull(raw.defaultMaxPrice),
    defaultSortBy: sort,
    defaultAcOnly: Boolean(raw.defaultAcOnly),
    defaultMax2BackOnly: Boolean(raw.defaultMax2BackOnly),
    defaultInstantBookingOnly: Boolean(raw.defaultInstantBookingOnly),
    defaultVerifiedOnly: Boolean(raw.defaultVerifiedOnly),
    defaultUseCorridorMatch:
      raw.defaultUseCorridorMatch === undefined
        ? DEFAULT_ANDROID_SETTINGS.defaultUseCorridorMatch
        : Boolean(raw.defaultUseCorridorMatch),
  };
}
