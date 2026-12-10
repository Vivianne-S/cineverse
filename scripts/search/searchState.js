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
