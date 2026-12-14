// Startar detaljsidan. Lagringsmodulen väljer titelns ID och typ innan sidan ber om metadata.
import { initBackNavigation } from "./details/backNavigation.js";
import { getPageErrorMessages } from "./details/constants.js";
import { loadShowDetails } from "./details/loadShow.js";
import { setTextContent } from "./dom.js";
import { resolveDetailsShowId } from "./storage.js";

function getShowDetailsElements() {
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
    heroBody: document.getElementById("show-details-hero-body"),
    content: document.getElementById("show-details-content"),
    poster: document.getElementById("show-poster"),
    posterFallback: document.getElementById("show-poster-fallback"),
    genres: document.getElementById("show-genres"),
    rating: document.getElementById("show-rating"),
    summary: document.getElementById("show-summary"),
    premiere: document.getElementById("show-premiere"),
    status: document.getElementById("show-status"),
    language: document.getElementById("show-language"),
    watchlistButton: document.getElementById("show-watchlist-button"),
    episodesSection: document.getElementById("episodes-section"),
  };
}

function initDetailsPage() {
  const elements = getShowDetailsElements();

  initBackNavigation();

  const resolved = resolveDetailsShowId();

  const errorContextMediaType = (() => {
    if (resolved.ok) {
      return resolved.mediaType;
    }

    const params = new URLSearchParams(window.location.search);
    return params.get("type") === "movie" ? "movie" : "tv";
  })();

  const pageErrors = getPageErrorMessages(errorContextMediaType);

  if (!resolved.ok) {
    setTextContent(
      elements.pageErrorText,
      pageErrors[resolved.error] ?? pageErrors.missing,
    );
    if (elements.pageError) {
      elements.pageError.hidden = false;
    }
    if (elements.showDetails) {
      elements.showDetails.hidden = true;
    }
    return;
  }

  if (elements.pageError) {
    elements.pageError.hidden = true;
  }
  if (elements.showDetails) {
    elements.showDetails.hidden = false;
  }

  void loadShowDetails(resolved.id, resolved.mediaType, elements);
}

initDetailsPage();
