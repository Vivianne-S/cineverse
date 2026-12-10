import { searchShows } from "../api/tvmaze.js";
import { saveDiscoverSearchQuery } from "../storage.js";
import {
  clearResultsGrid,
  renderResults,
  renderSkeletonResults,
  removeSkeletonCards,
} from "./render.js";
import {
  EMPTY_SEARCH_MESSAGE,
  LOADING_STATUS_MESSAGE,
  SEARCH_BUTTON_LABEL,
  SEARCH_SKELETON_COUNT,
  SEARCHING_BUTTON_LABEL,
} from "./searchConstants.js";
import { getSearchContext, moveFocusFromRetry } from "./searchContext.js";
import {
  hideCardNavigationError,
  hideSearchApiError,
  hideValidationError,
  showCardNavigationError,
  showSearchApiError,
  showValidationError,
} from "./searchErrors.js";
import { buildDisplayedShows, discoverState, resetSearchOutcome } from "./searchState.js";

export function renderDisplayedResults(context) {
  const query =
    typeof discoverState.lastSuccessfulSearchQuery === "string"
      ? discoverState.lastSuccessfulSearchQuery
      : "";

  renderResults(buildDisplayedShows(), context.resultsGrid, context.resultsEmpty, {
    hasSearched: discoverState.hasCompletedSearch,
    discoverSearchQuery: query,
    onCardStorageFailure: showCardNavigationError,
  });
}

function setSearchLoading(loading, context) {
  const {
    submitButton,
    resultsGrid,
    loadingMessage,
    loadingMessageText,
    resultsEmpty,
    retryButton,
  } = context;

  if (
    !submitButton ||
    !resultsGrid ||
    !loadingMessage ||
    !loadingMessageText ||
    !resultsEmpty
  ) {
    return;
  }

  discoverState.isSearchInProgress = loading;

  if (loading) {
    submitButton.disabled = true;
    submitButton.textContent = SEARCHING_BUTTON_LABEL;
    resultsGrid.setAttribute("aria-busy", "true");
    loadingMessageText.textContent = LOADING_STATUS_MESSAGE;
    resultsEmpty.hidden = true;
    if (retryButton) {
      retryButton.disabled = true;
    }
    renderSkeletonResults(resultsGrid, SEARCH_SKELETON_COUNT);
    return;
  }

  removeSkeletonCards(resultsGrid);
  submitButton.disabled = false;
  submitButton.textContent = SEARCH_BUTTON_LABEL;
  resultsGrid.setAttribute("aria-busy", "false");
  loadingMessageText.textContent = "";
  if (retryButton) {
    retryButton.disabled = false;
  }
}

export async function executeSearch(query, context) {
  if (discoverState.isSearchInProgress) {
    return;
  }

  const trimmedQuery = query.trim();
  if (trimmedQuery.length === 0) {
    return;
  }

  moveFocusFromRetry(context.retryButton, context.searchInput);
  hideValidationError(context.searchInput);
  hideSearchApiError();
  hideCardNavigationError();
  resetSearchOutcome();
  clearResultsGrid(context.resultsGrid);
  context.searchInput.value = trimmedQuery;

  setSearchLoading(true, context);

  try {
    const results = await searchShows(trimmedQuery);
    discoverState.searchResults = results;
    discoverState.lastFailedSearchQuery = null;
    discoverState.lastSuccessfulSearchQuery = trimmedQuery;
    discoverState.hasCompletedSearch = true;
    renderDisplayedResults(context);
    saveDiscoverSearchQuery(trimmedQuery);
  } catch (error) {
    console.error("Cineverse search failed:", error);
    discoverState.lastFailedSearchQuery = trimmedQuery;
    showSearchApiError(trimmedQuery, context.resultsEmpty);
    clearResultsGrid(context.resultsGrid);
  } finally {
    setSearchLoading(false, context);
  }
}

export async function handleSearchSubmit(event) {
  event.preventDefault();

  if (discoverState.isSearchInProgress) {
    return;
  }

  const searchForm = event.currentTarget;
  const context = getSearchContext(searchForm);

  if (!context) {
    console.error("Cineverse: search UI elements are missing.");
    return;
  }

  const query = context.searchInput.value.trim();
  if (query.length === 0) {
    discoverState.lastFailedSearchQuery = null;
    hideSearchApiError();
    hideCardNavigationError();
    resetSearchOutcome();
    showValidationError(context.searchInput, EMPTY_SEARCH_MESSAGE);
    renderResults([], context.resultsGrid, context.resultsEmpty, { hasSearched: false });
    return;
  }

  discoverState.lastFailedSearchQuery = null;
  await executeSearch(query, context);
}

export async function handleRetryClick() {
  if (
    discoverState.isSearchInProgress ||
    typeof discoverState.lastFailedSearchQuery !== "string"
  ) {
    return;
  }

  const trimmed = discoverState.lastFailedSearchQuery.trim();
  if (trimmed.length === 0) {
    return;
  }

  const searchForm = document.getElementById("search-form");
  const context = getSearchContext(searchForm);

  if (!context) {
    return;
  }

  await executeSearch(trimmed, context);
}