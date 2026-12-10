import { getSearchContext } from "./searchContext.js";
import { renderDisplayedResults } from "./search.js";
import { searchState } from "./searchState.js";

export function initResultsControls(searchForm) {
  const genreSelect = document.getElementById("tv-genre-select");
  const sortSelect = document.getElementById("sort-select");

  if (!genreSelect || !sortSelect) {
    return;
  }

  const handleControlChange = () => {
    if (searchState.isSearchInProgress || !searchState.hasCompletedSearch) {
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