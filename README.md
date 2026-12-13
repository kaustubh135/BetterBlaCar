# BetterBlaCar

BetterBlaCar helps you find the **exact right carpool ride** on `blablacar.in` instead of scrolling through hundreds of city-wide results across Mumbai, Navi Mumbai, Thane, Pune, and Pimpri-Chinchwad.

Pick your **exact pickup and dropoff areas**, limit distances independently on **both ends** (or set either side to `Any`), see **every driver's real route on an interactive map**, and discover **cars starting earlier that pass right by your stops**—running **100% inside your browser** with no external servers.

> **Quick Install Page:** **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)**

---

## Screenshots

### Desktop View (Filters + Sorted Rides + Live BlaBlaCar Route Map)
![BetterBlaCar Desktop Filter & Route Map](docs/screenshots/desktop-cockpit.png)

### Mobile View (Responsive Ride Cards & Interactive Route Map)
| Ride List & On-Route Finder | Route Map & Quick Book |
| :---: | :---: |
| <img src="docs/screenshots/mobile-rides.png" alt="BetterBlaCar Mobile Rides View" width="290" /> | <img src="docs/screenshots/mobile-map.png" alt="BetterBlaCar Mobile Route Map" width="290" /> |

---

## What Problems Does It Solve?

Normally on `blablacar.in`, if you search **Goregaon (Mumbai) → Kharadi (Pune)**, BlaBlaCar returns **300+ rides** across the entire metro region (such as Panvel → Baner or Thane → Wakad), without showing distances from *your* pickup and dropoff or letting you see multiple routes easily.

With BetterBlaCar:
- **Both-Ends Distance Filter (`0.5 km` to `30 km`, or `Any`):** Filter within `5 km` of your pickup **and** `5 km` of your dropoff at the same time—or keep one side strict and the other `Any`.
- **Tap Map or Search Any Landmark:** Click **Pin** to tap any location on the map, or **Edit** to search places like *Juinagar*, *Vashi*, or *Wakad* and re-rank every ride instantly.
- **Filter by City/Area, Driver Address & Amenities:** Filter with one tap by area (**Mumbai**, **Navi Mumbai**, **Pune**, **Pimpri-Chinchwad**, ...), ride options (**AC**, **Max 2 in back**, **Instant Book**, **Verified**, **Power**, **EV**, **Pets**, **Smoking**, **Departure Time**, **Max Price**), or search driver street addresses once routes load.
- **Find Cars Passing Nearby On-Route:** Cars starting earlier (e.g., *Borivali* or *Goregaon*) often drive past *Juinagar* or *Vashi* without listing them as stopovers. Use **Preview Candidates (0 req)** or **Check Next 8 On-Route** to verify exact BlaBlaCar routes passing near both of your stops.
- **Map Sync & Clear Hover Info:** Hovering any pin shows **`From → To`** (`Source → Destination`), and clicking a pin scrolls straight to that ride in the list.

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
