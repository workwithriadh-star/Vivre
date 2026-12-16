import "react-native-url-polyfill/auto";

import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type SecureMeta = { version: string; count: number };

function codePointBytes(value: string) {
  const point = value.codePointAt(0) ?? 0;
  if (point <= 0x7f) return 1;
  if (point <= 0x7ff) return 2;
  if (point <= 0xffff) return 3;
  return 4;
}

function splitUtf8(value: string, maxBytes = 1400) {
  const chunks: string[] = [];
  let chunk = "";
  let bytes = 0;

  for (const character of Array.from(value)) {
    const size = codePointBytes(character);
    if (chunk.length > 0 && bytes + size > maxBytes) {
      chunks.push(chunk);
      chunk = "";
      bytes = 0;
    }
    chunk += character;
    bytes += size;
  }

  if (chunk.length > 0 || chunks.length === 0) chunks.push(chunk);
  return chunks;
}

function parseMeta(value: string | null): SecureMeta | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as SecureMeta;
    if (
      typeof parsed.version === "string" &&
      Number.isInteger(parsed.count) &&
      parsed.count > 0 &&
      parsed.count < 100
    ) {
      return parsed;
    }
  } catch {
    // A malformed storage marker is treated as a missing session value.
  }
  return null;
}

/**
 * Supabase stores the complete Auth session as one value. This adapter chunks
 * large values so each SecureStore item stays comfortably below iOS Keychain
 * payload limits. The metadata pointer is written last, making replacement
 * resilient to an interrupted write.
 */
const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    const marker = await SecureStore.getItemAsync(key + ".__meta");
    const meta = parseMeta(marker);

    if (!meta) {
      return SecureStore.getItemAsync(key + ".__single");
    }

    const pieces = await Promise.all(
      Array.from({ length: meta.count }, (_, index) =>
        SecureStore.getItemAsync(
          key + ".__chunk." + meta.version + "." + index,
        ),
      ),
    );

    if (pieces.some((piece) => piece === null)) {
      throw new Error("The saved VIVRE session is incomplete. Please sign in again.");
    }

    return pieces.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    const previous = parseMeta(await SecureStore.getItemAsync(key + ".__meta"));
    const chunks = splitUtf8(value);
    const version =
      Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

    await Promise.all(
      chunks.map((chunk, index) =>
        SecureStore.setItemAsync(
          key + ".__chunk." + version + "." + index,
          chunk,
        ),
      ),
    );

    await SecureStore.setItemAsync(
      key + ".__meta",
      JSON.stringify({ version, count: chunks.length } satisfies SecureMeta),
    );
    await SecureStore.deleteItemAsync(key + ".__single");

    if (previous) {
      await Promise.all(
        Array.from({ length: previous.count }, (_, index) =>
          SecureStore.deleteItemAsync(
            key + ".__chunk." + previous.version + "." + index,
          ),
        ),
      );
    }
  },

  async removeItem(key: string): Promise<void> {
    const meta = parseMeta(await SecureStore.getItemAsync(key + ".__meta"));
    await SecureStore.deleteItemAsync(key + ".__meta");
    await SecureStore.deleteItemAsync(key + ".__single");

    if (meta) {
      await Promise.all(
        Array.from({ length: meta.count }, (_, index) =>
          SecureStore.deleteItemAsync(
            key + ".__chunk." + meta.version + "." + index,
          ),
        ),
      );
    }
  },
};

const webSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (typeof window !== "undefined") window.localStorage.removeItem(key);
  },
};

const sessionStorage =
  Platform.OS === "web" ? webSessionStorage : secureSessionStorage;

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabasePublishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

let client: SupabaseClient | null = null;

if (supabaseUrl && supabasePublishableKey) {
  client = createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      storage: sessionStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });
}

export function getSupabaseClient() {
  return client;
}

export function isSupabaseConfigured() {
  return client !== null;
}
