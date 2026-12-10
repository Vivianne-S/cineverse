import { getMediaMode } from "./mediaMode.js";

export function getSearchContext(searchForm) {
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

export function getMovieSearchContext(searchForm) {
  const searchInput = document.getElementById("search-query");
  const submitButton = searchForm?.querySelector(".search-form__submit");
  const resultsGrid = document.getElementById("movies-results-grid");
  const resultsEmpty = document.getElementById("movies-results-empty");
  const loadingMessage = document.getElementById("movies-loading-message");
  const loadingMessageText = document.getElementById("movies-loading-message-text");
  const retryButton = document.getElementById("movies-error-retry-button");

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
    errorBoxId: "movies-error-message",
    errorTextId: "movies-error-message-text",
    errorQueryId: "movies-error-message-query",
    errorHeadingId: "movies-error-message-heading",
  };
}

export function getActiveSearchContext(searchForm) {
  return getMediaMode() === "movies"
    ? getMovieSearchContext(searchForm)
    : getSearchContext(searchForm);
}

export { moveFocusFromRetry };