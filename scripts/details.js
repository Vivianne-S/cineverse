import {
  clearDiscoverRestorePending,
  clearDiscoverSearchQuery,
  markDiscoverRestorePending,
  readDiscoverSearchQueryParam,
  resolveDetailsShowId,
  saveDiscoverSearchQuery,
} from "./storage.js";

const ERROR_MESSAGES = {
  "invalid-url":
    "This TV show link is invalid. Use Discover to open a show from the search results.",
  missing:
    "No TV show was selected. Search on Discover and choose a show to view details.",
};

function setTextContent(element, message) {
  if (!element) {
    return;
  }
  element.textContent = message;
}

function initBackNavigation() {
  const backLink = document.getElementById("details-back-link");
  if (!backLink) {
    return;
  }

  backLink.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);

    if (!params.has("query")) {
      markDiscoverRestorePending();
      return;
    }

    const queryFromUrl = readDiscoverSearchQueryParam(params);
    if (queryFromUrl === null) {
      clearDiscoverSearchQuery();
      clearDiscoverRestorePending();
      return;
    }

    const saved = saveDiscoverSearchQuery(queryFromUrl);
    if (!saved.ok) {
      clearDiscoverRestorePending();
      return;
    }

    markDiscoverRestorePending();
  });
}

function initDetailsPage() {
  const pageError = document.getElementById("details-page-error");
  const pageErrorText = document.getElementById("details-page-error-text");
  const showDetails = document.getElementById("show-details");

  initBackNavigation();

  const resolved = resolveDetailsShowId();

  if (!resolved.ok) {
    setTextContent(
      pageErrorText,
      ERROR_MESSAGES[resolved.error] ?? ERROR_MESSAGES.missing,
    );
    if (pageError) {
      pageError.hidden = false;
    }
    if (showDetails) {
      showDetails.hidden = true;
    }
    return;
  }

  if (pageError) {
    pageError.hidden = true;
  }
  if (showDetails) {
    showDetails.hidden = false;
  }
}

initDetailsPage();