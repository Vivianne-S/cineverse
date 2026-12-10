export const STORAGE_KEYS = {
  SELECTED_SHOW_ID: "cineverse.selectedShowId",
  SEARCH_QUERY: "cineverse.searchQuery",
  SEARCH_RESTORE_ON_LOAD: "cineverse.searchRestoreOnLoad",
  WATCHLIST: "cineverse.watchlist",
};

export const RESTORE_FLAG_VALUE = "1";

export function getLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}