import { searchShows } from "./api/tvmaze.js";
import {
  clearDiscoverRestorePending,
  consumeDiscoverRestorePending,
  isDiscoverRestorePending,
  readDiscoverSearchQuery,
  saveDiscoverSearchQuery,
} from "./storage.js";
import {
  clearResultsGrid,
  renderResults,
  renderSkeletonResults,
  removeSkeletonCards,
} from "./ui.js";

const VALIDATION_ERROR_ID = "search-validation-error";
const CARD_NAVIGATION_ERROR_ID = "card-navigation-error";
const EMPTY_SEARCH_MESSAGE = "Please enter a search term.";
const SEARCH_BUTTON_LABEL = "Search";
const SEARCHING_BUTTON_LABEL = "Searching...";
const LOADING_STATUS_MESSAGE = "Searching for TV shows…";
const SEARCH_SKELETON_COUNT = 6;
const API_ERROR_DESCRIPTION =
  "We could not load TV shows right now. Please check your connection and try again.";

const GENRE_FILTER_BY_VALUE = {
  comedy: "Comedy",
  drama: "Drama",
  crime: "Crime",
  action: "Action",
  "science-fiction": "Science-Fiction",
};

let searchResults = [];
let hasCompletedSearch = false;
let isSearchInProgress = false;
let lastFailedSearchQuery = null;
let lastSuccessfulSearchQuery = null;

function getSelectedGenreValue() {
  const genreSelect = document.getElementById("tv-genre-select");
  return genreSelect?.value ?? "all";
}

function getSelectedSortValue() {
  const sortSelect = document.getElementById("sort-select");
  return sortSelect?.value ?? "name-asc";
}

function filterShowsByGenre(shows, genreValue) {
  if (genreValue === "all") {
    return shows;
  }

  const genreLabel = GENRE_FILTER_BY_VALUE[genreValue];
  if (!genreLabel) {
    return shows;
  }

  return shows.filter(
    (show) => Array.isArray(show.genres) && show.genres.includes(genreLabel),
  );
}

function compareShowsByRatingDescending(showA, showB) {
  const aHasRating = Number.isFinite(showA.rating);
  const bHasRating = Number.isFinite(showB.rating);

  if (aHasRating && bHasRating) {
    return showB.rating - showA.rating;
  }

  if (aHasRating) {
    return -1;
  }

  if (bHasRating) {
    return 1;
  }

  return 0;
}

function sortShowsCopy(shows, sortValue) {
  const copy = [...shows];

  if (sortValue === "rating-desc") {
    copy.sort(compareShowsByRatingDescending);
    return copy;
  }

  copy.sort((showA, showB) => {
    const nameA = typeof showA.name === "string" ? showA.name.trim() : "";
    const nameB = typeof showB.name === "string" ? showB.name.trim() : "";
    return nameA.localeCompare(nameB, "sv");
  });

  return copy;
}

function buildDisplayedShows() {
  const filtered = filterShowsByGenre(searchResults, getSelectedGenreValue());
  return sortShowsCopy(filtered, getSelectedSortValue());
}

function renderDisplayedResults(context) {
  const query =
    typeof lastSuccessfulSearchQuery === "string" ? lastSuccessfulSearchQuery : "";

  renderResults(buildDisplayedShows(), context.resultsGrid, context.resultsEmpty, {
    hasSearched: hasCompletedSearch,
    discoverSearchQuery: query,
    onCardStorageFailure: showCardNavigationError,
  });
}

function showValidationError(searchInput, message) {
  const validationBox = document.getElementById(VALIDATION_ERROR_ID);
  const validationText = validationBox?.querySelector(".search-form__validation-text");
  const searchBar = searchInput.closest(".search-form__bar");

  if (!validationBox || !validationText || !searchBar) {
    return;
  }

  validationText.textContent = message;
  validationBox.hidden = false;
  searchBar.classList.add("search-form__bar--invalid");
  searchInput.setAttribute("aria-invalid", "true");
  searchInput.setAttribute("aria-describedby", VALIDATION_ERROR_ID);
}

function hideValidationError(searchInput) {
  const validationBox = document.getElementById(VALIDATION_ERROR_ID);
  const validationText = validationBox?.querySelector(".search-form__validation-text");
  const searchBar = searchInput.closest(".search-form__bar");

  if (!validationBox || !validationText || !searchBar) {
    return;
  }

  validationText.textContent = "";
  validationBox.hidden = true;
  searchBar.classList.remove("search-form__bar--invalid");
  searchInput.removeAttribute("aria-invalid");
  searchInput.removeAttribute("aria-describedby");
}

function showSearchApiError(failedQuery, resultsEmpty) {
  const errorBox = document.getElementById("error-message");
  const errorText = document.getElementById("error-message-text");
  const errorQuery = document.getElementById("error-message-query");
  const retryButton = document.getElementById("error-retry-button");

  if (!errorBox || !errorText || !errorQuery || !retryButton) {
    return;
  }

  errorText.textContent = API_ERROR_DESCRIPTION;
  errorQuery.textContent = failedQuery;
  retryButton.disabled = false;
  errorBox.hidden = false;

  if (resultsEmpty) {
    resultsEmpty.hidden = true;
  }
}

function showCardNavigationError(message) {
  const errorBox = document.getElementById(CARD_NAVIGATION_ERROR_ID);
  const errorText = errorBox?.querySelector(".card-navigation-error__text");

  if (!errorBox || !errorText) {
    return;
  }

  errorText.textContent = message;
  errorBox.hidden = false;
}

function hideCardNavigationError() {
  const errorBox = document.getElementById(CARD_NAVIGATION_ERROR_ID);
  const errorText = errorBox?.querySelector(".card-navigation-error__text");

  if (!errorBox || !errorText) {
    return;
  }

  errorText.textContent = "";
  errorBox.hidden = true;
}

function hideSearchApiError() {
  const errorBox = document.getElementById("error-message");
  const errorText = document.getElementById("error-message-text");
  const errorQuery = document.getElementById("error-message-query");
  const retryButton = document.getElementById("error-retry-button");

  if (!errorBox || !errorText || !errorQuery || !retryButton) {
    return;
  }

  errorText.textContent = "";
  errorQuery.textContent = "";
  retryButton.disabled = false;
  errorBox.hidden = true;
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

  isSearchInProgress = loading;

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

function getSearchContext(searchForm) {
  const searchInput = document.getElementById("search-query");
  const submitButton = searchForm?.querySelector(".search-form__submit");
  const resultsGrid = document.getElementById("results-grid");
  const resultsEmpty = document.getElementById("results-empty");
  const loadingMessage = document.getElementById("loading-message");
  const loadingMessageText = document.getElementById("loading-message-text");
  const retryButton = document.getElementById("error-retry-button");

  if (
    !searchForm ||
    !searchInput ||
    !submitButton ||
    !resultsGrid ||
    !resultsEmpty ||
    !loadingMessage ||
    !loadingMessageText
  ) {
    return null;
  }

  return {
    searchForm,
    searchInput,
    submitButton,
    resultsGrid,
    resultsEmpty,
    loadingMessage,
    loadingMessageText,
    retryButton,
  };
}

function moveFocusFromRetry(retryButton, searchInput) {
  if (!retryButton || !searchInput) {
    return;
  }

  if (document.activeElement === retryButton) {
    searchInput.focus();
  }
}

async function executeSearch(query, context) {
  if (isSearchInProgress) {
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
  searchResults = [];
  hasCompletedSearch = false;
  lastSuccessfulSearchQuery = null;
  clearResultsGrid(context.resultsGrid);
  context.searchInput.value = trimmedQuery;

  setSearchLoading(true, context);

  try {
    const results = await searchShows(trimmedQuery);
    searchResults = results;
    lastFailedSearchQuery = null;
    lastSuccessfulSearchQuery = trimmedQuery;
    hasCompletedSearch = true;
    renderDisplayedResults(context);
    saveDiscoverSearchQuery(trimmedQuery);
  } catch (error) {
    console.error("Cineverse search failed:", error);
    lastFailedSearchQuery = trimmedQuery;
    showSearchApiError(trimmedQuery, context.resultsEmpty);
    clearResultsGrid(context.resultsGrid);
  } finally {
    setSearchLoading(false, context);
  }
}

async function handleSearchSubmit(event) {
  event.preventDefault();

  if (isSearchInProgress) {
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
    lastFailedSearchQuery = null;
    hideSearchApiError();
    hideCardNavigationError();
    lastSuccessfulSearchQuery = null;
    hasCompletedSearch = false;
    searchResults = [];
    showValidationError(context.searchInput, EMPTY_SEARCH_MESSAGE);
    renderResults([], context.resultsGrid, context.resultsEmpty, { hasSearched: false });
    return;
  }

  lastFailedSearchQuery = null;
  await executeSearch(query, context);
}

async function handleRetryClick() {
  if (isSearchInProgress || typeof lastFailedSearchQuery !== "string") {
    return;
  }

  const trimmed = lastFailedSearchQuery.trim();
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

const WATCHLIST_CLOSE_MS = 300;

let isWatchlistOpen = false;

function getWatchlistCloseDuration() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return 0;
  }
  return WATCHLIST_CLOSE_MS;
}

function setWatchlistOpen(open) {
  const shell = document.querySelector(".app-shell");
  const toggle = document.getElementById("watchlist-toggle");
  const panel = document.getElementById("watchlist-panel");
  const closeButton = panel?.querySelector(".watchlist-panel__close");

  if (!shell || !toggle || !panel || !closeButton) {
    return;
  }

  if (open === isWatchlistOpen) {
    return;
  }

  isWatchlistOpen = open;

  if (open) {
    panel.hidden = false;
    requestAnimationFrame(() => {
      shell.classList.add("app-shell--watchlist-open");
      panel.classList.add("watchlist-panel--open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.classList.add("nav-link--watchlist-open");
      closeButton.focus();
    });
    return;
  }

  shell.classList.remove("app-shell--watchlist-open");
  panel.classList.remove("watchlist-panel--open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.classList.remove("nav-link--watchlist-open");

  window.setTimeout(() => {
    if (!isWatchlistOpen) {
      panel.hidden = true;
    }
    toggle.focus();
  }, getWatchlistCloseDuration());
}

function initWatchlistPanel() {
  const toggle = document.getElementById("watchlist-toggle");
  const panel = document.getElementById("watchlist-panel");
  const closeButton = panel?.querySelector(".watchlist-panel__close");

  if (!toggle || !panel || !closeButton) {
    console.error("Cineverse: watchlist panel elements are missing.");
    return;
  }

  panel.hidden = true;
  isWatchlistOpen = false;

  toggle.addEventListener("click", () => {
    setWatchlistOpen(!isWatchlistOpen);
  });

  closeButton.addEventListener("click", () => {
    setWatchlistOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isWatchlistOpen) {
      setWatchlistOpen(false);
    }
  });
}

function isSearchApiErrorVisible() {
  const errorBox = document.getElementById("error-message");
  return Boolean(errorBox && !errorBox.hidden);
}

function memoryMatchesCompletedSearch(context, query) {
  if (isSearchInProgress) {
    return false;
  }

  if (lastSuccessfulSearchQuery !== query) {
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

  if (searchResults.length > 0) {
    if (!context.resultsEmpty.hidden) {
      return false;
    }

    const cards = context.resultsGrid.querySelectorAll(
      ".show-card:not(.show-card--skeleton)",
    );
    const displayedCount = buildDisplayedShows().length;
    return cards.length === displayedCount;
  }

  if (searchResults.length === 0) {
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
    hasCompletedSearch = true;
    renderDisplayedResults(context);
    clearDiscoverRestorePending();
    return;
  }

  if (!consumeDiscoverRestorePending()) {
    return;
  }

  await executeSearch(query, context);
}

function initDiscoverPageLifecycle(searchForm) {
  window.addEventListener("pageshow", () => {
    void handleDiscoverPageShow(searchForm);
  });
}

function initResultsControls(searchForm) {
  const genreSelect = document.getElementById("tv-genre-select");
  const sortSelect = document.getElementById("sort-select");

  if (!genreSelect || !sortSelect) {
    return;
  }

  const handleControlChange = () => {
    if (isSearchInProgress || !hasCompletedSearch) {
      return;
    }

    const context = getSearchContext(searchForm);
    if (!context) {
      return;
    }

    renderDisplayedResults(context);
  };

  genreSelect.addEventListener("change", handleControlChange);
  sortSelect.addEventListener("change", handleControlChange);
}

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