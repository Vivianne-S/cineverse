import { STORAGE_KEYS, getLocalStorage } from "./storageKeys.js";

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