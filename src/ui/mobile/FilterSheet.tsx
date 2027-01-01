import { useState } from "preact/hooks";
import { DEFAULT_FILTER_STATE, formatMinutesOfDay, parseMinutesOfDay } from "../../core/filters";
import { formatRadiusLimit } from "../../core/geo";
import type {
  AreaOption,
  FilterState,
  LocationAnchor,
  LocationSuggestion,
  ServerFacetKey,
  SessionHealth,
  SortMode,
} from "../../core/types";
import { IconClose, IconPin, IconSearch } from "./icons";
import type { AndroidAppSettings } from "../../platforms/shared/platform-bridge";

export type SheetMode = "none" | "radius" | "price" | "time" | "all" | "session";

interface FilterSheetProps {
  mode: SheetMode;
  filters: FilterState;
  matchedCount: number;
  loadedCount: number;
  totalAvailableCount: number;
  routesCachedCount: number;
  health: SessionHealth;
  originAnchor: LocationAnchor | null;
  destAnchor: LocationAnchor | null;
  hasCustomAnchors: boolean;
  departureAreas: AreaOption[];
  arrivalAreas: AreaOption[];
  isBatchFetchingRoutes: boolean;
  canFetchMoreRoutes: boolean;
  isLoadingFacet: boolean;
  onClose: () => void;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  onPickPinOnMap: (target: "origin" | "destination") => void;
  onSearchSuggestions: (query: string) => Promise<LocationSuggestion[]>;
  onSelectSuggestion: (
    target: "origin" | "destination",
    suggestion: LocationSuggestion
  ) => Promise<void>;
  onResetAnchors: () => void;
  onBatchFetchRoutes: () => void;
  onResetCircuitBreaker: () => void;
  onResetGuestSession?: () => void;
  onShowNativeWebView?: () => void;
}

const SLIDER_MAX_KM = 30;
const SLIDER_ANY_VAL = 31;

const RADIUS_PRESETS: Array<{ label: string; value: number | null }> = [
  { label: "Any", value: null },
  { label: "≤ 5 km", value: 5 },
  { label: "≤ 10 km", value: 10 },
  { label: "≤ 15 km", value: 15 },
  { label: "≤ 20 km", value: 20 },
];

const PRICE_PRESETS: Array<{ label: string; value: number | null }> = [
  { label: "Any", value: null },
  { label: "≤ ₹400", value: 400 },
  { label: "≤ ₹500", value: 500 },
  { label: "≤ ₹650", value: 650 },
];

const TIME_PRESETS: Array<{
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { label: "Any", min: null, max: null },
  { label: "Morning", min: 360, max: 720 },
  { label: "Afternoon", min: 720, max: 1080 },
  { label: "Evening", min: 1080, max: 1320 },
  { label: "Night", min: 1320, max: 360 },
];

const FACET_OPTIONS: Array<{ key: ServerFacetKey; label: string }> = [
  { key: "power", label: "Power outlet" },
  { key: "electric_vehicle", label: "EV" },
  { key: "pets", label: "Pets" },
  { key: "smokers", label: "Smoking" },
];

export function formatTimeRangeLabel(filters: FilterState): string | null {
  if (filters.departureTimeMin === null && filters.departureTimeMax === null) {
    return null;
  }
  const from = formatMinutesOfDay(filters.departureTimeMin ?? 0);
  const to = formatMinutesOfDay(filters.departureTimeMax ?? 1439);
  return `${from}–${to}`;
}

export function FilterSheet({
  mode,
  filters,
  matchedCount,
  loadedCount,
  totalAvailableCount,
  routesCachedCount,
  health,
  originAnchor,
  destAnchor,
  hasCustomAnchors,
  departureAreas,
  arrivalAreas,
  isBatchFetchingRoutes,
  canFetchMoreRoutes,
  isLoadingFacet,
  onClose,
  onChangeFilters,
  onResetFilters,
  onPickPinOnMap,
  onSearchSuggestions,
  onSelectSuggestion,
  onResetAnchors,
  onBatchFetchRoutes,
  onResetCircuitBreaker,
  onResetGuestSession,
  onShowNativeWebView,
}: FilterSheetProps) {
  const [searchTarget, setSearchTarget] = useState<"origin" | "destination" | null>(null);
  const [locQuery, setLocQuery] = useState("");
  const [locResults, setLocResults] = useState<LocationSuggestion[]>([]);
  const [locBusy, setLocBusy] = useState(false);

  if (mode === "none") return null;

  const update = <K extends keyof FilterState>(key: K, val: FilterState[K]) => {
    onChangeFilters({ ...filters, [key]: val });
  };

  const toggleArea = (key: "selectedDepartureAreas" | "selectedArrivalAreas", area: string) => {
    const prev = filters[key];
    update(key, prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]);
  };

  const toggleFacet = (key: ServerFacetKey) => {
    onChangeFilters({
      ...filters,
      serverFacets: { ...filters.serverFacets, [key]: !filters.serverFacets[key] },
    });
  };

  const runLocSearch = async (q: string) => {
    if (!q.trim()) return;
    setLocBusy(true);
    try {
      setLocResults(await onSearchSuggestions(q.trim()));
    } catch {
      setLocResults([]);
    } finally {
      setLocBusy(false);
    }
  };

  const title =
    mode === "radius"
      ? "Distance limits"
      : mode === "price"
        ? "Max price"
        : mode === "time"
          ? "Departure time"
          : mode === "session"
            ? "Session & activity"
            : "Filters";

  const minVal = filters.departureTimeMin ?? 0;
  const maxVal = filters.departureTimeMax ?? 1439;
  const isWrap = minVal > maxVal;
  const leftPct = (minVal / 1439) * 100;
  const rightPct = (maxVal / 1439) * 100;

  return (
    <div class="te-backdrop" onClick={onClose}>
      <div class="te-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div class="te-grabber" />
        <div class="te-sheet-head">
          <span class="te-sheet-title">{title}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {mode !== "session" && (
              <button
                type="button"
                class="te-link-ghost"
                onClick={() => {
                  if (mode === "radius") {
                    onChangeFilters({ ...filters, maxPickupKm: null, maxDropoffKm: null });
                  } else if (mode === "price") {
                    update("maxPrice", null);
                  } else if (mode === "time") {
                    onChangeFilters({
                      ...filters,
                      timeWindow: "ALL",
                      departureTimeMin: null,
                      departureTimeMax: null,
                    });
                  } else {
                    onResetFilters();
                  }
                }}
              >
                {mode === "all" ? "Reset all" : "Clear"}
              </button>
            )}
            <button type="button" class="te-icon-btn" aria-label="Close" onClick={onClose}>
              <IconClose size={15} />
            </button>
          </div>
        </div>

        <div class="te-sheet-body">
          {/* SESSION INFO */}
          {mode === "session" && (
            <>
              <div>
                <div class="te-info-row">
                  <span>Session mode</span>
                  <strong style={{ color: "var(--te-pickup)" }}>
                    {health.authMode === "authenticated" ? "Signed in" : "Guest (No login)"}
                  </strong>
                </div>
                <div class="te-info-row">
                  <span>Rides loaded</span>
                  <strong>
                    {loadedCount}
                    {totalAvailableCount > loadedCount ? ` / ${totalAvailableCount}` : ""}
                  </strong>
                </div>
                <div class="te-info-row">
                  <span>Cached routes (6h)</span>
                  <strong>{routesCachedCount}</strong>
                </div>
                <div class="te-info-row" style={{ borderBottom: "none" }}>
                  <span>Requests this session</span>
                  <strong>{health.requestsMade}</strong>
                </div>
              </div>

              {health.circuitBreakerTripped && (
                <div class="te-alert">
                  <div>{health.lastError ?? "Requests paused after a verification check."}</div>
                  <button
                    type="button"
                    class="te-btn-dark"
                    style={{ justifyContent: "center", minHeight: "38px" }}
                    onClick={onResetCircuitBreaker}
                  >
                    Resume requests
                  </button>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {onResetGuestSession && (
                  <button
                    type="button"
                    class="te-btn-soft"
                    style={{ justifyContent: "center", minHeight: "42px" }}
                    onClick={() => {
                      onClose();
                      onResetGuestSession();
                    }}
                  >
                    Reset guest session (keeps saved stops)
                  </button>
                )}
                {onShowNativeWebView && (
                  <button
                    type="button"
                    class="te-btn-soft"
                    style={{ justifyContent: "center", minHeight: "42px" }}
                    onClick={() => {
                      onClose();
                      onShowNativeWebView();
                    }}
                  >
                    Open raw BlaBlaCar page
                  </button>
                )}
              </div>
            </>
          )}

          {/* RADIUS & STOPS */}
          {(mode === "radius" || mode === "all") && (
            <section class="te-fs-sec">
              <div class="te-fs-row">
                <span class="te-fs-label">Pickup within</span>
                <span class="te-fs-val pick">{formatRadiusLimit(filters.maxPickupKm)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max={String(SLIDER_ANY_VAL)}
                step="0.5"
                class="te-range pick"
                value={filters.maxPickupKm === null ? SLIDER_ANY_VAL : filters.maxPickupKm}
                onInput={(e) => {
                  const v = Number((e.target as HTMLInputElement).value);
                  update("maxPickupKm", v > SLIDER_MAX_KM ? null : v);
                }}
              />

              <div class="te-fs-row" style={{ marginTop: "2px" }}>
                <span class="te-fs-label">Dropoff within</span>
                <span class="te-fs-val drop">{formatRadiusLimit(filters.maxDropoffKm)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max={String(SLIDER_ANY_VAL)}
                step="0.5"
                class="te-range drop"
                value={filters.maxDropoffKm === null ? SLIDER_ANY_VAL : filters.maxDropoffKm}
                onInput={(e) => {
                  const v = Number((e.target as HTMLInputElement).value);
                  update("maxDropoffKm", v > SLIDER_MAX_KM ? null : v);
                }}
              />

              <div class="te-pill-group">
                {RADIUS_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    class={`te-fchip ${
                      filters.maxPickupKm === p.value && filters.maxDropoffKm === p.value
                        ? "on"
                        : ""
                    }`}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        maxPickupKm: p.value,
                        maxDropoffKm: p.value,
                      })
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Stop Anchors */}
              <div style={{ display: "flex", flexDirection: "column", gap: "7px", marginTop: "6px" }}>
                <div class="te-fs-row">
                  <span class="te-sec-title">Adjust exact pins</span>
                  {hasCustomAnchors && (
                    <button type="button" class="te-link-ghost" onClick={onResetAnchors}>
                      Restore original
                    </button>
                  )}
                </div>

                {(
                  [
                    { key: "origin" as const, label: "Pickup", color: "var(--te-pickup)", anchor: originAnchor },
                    { key: "destination" as const, label: "Dropoff", color: "var(--te-dropoff)", anchor: destAnchor },
                  ]
                ).map((item) => (
                  <div key={item.key} class="te-anchor-row">
                    <div class="te-anchor-meta">
                      <i class="te-dot" style={{ background: item.color }} />
                      <span class="te-anchor-name">{item.anchor?.name ?? item.label}</span>
                    </div>
                    <div style={{ display: "flex", gap: "5px", flexShrink: 0 }}>
                      <button
                        type="button"
                        class="te-btn-soft"
                        onClick={() => {
                          onClose();
                          onPickPinOnMap(item.key);
                        }}
                      >
                        <IconPin size={12} /> Pin
                      </button>
                      <button
                        type="button"
                        class="te-btn-soft"
                        onClick={() => {
                          setSearchTarget((prev) => (prev === item.key ? null : item.key));
                          setLocQuery("");
                          setLocResults([]);
                        }}
                      >
                        <IconSearch size={12} /> Edit
                      </button>
                    </div>
                  </div>
                ))}

                {searchTarget && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <input
                        type="text"
                        class="te-input"
                        placeholder={`Search ${searchTarget === "origin" ? "pickup" : "dropoff"} area...`}
                        value={locQuery}
                        onInput={(e) => {
                          e.stopPropagation();
                          setLocQuery((e.target as HTMLInputElement).value);
                        }}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void runLocSearch(locQuery);
                          }
                        }}
                      />
                      <button
                        type="button"
                        class="te-btn-dark"
                        style={{ minHeight: "42px", padding: "0 14px" }}
                        disabled={locBusy}
                        onClick={() => void runLocSearch(locQuery)}
                      >
                        {locBusy ? <span class="te-spinner te-spinner-sm" /> : "Go"}
                      </button>
                    </div>
                    {locResults.length > 0 && (
                      <ul class="te-suggest-list" style={{ marginTop: 0 }}>
                        {locResults.map((s) => (
                          <li
                            key={s.id}
                            class="te-suggest-item"
                            onClick={async () => {
                              await onSelectSuggestion(searchTarget, s);
                              setSearchTarget(null);
                              setLocResults([]);
                            }}
                          >
                            <div class="te-suggest-main">{s.mainText}</div>
                            {s.secondaryText && <div class="te-suggest-sub">{s.secondaryText}</div>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* CUSTOM DEPARTURE TIME RANGE */}
          {(mode === "time" || mode === "all") && (
            <section class="te-fs-sec">
              <div class="te-fs-row">
                <span class="te-fs-label">Departure time</span>
                <span class="te-fs-val route">
                  {formatTimeRangeLabel(filters) ?? "Any time"}
                </span>
              </div>

              <div class="te-time-boxes">
                <div class="te-time-box">
                  <span>FROM</span>
                  <input
                    type="time"
                    value={formatMinutesOfDay(minVal)}
                    onInput={(e) => {
                      const mins = parseMinutesOfDay((e.target as HTMLInputElement).value);
                      if (mins !== null) {
                        onChangeFilters({
                          ...filters,
                          timeWindow: "ALL",
                          departureTimeMin: mins,
                          departureTimeMax: filters.departureTimeMax ?? 1439,
                        });
                      }
                    }}
                  />
                </div>
                <span style={{ color: "var(--te-ink-3)", fontWeight: 700 }}>→</span>
                <div class="te-time-box">
                  <span>TO</span>
                  <input
                    type="time"
                    value={formatMinutesOfDay(maxVal)}
                    onInput={(e) => {
                      const mins = parseMinutesOfDay((e.target as HTMLInputElement).value);
                      if (mins !== null) {
                        onChangeFilters({
                          ...filters,
                          timeWindow: "ALL",
                          departureTimeMin: filters.departureTimeMin ?? 0,
                          departureTimeMax: mins,
                        });
                      }
                    }}
                  />
                </div>
              </div>

              <div class="te-dual-wrap">
                <div class="te-dual-track" />
                {!isWrap ? (
                  <div
                    class="te-dual-fill"
                    style={{ left: `${leftPct}%`, width: `${Math.max(2, rightPct - leftPct)}%` }}
                  />
                ) : (
                  <>
                    <div
                      class="te-dual-fill"
                      style={{ left: `${leftPct}%`, width: `${100 - leftPct}%` }}
                    />
                    <div class="te-dual-fill" style={{ left: "0%", width: `${rightPct}%` }} />
                  </>
                )}
                <input
                  type="range"
                  min="0"
                  max="1425"
                  step="15"
                  class="te-dual-input"
                  aria-label="Start departure time"
                  value={minVal}
                  onInput={(e) => {
                    const v = Number((e.target as HTMLInputElement).value);
                    onChangeFilters({
                      ...filters,
                      timeWindow: "ALL",
                      departureTimeMin: v,
                      departureTimeMax: filters.departureTimeMax ?? 1439,
                    });
                  }}
                />
                <input
                  type="range"
                  min="15"
                  max="1439"
                  step="15"
                  class="te-dual-input"
                  aria-label="End departure time"
                  value={maxVal}
                  onInput={(e) => {
                    const v = Number((e.target as HTMLInputElement).value);
                    onChangeFilters({
                      ...filters,
                      timeWindow: "ALL",
                      departureTimeMin: filters.departureTimeMin ?? 0,
                      departureTimeMax: v,
                    });
                  }}
                />
              </div>

              <div class="te-pill-group">
                {TIME_PRESETS.map((p) => {
                  const active =
                    filters.departureTimeMin === p.min && filters.departureTimeMax === p.max;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      class={`te-fchip ${active ? "on" : ""}`}
                      onClick={() =>
                        onChangeFilters({
                          ...filters,
                          timeWindow: "ALL",
                          departureTimeMin: p.min,
                          departureTimeMax: p.max,
                        })
                      }
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
              {isWrap && (
                <div style={{ fontSize: "11px", color: "var(--te-ink-2)" }}>
                  Overnight range active — matches {formatMinutesOfDay(minVal)}–23:59 and 00:00–
                  {formatMinutesOfDay(maxVal)}.
                </div>
              )}
            </section>
          )}

          {/* MAX PRICE */}
          {(mode === "price" || mode === "all") && (
            <section class="te-fs-sec">
              <div class="te-fs-row">
                <span class="te-fs-label">Max price</span>
                <span class="te-fs-val pick">
                  {filters.maxPrice !== null ? `≤ ₹${filters.maxPrice}` : "Any price"}
                </span>
              </div>
              <div class="te-pill-group">
                {PRICE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    class={`te-fchip ${filters.maxPrice === p.value ? "on" : ""}`}
                    onClick={() => update("maxPrice", p.value)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="0"
                step="10"
                class="te-input"
                placeholder="Custom max price (₹)"
                value={filters.maxPrice ?? ""}
                onInput={(e) => {
                  e.stopPropagation();
                  const raw = (e.target as HTMLInputElement).value.trim();
                  update("maxPrice", raw === "" ? null : Number(raw));
                }}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </section>
          )}

          {/* FULL SHEET EXTRAS */}
          {mode === "all" && (
            <>
              <section class="te-fs-sec">
                <span class="te-fs-label">Sort order</span>
                <select
                  class="te-input"
                  value={filters.sortBy}
                  onChange={(e) =>
                    update("sortBy", (e.target as HTMLSelectElement).value as SortMode)
                  }
                >
                  <option value="COMBINED">Closest to both stops</option>
                  <option value="PICKUP_DIST">Closest pickup</option>
                  <option value="DROPOFF_DIST">Closest dropoff</option>
                  <option value="MAX_ENDPOINT">Minimize worst end</option>
                  <option value="DEPARTURE_TIME">Earliest departure</option>
                  <option value="PRICE">Lowest price</option>
                </select>
              </section>

              {departureAreas.length > 0 && (
                <section class="te-fs-sec">
                  <div class="te-fs-row">
                    <span class="te-fs-label">Pickup areas</span>
                    {filters.selectedDepartureAreas.length > 0 && (
                      <button
                        type="button"
                        class="te-link-ghost"
                        onClick={() => update("selectedDepartureAreas", [])}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div class="te-pill-group">
                    {departureAreas.slice(0, 12).map((a) => (
                      <button
                        key={a.name}
                        type="button"
                        class={`te-fchip ${
                          filters.selectedDepartureAreas.includes(a.name) ? "on" : ""
                        }`}
                        onClick={() => toggleArea("selectedDepartureAreas", a.name)}
                      >
                        {a.name} ({a.count})
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    class="te-input"
                    placeholder="Filter pickup street or area..."
                    value={filters.departureAddressQuery}
                    onInput={(e) => {
                      e.stopPropagation();
                      update("departureAddressQuery", (e.target as HTMLInputElement).value);
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </section>
              )}

              {arrivalAreas.length > 0 && (
                <section class="te-fs-sec">
                  <div class="te-fs-row">
                    <span class="te-fs-label">Dropoff areas</span>
                    {filters.selectedArrivalAreas.length > 0 && (
                      <button
                        type="button"
                        class="te-link-ghost"
                        onClick={() => update("selectedArrivalAreas", [])}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div class="te-pill-group">
                    {arrivalAreas.slice(0, 12).map((a) => (
                      <button
                        key={a.name}
                        type="button"
                        class={`te-fchip ${
                          filters.selectedArrivalAreas.includes(a.name) ? "on" : ""
                        }`}
                        onClick={() => toggleArea("selectedArrivalAreas", a.name)}
                      >
                        {a.name} ({a.count})
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    class="te-input"
                    placeholder="Filter dropoff street or area..."
                    value={filters.arrivalAddressQuery}
                    onInput={(e) => {
                      e.stopPropagation();
                      update("arrivalAddressQuery", (e.target as HTMLInputElement).value);
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  {canFetchMoreRoutes && (
                    <button
                      type="button"
                      class="te-link-ghost te-inline-loader"
                      style={{ alignSelf: "flex-start" }}
                      disabled={isBatchFetchingRoutes}
                      onClick={onBatchFetchRoutes}
                    >
                      {isBatchFetchingRoutes ? (
                        <>
                          <span class="te-spinner te-spinner-sm" />
                          <span>Loading addresses…</span>
                        </>
                      ) : (
                        `Load street addresses for top 5 (${routesCachedCount} cached)`
                      )}
                    </button>
                  )}
                </section>
              )}

              <section class="te-fs-sec">
                <span class="te-fs-label">Ride comfort</span>
                <div class="te-pill-group">
                  <button
                    type="button"
                    class={`te-fchip ${filters.acOnly ? "on" : ""}`}
                    onClick={() => update("acOnly", !filters.acOnly)}
                  >
                    AC
                  </button>
                  <button
                    type="button"
                    class={`te-fchip ${filters.max2BackOnly ? "on" : ""}`}
                    onClick={() => update("max2BackOnly", !filters.max2BackOnly)}
                  >
                    Max 2 back
                  </button>
                  <button
                    type="button"
                    class={`te-fchip ${filters.instantBookingOnly ? "on" : ""}`}
                    onClick={() => update("instantBookingOnly", !filters.instantBookingOnly)}
                  >
                    Instant book
                  </button>
                  <button
                    type="button"
                    class={`te-fchip ${filters.verifiedOnly ? "on" : ""}`}
                    onClick={() => update("verifiedOnly", !filters.verifiedOnly)}
                  >
                    Verified
                  </button>
                </div>
              </section>

              <section class="te-fs-sec">
                <div class="te-fs-row">
                  <span class="te-fs-label">Extra BlaBlaCar options</span>
                  {isLoadingFacet && (
                    <span
                      class="te-inline-loader"
                      style={{ fontSize: "11px", color: "var(--te-route)", fontWeight: 700 }}
                    >
                      <span class="te-spinner te-spinner-sm" />
                      <span>Syncing…</span>
                    </span>
                  )}
                </div>
                <div class="te-pill-group">
                  {FACET_OPTIONS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      class={`te-fchip ${filters.serverFacets[f.key] ? "on" : ""}`}
                      onClick={() => toggleFacet(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </section>

              <label class="te-check-row">
                <input
                  type="checkbox"
                  checked={filters.useCorridorMatch}
                  onChange={(e) =>
                    update("useCorridorMatch", (e.target as HTMLInputElement).checked)
                  }
                />
                <span>Match drivers passing nearby on-route</span>
              </label>
            </>
          )}
        </div>

        <div class="te-sheet-foot">
          <button type="button" class="te-cta" onClick={onClose}>
            {mode === "session" ? (
              "Done"
            ) : isLoadingFacet ? (
              <>
                <span class="te-spinner" />
                <span>Syncing rides…</span>
              </>
            ) : (
              `Show ${matchedCount} matching ride${matchedCount === 1 ? "" : "s"}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function countActiveSheetFilters(filters: FilterState): number {
  let n = 0;
  if (filters.acOnly) n++;
  if (filters.max2BackOnly) n++;
  if (filters.instantBookingOnly) n++;
  if (filters.verifiedOnly) n++;
  if (filters.selectedDepartureAreas.length > 0) n++;
  if (filters.selectedArrivalAreas.length > 0) n++;
  if (filters.departureAddressQuery.trim()) n++;
  if (filters.arrivalAddressQuery.trim()) n++;
  for (const v of Object.values(filters.serverFacets)) {
    if (v) n++;
  }
  return n;
}

export function createDefaultAndroidFilters(settings?: AndroidAppSettings): FilterState {
  if (!settings) {
    return {
      ...DEFAULT_FILTER_STATE,
      serverFacets: { ...DEFAULT_FILTER_STATE.serverFacets },
      selectedDepartureAreas: [],
      selectedArrivalAreas: [],
    };
  }
  return {
    ...DEFAULT_FILTER_STATE,
    maxPickupKm: settings.defaultMaxPickupKm,
    maxDropoffKm: settings.defaultMaxDropoffKm,
    maxPrice: settings.defaultMaxPrice,
    sortBy: settings.defaultSortBy,
    acOnly: settings.defaultAcOnly,
    max2BackOnly: settings.defaultMax2BackOnly,
    instantBookingOnly: settings.defaultInstantBookingOnly,
    verifiedOnly: settings.defaultVerifiedOnly,
    useCorridorMatch: settings.defaultUseCorridorMatch,
    serverFacets: { ...DEFAULT_FILTER_STATE.serverFacets },
    selectedDepartureAreas: [],
    selectedArrivalAreas: [],
  };
}
