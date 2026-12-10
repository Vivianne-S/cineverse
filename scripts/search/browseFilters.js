import { getMediaMode } from "./mediaMode.js";
import { isSearchResultsViewActive } from "./browseVisibility.js";
import { refreshMovieBrowseFromFilters } from "./browseMovies.js";
import { refreshTvBrowseFromFilters } from "./browseShows.js";
import { loadGenreFilterOptions } from "./genreFilterOptions.js";

export async function loadGenreFilterOptionsAndRefreshBrowse(
  mode,
  options = {},
) {
  await loadGenreFilterOptions(mode, options);
  refreshBrowseFromActiveFilters();
}

export function refreshBrowseFromActiveFilters() {
  if (isSearchResultsViewActive()) {
    return;
  }

  if (getMediaMode() === "movies") {
    refreshMovieBrowseFromFilters();
    return;
  }

  refreshTvBrowseFromFilters();
}