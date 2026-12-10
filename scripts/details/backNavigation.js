import {
  clearSearchRestorePending,
  clearSearchQuery,
  markSearchRestorePending,
  readSearchQueryParam,
  saveSearchQuery,
} from "../storage.js";

export function initBackNavigation() {
  const backLink = document.getElementById("details-back-link");
  if (!backLink) {
    return;
  }

  backLink.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);

    if (!params.has("query")) {
      markSearchRestorePending();
      return;
    }

    const queryFromUrl = readSearchQueryParam(params);
    if (queryFromUrl === null) {
      clearSearchQuery();
      clearSearchRestorePending();
      return;
    }

    const saved = saveSearchQuery(queryFromUrl);
    if (!saved.ok) {
      clearSearchRestorePending();
      return;
    }

    markSearchRestorePending();
  });
}