import { getActiveSearchContext } from "./searchContext.js";
import { renderDisplayedResults } from "./search.js";
import { refreshBrowseFromActiveFilters } from "./browseFilters.js";
import { searchState } from "./searchState.js";

export function initResultsControls(searchForm) {
  const genreSelect = document.getElementById("tv-genre-select");
  const sortSelect = document.getElementById("sort-select");

  if (!genreSelect || !sortSelect) {
    return;
  }

  const handleGenreChange = () => {
    if (searchState.isSearchInProgress) {
      return;
    }

    if (searchState.hasCompletedSearch) {
      const context = getActiveSearchContext(searchForm);
      if (context) {
        renderDisplayedResults(context);
      }
    }

    refreshBrowseFromActiveFilters();
  };

  const handleSortChange = () => {
    if (searchState.isSearchInProgress) {
      return;
    }

    if (searchState.hasCompletedSearch) {
      const context = getActiveSearchContext(searchForm);
      if (context) {
        renderDisplayedResults(context);
      }
    }

    refreshBrowseFromActiveFilters();
  };

  genreSelect.addEventListener("change", handleGenreChange);
  sortSelect.addEventListener("change", handleSortChange);
}