import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { StateStorage } from 'zustand/middleware';

/** Web SSR-safe storage — AsyncStorage touches `window` and breaks Expo web SSR. */
export const persistStorage: StateStorage =
  Platform.OS === 'web'
    ? {
        getItem: (name) => {
          if (typeof window === 'undefined') return null;
          try {
            return window.localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return;
          try {
            window.localStorage.setItem(name, value);
          } catch {
            /* ignore */
          }
        },
        removeItem: (name) => {
          if (typeof window === 'undefined') return;
          try {
            window.localStorage.removeItem(name);
          } catch {
            /* ignore */
          }
        },
      }
    : AsyncStorage;
