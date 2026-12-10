import {
  clearDiscoverRestorePending,
  consumeDiscoverRestorePending,
  isDiscoverRestorePending,
  readDiscoverSearchQuery,
} from "../storage.js";
import { getSearchContext } from "./searchContext.js";
import { isSearchApiErrorVisible } from "./searchErrors.js";
import { executeSearch, renderDisplayedResults } from "./searchController.js";
import { buildDisplayedShows, discoverState } from "./searchState.js";

function memoryMatchesCompletedSearch(context, query) {
  if (discoverState.isSearchInProgress) {
    return false;
  }

  if (discoverState.lastSuccessfulSearchQuery !== query) {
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

function discoverUiMatchesCompletedSearch(context, query) {
  if (!memoryMatchesCompletedSearch(context, query)) {
    return false;
  }

  const skeletons = context.resultsGrid.querySelectorAll(".show-card--skeleton");
  if (skeletons.length > 0) {
    return false;
  }

  if (discoverState.searchResults.length > 0) {
    if (!context.resultsEmpty.hidden) {
      return false;
    }

    const cards = context.resultsGrid.querySelectorAll(
      ".show-card:not(.show-card--skeleton)",
    );
    const displayedCount = buildDisplayedShows().length;
    return cards.length === displayedCount;
  }

  if (discoverState.searchResults.length === 0) {
    if (context.resultsEmpty.hidden) {
      return false;
    }

    return context.resultsEmpty.classList.contains("results-empty--no-results");
  }

  return false;
}

async function handleDiscoverPageShow(searchForm) {
  if (!isDiscoverRestorePending()) {
    return;
  }

  const savedQuery = readDiscoverSearchQuery();
  if (!savedQuery || savedQuery.trim().length === 0) {
    clearDiscoverRestorePending();
    return;
  }

  const context = getSearchContext(searchForm);
  if (!context) {
    return;
  }

  const query = savedQuery.trim();

  if (discoverUiMatchesCompletedSearch(context, query)) {
    clearDiscoverRestorePending();
    return;
  }

  if (memoryMatchesCompletedSearch(context, query)) {
    discoverState.hasCompletedSearch = true;
    renderDisplayedResults(context);
    clearDiscoverRestorePending();
    return;
  }

  if (!consumeDiscoverRestorePending()) {
    return;
  }

  await executeSearch(query, context);
}

export function initDiscoverPageLifecycle(searchForm) {
  window.addEventListener("pageshow", () => {
    void handleDiscoverPageShow(searchForm);
  });
}