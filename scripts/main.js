import { initSearchPageLifecycle } from "./search/restoreSearch.js";
import { handleRetryClick, handleSearchSubmit } from "./search/search.js";
import {
  hideCardNavigationError,
  hideValidationError,
} from "./search/searchErrors.js";
import { initBrowseCollections } from "./search/browseShows.js";
import { initBrowseMovies } from "./search/browseMovies.js";
import { initSearchBackNavigation } from "./search/backToBrowse.js";
import { getMediaMode, initMediaModeNavigation } from "./search/mediaMode.js";
import { initResultsControls } from "./search/filterSort.js";
import { loadGenreFilterOptionsAndRefreshBrowse } from "./search/browseFilters.js";
import { initWatchlistPanel } from "./watchlistPanel.js";
import { initWatchlistList } from "./watchlist.js";

function init() {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-query");
  const retryButton = document.getElementById("error-retry-button");

  if (!searchForm || !searchInput) {
    console.error("Cineverse: search form elements are missing.");
    return;
  }

  searchForm.addEventListener("submit", handleSearchSubmit);
  searchInput.addEventListener("input", () => {
    hideValidationError(searchInput);
    hideCardNavigationError();
  });

  if (retryButton) {
    retryButton.addEventListener("click", handleRetryClick);
  }

  const movieRetryButton = document.getElementById("movies-error-retry-button");
  if (movieRetryButton) {
    movieRetryButton.addEventListener("click", handleRetryClick);
  }

  initWatchlistPanel();
  initWatchlistList();
  initBrowseCollections();
  initBrowseMovies();
  initSearchBackNavigation();
  initMediaModeNavigation();
  void loadGenreFilterOptionsAndRefreshBrowse(getMediaMode(), {
    preserveSelection: false,
  });
  initResultsControls(searchForm);
  initSearchPageLifecycle(searchForm);
}

init();