// Sparar sökfrågan och flaggan för återställning i sessionStorage för den aktuella fliken.
import {
  RESTORE_FLAG_VALUE,
  STORAGE_KEYS,
  getSessionStorage,
} from "./storageKeys.js";

export function parseSearchQueryString(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  return trimmed;
}

export function readSearchQueryParam(searchParams) {
  if (!searchParams || typeof searchParams.has !== "function") {
    return null;
  }

  if (!searchParams.has("query")) {
    return null;
  }

  return parseSearchQueryString(searchParams.get("query") ?? "");
}

export function clearSearchQuery() {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEYS.SEARCH_QUERY);
  } catch {
  }
}

export function isSearchRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return false;
  }

  try {
    return storage.getItem(STORAGE_KEYS.SEARCH_RESTORE_ON_LOAD) === RESTORE_FLAG_VALUE;
  } catch {
    return false;
  }
}

export function saveSearchQuery(query) {
  const parsed = parseSearchQueryString(typeof query === "string" ? query : "");
  if (parsed === null) {
    return { ok: false };
  }

  const storage = getSessionStorage();
  if (!storage) {
    return { ok: false };
  }

  try {
    storage.setItem(STORAGE_KEYS.SEARCH_QUERY, parsed);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function readSearchQuery() {
  const storage = getSessionStorage();
  if (!storage) {
    return null;
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.SEARCH_QUERY);
    if (typeof value !== "string" || value.trim().length === 0) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function markSearchRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return { ok: false };
  }

  try {
    storage.setItem(STORAGE_KEYS.SEARCH_RESTORE_ON_LOAD, RESTORE_FLAG_VALUE);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function consumeSearchRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return false;
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.SEARCH_RESTORE_ON_LOAD);
    storage.removeItem(STORAGE_KEYS.SEARCH_RESTORE_ON_LOAD);
    return value === RESTORE_FLAG_VALUE;
  } catch {
    return false;
  }
}

// Städning av flaggan är frivillig när webbläsaren blockerar sessionslagring.
export function clearSearchRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEYS.SEARCH_RESTORE_ON_LOAD);
  } catch {

  }
}