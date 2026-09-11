import { ResumeData, ThemeConfig } from "../types";

/**
 * Storage key prefix definitions
 * All cached resume states MUST be strictly namespaced by authenticated user ID
 * to prevent any cross-account data leaks.
 */
export const USER_RESUME_PREFIX = "resume_";
export const USER_THEME_PREFIX = "theme_";
export const USER_EDITED_PREFIX = "user_edited_";

// Legacy keys that must be wiped to prevent legacy data leakage
export const LEGACY_STORAGE_KEYS = [
  "resumecraft_data_v1",
  "resumecraft_theme_v1",
  "resumecraft_user_edited_v1",
  "resumecraft_data",
  "resumecraft_theme",
];

export function getUserResumeKey(userId: string): string {
  return `${USER_RESUME_PREFIX}${userId}`;
}

export function getUserThemeKey(userId: string): string {
  return `${USER_THEME_PREFIX}${userId}`;
}

export function getUserEditedKey(userId: string): string {
  return `${USER_EDITED_PREFIX}${userId}`;
}

/**
 * Saves resume data namespaced to the specific authenticated user.
 */
export function saveUserResume(userId: string, data: ResumeData): void {
  if (!userId || typeof window === "undefined") return;
  try {
    localStorage.setItem(getUserResumeKey(userId), JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save user resume locally", e);
  }
}

/**
 * Loads resume data strictly for the specific authenticated user.
 */
export function loadUserResume(userId: string): ResumeData | null {
  if (!userId || typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(getUserResumeKey(userId));
    if (item) {
      return JSON.parse(item) as ResumeData;
    }
  } catch (e) {
    console.error("Failed to load user resume locally", e);
  }
  return null;
}

/**
 * Saves theme configuration namespaced to the specific authenticated user.
 */
export function saveUserTheme(userId: string, theme: ThemeConfig): void {
  if (!userId || typeof window === "undefined") return;
  try {
    localStorage.setItem(getUserThemeKey(userId), JSON.stringify(theme));
  } catch (e) {
    console.error("Failed to save user theme locally", e);
  }
}

/**
 * Loads theme configuration strictly for the specific authenticated user.
 */
export function loadUserTheme(userId: string): ThemeConfig | null {
  if (!userId || typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(getUserThemeKey(userId));
    if (item) {
      return JSON.parse(item) as ThemeConfig;
    }
  } catch (e) {
    console.error("Failed to load user theme locally", e);
  }
  return null;
}

/**
 * Saves the user-edited flag for a specific authenticated user.
 */
export function saveUserEditedFlag(userId: string, edited: boolean): void {
  if (!userId || typeof window === "undefined") return;
  try {
    localStorage.setItem(getUserEditedKey(userId), edited ? "true" : "false");
  } catch {
    // ignore
  }
}

/**
 * Loads the user-edited flag strictly for a specific authenticated user.
 */
export function loadUserEditedFlag(userId: string): boolean {
  if (!userId || typeof window === "undefined") return false;
  try {
    return localStorage.getItem(getUserEditedKey(userId)) === "true";
  } catch {
    return false;
  }
}

/**
 * Purges all storage for a specific user ID.
 */
export function purgeUserStorage(userId?: string): void {
  if (typeof window === "undefined") return;

  try {
    if (userId) {
      localStorage.removeItem(getUserResumeKey(userId));
      localStorage.removeItem(getUserThemeKey(userId));
      localStorage.removeItem(getUserEditedKey(userId));
      sessionStorage.removeItem(getUserResumeKey(userId));
      sessionStorage.removeItem(getUserThemeKey(userId));
    }

    // Always purge legacy non-namespaced keys
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }
  } catch (e) {
    console.error("Error purging user storage", e);
  }
}

/**
 * Purges ALL resume and theme keys from both localStorage and sessionStorage.
 * Invoked on sign out and user account switch to strictly prevent cross-user data leakage.
 */
export function purgeAllResumeStorage(): void {
  if (typeof window === "undefined") return;

  try {
    // Purge known legacy keys
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }

    // Scan localStorage for all namespaced resume, theme, or edited keys
    const localKeysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.startsWith(USER_RESUME_PREFIX) ||
          key.startsWith(USER_THEME_PREFIX) ||
          key.startsWith(USER_EDITED_PREFIX) ||
          key.startsWith("resumecraft_data") ||
          key.startsWith("resumecraft_theme") ||
          key.startsWith("resumecraft_user_edited"))
      ) {
        localKeysToRemove.push(key);
      }
    }
    for (const k of localKeysToRemove) {
      localStorage.removeItem(k);
    }

    // Scan sessionStorage as well
    const sessionKeysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (
        key &&
        (key.startsWith(USER_RESUME_PREFIX) ||
          key.startsWith(USER_THEME_PREFIX) ||
          key.startsWith(USER_EDITED_PREFIX) ||
          key.startsWith("resumecraft_data") ||
          key.startsWith("resumecraft_theme") ||
          key.startsWith("resumecraft_user_edited"))
      ) {
        sessionKeysToRemove.push(key);
      }
    }
    for (const k of sessionKeysToRemove) {
      sessionStorage.removeItem(k);
    }
  } catch (e) {
    console.error("Error purging all resume storage", e);
  }
}
