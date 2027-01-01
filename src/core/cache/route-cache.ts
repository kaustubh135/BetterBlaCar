import type { Coordinates, RideDetails, RideRoute } from "../types";

const DB_NAME = "betterblacar_cache_v1";
const DB_VERSION = 2;
const STORE_ROUTES = "routes";
const STORE_PLACES = "places";
const STORE_DETAILS = "ride_details";

const ROUTE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const DETAILS_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const PLACE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface PlaceCacheEntry {
  placeId: string;
  name: string;
  coordinates: Coordinates;
  fetchedAt: number;
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ROUTES)) {
        db.createObjectStore(STORE_ROUTES, { keyPath: "rideId" });
      }
      if (!db.objectStoreNames.contains(STORE_PLACES)) {
        db.createObjectStore(STORE_PLACES, { keyPath: "placeId" });
      }
      if (!db.objectStoreNames.contains(STORE_DETAILS)) {
        db.createObjectStore(STORE_DETAILS, { keyPath: "rideId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export class ClientCache {
  private memRoutes = new Map<string, RideRoute>();
  private memDetails = new Map<string, RideDetails>();
  private memPlaces = new Map<string, PlaceCacheEntry>();
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDb(): Promise<IDBDatabase> | null {
    if (!hasIndexedDb()) return null;
    if (!this.dbPromise) {
      this.dbPromise = openCacheDb().catch(() => {
        this.dbPromise = null;
        throw new Error("IndexedDB unavailable");
      });
    }
    return this.dbPromise;
  }

  async getRoute(rideId: string): Promise<RideRoute | null> {
    const mem = this.memRoutes.get(rideId);
    if (mem && Date.now() - mem.fetchedAt < ROUTE_TTL_MS) {
      return mem;
    }

    const dbP = this.getDb();
    if (!dbP) return null;
    try {
      const db = await dbP;
      const entry = await new Promise<RideRoute | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_ROUTES, "readonly");
        const req = tx.objectStore(STORE_ROUTES).get(rideId);
        req.onsuccess = () => resolve(req.result as RideRoute | undefined);
        req.onerror = () => reject(req.error);
      });
      if (entry && Date.now() - entry.fetchedAt < ROUTE_TTL_MS) {
        this.memRoutes.set(rideId, entry);
        return entry;
      }
      return null;
    } catch {
      return null;
    }
  }

  async putRoute(route: RideRoute): Promise<void> {
    this.memRoutes.set(route.rideId, route);
    const dbP = this.getDb();
    if (!dbP) return;
    try {
      const db = await dbP;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_ROUTES, "readwrite");
        tx.objectStore(STORE_ROUTES).put(route);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Ignore storage quota or private mode failures gracefully
    }
  }

  async getRideDetails(rideId: string): Promise<RideDetails | null> {
    const mem = this.memDetails.get(rideId);
    if (mem && Date.now() - mem.fetchedAt < DETAILS_TTL_MS) {
      return mem;
    }

    const dbP = this.getDb();
    if (!dbP) return null;
    try {
      const db = await dbP;
      const entry = await new Promise<RideDetails | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_DETAILS, "readonly");
        const req = tx.objectStore(STORE_DETAILS).get(rideId);
        req.onsuccess = () => resolve(req.result as RideDetails | undefined);
        req.onerror = () => reject(req.error);
      });
      if (entry && Date.now() - entry.fetchedAt < DETAILS_TTL_MS) {
        this.memDetails.set(rideId, entry);
        return entry;
      }
      return null;
    } catch {
      return null;
    }
  }

  async putRideDetails(details: RideDetails): Promise<void> {
    this.memDetails.set(details.rideId, details);
    const dbP = this.getDb();
    if (!dbP) return;
    try {
      const db = await dbP;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_DETAILS, "readwrite");
        tx.objectStore(STORE_DETAILS).put(details);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Non-fatal
    }
  }

  async getPlace(placeId: string): Promise<PlaceCacheEntry | null> {
    const mem = this.memPlaces.get(placeId);
    if (mem && Date.now() - mem.fetchedAt < PLACE_TTL_MS) {
      return mem;
    }
    const dbP = this.getDb();
    if (!dbP) return null;
    try {
      const db = await dbP;
      const entry = await new Promise<PlaceCacheEntry | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_PLACES, "readonly");
        const req = tx.objectStore(STORE_PLACES).get(placeId);
        req.onsuccess = () => resolve(req.result as PlaceCacheEntry | undefined);
        req.onerror = () => reject(req.error);
      });
      if (entry && Date.now() - entry.fetchedAt < PLACE_TTL_MS) {
        this.memPlaces.set(placeId, entry);
        return entry;
      }
      return null;
    } catch {
      return null;
    }
  }

  async putPlace(placeId: string, name: string, coordinates: Coordinates): Promise<void> {
    const entry: PlaceCacheEntry = { placeId, name, coordinates, fetchedAt: Date.now() };
    this.memPlaces.set(placeId, entry);
    const dbP = this.getDb();
    if (!dbP) return;
    try {
      const db = await dbP;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_PLACES, "readwrite");
        tx.objectStore(STORE_PLACES).put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Non-fatal
    }
  }
}
