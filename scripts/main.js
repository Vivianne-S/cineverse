import { initDiscoverPageLifecycle } from "./discover/discoverRestore.js";
import { handleRetryClick, handleSearchSubmit } from "./discover/searchController.js";
import {
  hideCardNavigationError,
  hideValidationError,
} from "./discover/searchErrors.js";
import { initResultsControls } from "./discover/resultsControls.js";
import { initWatchlistPanel } from "./watchlistPanel.js";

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

  initWatchlistPanel();
  initResultsControls(searchForm);
  initDiscoverPageLifecycle(searchForm);
}

init();