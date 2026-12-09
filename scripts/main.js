import { searchShows } from "./api/tvmaze.js";
import {
  renderResults,
  renderSkeletonResults,
  removeSkeletonCards,
} from "./ui.js";

const VALIDATION_ERROR_ID = "search-validation-error";
const EMPTY_SEARCH_MESSAGE = "Please enter a search term.";
const SEARCH_BUTTON_LABEL = "Search";
const SEARCHING_BUTTON_LABEL = "Searching...";
const LOADING_STATUS_MESSAGE = "Searching for TV shows…";
const SEARCH_SKELETON_COUNT = 6;

let searchResults = [];
let isSearchInProgress = false;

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

function showApiError(message) {
  const errorBox = document.getElementById("error-message");
  const errorText = errorBox?.querySelector("p");
  if (!errorBox || !errorText) {
    return;
  }
  errorText.textContent = message;
  errorBox.hidden = false;
}

function hideApiError() {
  const errorBox = document.getElementById("error-message");
  const errorText = errorBox?.querySelector("p");
  if (!errorBox || !errorText) {
    return;
  }
  errorText.textContent = "";
  errorBox.hidden = true;
}

function removeDynamicResultCards(resultsGrid) {
  removeSkeletonCards(resultsGrid);
  const cards = resultsGrid.querySelectorAll(".show-card:not(.show-card--skeleton)");
  cards.forEach((card) => {
    card.remove();
  });
}

function setSearchLoading(loading, elements) {
  const {
    submitButton,
    resultsGrid,
    loadingMessage,
    loadingMessageText,
    resultsEmpty,
  } = elements;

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
    renderSkeletonResults(resultsGrid, SEARCH_SKELETON_COUNT);
    return;
  }

  removeSkeletonCards(resultsGrid);
  submitButton.disabled = false;
  submitButton.textContent = SEARCH_BUTTON_LABEL;
  resultsGrid.setAttribute("aria-busy", "false");
  loadingMessageText.textContent = "";
}

async function handleSearchSubmit(event) {
  event.preventDefault();

  if (isSearchInProgress) {
    return;
  }

  const searchForm = event.currentTarget;
  const searchInput = document.getElementById("search-query");
  const submitButton = searchForm.querySelector(".search-form__submit");
  const resultsGrid = document.getElementById("results-grid");
  const resultsEmpty = document.getElementById("results-empty");
  const loadingMessage = document.getElementById("loading-message");
  const loadingMessageText = document.getElementById("loading-message-text");

  if (
    !searchInput ||
    !submitButton ||
    !resultsGrid ||
    !resultsEmpty ||
    !loadingMessage ||
    !loadingMessageText
  ) {
    console.error("Cineverse: search UI elements are missing.");
    return;
  }

  const searchUi = {
    submitButton,
    resultsGrid,
    loadingMessage,
    loadingMessageText,
    resultsEmpty,
  };

  hideValidationError(searchInput);
  hideApiError();
  searchResults = [];
  removeDynamicResultCards(resultsGrid);

  const query = searchInput.value.trim();
  if (query.length === 0) {
    showValidationError(searchInput, EMPTY_SEARCH_MESSAGE);
    renderResults([], resultsGrid, resultsEmpty, { hasSearched: false });
    return;
  }

  setSearchLoading(true, searchUi);

  try {
    const results = await searchShows(query);
    searchResults = results;
    renderResults(searchResults, resultsGrid, resultsEmpty, { hasSearched: true });
  } catch (error) {
    console.error("Cineverse search failed:", error);
    showApiError(
      "We could not load TV shows right now. Please check your connection and try again.",
    );
    renderResults([], resultsGrid, resultsEmpty, { hasSearched: false });
  } finally {
    setSearchLoading(false, searchUi);
  }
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

function init() {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-query");

  if (!searchForm || !searchInput) {
    console.error("Cineverse: search form elements are missing.");
    return;
  }

  searchForm.addEventListener("submit", handleSearchSubmit);
  searchInput.addEventListener("input", () => {
    hideValidationError(searchInput);
  });

  initWatchlistPanel();
}

init();