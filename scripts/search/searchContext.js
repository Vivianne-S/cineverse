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

export { moveFocusFromRetry };