export function getShowDetailsElements() {
  return {
    pageError: document.getElementById("details-page-error"),
    pageErrorText: document.getElementById("details-page-error-text"),
    showDetails: document.getElementById("show-details"),
    showTitle: document.getElementById("show-title"),
    loading: document.getElementById("show-details-loading"),
    loadingText: document.getElementById("show-details-loading-text"),
    showError: document.getElementById("show-details-error"),
    showErrorText: document.getElementById("show-details-error-text"),
    panel: document.getElementById("show-details-panel"),
    content: document.getElementById("show-details-content"),
    poster: document.getElementById("show-poster"),
    posterFallback: document.getElementById("show-poster-fallback"),
    genres: document.getElementById("show-genres"),
    rating: document.getElementById("show-rating"),
    summary: document.getElementById("show-summary"),
    premiere: document.getElementById("show-premiere"),
    status: document.getElementById("show-status"),
    language: document.getElementById("show-language"),
    episodesSection: document.getElementById("episodes-section"),
  };
}