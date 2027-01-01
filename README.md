# BetterBlaCar

BetterBlaCar helps you find the **exact right carpool ride** on `blablacar.in` instead of scrolling through hundreds of city-wide results across Mumbai, Navi Mumbai, Thane, Pune, and Pimpri-Chinchwad.

Pick your **exact pickup and dropoff areas**, limit distances independently on **both ends** (or leave either side on `Any km`), inspect **every driver's real road route on an interactive map**, check **optional car model & driver notes**, and spot **cars passing near your stops along the way** — less scrolling, more carpooling.

> **Latest Beta APK (`v0.1.0-beta.2`):** **[Download from GitHub Releases](https://github.com/kaustubh135/BetterBlaCar/releases/tag/v0.1.0-beta.2)**  
> **Quick Install & Guide Page:** **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)**

---

## Screenshots

### Android App (Transit Editorial UI — Primary Target)
| 1. Search Home | 2. Results & Live Map | 3. Expanded Map | 4. Route Checker | 5. Time Range Filter |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/android-home.png" alt="BetterBlaCar Android Search Home" width="180" /> | <img src="docs/screenshots/android-results.png" alt="BetterBlaCar Android Results with Route and Car Details" width="180" /> | <img src="docs/screenshots/android-map.png" alt="BetterBlaCar Android Fullscreen Route Map" width="180" /> | <img src="docs/screenshots/android-onroute.png" alt="BetterBlaCar Android On-Route Checker Sheet" width="180" /> | <img src="docs/screenshots/android-time.png" alt="BetterBlaCar Android Custom Time Range Sheet" width="180" /> |

### Desktop Browser Extension (`1280×800` — 3-Pane Cockpit)
![BetterBlaCar Desktop Filter & Route Map](docs/screenshots/desktop-cockpit.png)

---

## Quick Start (Android App — 60 Seconds)

1. **Install the Beta APK** from **[GitHub Releases](https://github.com/kaustubh135/BetterBlaCar/releases/tag/v0.1.0-beta.2)** (`BetterBlaCar-v0.1.0-beta.2.apk`).
2. **Enter your exact stops** — tap **Pickup** and **Dropoff**, pick your date & seats, and tap **Find rides** *(you can also star favorite stops, tap a **Recent Search** to load and tweak it, or share any `blablacar.in/search?...` link directly to BetterBlaCar)*.
3. **Narrow results fast** — adjust the live map card, tap **`Any km`**, **`Price`**, **`Time`**, or **`Filters`** to refine both ends independently, or drop an exact map pin with **`Pin`**.
4. **Check routes & cars, then book** — tap **`Check routes`** to find cars passing nearby along the way, tap **`Route`** or **`Show car`** on any card to see the exact highway path, street addresses, car model, and driver note, then tap **`Book ↗`** to finish on the official BlaBlaCar app or browser.

---

## What Each Field Does (Android App)

| Control / Field | What It Does |
| :--- | :--- |
| **Search Home (`Pickup`, `Dropoff`, Swap `⇅`, `★`)** | Floating-label stop search with live autocomplete (OpenStreetMap Nominatim + BlaBlaCar fallback). Star stops for **Saved Stops**, swap directions in 1 tap, or paste/share a `blablacar.in/search?...` URL. |
| **Recent Searches** | Tapping a recent route **loads it back into the form** (stops, date, seats) so you can tweak it before tapping **Find rides**. |
| **Top Route Pill & Settings (`⚙`)** | Shows your active route, date, seats, and ride count. Tap **`⚙`** to save **default preselected filters** (distance, max price, comfort toggles, sort order) and choose whether **`Book ↗`** opens the **BlaBlaCar app (if installed)** or your **browser only**. |
| **Live Hero Map Card (`Fit`, `Expand Map ⤢`, Drag Bar)** | Drag the bar below the map to resize it (or double-tap to toggle height). **`Fit`** zooms out to both Pickup and Dropoff pins; **`Expand Map ⤢`** opens fullscreen with zoom controls and a floating ride card. Clicking any dot/line scrolls the list straight to that ride. |
| **`Any km` (Distance Limits & Center-Pin Picker)** | Set independent limits on Pickup and Dropoff (or leave as `Any km`). Tap **`Pin`** to slide a color-coded map pin over your exact spot, or **`Edit`** to search by name. Returns right back to your filter sheet when saved. |
| **`Price`, `Time` & `Filters`** | Quick presets + custom max `₹`, `FROM`/`TO` departure time picker with dual-thumb slider & overnight wraparound (`Morning`, `Afternoon`, `Evening`, `Night`), pickup/dropoff area chips, street address filter, ride comfort toggles (`AC`, `Max 2`, `Instant`, `Verified`), and extra BlaBlaCar options (`Power`, `EV`, `Pets`, `Smoking`). |
| **On-Route Checker (`Check routes`)** | Works right away on `Any km` or any radius. Pick **`All rides`** (default), **`Your list`**, or **`Not in list`**, then choose a **`Quick batch`** (`Top 15 / 30 / 50`), enter any custom **`Check top`**, or **`Check all`**. Large batches (`> 30`) show a gentle warning first; requests run `1.2s` apart and cache locally for 6 hours. |
| **Ride Card Badges, `Route`, `Show car` & `Book ↗`** | Color-coded icon chips (`Verified`, `Super`, `AC`, `Max 2`, `Instant`, `EV`) wrap cleanly with zero text truncation. Tap **`Route`** for the highway path + street addresses, **`Show car`** for the car model & driver note (when listed), and **`Book ↗`** to open BlaBlaCar. |

---

## How to Set It Up (Choose Your Device)

### Option 1: Android App (Recommended — Primary Target)
Standalone Android app (`apps/android/`) with a custom **Search Home** screen, **Settings** (saved default filters + BlaBlaCar app vs browser booking), edge-to-edge layout, Back-button navigation, and 1-tap **`Book ↗`** handoff.

- **Download Beta APK:** Grab **`BetterBlaCar-v0.1.0-beta.2.apk`** from **[GitHub Releases](https://github.com/kaustubh135/BetterBlaCar/releases)** (built automatically via GitHub Actions).
- **Share Links Directly:** From Chrome or the BlaBlaCar app, share any `blablacar.in/search?...` link to **BetterBlaCar** to jump straight to the filtered map.
- **Build & Install Locally:**
  ```powershell
  npm install
  npm run build
  cd apps/android
  .\gradlew.bat assembleDebug
  adb install -r app\build\outputs\apk\debug\app-debug.apk
  ```

---

### Option 2: Browser Extension (Desktop — Chrome, Edge, Brave, Firefox)

Download pre-built zips straight from **[GitHub Releases](https://github.com/kaustubh135/BetterBlaCar/releases)** (or run `npm install && npm run build`):

#### Chrome / Edge / Brave
1. Unzip **`BetterBlaCar-v*-chrome-extension.zip`** (or use `dist/extension` from a local build).
2. Open `chrome://extensions` (or `edge://extensions`) and switch **Developer mode** ON.
3. Click **Load unpacked** and select that folder.
4. *(Optional privacy tip)* Click **Details** → enable **Allow in Incognito** so you can click **`🕶 Incognito`** in BetterBlaCar's top bar to browse logged out.

#### Firefox (Desktop & Android ≥ 128)
1. Unzip **`BetterBlaCar-v*-firefox-extension.zip`** (or use `dist/firefox`).
2. Open `about:debugging#/runtime/this-firefox` → click **Load Temporary Add-on...** → select **`manifest.json`**.
3. If prompted on `blablacar.in`, allow extension access on `blablacar.in`.

---

### Option 3: Quick Web Bookmarklet / Userscript (Optional)
Generated automatically by the same build pipeline. Open **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)** for drag-to-bar Desktop bookmarklet or userscript links:
- **GitHub Direct Userscript Link:** **[Install BetterBlaCar Userscript](https://raw.githubusercontent.com/kaustubh135/BetterBlaCar/main/docs/betterblacar.user.js)**
- **Android / Desktop Userscript Managers:** Firefox + Tampermonkey/Violentmonkey, Quetta, Lemur, Edge Canary, or Desktop Tampermonkey.

<details>
<summary><strong>Stock Chrome on Android (Bookmarklet fallback)</strong></summary>

1. Open **[https://kaustubh135.github.io/BetterBlaCar/](https://kaustubh135.github.io/BetterBlaCar/)** and tap **Copy Code for Bookmark** *(or copy the code below)*:
   ```javascript
   javascript:(function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/kaustubh135/BetterBlaCar@main/docs/betterblacar.user.js?v='+Math.floor(Date.now()/300000);document.head.appendChild(s);})();
   ```
2. **Important:** Do **not** paste this code directly into Chrome's address bar — Chrome treats pasted `javascript:...` code as a Google Search. Instead, tap **`⋮` → `☆` → Edit**, rename it to **`BetterBlaCar`**, and paste it into the **URL** field.
3. Run a search on `https://www.blablacar.in`, then type **`BetterBlaCar`** in the address bar and tap your **`★ BetterBlaCar`** bookmark.

</details>

*(iOS native app support is out of scope for now.)*

---

## First-Time Tips
- **Only seeing a few matches after setting a tight radius?** Both **Pickup** and **Dropoff** limits apply at once. Tap **`Check routes`** → **`Not in list`** (or **`All rides`**) to find cars starting further away that pass right by your stops mid-route.
- **Car model & driver notes:** BlaBlaCar doesn't include car models in the initial search list. Tap a ride card and tap **`Show car`** to check it on demand (cached for 6 hours).
- **Safe pace & cache:** Route and car lookups run `1.2s` apart, cache locally (`IndexedDB`), and automatically pause if BlaBlaCar asks for a verification check (`403`/`429`).

---

## For Developers

### Project Structure
- `apps/android/` — Thin Kotlin + System `WebView` Android shell (`MainActivity.kt`, edge-to-edge safe areas, isolated guest cookie jar, share-intent receiver, external `Book ↗` handoff).
- `src/core/` — Platform-agnostic geo math (`geo.ts`), dual-radius & hybrid corridor filtering (`filters.ts`), OpenStreetMap Nominatim geocoder (`adapters/nominatim.ts`), BlaBlaCar parsers/API client (`adapters/`), and `IndexedDB` cache (`cache/route-cache.ts`).
- `src/ui/` — Shared Preact + Leaflet UI (`mobile/` Transit Editorial Android UI: `SearchHome.tsx`, `MobileResults.tsx`, `FilterSheet.tsx`, `editorial.css`, `icons.tsx`; plus extension/userscript `components/`).
- `src/platforms/`
  - `shared/` — Cross-platform fetch/navigation hooks (`page-runtime.ts`), Shadow DOM controller (`overlay-controller.ts`), and Android bridge helpers (`platform-bridge.ts`).
  - `android/` — Standalone Android WebView app entrypoint (`index.ts`).
  - `extension/` — MV3 scripts for Chrome, Edge, and Firefox (`page-hook.ts`, `content.ts`, `background.ts`, `popup.ts`).
  - `userscript/` — `@run-at document-start` / `@grant none` entrypoint (`index.ts`).
- `.github/workflows/android-release.yml` — Automated CI check + APK & extension release pipeline (pushes to `main` and `v*` tags).

### Commands
```bash
npm install
npm run typecheck
npm test
npm run build
```
