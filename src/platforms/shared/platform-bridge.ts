/**
 * Optional native bridge exposed by the Android Kotlin WebView shell on `window.BetterBlaCarNative`.
 * Extensions and Userscripts leave this undefined and continue working unchanged.
 */
export interface AndroidNativeBridge {
  openExternalUrl: (url: string) => void;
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
