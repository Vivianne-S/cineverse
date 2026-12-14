// Sparar bevakningslistan i localStorage. ID och medietyp tillsammans skiljer en film från en serie med samma ID.
import { STORAGE_KEYS, getLocalStorage } from "./storageKeys.js";
import { normalizeMediaType } from "./mediaTypeStorage.js";
import { isValidShowId } from "./showIdStorage.js";
import { hasValidImageUrl, resolveTitle } from "../showDisplay.js";

function watchlistItemKey(item) {
  return `${normalizeMediaType(item.mediaType)}:${item.id}`;
}

function normalizeWatchlistItem(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  if (!isValidShowId(raw.id)) {
    return null;
  }

  const id = typeof raw.id === "number" ? raw.id : Number(raw.id);
  const name = resolveTitle(raw.name);
  const image =
    typeof raw.image === "string" && hasValidImageUrl(raw.image)
      ? raw.image.trim()
      : null;
  const mediaType = normalizeMediaType(raw.mediaType);

  return { id, name, image, mediaType };
}

export function readWatchlist() {
  const storage = getLocalStorage();
  if (!storage) {
    return [];
  }

  let parsed;
  try {
    const raw = storage.getItem(STORAGE_KEYS.WATCHLIST);
    if (raw === null || raw === "") {
      return [];
    }
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const items = [];
  const seenKeys = new Set();

  parsed.forEach((entry) => {
    const item = normalizeWatchlistItem(entry);
    if (!item) {
      return;
    }

    const key = watchlistItemKey(item);
    if (seenKeys.has(key)) {
      return;
    }

    seenKeys.add(key);
    items.push(item);
  });

  return items;
}

function writeWatchlist(items) {
  const storage = getLocalStorage();
  if (!storage) {
    return { ok: false, error: "storage-unavailable" };
  }

  try {
    storage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(items));
    return { ok: true };
  } catch {
    return { ok: false, error: "storage-write-failed" };
  }
}

export function isShowInWatchlist(showId, mediaType = "tv") {
  if (!isValidShowId(showId)) {
    return false;
  }

  const id = typeof showId === "number" ? showId : Number(showId);
  const type = normalizeMediaType(mediaType);

  return readWatchlist().some(
    (item) => item.id === id && normalizeMediaType(item.mediaType) === type,
  );
}

export function addShowToWatchlist(show) {
  const item = normalizeWatchlistItem(show);
  if (!item) {
    return { ok: false, error: "invalid-show" };
  }

  const items = readWatchlist();
  const key = watchlistItemKey(item);
  if (items.some((entry) => watchlistItemKey(entry) === key)) {
    return { ok: false, error: "duplicate" };
  }

  items.push(item);
  const saved = writeWatchlist(items);
  if (!saved.ok) {
    return saved;
  }

  return { ok: true, item };
}

export function removeShowFromWatchlist(showId, mediaType = "tv") {
  if (!isValidShowId(showId)) {
    return { ok: false, error: "invalid-id" };
  }

  const id = typeof showId === "number" ? showId : Number(showId);
  const type = normalizeMediaType(mediaType);
  const items = readWatchlist();
  const next = items.filter(
    (entry) => !(entry.id === id && normalizeMediaType(entry.mediaType) === type),
  );

  if (next.length === items.length) {
    return { ok: false, error: "not-found" };
  }

  const saved = writeWatchlist(next);
  if (!saved.ok) {
    return saved;
  }

  return { ok: true };
}