// Samlar lagringsnycklar och hanterar åtkomst till lagring när webbläsaren kan blockera den.
export const STORAGE_KEYS = {
  SELECTED_SHOW_ID: "cineverse.selectedShowId",
  SELECTED_MEDIA_TYPE: "cineverse.selectedMediaType",
  SEARCH_QUERY: "cineverse.searchQuery",
  SEARCH_MEDIA_MODE: "cineverse.searchMediaMode",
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