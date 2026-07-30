import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupportedStorage, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

export function isSupabaseAuthEnabled(): boolean {
  return Boolean(url && anonKey);
}

/** Avoid SSR `window is not defined` and prefer localStorage on web. */
function createAuthStorage(): SupportedStorage {
  if (Platform.OS === 'web') {
    return {
      getItem: (key) => {
        if (typeof window === 'undefined') return Promise.resolve(null);
        try {
          return Promise.resolve(window.localStorage.getItem(key));
        } catch {
          return Promise.resolve(null);
        }
      },
      setItem: (key, value) => {
        if (typeof window === 'undefined') return Promise.resolve();
        try {
          window.localStorage.setItem(key, value);
        } catch {
          /* private mode / quota */
        }
        return Promise.resolve();
      },
      removeItem: (key) => {
        if (typeof window === 'undefined') return Promise.resolve();
        try {
          window.localStorage.removeItem(key);
        } catch {
          /* ignore */
        }
        return Promise.resolve();
      },
    };
  }
  return AsyncStorage;
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseAuthEnabled()) return null;
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: {
        storage: createAuthStorage(),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
        flowType: 'pkce',
      },
    });
  }
  return client;
}
