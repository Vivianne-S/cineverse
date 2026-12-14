// Håller senaste resultaten och sökfrågorna i minnet så att filtrering och omförsök kan återanvända dem.
export const searchState = {
  searchResults: [],
  hasCompletedSearch: false,
  isSearchInProgress: false,
  lastFailedSearchQuery: null,
  lastSuccessfulSearchQuery: null,
};

export function resetSearchOutcome() {
  searchState.searchResults = [];
  searchState.hasCompletedSearch = false;
  searchState.lastSuccessfulSearchQuery = null;
}
