import { isSearchResultsViewActive } from "./browseVisibility.js";
import { refreshMovieBrowseFromFilters, refreshTvBrowseFromFilters } from "./browse.js";
import { getMovieGenresFromBrowseSample } from "../api/tmdb.js";
import { getTvMazeGenreNames } from "../api/tvmaze.js";
import {
  FALLBACK_MOVIE_GENRE_OPTIONS,
  FALLBACK_TV_GENRE_OPTIONS,
} from "./searchConstants.js";
import { cleanupGenreNameList } from "./genreListCleanup.js";
import { getMediaMode } from "./mediaMode.js";

export function replaceGenreSelectOptions(select, genreNames, preserveSelection) {
  const previousValue = preserveSelection ? select.value : "all";

  select.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All";
  select.append(allOption);

  genreNames.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.append(option);
  });

  const hasPrevious = [...select.options].some(
    (option) => option.value === previousValue,
  );
  select.value = hasPrevious ? previousValue : "all";
}

function collectGenresFromMediaItems(items) {
  const genres = [];

  if (!Array.isArray(items)) {
    return genres;
  }

  items.forEach((item) => {
    if (!Array.isArray(item?.genres)) {
      return;
    }

    item.genres.forEach((genre) => {
      if (typeof genre === "string" && genre.trim().length > 0) {
        genres.push(genre.trim());
      }
    });
  });

  return genres;
}

async function fetchTvGenreNames() {
  try {
    const names = await getTvMazeGenreNames();
    if (names.length > 0) {
      return cleanupGenreNameList(names);
    }
  } catch {
    // Fall through to TV fallback list.
  }

  return cleanupGenreNameList(FALLBACK_TV_GENRE_OPTIONS);
}

async function fetchMovieGenreNames() {
  try {
    const names = await getMovieGenresFromBrowseSample();
    if (names.length > 0) {
      return cleanupGenreNameList(names);
    }
  } catch {
    // Fall through to movie fallback list.
  }

  return cleanupGenreNameList(FALLBACK_MOVIE_GENRE_OPTIONS);
}

export async function loadGenreFilterOptions(
  mode = getMediaMode(),
  options = {},
) {
  const select = document.getElementById("tv-genre-select");
  if (!select) {
    return;
  }

  const preserveSelection = options.preserveSelection === true;

  select.disabled = true;
  select.setAttribute("aria-busy", "true");

  const genreNames =
    mode === "movies" ? await fetchMovieGenreNames() : await fetchTvGenreNames();

  replaceGenreSelectOptions(select, genreNames, preserveSelection);

  select.disabled = false;
  select.setAttribute("aria-busy", "false");
}

export function readGenreNamesFromBrowseMovies(rows) {
  const movies = rows.flatMap((row) => row.movies ?? []);
  return cleanupGenreNameList(collectGenresFromMediaItems(movies));
}

export function applyBrowseMovieGenreNames(rows) {
  if (getMediaMode() !== "movies") {
    return false;
  }

  const select = document.getElementById("tv-genre-select");
  if (!select) {
    return false;
  }

  const genreNames = readGenreNamesFromBrowseMovies(rows);
  if (genreNames.length === 0) {
    return false;
  }

  const preserveSelection = select.value !== "all";
  replaceGenreSelectOptions(select, genreNames, preserveSelection);
  return true;
}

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
