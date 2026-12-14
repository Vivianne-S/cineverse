// Bygger genremenyn från listan för den aktiva fliken och uppdaterar den synliga katalogen.
import { isSearchResultsViewActive } from "./browseVisibility.js";
import { refreshMovieBrowseFromFilters, refreshTvBrowseFromFilters } from "./browse.js";
import { MOVIE_GENRE_OPTIONS, TV_GENRE_OPTIONS } from "./searchConstants.js";
import { getMediaMode } from "./mediaMode.js";

export function updateGenreFilter(mode) {
  const select = document.getElementById("tv-genre-select");
  if (select) {
    const genres = mode === "movies" ? MOVIE_GENRE_OPTIONS : TV_GENRE_OPTIONS;
    select.replaceChildren(new Option("All", "all"));
    for (const genre of genres) {
      select.add(new Option(genre, genre));
    }
    select.value = "all";
  }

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
