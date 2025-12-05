import { MMKV } from 'react-native-mmkv';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
type BrowserStorage = {
  setItem: (key: string, value: string) => void;
  getItem: (key: string) => string | null;
  removeItem: (key: string) => void;
};

const browserStorage: BrowserStorage | null =
  typeof globalThis !== 'undefined' && 'localStorage' in globalThis
    ? ((globalThis as any).localStorage as BrowserStorage)
    : null;
const memoryStore = new Map<string, string>();

// Create MMKV instance hanya untuk platform native
let storage: MMKV | null = null;
if (!isWeb) {
  try {
    storage = new MMKV({
      id: 'user-storage',
      encryptionKey: 'your-encryption-key-here', // Optional: untuk keamanan tambahan
    });
  } catch (error) {
    console.warn('[Storage] MMKV unavailable, falling back to browser storage.', error);
    storage = null;
  }
}

const setItem = (key: string, value: string) => {
  if (storage) {
    storage.set(key, value);
    return;
  }

  if (browserStorage) {
    browserStorage.setItem(key, value);
  } else {
    memoryStore.set(key, value);
  }
};

const getItem = (key: string): string | undefined => {
  if (storage) {
    return storage.getString(key) ?? undefined;
  }

  if (browserStorage) {
    const value = browserStorage.getItem(key);
    return value === null ? undefined : value;
  }

  return memoryStore.get(key);
};

const removeItem = (key: string) => {
  if (storage) {
    storage.delete(key);
    return;
  }

  if (browserStorage) {
    browserStorage.removeItem(key);
  } else {
    memoryStore.delete(key);
  }
};

const setBoolean = (key: string, value: boolean) => {
  if (storage) {
    storage.set(key, value);
  } else {
    setItem(key, JSON.stringify(value));
  }
};

const getBoolean = (key: string): boolean | undefined => {
  if (storage) {
    return storage.getBoolean(key) ?? undefined;
  }

  const raw = getItem(key);
  if (raw === undefined) {
    return undefined;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return raw === 'true';
  }
};

// Storage keys
const STORAGE_KEYS = {
  USER_TOKEN: 'user_token',
  USER_EMAIL: 'user_email',
  USER_UID: 'user_uid',
  IS_LOGGED_IN: 'is_logged_in',
};

export const Storage = {
  // Save user token
  setUserToken: (token: string) => {
    setItem(STORAGE_KEYS.USER_TOKEN, token);
  },

  // Get user token
  getUserToken: (): string | undefined => {
    return getItem(STORAGE_KEYS.USER_TOKEN);
  },

  // Save user email
  setUserEmail: (email: string) => {
    setItem(STORAGE_KEYS.USER_EMAIL, email);
  },

  // Get user email
  getUserEmail: (): string | undefined => {
    return getItem(STORAGE_KEYS.USER_EMAIL);
  },

  // Save user UID
  setUserUID: (uid: string) => {
    setItem(STORAGE_KEYS.USER_UID, uid);
  },

  // Get user UID
  getUserUID: (): string | undefined => {
    return getItem(STORAGE_KEYS.USER_UID);
  },

  // Set login status
  setLoggedIn: (isLoggedIn: boolean) => {
    setBoolean(STORAGE_KEYS.IS_LOGGED_IN, isLoggedIn);
  },

  // Get login status
  isLoggedIn: (): boolean => {
    return getBoolean(STORAGE_KEYS.IS_LOGGED_IN) ?? false;
  },

  // Save all user data
  saveUserData: (token: string, email: string, uid: string) => {
    setItem(STORAGE_KEYS.USER_TOKEN, token);
    setItem(STORAGE_KEYS.USER_EMAIL, email);
    setItem(STORAGE_KEYS.USER_UID, uid);
    setBoolean(STORAGE_KEYS.IS_LOGGED_IN, true);
  },

  // Clear all user data (logout)
  clearUserData: () => {
    removeItem(STORAGE_KEYS.USER_TOKEN);
    removeItem(STORAGE_KEYS.USER_EMAIL);
    removeItem(STORAGE_KEYS.USER_UID);
    setBoolean(STORAGE_KEYS.IS_LOGGED_IN, false);
  },

  // Get all user data
  getUserData: () => {
    return {
      token: getItem(STORAGE_KEYS.USER_TOKEN),
      email: getItem(STORAGE_KEYS.USER_EMAIL),
      uid: getItem(STORAGE_KEYS.USER_UID),
      isLoggedIn: getBoolean(STORAGE_KEYS.IS_LOGGED_IN) ?? false,
    };
  },
};

