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

function compareShowsByName(showA, showB) {
  const nameA = typeof showA.name === "string" ? showA.name.trim() : "";
  const nameB = typeof showB.name === "string" ? showB.name.trim() : "";
  return nameA.localeCompare(nameB, "sv");
}

function sortShowsCopy(shows, sortValue) {
  const copy = [...shows];

  if (sortValue === "rating-desc") {
    copy.sort((showA, showB) => {
      const ratingA = Number.isFinite(showA.rating) ? showA.rating : -Infinity;
      const ratingB = Number.isFinite(showB.rating) ? showB.rating : -Infinity;
      return ratingA === ratingB ? 0 : ratingB - ratingA;
    });
    return copy;
  }

  copy.sort(compareShowsByName);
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
