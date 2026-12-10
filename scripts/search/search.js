import { searchShows } from "../api/tvmaze.js";
import { saveSearchQuery } from "../storage.js";
import {
  clearResultsGrid,
  renderResults,
  renderSkeletonResults,
  removeSkeletonCards,
} from "../render.js";
import {
  EMPTY_SEARCH_MESSAGE,
  MOVIE_SEARCH_UNAVAILABLE_MESSAGE,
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
import { syncTvBrowseVisibility } from "./browseVisibility.js";
import { getMediaMode } from "./mediaMode.js";
import { buildDisplayedShows, searchState, resetSearchOutcome } from "./searchState.js";

export function renderDisplayedResults(context) {
  const query =
    typeof searchState.lastSuccessfulSearchQuery === "string"
      ? searchState.lastSuccessfulSearchQuery
      : "";

  renderResults(buildDisplayedShows(), context.resultsGrid, context.resultsEmpty, {
    hasSearched: searchState.hasCompletedSearch,
    searchQuery: query,
    onCardStorageFailure: showCardNavigationError,
  });
  syncTvBrowseVisibility();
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

  searchState.isSearchInProgress = loading;

  if (loading) {
    syncTvBrowseVisibility();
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
  if (searchState.isSearchInProgress) {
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
    searchState.searchResults = results;
    searchState.lastFailedSearchQuery = null;
    searchState.lastSuccessfulSearchQuery = trimmedQuery;
    searchState.hasCompletedSearch = true;
    renderDisplayedResults(context);
    saveSearchQuery(trimmedQuery);
  } catch (error) {
    console.error("Cineverse search failed:", error);
    searchState.lastFailedSearchQuery = trimmedQuery;
    showSearchApiError(trimmedQuery, context.resultsEmpty);
    clearResultsGrid(context.resultsGrid);
  } finally {
    setSearchLoading(false, context);
    syncTvBrowseVisibility();
  }
}

export async function handleSearchSubmit(event) {
  event.preventDefault();

  if (searchState.isSearchInProgress) {
    return;
  }

  const searchForm = event.currentTarget;
  const context = getSearchContext(searchForm);

  if (!context) {
    console.error("Cineverse: search UI elements are missing.");
    return;
  }

  if (getMediaMode() === "movies") {
    hideSearchApiError();
    hideCardNavigationError();
    const query = context.searchInput.value.trim();
    if (query.length === 0) {
      showValidationError(context.searchInput, EMPTY_SEARCH_MESSAGE);
    } else {
      showValidationError(context.searchInput, MOVIE_SEARCH_UNAVAILABLE_MESSAGE);
    }
    return;
  }

  const query = context.searchInput.value.trim();
  if (query.length === 0) {
    searchState.lastFailedSearchQuery = null;
    hideSearchApiError();
    hideCardNavigationError();
    resetSearchOutcome();
    showValidationError(context.searchInput, EMPTY_SEARCH_MESSAGE);
    renderResults([], context.resultsGrid, context.resultsEmpty, { hasSearched: false });
    syncTvBrowseVisibility();
    return;
  }

  searchState.lastFailedSearchQuery = null;
  await executeSearch(query, context);
}

export async function handleRetryClick() {
  if (
    searchState.isSearchInProgress ||
    typeof searchState.lastFailedSearchQuery !== "string"
  ) {
    return;
  }

  const trimmed = searchState.lastFailedSearchQuery.trim();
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