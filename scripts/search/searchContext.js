import { getMediaMode } from "./mediaMode.js";

export function getSearchContext(searchForm, mode = getMediaMode()) {
  const prefix = mode === "movies" ? "movies-" : "";
  const searchInput = document.getElementById("search-query");
  const submitButton = searchForm?.querySelector(".search-form__submit");
  const resultsGrid = document.getElementById(`${prefix}results-grid`);
  const resultsEmpty = document.getElementById(`${prefix}results-empty`);
  const loadingMessage = document.getElementById(`${prefix}loading-message`);
  const loadingMessageText = document.getElementById(`${prefix}loading-message-text`);
  const retryButton = document.getElementById(`${prefix}error-retry-button`);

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
    ...(prefix && {
      errorBoxId: "movies-error-message",
      errorTextId: "movies-error-message-text",
      errorQueryId: "movies-error-message-query",
      errorHeadingId: "movies-error-message-heading",
    }),
  };
}

export function moveFocusFromRetry(retryButton, searchInput) {
  if (!retryButton || !searchInput) {
    return;
  }

  if (document.activeElement === retryButton) {
    searchInput.focus();
  }
}
