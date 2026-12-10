import {
  clearDiscoverRestorePending,
  clearDiscoverSearchQuery,
  markDiscoverRestorePending,
  readDiscoverSearchQueryParam,
  saveDiscoverSearchQuery,
} from "../storage.js";

export function initBackNavigation() {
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