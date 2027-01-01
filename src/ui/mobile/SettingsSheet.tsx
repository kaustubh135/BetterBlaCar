import { useEffect, useState } from "preact/hooks";
import type { SortMode } from "../../core/types";
import {
  DEFAULT_ANDROID_SETTINGS,
  type AndroidAppSettings,
} from "../../platforms/shared/platform-bridge";
import { IconClose, IconRefresh } from "./icons";

interface SettingsSheetProps {
  open: boolean;
  settings: AndroidAppSettings;
  showApplyNow?: boolean;
  onClose: () => void;
  onSave: (next: AndroidAppSettings, applyNow: boolean) => void;
  onResetSession?: () => void;
  onShowBlaBlaCarPage?: () => void;
}

const RADIUS_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: "Any", value: null },
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "15 km", value: 15 },
  { label: "20 km", value: 20 },
];

const PRICE_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: "Any", value: null },
  { label: "≤ ₹400", value: 400 },
  { label: "≤ ₹500", value: 500 },
  { label: "≤ ₹650", value: 650 },
];

/**
 * Shared Settings bottom sheet for Android app preferences:
 * booking link target (BlaBlaCar app vs browser) and preselected default filters.
 */
export function SettingsSheet({
  open,
  settings,
  showApplyNow = false,
  onClose,
  onSave,
  onResetSession,
  onShowBlaBlaCarPage,
}: SettingsSheetProps) {
  const [draft, setDraft] = useState<AndroidAppSettings>(settings);
  const [applyNow, setApplyNow] = useState(showApplyNow);

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setApplyNow(showApplyNow);
    }
  }, [open, settings, showApplyNow]);

  if (!open) return null;

  const setField = <K extends keyof AndroidAppSettings>(key: K, val: AndroidAppSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div class="te-backdrop" onClick={onClose}>
      <div
        class="te-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Settings"
      >
        <div class="te-grabber" />
        <div class="te-sheet-head">
          <span class="te-sheet-title">Settings</span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              class="te-link-ghost"
              onClick={() => setDraft({ ...DEFAULT_ANDROID_SETTINGS })}
            >
              Reset defaults
            </button>
            <button type="button" class="te-icon-btn" aria-label="Close" onClick={onClose}>
              <IconClose size={15} />
            </button>
          </div>
        </div>

        <div class="te-sheet-body">
          {/* Open Book links preference */}
          <section class="te-fs-sec">
            <span class="te-fs-label">Open Book links in</span>
            <div class="te-seg-group" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
              <button
                type="button"
                class={`te-seg-btn ${draft.bookLinkMode === "app" ? "active" : ""}`}
                onClick={() => setField("bookLinkMode", "app")}
              >
                <strong>BlaBlaCar app</strong>
                <span>If installed, else browser</span>
              </button>
              <button
                type="button"
                class={`te-seg-btn ${draft.bookLinkMode === "browser" ? "active" : ""}`}
                onClick={() => setField("bookLinkMode", "browser")}
              >
                <strong>Browser only</strong>
                <span>Always open web page</span>
              </button>
            </div>
          </section>

          {/* Default preselected filters */}
          <section class="te-fs-sec">
            <div class="te-fs-row">
              <span class="te-fs-label">Default pickup limit</span>
              <span class="te-fs-val pick">
                {draft.defaultMaxPickupKm === null ? "Any" : `≤ ${draft.defaultMaxPickupKm} km`}
              </span>
            </div>
            <div class="te-pill-group">
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  class={`te-fchip ${draft.defaultMaxPickupKm === opt.value ? "on" : ""}`}
                  onClick={() => setField("defaultMaxPickupKm", opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section class="te-fs-sec">
            <div class="te-fs-row">
              <span class="te-fs-label">Default dropoff limit</span>
              <span class="te-fs-val drop">
                {draft.defaultMaxDropoffKm === null ? "Any" : `≤ ${draft.defaultMaxDropoffKm} km`}
              </span>
            </div>
            <div class="te-pill-group">
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  class={`te-fchip ${draft.defaultMaxDropoffKm === opt.value ? "on" : ""}`}
                  onClick={() => setField("defaultMaxDropoffKm", opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section class="te-fs-sec">
            <div class="te-fs-row">
              <span class="te-fs-label">Default max price</span>
              <span class="te-fs-val pick">
                {draft.defaultMaxPrice === null ? "Any" : `≤ ₹${draft.defaultMaxPrice}`}
              </span>
            </div>
            <div class="te-pill-group">
              {PRICE_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  class={`te-fchip ${draft.defaultMaxPrice === opt.value ? "on" : ""}`}
                  onClick={() => setField("defaultMaxPrice", opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="0"
              step="10"
              class="te-input"
              placeholder="Custom default max price (₹)"
              value={draft.defaultMaxPrice ?? ""}
              onInput={(e) => {
                e.stopPropagation();
                const raw = (e.target as HTMLInputElement).value.trim();
                setField("defaultMaxPrice", raw === "" ? null : Number(raw));
              }}
              onKeyDown={(e) => e.stopPropagation()}
            />
          </section>

          <section class="te-fs-sec">
            <span class="te-fs-label">Default ride preferences</span>
            <div class="te-pill-group">
              <button
                type="button"
                class={`te-fchip ${draft.defaultAcOnly ? "on" : ""}`}
                onClick={() => setField("defaultAcOnly", !draft.defaultAcOnly)}
              >
                AC
              </button>
              <button
                type="button"
                class={`te-fchip ${draft.defaultMax2BackOnly ? "on" : ""}`}
                onClick={() => setField("defaultMax2BackOnly", !draft.defaultMax2BackOnly)}
              >
                Max 2 back
              </button>
              <button
                type="button"
                class={`te-fchip ${draft.defaultInstantBookingOnly ? "on" : ""}`}
                onClick={() =>
                  setField("defaultInstantBookingOnly", !draft.defaultInstantBookingOnly)
                }
              >
                Instant book
              </button>
              <button
                type="button"
                class={`te-fchip ${draft.defaultVerifiedOnly ? "on" : ""}`}
                onClick={() => setField("defaultVerifiedOnly", !draft.defaultVerifiedOnly)}
              >
                Verified
              </button>
            </div>
          </section>

          <section class="te-fs-sec">
            <span class="te-fs-label">Default sort order</span>
            <select
              class="te-input"
              value={draft.defaultSortBy}
              onChange={(e) =>
                setField("defaultSortBy", (e.target as HTMLSelectElement).value as SortMode)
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

          <label class="te-check-row">
            <input
              type="checkbox"
              checked={draft.defaultUseCorridorMatch}
              onChange={(e) =>
                setField("defaultUseCorridorMatch", (e.target as HTMLInputElement).checked)
              }
            />
            <span>Include rides passing nearby along the way</span>
          </label>

          {showApplyNow && (
            <label
              class="te-check-row"
              style={{
                background: "var(--te-muted)",
                border: "1px solid var(--te-line)",
                borderRadius: "12px",
                padding: "9px 11px",
              }}
            >
              <input
                type="checkbox"
                checked={applyNow}
                onChange={(e) => setApplyNow((e.target as HTMLInputElement).checked)}
              />
              <span>Also apply these filters to current results</span>
            </label>
          )}

          {(onResetSession || onShowBlaBlaCarPage) && (
            <section
              class="te-fs-sec"
              style={{ paddingTop: "8px", borderTop: "1px dashed var(--te-line)" }}
            >
              <span class="te-fs-label" style={{ color: "var(--te-ink-2)", fontSize: "12px" }}>
                Troubleshooting
              </span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {onResetSession && (
                  <button
                    type="button"
                    class="te-btn-soft"
                    style={{ minHeight: "36px" }}
                    onClick={() => {
                      onClose();
                      onResetSession();
                    }}
                  >
                    <IconRefresh size={13} />
                    <span>Refresh session</span>
                  </button>
                )}
                {onShowBlaBlaCarPage && (
                  <button
                    type="button"
                    class="te-btn-soft"
                    style={{ minHeight: "36px" }}
                    onClick={() => {
                      onClose();
                      onShowBlaBlaCarPage();
                    }}
                  >
                    Open BlaBlaCar page
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        <div class="te-sheet-foot">
          <button
            type="button"
            class="te-cta"
            onClick={() => {
              onSave(draft, applyNow);
              onClose();
            }}
          >
            Save settings
          </button>
        </div>
      </div>
    </div>
  );
}
