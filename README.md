# BetterBlaCar

BetterBlaCar helps you find the **exact right carpool ride** on `blablacar.in` instead of scrolling through hundreds of city-wide results across Mumbai, Navi Mumbai, Thane, Pune, and Pimpri-Chinchwad.

Pick your **exact pickup and dropoff areas**, limit distances independently on **both ends** (or set either side to `Any`), see **every driver's real route on an interactive map**, and discover **cars starting earlier that pass right by your stops**—running **100% inside your browser** with no external servers.

> **Quick Install Page:** **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)**

---

## Screenshots (Desktop vs. Mobile)

### Desktop View (`1280×800` — Filters + Area/Amenities + Live Highway Route)
![BetterBlaCar Desktop Filter & Route Map](docs/screenshots/desktop-cockpit.png)

### Mobile View (3-Tab Phone Layout — Stops/Distance Filters, Rides & On-Route Card, Map Endpoint Details)
| Filters Tab (`Your Stops & Radius`) | Rides Tab (`Cards & On-Route`) | Map Tab (`Source & Destination`) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-filters.png" alt="BetterBlaCar Mobile Filters View" width="240" /> | <img src="docs/screenshots/mobile-rides.png" alt="BetterBlaCar Mobile Rides View" width="240" /> | <img src="docs/screenshots/mobile-map.png" alt="BetterBlaCar Mobile Map Detail View" width="240" /> |

---

## Quick Start (60 Seconds)

1. **Search normally on `blablacar.in`** (e.g., *Goregaon → Kharadi*, date, seats).
2. **Open BetterBlaCar** — tap the floating blue **BetterBlaCar Filter & Map** button at the bottom-right *(on Android Chrome, type `BetterBlaCar` in the address bar and tap your `★` bookmark first)*. All available rides load automatically in 1 request.
3. **Lock onto your exact area** — use **`📍 Pin`** or **`🔍 Edit`** to set your pickup/dropoff stops, adjust the **`Distance Limits`**, and tap **`Source / Destination Area`** chips or **`❄️ AC`** / **`🪑 Max 2 back`**.
4. **Inspect routes & book** — tap any pin on the map or **`Route`** on a card to draw BlaBlaCar's real driving path and exact street addresses, then tap **`Book ↗`** to continue on BlaBlaCar.

---

## What Each Field Does

| Control / Field | What It Is | What It Does |
| :--- | :--- | :--- |
| **Top Bar (`ⓘ Guest` / `🕶 Incognito` / `↻` / `Back`)** | Session status & header actions | **`ⓘ`** opens activity counts (local 6h cache, requests) and shows if you are browsing logged out (**Guest**) or **Signed in**. **`🕶 Incognito`** *(Desktop extension)* opens the search in a Private window so heavy browsing stays off your account. **`↻`** reloads rides; **`Back to BlaBlaCar`** closes the overlay. |
| **Your Stops (`📍 Pin`, `🔍 Edit`, `Reset`)** | Exact pickup & dropoff points | **`📍 Pin`** lets you tap any spot on the map as your pickup or dropoff. **`🔍 Edit`** searches any suburb or landmark (e.g., *Juinagar*, *Wakad*). **`Reset`** restores BlaBlaCar's original search points. |
| **Distance Limits (`0.5–30 km`, `≤ 2 / ≤ 5 / ≤ 10 / Any`)** | Both-ends straight-line radius | Keeps only rides within your limit from Pickup **and** Dropoff at the same time. Drag past `30 km` (or tap **`Any`**) to allow unlimited distance on either side. |
| **Filter by Area & Address (`Source/Destination Areas`, text box, `Load Next 5`)** | Multi-select neighborhoods & street search | Tap chips (e.g., **Mumbai**, **Navi Mumbai**, **Hinjawadi**) to filter by city/area. Type road/landmark text to match driver street addresses *(loaded after fetching routes; click **`Load Next 5`** for the top 5 visible rides)*. |
| **Sort by, Ride options, Time & Max Price** | Instant client-side filters | Sort by **Closest to both stops**, pickup/dropoff distance, worst end, departure time, or price. One-tap filters for **`❄️ AC`**, **`🪑 Max 2 back`**, **`⚡ Instant Book`**, **`✓ Verified`**, departure windows (`< 6am` to `6pm+`), and **`Max Price (₹)`**. |
| **More Filters (`🔌 Power`, `🔋 EV`, `🐾 Pets`, `🚬 Smoking`)** | Extra car options & scans | Collapsible drawer. Toggling **`🔌 Power`**, **`🔋 EV`**, **`🐾 Pets`**, or **`🚬 Smoking`** fetches matching BlaBlaCar results in 1 cached request; also houses route batch/pass-through controls. |
| **On-Route Finder (`Check Next 8 On-Route`, `Preview Candidates (0 req)`, `Route`)** | Highway pass-through finder | Finds cars starting further away (e.g., *Borivali* or *Panvel*) that drive past your stops. **`Preview Candidates (0 req)`** lists likely matches offline with **0 requests**; **`Check Next 8 On-Route`** (or **`Route`** per card) fetches exact BlaBlaCar routes (`1.2s` safe delay) and shows cars passing near pickup before dropoff. |
| **Interactive Map (`●` green, `■` blue, red line, `Fit Route Bounds`)** | Live route & endpoint map | Green = Pickup, Blue = Dropoff, Red = selected driver's BlaBlaCar highway route. Hover pins on Desktop for `From → To`; tap any dot on Mobile/Desktop to view **Source**, **Destination**, distances, and **`Book ↗`**. |

---

## How to Set It Up (Choose Your Device)

### Option 1: Fastest Setup — Quick Install Page (Recommended)
Open **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)** in your browser:
- **On Desktop (Chrome / Edge / Firefox):** Drag the blue **BetterBlaCar** button to your bookmarks bar, then click it whenever you're on `blablacar.in/search`.
- **On Android Chrome (no extra app needed):** Tap **Copy Bookmarklet Code** and follow the 3 steps below.

<details>
<summary><strong>Step-by-step for Stock Chrome on Android (Bookmarklet)</strong></summary>

1. Open **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)** and tap **Copy Code for Bookmark** *(or copy the code below)*:
   ```javascript
   javascript:(function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/kaustubh135/BetterBlaCar@main/docs/betterblacar.user.js?v='+Math.floor(Date.now()/300000);document.head.appendChild(s);})();
   ```
2. **Important:** Do **not** paste this code directly into Chrome's address bar — Chrome treats pasted `javascript:...` code as a Google Search. Instead, save it inside a **Bookmark**:
   - Tap Chrome's **`⋮` menu → `☆` (Bookmark this page)** → tap **Edit** at the bottom.
   - Change **Name** to **`BetterBlaCar`**.
   - Clear the old **URL** field, paste the copied `javascript:...` code there, and go back to save.
3. Open `https://www.blablacar.in` and search for your ride normally.
4. Staying on that search results tab, tap the **Chrome address bar**, type **`BetterBlaCar`**, and tap your **`★ BetterBlaCar`** bookmark from the suggestions list.
5. Tap the floating **BetterBlaCar Filter & Map** button in the bottom-right corner.

</details>

---

### Option 2: Auto-Run on Every Search (Userscript — Phone & Desktop)
If you want BetterBlaCar to load **automatically** every time you open `blablacar.in` (no bookmark tapping needed):

1. Install a free userscript manager for your browser:
   - **iPhone / iPad (Safari):** Install **Userscripts** or **Stay** from the App Store and enable it in *Settings → Safari → Extensions*.
   - **Android:** Use **Firefox for Android** (with **Tampermonkey** or **Violentmonkey**), **Quetta**, **Lemur**, or **Edge Canary**.
   - **Desktop (Chrome / Edge / Firefox):** Install **Tampermonkey** or **Violentmonkey**.
2. Tap to install BetterBlaCar (1-tap):
   - **GitHub Direct Install Link:** **[Install BetterBlaCar Userscript](https://raw.githubusercontent.com/kaustubh135/BetterBlaCar/main/docs/betterblacar.user.js)**
   - **CDN Mirror (jsDelivr):** `https://cdn.jsdelivr.net/gh/kaustubh135/BetterBlaCar@main/docs/betterblacar.user.js`
3. Visit `https://www.blablacar.in`, run any search, and tap **BetterBlaCar Filter & Map**.

---

### Option 3: Browser Extension (Chrome, Edge, Brave, Firefox)

If you want the dedicated extension popup and one-click **`🕶 Incognito`** launcher on Desktop:

#### Chrome / Edge / Brave
1. Download or clone this repository, then run `npm install && npm run build` (see Developer section below).
2. Open `chrome://extensions` (or `edge://extensions`) and switch **Developer mode** ON.
3. Click **Load unpacked** and select the generated **`dist/extension`** folder.
4. *(Optional privacy tip)* Click **Details** → enable **Allow in Incognito** so you can click **`🕶 Incognito`** in BetterBlaCar's top bar to browse routes logged out and only book selected rides in your main window.

#### Firefox (Desktop & Android ≥ 128)
1. Run `npm install && npm run build`.
2. Open `about:debugging#/runtime/this-firefox` → click **Load Temporary Add-on...** → select **`dist/firefox/manifest.json`**.
3. If prompted on `blablacar.in`, click the Firefox Extensions icon and allow access on `blablacar.in`.
4. To package for Firefox Desktop or Android long-term, zip the *contents* of `dist/firefox/` (with `manifest.json` at the zip root) for Mozilla Add-ons (`gecko` + `gecko_android >= 128.0` are pre-configured).

---

## First-Time Tips
- **Seeing "0 matched" when choosing a specific stop?** Remember that **Pickup** and **Dropoff** limits both apply at the same time. BetterBlaCar shows how many rides match each end alone—tap **Preview Candidates (0 req)**, **Check Next 8 On-Route**, or **Widen / Show Any** to see passing cars immediately.
- **Searching exact driver addresses:** BlaBlaCar's initial search list only shares city/area names and GPS coordinates. Exact street addresses arrive once a ride's **Route** is loaded (`Route`, `Load Next 5`, or `Check Next 8 On-Route`), and become searchable in the address boxes right away.
- **Safe pace & cache:** Route checks run `1.2s` apart, cache locally in your browser (`IndexedDB`), and automatically pause if BlaBlaCar asks for a verification check (`403`/`429`).

---

## For Developers

### Project Structure
- `src/core/` — Platform-agnostic geo math (`geo.ts`), dual-radius & hybrid corridor filtering (`filters.ts`), OpenStreetMap Nominatim geocoder (`adapters/nominatim.ts`), BlaBlaCar parsers/API client (`adapters/`), and `IndexedDB` cache (`cache/route-cache.ts`).
- `src/ui/` — Responsive Preact + Leaflet Shadow DOM UI (`App.tsx`, `FilterSidebar.tsx`, `TripList.tsx`, `RouteMap.tsx`, `DiagnosticsBar.tsx`).
- `src/platforms/`
  - `shared/` — Cross-platform fetch/navigation hooks (`page-runtime.ts`) and Shadow DOM mount controller (`overlay-controller.ts`).
  - `extension/` — MV3 scripts for Chrome, Edge, and Firefox (`page-hook.ts`, `content.ts`, `background.ts`, `popup.ts`).
  - `userscript/` — `@run-at document-start` / `@grant none` entrypoint (`index.ts`).
- `src/tests/` — Vitest unit test suite.
- `docs/` — GitHub Pages setup site (`index.html`), screenshots (`screenshots/`), and CDN/raw userscript (`betterblacar.user.js`).

### Local Setup & Build Commands
```bash
npm install
npm run typecheck
npm test
npm run build
```
`npm run build` outputs Chrome/Edge MV3 (`dist/extension`), Firefox Desktop/Android MV3 (`dist/firefox`), and the cross-browser userscript (`dist/userscript/betterblacar.user.js`, synced to `docs/betterblacar.user.js`).

---

## Disclaimer, Privacy & License
- **Independent / Unofficial Helper:** BetterBlaCar is an independent open-source project for personal convenience and is **not** affiliated with, endorsed by, or sponsored by BlaBlaCar (Comuto SA). Please use responsibly in accordance with BlaBlaCar's Terms & Conditions.
- **Privacy Policy:** See [PRIVACY.md](PRIVACY.md) (no developer servers, telemetry, or tracking; map tiles & place lookups use OpenStreetMap contributors & Nominatim).
- **License:** [MIT](LICENSE)
