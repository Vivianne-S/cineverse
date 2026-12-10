import {
  RESTORE_FLAG_VALUE,
  STORAGE_KEYS,
  getSessionStorage,
} from "./storageKeys.js";

export function parseDiscoverSearchQueryString(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  return trimmed;
}

export function readDiscoverSearchQueryParam(searchParams) {
  if (!searchParams || typeof searchParams.has !== "function") {
    return null;
  }

  if (!searchParams.has("query")) {
    return null;
  }

  return parseDiscoverSearchQueryString(searchParams.get("query") ?? "");
}

export function clearDiscoverSearchQuery() {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEYS.DISCOVER_SEARCH_QUERY);
  } catch {
    // Ignore cleanup failures.
  }
}

export function isDiscoverRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return false;
  }

  try {
    return storage.getItem(STORAGE_KEYS.DISCOVER_RESTORE_ON_LOAD) === RESTORE_FLAG_VALUE;
  } catch {
    return false;
  }
}

export function saveDiscoverSearchQuery(query) {
  const parsed = parseDiscoverSearchQueryString(
    typeof query === "string" ? query : "",
  );
  if (parsed === null) {
    return { ok: false };
  }

  const storage = getSessionStorage();
  if (!storage) {
    return { ok: false };
  }

  try {
    storage.setItem(STORAGE_KEYS.DISCOVER_SEARCH_QUERY, parsed);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function readDiscoverSearchQuery() {
  const storage = getSessionStorage();
  if (!storage) {
    return null;
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.DISCOVER_SEARCH_QUERY);
    if (typeof value !== "string" || value.trim().length === 0) {
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function markDiscoverRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return { ok: false };
  }

  try {
    storage.setItem(STORAGE_KEYS.DISCOVER_RESTORE_ON_LOAD, RESTORE_FLAG_VALUE);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function consumeDiscoverRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return false;
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.DISCOVER_RESTORE_ON_LOAD);
    storage.removeItem(STORAGE_KEYS.DISCOVER_RESTORE_ON_LOAD);
    return value === RESTORE_FLAG_VALUE;
  } catch {
    return false;
  }
}

export function clearDiscoverRestorePending() {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEYS.DISCOVER_RESTORE_ON_LOAD);
  } catch {
    // Ignore cleanup failures.
  }
}