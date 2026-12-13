# BetterBlaCar

Filter `blablacar.in` carpool rides by exact **pickup + dropoff radius**, area, amenities, and driver street addresses, with an interactive **OpenStreetMap / Leaflet** route overlay — **100% client-side**.

> **Suggested GitHub Repo Description:**
> `Client-side BlaBlaCar filter & interactive route map: dual pickup/dropoff distance limits, hybrid on-route matching, area & amenity filters, plus MV3 extensions (Chrome/Edge/Firefox) & mobile userscript.`

---

## Why This Exists
On `blablacar.in`, searching for a specific route like **Goregaon (Mumbai) → Kharadi (Pune)** shows metro-wide results (`Mumbai / Navi Mumbai / Thane → Pune / Pimpri-Chinchwad / Hinjawadi`). Even sorting by departure distance ignores the dropoff end (e.g., picking up in Goregaon but dropping off in Baner, 20+ km away from Kharadi).

BetterBlaCar fixes this client-side right inside your browser:
- **Dual Distance Limits (Down to 0.5 km or `Any (∞)`):** Filter rides independently from **Pickup** and **Dropoff**, with combined proximity sorting.
- **1-Request Full Corridor Loading:** Automatically loads available corridor rides in **1** `GET /trip/search/map` request when opened (instead of 30+ paginated requests).
- **Custom Origin/Dropoff Pins:** Pick any point directly on the map or search landmarks via OpenStreetMap Nominatim (biased to your travel corridor) with instant `< 2 ms` local re-ranking.
- **Hybrid Two-Stage On-Route Matching:**
  - *Stage 1 (`0` extra requests):* Flags rides within `+8 km` outer radius or `<= 15 km` forward corridor detour, prioritized by lowest detour.
  - *Stage 2 (On-Demand):* Clicking **Check Next 8 On-Route** verifies actual BlaBlaCar road polylines via `GET /ride-route` (`1.2s` pacing, `IndexedDB`-cached) and highlights confirmed pass-through rides.
- **Area, Amenity & Driver Address Filters:**
  - Instant multi-select **Source Areas** (`Mumbai`, `Navi Mumbai`, `Panvel`, ...) and **Destination Areas** (`Pune`, `Pimpri-Chinchwad`, `Hinjawadi`, ...).
  - Instant amenity & ride pills (**AC**, **Max 2 in back**, **Instant Booking**, **Verified**, **Departure Time**, **Max Price**) plus collapsible server-backed facets (**Power**, **EV**, **Pets**, **Smoking**).
  - Driver street address text search across loaded route pins (`Route`, `Load Next 5`, or `Check Next 8 On-Route`).
- **Interactive Route Map:** Hover tooltips show `Source → Destination`, clicking any pin scrolls straight to that card in the list, and the UI adapts seamlessly across **Desktop**, **Tablet**, and **Mobile**.

---

## Install & Use (All Methods)

### 1. Bookmarklet (Stock Chrome on Android & Desktop — Zero Add-ons)
Because `raw.githubusercontent.com` serves files as `text/plain`, the bookmarklet loads the pre-built script via **jsDelivr CDN** (`application/javascript`):

**Bookmarklet URL (copy as a bookmark's URL/address):**
```javascript
javascript:(function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/kaustubh135/BetterBlaCar@main/docs/betterblacar.user.js';document.head.appendChild(s);})();
```

**How to use it:**
1. Create a new bookmark named **`BetterBlaCar`** and paste the `javascript:(...)` snippet above as the URL *(or drag the button from [docs/index.html](https://github.com/kaustubh135/BetterBlaCar/blob/main/docs/index.html) / GitHub Pages once enabled)*.
2. Open `https://www.blablacar.in` and run any ride search.
3. **Desktop Chrome / Edge / Firefox:** Click the **`BetterBlaCar`** bookmark on your bookmarks bar.
4. **Stock Chrome on Android:** While staying on the `blablacar.in/search` tab, tap the **address bar**, type `BetterBlaCar`, and tap the **`★` bookmark suggestion** in the dropdown.
5. Click the floating **BetterBlaCar Filter & Map** button at bottom-right.

> *(Optional: Enable **Settings → Pages → Deploy from branch `main` / `/docs`** in your GitHub repo to get a friendly 1-click installer page at `https://kaustubh135.github.io/BetterBlaCar/` and direct JS URL `https://kaustubh135.github.io/BetterBlaCar/betterblacar.user.js`.)*

---

### 2. Userscript (Auto-Runs on Every Search — Mobile & Desktop)
Best for **iPhone/iPad Safari** (**Stay** or **Userscripts** app), **Android** (**Firefox + Tampermonkey**, **Edge Canary**, **Quetta**, or **Lemur Browser**), and **Desktop** (**Tampermonkey** / **Violentmonkey**).

- **1-Tap Install URL (Raw GitHub):**
  `https://raw.githubusercontent.com/kaustubh135/BetterBlaCar/main/docs/betterblacar.user.js`
- **jsDelivr CDN Mirror:**
  `https://cdn.jsdelivr.net/gh/kaustubh135/BetterBlaCar@main/docs/betterblacar.user.js`

Open either link in a browser with a userscript manager installed and tap **Install**.

---

### 3. Chrome / Edge / Brave Extension (MV3)

```bash
npm install
npm run build
```

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select `dist/extension`.
4. *(Optional privacy isolation)* Click **Details** → enable **Allow in Incognito**. On any BlaBlaCar search, click **`🕶 Incognito`** in BetterBlaCar's header to search logged out and only open chosen rides in your main profile to book.

---

### 4. Firefox Extension (Desktop & Firefox for Android ≥ 128)

```bash
npm install
npm run build
```

- **Local temporary load (Desktop Firefox):**
  1. Open `about:debugging#/runtime/this-firefox`.
  2. Click **Load Temporary Add-on...** and choose `dist/firefox/manifest.json`.
  3. On `blablacar.in`, click the Extensions toolbar icon if prompted and grant permission for `blablacar.in`.
- **Signing for Firefox Desktop & Android (AMO):**
  - Zip the *contents* of `dist/firefox/` (with `manifest.json` at the zip root) and submit to Mozilla Add-ons (**Unlisted** or listed) for a 1-tap signed `.xpi`. The generated `dist/firefox/manifest.json` already configures `gecko` and `gecko_android` (`>= 128.0`), `background.scripts`, and `data_collection_permissions`.

---

## Privacy & Rate-Limit Safeguards
- **100% Client-Side Processing:** Runs locally in your browser with no external backend or telemetry. OpenStreetMap/Nominatim is used only for map tiles and optional landmark lookups.
- **Account & Anti-Bot Awareness:**
  - When used inside a logged-in tab, requests automatically use the page's browser cookies (`credentials: "include"`).
  - `/ride-route` fetches are user-triggered, paced at `1.2s` minimum delay, cached locally in `IndexedDB`, and guarded by an automatic **circuit breaker** that pauses immediately on any `HTTP 403` / `429` or challenge page.
  - Use a Private / Incognito window (or the built-in **`🕶 Incognito`** button in Desktop Chrome/Edge/Firefox) if you want zero link to your signed-in account during heavy route scanning.

---

## Project Structure & Development

- `src/core/` — Platform-agnostic geo, filtering, hybrid corridor matching, Nominatim adapter, BlaBlaCar parsers/client, and `IndexedDB` cache.
- `src/ui/` — Responsive Preact + Leaflet Shadow DOM UI (`App`, `FilterSidebar`, `TripList`, `RouteMap`, `DiagnosticsBar`).
- `src/platforms/`
  - `shared/` — Cross-platform runtime hook (`page-runtime.ts`) and overlay controller (`overlay-controller.ts`).
  - `extension/` — MV3 Chrome/Edge/Firefox adapters (`page-hook.ts`, `content.ts`, `background.ts`, `popup.ts`).
  - `userscript/` — `@run-at document-start` / `@grant none` userscript entry (`index.ts`).
- `src/tests/` — Vitest unit test suite.
- `docs/` — Pre-built `betterblacar.user.js` + bookmarklet helper page (`index.html`).

```bash
npm install
npm run typecheck
npm test
npm run build
```

---

## Disclaimer, Privacy & License
- **Independent / Unofficial Project:** BetterBlaCar is an independent open-source helper created for personal convenience. It is **not** affiliated with, endorsed by, or sponsored by BlaBlaCar (Comuto SA). Use responsibly in accordance with BlaBlaCar's Terms & Conditions.
- **Privacy Policy:** See [PRIVACY.md](PRIVACY.md) (`0` tracking, `0` developer servers; routes cached locally in browser `IndexedDB`; maps and place lookups powered by OpenStreetMap contributors & Nominatim).
- **License:** [MIT](LICENSE)

