import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IS_STAGING, PRODUCTION_API_URL } from '@/constants/environment';
import { fetchBaseUrlFromFirebase } from '@/services/firebaseConfig';

const CACHE_KEY = '@citizen_app_base_url';
let initPromise: Promise<void> | null = null;

interface BaseUrlState {
  baseUrl: string;

  isReady: boolean;


  initialize: () => Promise<void>;
}

export const useBaseUrlStore = create<BaseUrlState>((set, get) => ({
  baseUrl: IS_STAGING ? '' : PRODUCTION_API_URL,
  isReady: !IS_STAGING,

  initialize: async () => {
    if (initPromise) {
      return initPromise;
    }

    initPromise = (async () => {
      if (!IS_STAGING) {
        set({ baseUrl: PRODUCTION_API_URL, isReady: true });
        return;
      }


      const firebaseUrl = await fetchBaseUrlFromFirebase();

      if (firebaseUrl) {
        set({ baseUrl: firebaseUrl, isReady: true });
        AsyncStorage.setItem(CACHE_KEY, firebaseUrl).catch(() => {});
      } else {
        try {
          const cached = await AsyncStorage.getItem(CACHE_KEY);
          if (cached) {
            set({ baseUrl: cached, isReady: true });
          }
        } catch (_) {}

        if (!get().isReady) {
          console.error(
            '[BaseUrl] STAGING: Firebase returned null and no cached URL available. ' +
            'API calls will fail until internet is available.'
          );
        }
      }
    })();

    return initPromise;
  },
}));
