import { genreLabelMatchesShowGenre } from "./genreListCleanup.js";

export const searchState = {
  searchResults: [],
  hasCompletedSearch: false,
  isSearchInProgress: false,
  lastFailedSearchQuery: null,
  lastSuccessfulSearchQuery: null,
};

export function getSelectedGenreValue() {
  const genreSelect = document.getElementById("tv-genre-select");
  return genreSelect?.value ?? "all";
}

export function getSelectedSortValue() {
  const sortSelect = document.getElementById("sort-select");
  return sortSelect?.value ?? "name-asc";
}

function showMatchesGenreFilter(show, genreLabel) {
  if (!Array.isArray(show.genres)) {
    return false;
  }

  return show.genres.some((genre) =>
    genreLabelMatchesShowGenre(genre, genreLabel),
  );
}

function filterShowsByGenre(shows, genreValue) {
  if (genreValue === "all") {
    return shows;
  }

  if (typeof genreValue !== "string" || genreValue.trim().length === 0) {
    return shows;
  }

  return shows.filter((show) => showMatchesGenreFilter(show, genreValue.trim()));
}

function compareShowsByName(showA, showB, direction) {
  const nameA = typeof showA.name === "string" ? showA.name.trim() : "";
  const nameB = typeof showB.name === "string" ? showB.name.trim() : "";
  const byLocale = nameA.localeCompare(nameB, "en");
  return direction === "desc" ? -byLocale : byLocale;
}

function sortShowsCopy(shows, sortValue) {
  const copy = [...shows];

  if (sortValue === "name-desc") {
    copy.sort((showA, showB) => compareShowsByName(showA, showB, "desc"));
    return copy;
  }

  copy.sort((showA, showB) => compareShowsByName(showA, showB, "asc"));
  return copy;
}

export function applyGenreAndSort(shows) {
  if (!Array.isArray(shows)) {
    return [];
  }

  const filtered = filterShowsByGenre(shows, getSelectedGenreValue());
  return sortShowsCopy(filtered, getSelectedSortValue());
}

export function buildDisplayedShows() {
  return applyGenreAndSort(searchState.searchResults);
}

export { filterShowsByGenre };

export function resetSearchOutcome() {
  searchState.searchResults = [];
  searchState.hasCompletedSearch = false;
  searchState.lastSuccessfulSearchQuery = null;
}