const STORAGE_KEYS = {
  SELECTED_SHOW_ID: "cineverse.selectedShowId",
  DISCOVER_SEARCH_QUERY: "cineverse.discoverSearchQuery",
  DISCOVER_RESTORE_ON_LOAD: "cineverse.discoverRestoreOnLoad",
};

const RESTORE_FLAG_VALUE = "1";

function getLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function parseShowIdString(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function isValidShowId(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0;
  }

  if (typeof value === "string") {
    return parseShowIdString(value) !== null;
  }

  return false;
}

export function saveSelectedShowId(id) {
  if (!isValidShowId(id)) {
    return { ok: false, error: "Invalid show id." };
  }

  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, error: "Show selection could not be saved." };
  }

  try {
    storage.setItem(STORAGE_KEYS.SELECTED_SHOW_ID, String(id));
    return { ok: true };
  } catch {
    return { ok: false, error: "Show selection could not be saved." };
  }
}

export function readSelectedShowId() {
  const storage = getLocalStorage();
  if (!storage) {
    return null;
  }

  try {
    return parseShowIdString(storage.getItem(STORAGE_KEYS.SELECTED_SHOW_ID) ?? "");
  } catch {
    return null;
  }
}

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

export function buildShowDetailsHref(showId, discoverSearchQuery) {
  const params = new URLSearchParams();
  params.set("id", String(showId));

  const parsedQuery = parseDiscoverSearchQueryString(
    typeof discoverSearchQuery === "string" ? discoverSearchQuery : "",
  );
  if (parsedQuery !== null) {
    params.set("query", parsedQuery);
  }

  return `details.html?${params.toString()}`;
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

export function resolveDetailsShowId() {
  const params = new URLSearchParams(window.location.search);

  if (params.has("id")) {
    const parsed = parseShowIdString(params.get("id") ?? "");
    if (parsed === null) {
      return { ok: false, error: "invalid-url" };
    }
    return { ok: true, id: parsed, source: "url" };
  }

  const storedId = readSelectedShowId();
  if (storedId === null) {
    return { ok: false, error: "missing" };
  }

  return { ok: true, id: storedId, source: "storage" };
}