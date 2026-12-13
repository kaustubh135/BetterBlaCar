import { useState } from "preact/hooks";
import type { SessionHealth } from "../../core/types";

interface DiagnosticsBarProps {
  health: SessionHealth;
  loadedCount: number;
  totalAvailableCount: number | null;
  matchedCount: number;
  routesCachedCount: number;
  inIncognito?: boolean;
  onResetCircuitBreaker: () => void;
  onOpenIncognito?: () => void;
}

/**
 * Compact `ⓘ` status trigger + popover (and an explicit alert banner only if paused).
 * Keeps the header uncluttered for everyday users while preserving session transparency.
 */
export function DiagnosticsBar({
  health,
  loadedCount,
  totalAvailableCount,
  matchedCount,
  routesCachedCount,
  inIncognito = false,
  onResetCircuitBreaker,
  onOpenIncognito,
}: DiagnosticsBarProps) {
  const [open, setOpen] = useState(false);

  const statusTone = health.circuitBreakerTripped
    ? "bbc-dot-red"
    : health.authMode === "guest"
      ? "bbc-dot-green"
      : health.authMode === "authenticated"
        ? "bbc-dot-amber"
        : "bbc-dot-blue";

  const statusShort = health.circuitBreakerTripped
    ? "Paused"
    : health.authMode === "guest"
      ? "Guest"
      : health.authMode === "authenticated"
        ? "Signed in"
        : "Active";

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }}>
      <button
        type="button"
        class="bbc-btn bbc-btn-sm bbc-info-btn"
        aria-expanded={open}
        title="Session & rate-limit details"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span class={`bbc-status-dot ${statusTone}`} />
        <span>ⓘ {statusShort}</span>
      </button>

      {open && (
        <div class="bbc-info-popover" role="dialog" aria-label="Session info">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <strong style={{ fontSize: "12px", color: "#0f172a" }}>Session &amp; Activity</strong>
            <button
              type="button"
              class="bbc-icon-close"
              onClick={() => setOpen(false)}
              aria-label="Close session info"
            >
              ✕
            </button>
          </div>

          <div style={{ fontSize: "12px", color: "#334155", display: "flex", flexDirection: "column", gap: "6px" }}>
            <div>
              <strong>Mode:</strong>{" "}
              {health.authMode === "guest"
                ? "Guest session (not signed into an account)"
                : health.authMode === "authenticated"
                  ? onOpenIncognito
                    ? "Signed-in tab (use Guest Incognito below for heavy route browsing)"
                    : "Signed-in tab (use a Private/Incognito tab for heavy route browsing)"
                  : "Standard browser session"}
            </div>
            <div>
              <strong>Rides:</strong> {matchedCount} matching · {loadedCount} loaded
              {totalAvailableCount !== null && totalAvailableCount > loadedCount
                ? ` (${totalAvailableCount} total on BlaBlaCar)`
                : ""}
            </div>
            <div>
              <strong>Cached routes:</strong> {routesCachedCount} stored locally (6h cache) ·{" "}
              <strong>Requests:</strong> {health.requestsMade}
            </div>
            {health.circuitBreakerTripped && (
              <div class="bbc-pill bbc-pill-red" style={{ justifyContent: "space-between", padding: "6px 8px" }}>
                <span>{health.lastError ?? "Requests paused after challenge"}</span>
                <button type="button" class="bbc-btn bbc-btn-sm" onClick={onResetCircuitBreaker}>
                  Resume
                </button>
              </div>
            )}
            {onOpenIncognito && !inIncognito && (
              <button
                type="button"
                class="bbc-btn bbc-btn-sm"
                style={{ width: "100%", marginTop: "2px" }}
                onClick={() => {
                  setOpen(false);
                  onOpenIncognito();
                }}
              >
                🕶 Open Search in Guest Incognito
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
