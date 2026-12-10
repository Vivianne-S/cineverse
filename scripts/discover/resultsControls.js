import { getSearchContext } from "./searchContext.js";
import { renderDisplayedResults } from "./searchController.js";
import { discoverState } from "./searchState.js";

export function initResultsControls(searchForm) {
  const genreSelect = document.getElementById("tv-genre-select");
  const sortSelect = document.getElementById("sort-select");

  if (!genreSelect || !sortSelect) {
    return;
  }

  const handleControlChange = () => {
    if (discoverState.isSearchInProgress || !discoverState.hasCompletedSearch) {
      return;
    }

    const context = getSearchContext(searchForm);
    if (!context) {
      return;
    }

    renderDisplayedResults(context);
  };

  genreSelect.addEventListener("change", handleControlChange);
  sortSelect.addEventListener("change", handleControlChange);
}