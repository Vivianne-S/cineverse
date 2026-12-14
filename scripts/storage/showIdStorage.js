// Validerar titelns ID. Detaljsidan läser URL:en först och använder localStorage om URL:en saknar ID.
import { STORAGE_KEYS, getLocalStorage } from "./storageKeys.js";
import { normalizeMediaType, readSelectedMediaType, saveSelectedMediaType } from "./mediaTypeStorage.js";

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

function parseMediaTypeParam(value) {
  if (value === "movie" || value === "movies") {
    return "movie";
  }

  if (value === "tv") {
    return "tv";
  }

  return null;
}

export function saveSelectedShowId(id, mediaType = "tv") {
  if (!isValidShowId(id)) {
    return { ok: false, error: "Invalid show id." };
  }

  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, error: "Show selection could not be saved." };
  }

  const typeSaved = saveSelectedMediaType(mediaType);
  if (!typeSaved.ok) {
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

    const paramType = params.has("type")
      ? parseMediaTypeParam(params.get("type") ?? "")
      : null;
    const mediaType = paramType ?? readSelectedMediaType();

    return { ok: true, id: parsed, mediaType, source: "url" };
  }

  const storedId = readSelectedShowId();
  if (storedId === null) {
    return { ok: false, error: "missing" };
  }

  return {
    ok: true,
    id: storedId,
    mediaType: readSelectedMediaType(),
    source: "storage",
  };
}