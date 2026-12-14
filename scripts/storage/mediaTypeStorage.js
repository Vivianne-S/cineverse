// Håller isär typen på den valda titeln och den aktiva fliken i Discover.
import { STORAGE_KEYS, getLocalStorage, getSessionStorage } from "./storageKeys.js";

export const MEDIA_TYPES = ["tv", "movie"];

export function isMediaType(value) {
  return MEDIA_TYPES.includes(value);
}

export function normalizeMediaType(value) {
  if (value === "movies") {
    return "movie";
  }

  return isMediaType(value) ? value : "tv";
}

export function readSelectedMediaType() {
  const storage = getLocalStorage();
  if (!storage) {
    return "tv";
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.SELECTED_MEDIA_TYPE);
    return normalizeMediaType(value ?? "tv");
  } catch {
    return "tv";
  }
}

export function saveSelectedMediaType(mediaType) {
  const normalized = normalizeMediaType(mediaType);
  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, error: "storage-unavailable" };
  }

  try {
    storage.setItem(STORAGE_KEYS.SELECTED_MEDIA_TYPE, normalized);
    return { ok: true };
  } catch {
    return { ok: false, error: "storage-write-failed" };
  }
}

export function saveSearchMediaMode(mode) {
  const storage = getSessionStorage();
  if (!storage) {
    return { ok: false };
  }

  const normalized = mode === "movies" ? "movies" : "tv";

  try {
    storage.setItem(STORAGE_KEYS.SEARCH_MEDIA_MODE, normalized);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function readSearchMediaMode() {
  const storage = getSessionStorage();
  if (!storage) {
    return null;
  }

  try {
    const value = storage.getItem(STORAGE_KEYS.SEARCH_MEDIA_MODE);
    if (value === "movies" || value === "tv") {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}