import { GENRE_FILTER_BY_VALUE } from "./searchConstants.js";

export const discoverState = {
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

function filterShowsByGenre(shows, genreValue) {
  if (genreValue === "all") {
    return shows;
  }

  const genreLabel = GENRE_FILTER_BY_VALUE[genreValue];
  if (!genreLabel) {
    return shows;
  }

  return shows.filter(
    (show) => Array.isArray(show.genres) && show.genres.includes(genreLabel),
  );
}

function compareShowsByRatingDescending(showA, showB) {
  const aHasRating = Number.isFinite(showA.rating);
  const bHasRating = Number.isFinite(showB.rating);

  if (aHasRating && bHasRating) {
    return showB.rating - showA.rating;
  }

  if (aHasRating) {
    return -1;
  }

  if (bHasRating) {
    return 1;
  }

  return 0;
}

function sortShowsCopy(shows, sortValue) {
  const copy = [...shows];

  if (sortValue === "rating-desc") {
    copy.sort(compareShowsByRatingDescending);
    return copy;
  }

  copy.sort((showA, showB) => {
    const nameA = typeof showA.name === "string" ? showA.name.trim() : "";
    const nameB = typeof showB.name === "string" ? showB.name.trim() : "";
    return nameA.localeCompare(nameB, "en");
  });

  return copy;
}

export function buildDisplayedShows() {
  const filtered = filterShowsByGenre(
    discoverState.searchResults,
    getSelectedGenreValue(),
  );
  return sortShowsCopy(filtered, getSelectedSortValue());
}

export function resetSearchOutcome() {
  discoverState.searchResults = [];
  discoverState.hasCompletedSearch = false;
  discoverState.lastSuccessfulSearchQuery = null;
}