// Avgör om Discover ska visa katalogen eller tillbakaknappen när användaren söker.
import { getMediaMode } from "./mediaMode.js";
import { searchState } from "./searchState.js";
import { isSearchApiErrorVisible } from "./searchErrors.js";

export function isSearchResultsViewActive() {
  return (
    searchState.hasCompletedSearch ||
    searchState.isSearchInProgress ||
    isSearchApiErrorVisible()
  );
}

export function syncBrowseVisibility() {
  const searching = isSearchResultsViewActive();
  const movies = getMediaMode() === "movies";
  const tvBrowse = document.getElementById("browse-tv-shows");
  const movieBrowse = document.getElementById("browse-movies");
  const backButton = document.getElementById("search-back-button");

  if (tvBrowse) {
    tvBrowse.hidden = searching || movies;
  }
  if (movieBrowse) {
    movieBrowse.hidden = searching || !movies;
  }
  if (backButton) {
    backButton.hidden = !searching;
  }
}
