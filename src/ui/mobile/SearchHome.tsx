import { useEffect, useRef, useState } from "preact/hooks";
import type {
  Coordinates,
  LocationSuggestion,
  RecentSearch,
  SavedPlace,
  SessionHealth,
} from "../../core/types";
import { IconClose, IconLink, IconSettings, IconStar, IconSwap } from "./icons";
import { SettingsSheet } from "./SettingsSheet";
import type { AndroidAppSettings } from "../../platforms/shared/platform-bridge";

interface SearchHomeProps {
  health: SessionHealth;
  settings: AndroidAppSettings;
  favorites: SavedPlace[];
  recentSearches: RecentSearch[];
  onSearchSuggestions: (query: string) => Promise<LocationSuggestion[]>;
  onResolvePlace: (
    suggestion: LocationSuggestion
  ) => Promise<{ name: string; coordinates: Coordinates } | null>;
  onSubmitSearch: (params: {
    from: SavedPlace;
    to: SavedPlace;
    departureDate: string;
    requestedSeats: number;
  }) => void;
  onOpenSearchUrl: (rawUrl: string) => string | null;
  onToggleFavorite: (place: SavedPlace) => void;
  onRemoveRecent: (id: string) => void;
  onSaveSettings: (next: AndroidAppSettings) => void;
  onResetGuestSession?: () => void;
  onShowBlaBlaCarPage?: () => void;
}

function getLocalIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function formatReadableDate(iso: string): string {
  if (!iso) return "Upcoming";
  if (iso === getLocalIsoDate(0)) return "Today";
  if (iso === getLocalIsoDate(1)) return "Tomorrow";
  return iso;
}

function samePlace(a: SavedPlace | null, b: SavedPlace): boolean {
  if (!a) return false;
  return (
    a.id === b.id ||
    (a.name.toLowerCase() === b.name.toLowerCase() &&
      Math.abs(a.coordinates.latitude - b.coordinates.latitude) < 0.002 &&
      Math.abs(a.coordinates.longitude - b.coordinates.longitude) < 0.002)
  );
}

interface StopSlotProps {
  id: string;
  caption: string;
  glyphClass: "pick" | "drop";
  placeholder: string;
  selected: SavedPlace | null;
  isFavorited: boolean;
  onSelect: (place: SavedPlace | null) => void;
  onToggleFavorite: (place: SavedPlace) => void;
  onSearchSuggestions: (query: string) => Promise<LocationSuggestion[]>;
  onResolvePlace: (
    suggestion: LocationSuggestion
  ) => Promise<{ name: string; coordinates: Coordinates } | null>;
}

function StopSlot({
  id,
  caption,
  glyphClass,
  placeholder,
  selected,
  isFavorited,
  onSelect,
  onToggleFavorite,
  onSearchSuggestions,
  onResolvePlace,
}: StopSlotProps) {
  const [query, setQuery] = useState(selected?.name ?? "");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const seqRef = useRef(0);
  const suppressRef = useRef(false);
  const isFloated = focused || query.length > 0;

  useEffect(() => {
    if (selected && selected.name !== query) {
      suppressRef.current = true;
      setQuery(selected.name);
      setSuggestions([]);
      setOpen(false);
      setError(null);
    } else if (!selected && query === "") {
      setSuggestions([]);
      setOpen(false);
    }
  }, [selected?.id, selected?.name]);

  useEffect(() => {
    if (suppressRef.current) {
      suppressRef.current = false;
      return;
    }
    const q = query.trim();
    if (!open || q.length < 3) {
      if (q.length < 3) setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      const seq = ++seqRef.current;
      setLoading(true);
      setError(null);
      try {
        const res = await onSearchSuggestions(q);
        if (seq !== seqRef.current) return;
        setSuggestions(res);
        if (res.length === 0) {
          setError("No matches — try adding a city name.");
        }
      } catch (err) {
        if (seq !== seqRef.current) return;
        setSuggestions([]);
        setError(err instanceof Error ? err.message : "Place lookup failed.");
      } finally {
        if (seq === seqRef.current) setLoading(false);
      }
    }, 360);
    return () => window.clearTimeout(timer);
  }, [query, open, onSearchSuggestions]);

  async function pick(s: LocationSuggestion) {
    setResolving(true);
    setError(null);
    try {
      const resolved = await onResolvePlace(s);
      if (!resolved) {
        setError("Could not resolve coordinates for that place.");
        return;
      }
      const next: SavedPlace = {
        id: s.id,
        name: s.mainText || resolved.name,
        secondaryText: s.secondaryText,
        coordinates: resolved.coordinates,
        placeId: s.id.startsWith("nom:") ? undefined : s.id,
      };
      suppressRef.current = true;
      setQuery(next.name);
      setSuggestions([]);
      setOpen(false);
      onSelect(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resolve location.");
    } finally {
      setResolving(false);
    }
  }

  return (
    <div class="te-stop-slot">
      <div class="te-stop-inner">
        <span class={`te-stop-glyph ${glyphClass}`} />
        <div
          class={`te-float-field ${isFloated ? "is-floated" : ""} ${focused ? "is-focused" : ""} ${
            glyphClass === "pick" ? "is-pick" : "is-drop"
          }`}
        >
          <label htmlFor={id} class="te-float-label">
            {caption}
          </label>
          <input
            id={id}
            type="text"
            class="te-stop-input"
            placeholder={focused ? placeholder : ""}
            value={query}
            autocomplete="off"
            onFocus={() => {
              setFocused(true);
              setOpen(true);
            }}
            onBlur={() => setFocused(false)}
            onInput={(e) => {
              e.stopPropagation();
              const val = (e.target as HTMLInputElement).value;
              setQuery(val);
              setOpen(true);
              if (selected && val !== selected.name) onSelect(null);
            }}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </div>
        {selected ? (
          <button
            type="button"
            class={`te-star-btn ${isFavorited ? "saved" : ""}`}
            aria-label={isFavorited ? "Remove saved stop" : "Save stop"}
            onClick={() => onToggleFavorite(selected)}
          >
            <IconStar size={16} filled={isFavorited} />
          </button>
        ) : query ? (
          <button
            type="button"
            class="te-star-btn"
            aria-label={`Clear ${caption}`}
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setError(null);
              onSelect(null);
            }}
          >
            <IconClose size={15} />
          </button>
        ) : null}
      </div>

      {selected?.secondaryText && <div class="te-stop-hint">{selected.secondaryText}</div>}
      {(loading || resolving) && (
        <div class="te-stop-hint te-inline-loader" style={{ color: "var(--te-ink-3)" }}>
          <span class="te-spinner te-spinner-sm" />
          <span>{resolving ? "Resolving location…" : "Searching…"}</span>
        </div>
      )}
      {error && <div class="te-stop-err">{error}</div>}

      {open && suggestions.length > 0 && (
        <ul class="te-suggest-list">
          {suggestions.map((s) => (
            <li
              key={s.id}
              class="te-suggest-item"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void pick(s)}
            >
              <div class="te-suggest-main">{s.mainText}</div>
              {s.secondaryText && <div class="te-suggest-sub">{s.secondaryText}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Transit Editorial custom search home screen for the standalone Android app.
 */
export function SearchHome({
  health,
  settings,
  favorites,
  recentSearches,
  onSearchSuggestions,
  onResolvePlace,
  onSubmitSearch,
  onOpenSearchUrl,
  onToggleFavorite,
  onRemoveRecent,
  onSaveSettings,
  onResetGuestSession,
  onShowBlaBlaCarPage,
}: SearchHomeProps) {
  const [fromPlace, setFromPlace] = useState<SavedPlace | null>(null);
  const [toPlace, setToPlace] = useState<SavedPlace | null>(null);
  const [departureDate, setDepartureDate] = useState(() => getLocalIsoDate(0));
  const [requestedSeats, setRequestedSeats] = useState(1);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteUrl, setPasteUrl] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [favTarget, setFavTarget] = useState<"from" | "to">("from");
  const [submitting, setSubmitting] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadedRecentHint, setLoadedRecentHint] = useState<string | null>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const todayIso = getLocalIsoDate(0);
  const tomorrowIso = getLocalIsoDate(1);
  const canSearch = Boolean(fromPlace && toPlace) && !submitting;

  const isFav = (p: SavedPlace | null) => p !== null && favorites.some((f) => samePlace(f, p));

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    if (!fromPlace || !toPlace || submitting) return;
    setSubmitting(true);
    onSubmitSearch({ from: fromPlace, to: toPlace, departureDate, requestedSeats });
    window.setTimeout(() => setSubmitting(false), 1500);
  };

  return (
    <div class="te-shell">
      <header class="te-home-head">
        <div class="te-brand">
          <div class="te-mark">
            BB
            <span class="te-mark-accent" />
          </div>
          <div>
            <div class="te-wordmark">BetterBlaCar</div>
            <div class="te-brand-sub">Less scrolling, more carpooling</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {health.circuitBreakerTripped && (
            <span class="te-guest-pill is-danger">
              <i class="te-dot" style={{ background: "var(--te-danger)" }} />
              Paused
            </span>
          )}
          <button
            type="button"
            class="te-icon-btn"
            title="Settings"
            aria-label="Settings"
            onClick={() => setSettingsOpen(true)}
          >
            <IconSettings size={16} />
          </button>
        </div>
      </header>

      <main class="te-scroll">
        <div class="te-home-body">
          <div>
            <h1 class="te-hero-title">Where are you heading?</h1>
            <p class="te-hero-sub">Exact stops, real routes, less scrolling.</p>
          </div>

          {health.circuitBreakerTripped && (
            <div class="te-alert">
              <div>{health.lastError ?? "BlaBlaCar requested a verification check."}</div>
              {onShowBlaBlaCarPage && (
                <button type="button" class="te-cta" onClick={onShowBlaBlaCarPage}>
                  Open BlaBlaCar page
                </button>
              )}
            </div>
          )}

          <form ref={composerRef} class="te-card" onSubmit={handleSubmit}>
            {loadedRecentHint && <div class="te-loaded-hint">{loadedRecentHint}</div>}
            <div class="te-route-composer">
              <StopSlot
                id="te-from"
                caption="Pickup"
                glyphClass="pick"
                placeholder="Type area or city"
                selected={fromPlace}
                isFavorited={isFav(fromPlace)}
                onSelect={(p) => {
                  setFromPlace(p);
                  if (p && !toPlace) setFavTarget("to");
                }}
                onToggleFavorite={onToggleFavorite}
                onSearchSuggestions={onSearchSuggestions}
                onResolvePlace={onResolvePlace}
              />

              <div class="te-stop-divider" />

              <button
                type="button"
                class="te-swap-fab"
                aria-label="Swap pickup and dropoff"
                onClick={() => {
                  setFromPlace(toPlace);
                  setToPlace(fromPlace);
                }}
              >
                <IconSwap size={15} />
              </button>

              <StopSlot
                id="te-to"
                caption="Dropoff"
                glyphClass="drop"
                placeholder="Type area or city"
                selected={toPlace}
                isFavorited={isFav(toPlace)}
                onSelect={setToPlace}
                onToggleFavorite={onToggleFavorite}
                onSearchSuggestions={onSearchSuggestions}
                onResolvePlace={onResolvePlace}
              />
            </div>

            <div class="te-meta-row">
              <div>
                <label htmlFor="te-date" class="te-field-label">
                  Date
                </label>
                <input
                  id="te-date"
                  type="date"
                  class="te-date-input"
                  value={departureDate}
                  min={todayIso}
                  onInput={(e) => setDepartureDate((e.target as HTMLInputElement).value)}
                />
              </div>

              <div>
                <span class="te-field-label">Seats</span>
                <div class="te-stepper">
                  <button
                    type="button"
                    class="te-step-btn"
                    disabled={requestedSeats <= 1}
                    onClick={() => setRequestedSeats((s) => Math.max(1, s - 1))}
                  >
                    −
                  </button>
                  <span class="te-step-val">{requestedSeats}</span>
                  <button
                    type="button"
                    class="te-step-btn"
                    disabled={requestedSeats >= 4}
                    onClick={() => setRequestedSeats((s) => Math.min(4, s + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div class="te-pill-group">
              <button
                type="button"
                class={`te-fchip ${departureDate === todayIso ? "on" : ""}`}
                onClick={() => setDepartureDate(todayIso)}
              >
                Today
              </button>
              <button
                type="button"
                class={`te-fchip ${departureDate === tomorrowIso ? "on" : ""}`}
                onClick={() => setDepartureDate(tomorrowIso)}
              >
                Tomorrow
              </button>
            </div>

            <button type="submit" class="te-cta" disabled={!canSearch}>
              {submitting ? (
                <>
                  <span class="te-spinner" />
                  <span>Finding rides…</span>
                </>
              ) : (
                "Find rides"
              )}
            </button>
          </form>

          {favorites.length > 0 && (
            <section class="te-card">
              <div class="te-sec-head">
                <span class="te-sec-title">Saved stops</span>
                <div class="te-pill-group">
                  <button
                    type="button"
                    class={`te-fchip ${favTarget === "from" ? "on" : ""}`}
                    style={{ minHeight: "26px", fontSize: "11px", padding: "0 9px" }}
                    onClick={() => setFavTarget("from")}
                  >
                    Pickup
                  </button>
                  <button
                    type="button"
                    class={`te-fchip ${favTarget === "to" ? "on" : ""}`}
                    style={{ minHeight: "26px", fontSize: "11px", padding: "0 9px" }}
                    onClick={() => setFavTarget("to")}
                  >
                    Dropoff
                  </button>
                </div>
              </div>
              <div class="te-pill-group">
                {favorites.map((fav) => (
                  <button
                    key={fav.id}
                    type="button"
                    class="te-fchip"
                    onClick={() => {
                      if (favTarget === "from") {
                        setFromPlace(fav);
                        if (!toPlace) setFavTarget("to");
                      } else {
                        setToPlace(fav);
                      }
                    }}
                  >
                    {fav.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {recentSearches.length > 0 && (
            <section class="te-card">
              <span class="te-sec-title">Recent searches</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {recentSearches.map((item) => {
                  const date =
                    item.departureDate && item.departureDate >= todayIso
                      ? item.departureDate
                      : todayIso;
                  return (
                    <div
                      key={item.id}
                      style={{ display: "flex", alignItems: "center", gap: "6px" }}
                    >
                      <button
                        type="button"
                        class="te-recent-btn"
                        onClick={() => {
                          setFromPlace(item.from);
                          setToPlace(item.to);
                          setDepartureDate(date);
                          setRequestedSeats(item.requestedSeats);
                          setLoadedRecentHint("Loaded into search — edit or tap Find rides.");
                          if (hintTimerRef.current !== null) {
                            window.clearTimeout(hintTimerRef.current);
                          }
                          hintTimerRef.current = window.setTimeout(() => {
                            setLoadedRecentHint(null);
                            hintTimerRef.current = null;
                          }, 2800);
                          composerRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div class="te-recent-route">
                            {item.from.name} → {item.to.name}
                          </div>
                          <div class="te-recent-meta">
                            {formatReadableDate(date)} · {item.requestedSeats} seat
                            {item.requestedSeats === 1 ? "" : "s"}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        class="te-icon-btn"
                        aria-label="Remove recent search"
                        style={{ width: "30px", height: "30px" }}
                        onClick={() => onRemoveRecent(item.id)}
                      >
                        <IconClose size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section class="te-card" style={{ padding: "10px 14px" }}>
            <button
              type="button"
              class="te-link-ghost"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "var(--te-ink-2)",
              }}
              onClick={() => setPasteOpen((p) => !p)}
            >
              <IconLink size={14} />
              <span>{pasteOpen ? "Hide link paste" : "Paste a blablacar.in search link"}</span>
            </button>
            {pasteOpen && (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
                <input
                  type="url"
                  class="te-input"
                  placeholder="https://www.blablacar.in/search?..."
                  value={pasteUrl}
                  onInput={(e) => {
                    e.stopPropagation();
                    setPasteUrl((e.target as HTMLInputElement).value);
                  }}
                />
                {pasteError && <div class="te-stop-err" style={{ paddingLeft: 0 }}>{pasteError}</div>}
                <button
                  type="button"
                  class="te-cta"
                  style={{ minHeight: "42px", fontSize: "13.5px" }}
                  onClick={() => {
                    const err = onOpenSearchUrl(pasteUrl.trim());
                    if (err) setPasteError(err);
                    else {
                      setPasteError(null);
                      setPasteUrl("");
                      setPasteOpen(false);
                    }
                  }}
                >
                  Open search link
                </button>
              </div>
            )}
          </section>

          <footer class="te-home-foot">
            Unofficial helper · Tapping <strong>Book</strong> opens{" "}
            {settings.bookLinkMode === "browser" ? "your browser" : "BlaBlaCar"}.
            {onShowBlaBlaCarPage && (
              <>
                {" "}
                <button type="button" class="te-link-ghost" onClick={onShowBlaBlaCarPage}>
                  View page
                </button>
              </>
            )}
          </footer>
        </div>
      </main>

      <SettingsSheet
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={(next) => onSaveSettings(next)}
        onResetSession={onResetGuestSession}
        onShowBlaBlaCarPage={onShowBlaBlaCarPage}
      />
    </div>
  );
}
