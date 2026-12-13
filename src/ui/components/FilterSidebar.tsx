import { useEffect, useRef, useState } from "preact/hooks";
import { formatRadiusLimit } from "../../core/geo";
import type {
  AreaOption,
  FilterState,
  LocationAnchor,
  LocationSuggestion,
  ServerFacetKey,
  SortMode,
  TimeWindow,
} from "../../core/types";

interface FilterSidebarProps {
  filters: FilterState;
  originAnchor: LocationAnchor | null;
  destAnchor: LocationAnchor | null;
  hasCustomAnchors: boolean;
  pinMode: "none" | "origin" | "destination";
  isBatchFetchingRoutes: boolean;
  canFetchMoreRoutes: boolean;
  corridorCandidatesCount: number;
  isScanningCorridor: boolean;
  isLoadingFacet: boolean;
  departureAreas: AreaOption[];
  arrivalAreas: AreaOption[];
  routesCachedCount: number;
  onChangeFilters: (next: FilterState) => void;
  onTogglePinMode: (mode: "origin" | "destination") => void;
  onSearchSuggestions: (query: string) => Promise<LocationSuggestion[]>;
  onSelectSuggestion: (
    target: "origin" | "destination",
    suggestion: LocationSuggestion
  ) => Promise<void>;
  onBatchFetchRoutes: () => void;
  onScanCorridorRoutes: () => void;
  onResetAnchors: () => void;
}

const SLIDER_MAX_FINITE_KM = 30;
const SLIDER_UNLIMITED_VAL = 30.5;
const INITIAL_VISIBLE_AREAS = 6;

const QUICK_RADIUS_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: "2 km", value: 2 },
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "Any", value: null },
];

const TIME_WINDOW_PILLS: Array<{ label: string; value: TimeWindow }> = [
  { label: "All", value: "ALL" },
  { label: "< 6am", value: "BEFORE_06" },
  { label: "6–12", value: "06_12" },
  { label: "12–6pm", value: "12_18" },
  { label: "6pm+", value: "AFTER_18" },
];

const TIER_B_FACETS: Array<{ key: ServerFacetKey; label: string }> = [
  { key: "power", label: "🔌 Power" },
  { key: "electric_vehicle", label: "🔋 EV" },
  { key: "pets", label: "🐾 Pets" },
  { key: "smokers", label: "🚬 Smoking" },
];

interface StopRowProps {
  label: string;
  dotColor: string;
  anchorName: string | undefined;
  isPinActive: boolean;
  isEditActive: boolean;
  onTogglePin: () => void;
  onToggleEdit: () => void;
}

function StopRow({
  label,
  dotColor,
  anchorName,
  isPinActive,
  isEditActive,
  onTogglePin,
  onToggleEdit,
}: StopRowProps) {
  return (
    <div class="bbc-stop-row">
      <div class="bbc-stop-meta">
        <span class="bbc-dot" style={{ background: dotColor }} />
        <span class="bbc-stop-label">{label}:</span>
        <span class="bbc-stop-name" title={anchorName ?? "Not set"}>
          {anchorName ?? "Not set"}
        </span>
      </div>
      <div class="bbc-stop-actions">
        <button
          type="button"
          class={`bbc-btn bbc-btn-xs ${isPinActive ? "bbc-btn-primary" : ""}`}
          onClick={onTogglePin}
          title={`Tap map to set ${label.toLowerCase()}`}
        >
          {isPinActive ? "Tap Map..." : "📍 Pin"}
        </button>
        <button
          type="button"
          class={`bbc-btn bbc-btn-xs ${isEditActive ? "bbc-btn-primary" : ""}`}
          onClick={onToggleEdit}
          title={`Search a different ${label.toLowerCase()} place`}
        >
          🔍 Edit
        </button>
      </div>
    </div>
  );
}

interface DistanceSliderProps {
  label: string;
  valueKm: number | null;
  onChangeKm: (val: number | null) => void;
}

function DistanceSlider({ label, valueKm, onChangeKm }: DistanceSliderProps) {
  const sliderVal = valueKm === null ? SLIDER_UNLIMITED_VAL : valueKm;
  return (
    <div class="bbc-slider-row">
      <div class="bbc-slider-label">
        <span>{label}</span>
        <span class={`bbc-dist-readout ${valueKm === null ? "is-any" : ""}`}>
          {formatRadiusLimit(valueKm)}
        </span>
      </div>
      <input
        type="range"
        min="0.5"
        max={String(SLIDER_UNLIMITED_VAL)}
        step="0.5"
        class="bbc-range"
        value={sliderVal}
        onInput={(e) => {
          const raw = Number((e.target as HTMLInputElement).value);
          onChangeKm(raw > SLIDER_MAX_FINITE_KM ? null : raw);
        }}
      />
    </div>
  );
}

interface AreaFilterGroupProps {
  title: string;
  options: AreaOption[];
  selected: string[];
  addressQuery: string;
  addressPlaceholder: string;
  onToggleArea: (area: string) => void;
  onClearAreas: () => void;
  onChangeAddressQuery: (val: string) => void;
}

function AreaFilterGroup({
  title,
  options,
  selected,
  addressQuery,
  addressPlaceholder,
  onToggleArea,
  onClearAreas,
  onChangeAddressQuery,
}: AreaFilterGroupProps) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? options : options.slice(0, INITIAL_VISIBLE_AREAS);
  const hiddenCount = Math.max(0, options.length - shown.length);

  return (
    <div class="bbc-area-block">
      <div class="bbc-area-header">
        <span>{title}</span>
        {selected.length > 0 && (
          <button type="button" class="bbc-link-btn" onClick={onClearAreas}>
            All ({selected.length} selected)
          </button>
        )}
      </div>

      {options.length > 0 && (
        <div class="bbc-chip-group">
          {shown.map((opt) => {
            const active = selected.includes(opt.name);
            return (
              <button
                key={opt.name}
                type="button"
                class={`bbc-chip bbc-chip-compact ${active ? "active" : ""}`}
                onClick={() => onToggleArea(opt.name)}
              >
                {opt.name} ({opt.count})
              </button>
            );
          })}
          {options.length > INITIAL_VISIBLE_AREAS && (
            <button
              type="button"
              class="bbc-chip bbc-chip-compact"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "Less" : `+${hiddenCount} more`}
            </button>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: "4px", marginTop: "2px" }}>
        <input
          type="text"
          class="bbc-input bbc-input-sm"
          placeholder={addressPlaceholder}
          value={addressQuery}
          onInput={(e) => {
            e.stopPropagation();
            onChangeAddressQuery((e.target as HTMLInputElement).value);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          onKeyUp={(e) => e.stopPropagation()}
          onKeyPress={(e) => e.stopPropagation()}
        />
        {addressQuery && (
          <button
            type="button"
            class="bbc-btn bbc-btn-xs"
            onClick={() => onChangeAddressQuery("")}
            title="Clear text filter"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export function FilterSidebar({
  filters,
  originAnchor,
  destAnchor,
  hasCustomAnchors,
  pinMode,
  isBatchFetchingRoutes,
  canFetchMoreRoutes,
  corridorCandidatesCount,
  isScanningCorridor,
  isLoadingFacet,
  departureAreas,
  arrivalAreas,
  routesCachedCount,
  onChangeFilters,
  onTogglePinMode,
  onSearchSuggestions,
  onSelectSuggestion,
  onBatchFetchRoutes,
  onScanCorridorRoutes,
  onResetAnchors,
}: FilterSidebarProps) {
  const [editingTarget, setEditingTarget] = useState<"origin" | "destination" | null>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searchingLoc, setSearchingLoc] = useState(false);
  const [resolvingLoc, setResolvingLoc] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const lookupSeqRef = useRef(0);

  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChangeFilters({ ...filters, [key]: value });
  };

  const toggleArea = (
    key: "selectedDepartureAreas" | "selectedArrivalAreas",
    area: string
  ) => {
    const prev = filters[key];
    const next = prev.includes(area) ? prev.filter((x) => x !== area) : [...prev, area];
    update(key, next);
  };

  const toggleServerFacet = (key: ServerFacetKey) => {
    onChangeFilters({
      ...filters,
      serverFacets: {
        ...filters.serverFacets,
        [key]: !filters.serverFacets[key],
      },
    });
  };

  async function handleLookup(rawQuery: string) {
    const q = rawQuery.trim();
    if (!q) return;
    const seq = ++lookupSeqRef.current;
    setSearchingLoc(true);
    setSearchFeedback(null);
    try {
      const res = await onSearchSuggestions(q);
      if (seq !== lookupSeqRef.current) return;
      setSuggestions(res);
      if (res.length === 0) {
        setSearchFeedback("No places found. Try including city name (e.g. 'Kharadi, Pune').");
      }
    } catch (err) {
      if (seq !== lookupSeqRef.current) return;
      setSuggestions([]);
      setSearchFeedback(err instanceof Error ? err.message : "Place search failed.");
    } finally {
      if (seq === lookupSeqRef.current) {
        setSearchingLoc(false);
      }
    }
  }

  useEffect(() => {
    if (!editingTarget) return;
    const q = query.trim();
    if (q.length < 3) return;
    const timer = window.setTimeout(() => {
      void handleLookup(q);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [query, editingTarget]);

  const activeServerFacetCount = TIER_B_FACETS.filter((f) => filters.serverFacets[f.key]).length;
  const moreBadgeCount = activeServerFacetCount;

  const openEditor = (target: "origin" | "destination") => {
    setEditingTarget((prev) => (prev === target ? null : target));
    setSuggestions([]);
    setSearchFeedback(null);
    setQuery("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* 1. Your Stops */}
      <div class="bbc-section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span class="bbc-section-title">Your Stops</span>
          {hasCustomAnchors && (
            <button type="button" class="bbc-btn bbc-btn-xs" onClick={onResetAnchors}>
              Reset
            </button>
          )}
        </div>

        <StopRow
          label="Pickup"
          dotColor="#22c55e"
          anchorName={originAnchor?.name}
          isPinActive={pinMode === "origin"}
          isEditActive={editingTarget === "origin"}
          onTogglePin={() => onTogglePinMode("origin")}
          onToggleEdit={() => openEditor("origin")}
        />

        <StopRow
          label="Dropoff"
          dotColor="#3b82f6"
          anchorName={destAnchor?.name}
          isPinActive={pinMode === "destination"}
          isEditActive={editingTarget === "destination"}
          onTogglePin={() => onTogglePinMode("destination")}
          onToggleEdit={() => openEditor("destination")}
        />

        {editingTarget && (
          <div style={{ marginTop: "4px" }}>
            <div style={{ display: "flex", gap: "6px" }}>
              <input
                type="text"
                class="bbc-input"
                placeholder={`Search ${editingTarget} (e.g. Juinagar, Navi Mumbai)...`}
                value={query}
                onInput={(e) => {
                  e.stopPropagation();
                  setQuery((e.target as HTMLInputElement).value);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleLookup(query);
                  }
                }}
                onKeyUp={(e) => e.stopPropagation()}
                onKeyPress={(e) => e.stopPropagation()}
              />
              <button
                type="button"
                class="bbc-btn bbc-btn-sm bbc-btn-primary"
                disabled={searchingLoc || resolvingLoc}
                onClick={() => void handleLookup(query)}
              >
                {searchingLoc ? "..." : "Go"}
              </button>
            </div>
            {searchFeedback && (
              <div style={{ marginTop: "5px", fontSize: "11px", color: "#b91c1c" }}>
                {searchFeedback}
              </div>
            )}
            {resolvingLoc && (
              <div style={{ marginTop: "5px", fontSize: "11px", color: "#0369a1" }}>
                Resolving coordinates...
              </div>
            )}
            {suggestions.length > 0 && (
              <div>
                <div style={{ marginTop: "6px", fontSize: "11px", fontWeight: 600, color: "#475569" }}>
                  Click a result to move your pin:
                </div>
                <ul class="bbc-suggestions">
                  {suggestions.map((s) => (
                    <li
                      key={s.id}
                      class="bbc-suggestion-item"
                      onClick={async () => {
                        setResolvingLoc(true);
                        setSearchFeedback(null);
                        try {
                          await onSelectSuggestion(editingTarget, s);
                          setEditingTarget(null);
                          setSuggestions([]);
                        } catch (err) {
                          setSearchFeedback(
                            err instanceof Error ? err.message : "Could not resolve location."
                          );
                        } finally {
                          setResolvingLoc(false);
                        }
                      }}
                    >
                      <strong>{s.mainText}</strong>
                      {s.secondaryText ? ` — ${s.secondaryText}` : ""}
                      {s.coordinates ? " (OSM)" : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Distance Limits */}
      <div class="bbc-section">
        <span class="bbc-section-title">Distance Limits</span>

        <DistanceSlider
          label="Max from Pickup"
          valueKm={filters.maxPickupKm}
          onChangeKm={(val) => update("maxPickupKm", val)}
        />

        <DistanceSlider
          label="Max from Dropoff"
          valueKm={filters.maxDropoffKm}
          onChangeKm={(val) => update("maxDropoffKm", val)}
        />

        <div class="bbc-chip-group">
          {QUICK_RADIUS_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              class={`bbc-chip ${
                filters.maxPickupKm === opt.value && filters.maxDropoffKm === opt.value
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  maxPickupKm: opt.value,
                  maxDropoffKm: opt.value,
                })
              }
            >
              {opt.value === null ? "Any" : `≤ ${opt.label}`}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Filter by City / Area & Driver Address */}
      <div class="bbc-section">
        <span class="bbc-section-title">Filter by Area &amp; Address</span>

        <AreaFilterGroup
          title="Source Areas"
          options={departureAreas}
          selected={filters.selectedDepartureAreas}
          addressQuery={filters.departureAddressQuery}
          addressPlaceholder="Filter source area or loaded address..."
          onToggleArea={(area) => toggleArea("selectedDepartureAreas", area)}
          onClearAreas={() => update("selectedDepartureAreas", [])}
          onChangeAddressQuery={(val) => update("departureAddressQuery", val)}
        />

        <AreaFilterGroup
          title="Destination Areas"
          options={arrivalAreas}
          selected={filters.selectedArrivalAreas}
          addressQuery={filters.arrivalAddressQuery}
          addressPlaceholder="Filter destination area or loaded address..."
          onToggleArea={(area) => toggleArea("selectedArrivalAreas", area)}
          onClearAreas={() => update("selectedArrivalAreas", [])}
          onChangeAddressQuery={(val) => update("arrivalAddressQuery", val)}
        />

        <div class="bbc-address-hint">
          <span>
            Exact driver addresses come from loaded routes ({routesCachedCount} loaded).
          </span>
          {canFetchMoreRoutes && (
            <button
              type="button"
              class="bbc-link-btn"
              disabled={isBatchFetchingRoutes}
              onClick={onBatchFetchRoutes}
            >
              {isBatchFetchingRoutes ? "Fetching..." : "Load Next 5"}
            </button>
          )}
        </div>
      </div>

      {/* 4. Preferences & Amenities */}
      <div class="bbc-section">
        <span class="bbc-section-title">Preferences &amp; Amenities</span>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <label style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>Sort by</label>
          <select
            class="bbc-select"
            value={filters.sortBy}
            onChange={(e) => update("sortBy", (e.target as HTMLSelectElement).value as SortMode)}
          >
            <option value="COMBINED">Closest to both stops</option>
            <option value="PICKUP_DIST">Closest pickup</option>
            <option value="DROPOFF_DIST">Closest dropoff</option>
            <option value="MAX_ENDPOINT">Minimize worst end</option>
            <option value="DEPARTURE_TIME">Earliest departure</option>
            <option value="PRICE">Lowest price</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
          <label
            htmlFor="bbc-max-price-input"
            style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}
          >
            Max Price (₹)
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <input
              id="bbc-max-price-input"
              type="number"
              min="0"
              step="10"
              class="bbc-input bbc-input-sm"
              style={{ width: "105px" }}
              placeholder="No limit"
              value={filters.maxPrice ?? ""}
              onInput={(e) => {
                e.stopPropagation();
                const raw = (e.target as HTMLInputElement).value.trim();
                update("maxPrice", raw === "" ? null : Number(raw));
              }}
              onKeyDown={(e) => e.stopPropagation()}
              onKeyUp={(e) => e.stopPropagation()}
              onKeyPress={(e) => e.stopPropagation()}
            />
            {filters.maxPrice !== null && (
              <button
                type="button"
                class="bbc-btn bbc-btn-xs"
                title="Clear max price"
                onClick={() => update("maxPrice", null)}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>Ride options</span>
          <div class="bbc-chip-group">
            <button
              type="button"
              class={`bbc-chip ${filters.acOnly ? "active" : ""}`}
              onClick={() => update("acOnly", !filters.acOnly)}
            >
              ❄️ AC
            </button>
            <button
              type="button"
              class={`bbc-chip ${filters.max2BackOnly ? "active" : ""}`}
              onClick={() => update("max2BackOnly", !filters.max2BackOnly)}
            >
              🪑 Max 2 back
            </button>
            <button
              type="button"
              class={`bbc-chip ${filters.instantBookingOnly ? "active" : ""}`}
              onClick={() => update("instantBookingOnly", !filters.instantBookingOnly)}
            >
              ⚡ Instant Book
            </button>
            <button
              type="button"
              class={`bbc-chip ${filters.verifiedOnly ? "active" : ""}`}
              onClick={() => update("verifiedOnly", !filters.verifiedOnly)}
            >
              ✓ Verified
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
            Departure time
          </span>
          <div class="bbc-chip-group">
            {TIME_WINDOW_PILLS.map((tw) => (
              <button
                key={tw.value}
                type="button"
                class={`bbc-chip ${filters.timeWindow === tw.value ? "active" : ""}`}
                onClick={() => update("timeWindow", tw.value)}
              >
                {tw.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          class="bbc-more-toggle"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span>
            {moreOpen ? "▾" : "▸"} More Filters
            {moreBadgeCount > 0 ? ` (${moreBadgeCount} active)` : ""}
          </span>
          {isLoadingFacet && <span class="bbc-pill bbc-pill-blue">Syncing...</span>}
        </button>

        {moreOpen && (
          <div class="bbc-more-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#475569" }}>
                Extra BlaBlaCar options (fetches 1 request):
              </span>
              <div class="bbc-chip-group">
                {TIER_B_FACETS.map((facet) => (
                  <button
                    key={facet.key}
                    type="button"
                    class={`bbc-chip ${filters.serverFacets[facet.key] ? "active" : ""}`}
                    onClick={() => toggleServerFacet(facet.key)}
                  >
                    {facet.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                paddingTop: "4px",
                borderTop: "1px dashed #cbd5e1",
              }}
            >
              <label class="bbc-check-row" style={{ fontSize: "12px" }}>
                <input
                  type="checkbox"
                  checked={filters.useCorridorMatch}
                  onChange={(e) =>
                    update("useCorridorMatch", (e.target as HTMLInputElement).checked)
                  }
                />
                <span>Match pass-through routes</span>
              </label>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                <button
                  type="button"
                  class="bbc-btn bbc-btn-xs"
                  disabled={isBatchFetchingRoutes || !canFetchMoreRoutes}
                  onClick={onBatchFetchRoutes}
                  title="Politely fetches exact BlaBlaCar routes & addresses for top 5 visible rides."
                >
                  {isBatchFetchingRoutes ? "Fetching..." : "Preview Top 5 Routes"}
                </button>
                <button
                  type="button"
                  class="bbc-btn bbc-btn-xs"
                  disabled={isScanningCorridor || corridorCandidatesCount === 0}
                  onClick={onScanCorridorRoutes}
                >
                  {isScanningCorridor
                    ? "Checking..."
                    : `Check Next 8 On-Route (${corridorCandidatesCount})`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
