import type { CapturedHeaders } from "../../core/types";

export const CHANNEL_MAIN_TO_ISOLATED = "betterblacar:main->isolated";
export const CHANNEL_ISOLATED_TO_MAIN = "betterblacar:isolated->main";

export type MainToIsolatedMessage =
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "URL_CHANGED";
      href: string;
    }
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "SSR_CACHE";
      cache: unknown;
    }
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "CAPTURED_HEADERS";
      headers: CapturedHeaders;
    }
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "AUTH_SIGNAL";
      authMode: "guest" | "authenticated";
    }
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "API_PASSIVE_RESPONSE";
      endpoint: "search_v9" | "search_map" | "ride_route" | "ride_details";
      url: string;
      payload: unknown;
    }
  | {
      channel: typeof CHANNEL_MAIN_TO_ISOLATED;
      type: "FETCH_RESPONSE";
      requestId: string;
      status: number;
      ok: boolean;
      bodyText: string;
      contentType?: string;
      error?: string;
    };

export type IsolatedToMainMessage =
  | {
      channel: typeof CHANNEL_ISOLATED_TO_MAIN;
      type: "REQUEST_INIT";
    }
  | {
      channel: typeof CHANNEL_ISOLATED_TO_MAIN;
      type: "FETCH_REQUEST";
      requestId: string;
      url: string;
      headers: Record<string, string>;
    };
