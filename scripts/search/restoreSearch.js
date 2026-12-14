// När Discover visas igen avgör pageshow om vi kan återanvända resultaten eller behöver köra sökningen igen.
import {
  clearSearchRestorePending,
  consumeSearchRestorePending,
  isSearchRestorePending,
  readSearchMediaMode,
  readSearchQuery,
} from "../storage.js";
import { getSearchContext } from "./searchContext.js";
import { isSearchApiErrorVisible } from "./searchErrors.js";
import { updateGenreFilter } from "./genreFilterOptions.js";
import { mediaModeState, syncMediaModeUi, getMediaMode } from "./mediaMode.js";
import { syncBrowseVisibility } from "./browseVisibility.js";
import { executeSearch, renderDisplayedResults } from "./search.js";
import { buildDisplayedShows } from "./resultControls.js";
import { searchState } from "./searchState.js";

function memoryMatchesCompletedSearch(context, query) {
  if (searchState.isSearchInProgress) {
    return false;
  }

  if (searchState.lastSuccessfulSearchQuery !== query) {
    return false;
  }

  if (context.searchInput.value.trim() !== query) {
    return false;
  }

  if (isSearchApiErrorVisible()) {
    return false;
  }

  return true;
}

function searchUiMatchesCompletedSearch(context, query) {
  if (!memoryMatchesCompletedSearch(context, query)) {
    return false;
  }

  const skeletons = context.resultsGrid.querySelectorAll(".show-card--skeleton");
  if (skeletons.length > 0) {
    return false;
  }

  if (searchState.searchResults.length > 0) {
    if (!context.resultsEmpty.hidden) {
      return false;
    }

    const cards = context.resultsGrid.querySelectorAll(
      ".show-card:not(.show-card--skeleton)",
    );
    const displayedCount = buildDisplayedShows().length;
    return cards.length === displayedCount;
  }

  if (searchState.searchResults.length === 0) {
    if (context.resultsEmpty.hidden) {
      return false;
    }

    return context.resultsEmpty.classList.contains("results-empty--no-results");
  }

  return false;
}

function restoreSearchMediaMode() {
  const savedMode = readSearchMediaMode();
  if (savedMode !== "tv" && savedMode !== "movies") {
    return;
  }

  mediaModeState.mode = savedMode;
  syncMediaModeUi();
}

async function handleSearchPageShow(searchForm) {
  if (!isSearchRestorePending()) {
    return;
  }

  const savedQuery = readSearchQuery();
  if (!savedQuery || savedQuery.trim().length === 0) {
    clearSearchRestorePending();
    return;
  }

  restoreSearchMediaMode();
  updateGenreFilter(getMediaMode());

  const context = getSearchContext(searchForm);
  if (!context) {
    return;
  }

  const query = savedQuery.trim();

  if (searchUiMatchesCompletedSearch(context, query)) {
    syncBrowseVisibility();
    clearSearchRestorePending();
    return;
  }

  if (memoryMatchesCompletedSearch(context, query)) {
    searchState.hasCompletedSearch = true;
    renderDisplayedResults(context);
    syncBrowseVisibility();
    clearSearchRestorePending();
    return;
  }

  // Förbruka flaggan innan en ny sökning startar, så att den bara återställs en gång.
  if (!consumeSearchRestorePending()) {
    return;
  }

  await executeSearch(query, context);
}

export function initSearchPageLifecycle(searchForm) {
  window.addEventListener("pageshow", () => {
    void handleSearchPageShow(searchForm);
  });
}