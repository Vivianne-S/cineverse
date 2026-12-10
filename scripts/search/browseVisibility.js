import { searchState } from "./searchState.js";
import { isSearchApiErrorVisible } from "./searchErrors.js";

const TV_BROWSE_SECTION_ID = "browse-tv-shows";
const MOVIE_BROWSE_SECTION_ID = "browse-movies";
const SEARCH_BACK_BUTTON_ID = "search-back-button";

export function setTvBrowseVisible(visible) {
  const section = document.getElementById(TV_BROWSE_SECTION_ID);
  if (!section) {
    return;
  }

  section.hidden = !visible;
}

function setMovieBrowseVisible(visible) {
  const section = document.getElementById(MOVIE_BROWSE_SECTION_ID);
  if (!section) {
    return;
  }

  section.hidden = !visible;
}

function setSearchBackVisible(visible) {
  const backButton = document.getElementById(SEARCH_BACK_BUTTON_ID);
  if (!backButton) {
    return;
  }

  backButton.hidden = !visible;
}

export function isSearchResultsViewActive() {
  return (
    searchState.hasCompletedSearch ||
    searchState.isSearchInProgress ||
    isSearchApiErrorVisible()
  );
}

export function syncBrowseVisibility() {
  const showBrowse = !isSearchResultsViewActive();
  const moviesPanel = document.getElementById("search-panel-movies");
  const isMoviesMode = Boolean(moviesPanel && !moviesPanel.hidden);
  setTvBrowseVisible(showBrowse && !isMoviesMode);
  setMovieBrowseVisible(showBrowse && isMoviesMode);
  setSearchBackVisible(isSearchResultsViewActive());
}