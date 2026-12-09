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

function setStatusMessage(element, message) {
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
  const status = document.getElementById("details-status");
  const resolved = resolveDetailsShowId();

  if (!resolved.ok) {
    setStatusMessage(status, ERROR_MESSAGES[resolved.error] ?? ERROR_MESSAGES.missing);
    initBackNavigation();
    return;
  }

  const sourceLabel = resolved.source === "url" ? "URL" : "saved selection";
  setStatusMessage(
    status,
    `Development preview: show details for ID ${resolved.id} (from ${sourceLabel}). Full TVMaze content will load in a later phase.`,
  );
  initBackNavigation();
}

initDetailsPage();