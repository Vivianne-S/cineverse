// Rensar sökningen och dess felmeddelanden så att katalogen för den aktiva fliken kan visas igen.
import { clearSearchQuery } from "../storage.js";
import { refreshBrowseFromActiveFilters } from "./genreFilterOptions.js";
import { getSearchContext } from "./searchContext.js";
import {
  hideCardNavigationError,
  hideSearchApiError,
  hideValidationError,
} from "./searchErrors.js";
import { renderResults } from "../render/resultsGrid.js";
import { syncBrowseVisibility } from "./browseVisibility.js";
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
  renderResults([], context.resultsGrid, context.resultsEmpty, { hasSearched: false });

  syncBrowseVisibility();
  refreshBrowseFromActiveFilters();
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
