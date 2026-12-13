import { useEffect, useRef, useState } from "preact/hooks";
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

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

function computePopoverCoords(trigger: HTMLElement): PopoverCoords {
  const rect = trigger.getBoundingClientRect();
  const vw = window.innerWidth || document.documentElement.clientWidth || 360;
  const vh = window.innerHeight || document.documentElement.clientHeight || 640;
  const width = Math.min(300, Math.max(220, vw - 20));
  const left = Math.round(Math.max(10, Math.min(rect.right - width, vw - width - 10)));
  const top = Math.round(Math.max(10, Math.min(rect.bottom + 6, Math.max(10, vh - 160))));
  const maxHeight = Math.max(140, vh - top - 14);
  return { top, left, width, maxHeight };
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
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const sync = () => {
      if (btnRef.current) {
        setCoords(computePopoverCoords(btnRef.current));
      }
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && btnRef.current) {
        setCoords(computePopoverCoords(btnRef.current));
      }
      return next;
    });
  };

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
        ref={btnRef}
        type="button"
        class="bbc-btn bbc-btn-sm bbc-info-btn"
        aria-expanded={open}
        title="Session & rate-limit details"
        onClick={handleToggle}
      >
        <span class={`bbc-status-dot ${statusTone}`} />
        <span>ⓘ {statusShort}</span>
      </button>

      {open && (
        <div
          class="bbc-info-popover"
          role="dialog"
          aria-label="Session info"
          style={
            coords
              ? {
                  top: `${coords.top}px`,
                  left: `${coords.left}px`,
                  width: `${coords.width}px`,
                  maxHeight: `${coords.maxHeight}px`,
                }
              : undefined
          }
        >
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
