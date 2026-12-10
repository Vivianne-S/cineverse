import { clearSearchQuery } from "../storage.js";
import { getActiveSearchContext } from "./searchContext.js";
import {
  hideCardNavigationError,
  hideSearchApiError,
  hideValidationError,
} from "./searchErrors.js";
import { clearResultsGrid, renderResults } from "../render/resultsGrid.js";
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

  const grids = [
    {
      grid: context.resultsGrid,
      empty: context.resultsEmpty,
    },
    {
      grid: document.getElementById("results-grid"),
      empty: document.getElementById("results-empty"),
    },
    {
      grid: document.getElementById("movies-results-grid"),
      empty: document.getElementById("movies-results-empty"),
    },
  ];

  grids.forEach((entry) => {
    if (!entry.grid || !entry.empty) {
      return;
    }

    clearResultsGrid(entry.grid);
    const resultsKind =
      entry.grid.id === "movies-results-grid" ? "movie" : "tv";
    renderResults([], entry.grid, entry.empty, {
      hasSearched: false,
      resultsKind,
    });
  });

  syncBrowseVisibility();
}

export function exitSearchResultsView(options = {}) {
  const searchForm = document.getElementById("search-form");
  const context = searchForm ? getActiveSearchContext(searchForm) : null;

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
