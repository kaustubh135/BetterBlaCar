# BetterBlaCar Privacy Policy

BetterBlaCar is designed to run **100% client-side** inside your browser.

## What Data Is Collected
- **None by the developer:** BetterBlaCar operates zero backend servers, analytics, telemetry, or advertising trackers. Your search history, personal account details, and browsing activity are never sent to the extension author or any third-party analytics service.

## Local Storage
- BetterBlaCar stores cached driving route polylines and resolved place coordinates **strictly inside your browser's local `IndexedDB` (`betterblacar_cache_v1`)** for up to 6 hours so repeated views do not re-query BlaBlaCar.

## Network Requests Made by Your Browser
When you actively use BetterBlaCar on `blablacar.in`, your browser connects only to:
1. **`https://www.blablacar.in`, `https://edge.blablacar.in`, and `https://auth.blablacar.in`:** Same-origin/same-site requests to load corridor rides (`GET /trip/search/map`), place details, or individual ride routes (`GET /ride-route`) triggered by your actions, using your existing browser session.
2. **`https://nominatim.openstreetmap.org` and `https://*.tile.openstreetmap.org`:** OpenStreetMap endpoints used only to render map tiles and resolve custom landmark coordinates when you use **Search Place**.

## Third-Party Trademarks
BetterBlaCar is an independent, unofficial open-source helper and is not affiliated with, endorsed by, or sponsored by BlaBlaCar (Comuto SA).
