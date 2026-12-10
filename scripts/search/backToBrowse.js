import { clearSearchQuery } from "../storage.js";
import { getSearchContext } from "./searchContext.js";
import {
  hideCardNavigationError,
  hideSearchApiError,
  hideValidationError,
} from "./searchErrors.js";
import {
  clearResultsGrid,
  renderResults,
} from "../render.js";
import { syncTvBrowseVisibility } from "./browseVisibility.js";
import { scrollToSearchSection, updateSearchHash } from "./scroll.js";
import { searchState, resetSearchOutcome } from "./searchState.js";
import { closeWatchlistPanel } from "../watchlistPanel.js";

export function returnToBrowse(context) {
  if (!context) {
    return;
  }

  searchState.lastFailedSearchQuery = null;
  resetSearchOutcome();
  clearSearchQuery();
  hideSearchApiError();
  hideCardNavigationError();
  hideValidationError(context.searchInput);

  context.searchInput.value = "";
  clearResultsGrid(context.resultsGrid);
  renderResults([], context.resultsGrid, context.resultsEmpty, { hasSearched: false });
  syncTvBrowseVisibility();
}

export function exitSearchResultsView(options = {}) {
  const searchForm = document.getElementById("search-form");
  const context = searchForm ? getSearchContext(searchForm) : null;

  if (context) {
    returnToBrowse(context);
  }

  closeWatchlistPanel();

  const { scroll = true, focusSearch = true } = options;
  if (scroll) {
    scrollToSearchSection();
  }
  if (focusSearch) {
    context?.searchInput.focus({ preventScroll: true });
  }

  updateSearchHash();
}

export function initSearchBackNavigation() {
  const backButton = document.getElementById("search-back-button");
  const searchForm = document.getElementById("search-form");

  if (!backButton || !searchForm) {
    return;
  }

  backButton.addEventListener("click", () => {
    exitSearchResultsView();
  });
}