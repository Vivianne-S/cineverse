import { STORAGE_KEYS, getLocalStorage } from "./storageKeys.js";
import { isValidShowId } from "./showIdStorage.js";
import { hasValidImageUrl, resolveTitle } from "../showDisplay.js";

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

  return { id, name, image };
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
  const seenIds = new Set();

  parsed.forEach((entry) => {
    const item = normalizeWatchlistItem(entry);
    if (!item || seenIds.has(item.id)) {
      return;
    }
    seenIds.add(item.id);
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

export function isShowInWatchlist(showId) {
  if (!isValidShowId(showId)) {
    return false;
  }

  const id = typeof showId === "number" ? showId : Number(showId);
  return readWatchlist().some((item) => item.id === id);
}

export function addShowToWatchlist(show) {
  const item = normalizeWatchlistItem(show);
  if (!item) {
    return { ok: false, error: "invalid-show" };
  }

  const items = readWatchlist();
  if (items.some((entry) => entry.id === item.id)) {
    return { ok: false, error: "duplicate" };
  }

  items.push(item);
  const saved = writeWatchlist(items);
  if (!saved.ok) {
    return saved;
  }

  return { ok: true, item };
}

export function removeShowFromWatchlist(showId) {
  if (!isValidShowId(showId)) {
    return { ok: false, error: "invalid-id" };
  }

  const id = typeof showId === "number" ? showId : Number(showId);
  const items = readWatchlist();
  const next = items.filter((entry) => entry.id !== id);

  if (next.length === items.length) {
    return { ok: false, error: "not-found" };
  }

  const saved = writeWatchlist(next);
  if (!saved.ok) {
    return saved;
  }

  return { ok: true };
}