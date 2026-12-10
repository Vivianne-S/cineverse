import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
} from "../api/tmdb.js";
import { getShowsPage } from "../api/tvmaze.js";
import { orderItemsForEditorialRow, pickLatestShows, pickTopRatedShows } from "./browseEditorial.js";
import {
  appendShowCardsToBrowseTrack,
  BROWSE_BATCH_SIZE,
  clearBrowseTrack,
  countDisplayedBrowseCards,
  dedupeMediaById,
  renderBrowseSkeletonRow,
  renderBrowseTrackError,
  revealAppendedBrowseCards,
  setBrowseLoadMoreBusy,
  setBrowseLoadMoreStatus,
} from "./browseRowDom.js";
import {
  applyGenreAndSort,
  filterShowsByGenre,
  getSelectedGenreValue,
} from "./resultControls.js";
import { showCardNavigationError } from "./searchErrors.js";
import { applyBrowseMovieGenreNames } from "./genreFilterOptions.js";

function createBrowseRow(config) {
  const track = document.getElementById(config.id);
  if (!track) {
    return null;
  }

  return {
    ...config,
    track,
    loadMoreButton: document.getElementById(config.loadMoreId),
    loadMoreStatus: track.closest(".browse-row")?.querySelector(".browse-row__load-more-status"),
    displayLimit: BROWSE_BATCH_SIZE,
    isLoadingMore: false,
  };
}

function bindLoadMore(rows, appendMore, emptyMessage) {
  for (const row of rows) {
    row.loadMoreButton?.addEventListener("click", async () => {
      if (row.isLoadingMore) {
        return;
      }

      row.isLoadingMore = true;
      setBrowseLoadMoreBusy(row.loadMoreButton, true);
      const previousLimit = row.displayLimit;
      row.displayLimit += BROWSE_BATCH_SIZE;

      try {
        const appended = await appendMore(row);
        if (appended > 0) {
          revealAppendedBrowseCards(row.track, appended);
          setBrowseLoadMoreStatus(row, `Loaded ${appended} more.`);
        } else {
          setBrowseLoadMoreStatus(row, emptyMessage);
        }
      } catch (error) {
        console.error("Cineverse browse load more failed:", error);
        row.displayLimit = previousLimit;
        row.loadMoreButton.hidden = false;
        setBrowseLoadMoreStatus(row, "Could not load more. Try again.");
      } finally {
        row.isLoadingMore = false;
        setBrowseLoadMoreBusy(row.loadMoreButton, false);
      }
    });
  }
}

// TVMaze shares one catalog across all TV rows.
const INITIAL_PAGE_COUNT = 2;

const browseCatalogState = {
  catalog: [],
  nextPage: INITIAL_PAGE_COUNT,
  catalogExhausted: false,
};

let tvBrowseRows = [];
let tvBrowseOnStorageFailure = showCardNavigationError;
let tvBrowseCatalogReady = false;

function pickShowsForBrowseRow(row, catalog, displayLimit) {
  const filtered = filterShowsByGenre(catalog, getSelectedGenreValue());
  return row.pick(filtered, displayLimit);
}

export function refreshTvBrowseFromFilters() {
  if (!tvBrowseCatalogReady || tvBrowseRows.length === 0) {
    return;
  }

  void Promise.all(
    tvBrowseRows.map(async (row) => {
      if (row.isLoadingMore) {
        return;
      }

      row.isLoadingMore = true;
      try {
        const picked = await ensurePickCapacity(row, row.displayLimit);
        renderBrowseShows(row.track, picked, tvBrowseOnStorageFailure);
        updateTvLoadMoreButton(row);
      } catch (error) {
        console.error("Cineverse TV browse filter refresh failed:", error);
      } finally {
        row.isLoadingMore = false;
      }
    }),
  );
}

function pickAllTvShows(shows, limit) {
  return applyGenreAndSort(shows).slice(0, limit);
}

function renderBrowseShows(track, shows, onStorageFailure) {
  clearBrowseTrack(track);

  if (shows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "browse-row__empty";
    empty.textContent = "No titles to show right now.";
    track.append(empty);
    return;
  }

  const row = track.closest(".browse-row");
  if (row) {
    row.hidden = false;
  }

  appendShowCardsToBrowseTrack(track, shows, {
    searchQuery: "",
    onStorageFailure,
  });
}

function countAvailableForPick(row, displayLimit) {
  return pickShowsForBrowseRow(row, browseCatalogState.catalog, displayLimit)
    .length;
}

function canLoadMoreForRow(row, displayLimit) {
  const atCurrent = countAvailableForPick(row, displayLimit);
  const atNext = countAvailableForPick(row, displayLimit + BROWSE_BATCH_SIZE);
  if (atNext > atCurrent) {
    return true;
  }
  return !browseCatalogState.catalogExhausted;
}

function updateTvLoadMoreButton(row) {
  if (!row.loadMoreButton) {
    return;
  }

  row.loadMoreButton.hidden = !canLoadMoreForRow(row, row.displayLimit);
}

let pendingCatalogPage = null;

async function fetchNextCatalogPage() {
  pendingCatalogPage ??= loadNextCatalogPage().finally(() => {
    pendingCatalogPage = null;
  });
  return pendingCatalogPage;
}

async function loadNextCatalogPage() {
  if (browseCatalogState.catalogExhausted) {
    return false;
  }

  const pageShows = await getShowsPage(browseCatalogState.nextPage);
  browseCatalogState.nextPage += 1;

  if (pageShows.length === 0) {
    browseCatalogState.catalogExhausted = true;
    return false;
  }

  browseCatalogState.catalog = dedupeMediaById([
    ...browseCatalogState.catalog,
    ...pageShows,
  ]);
  return true;
}

async function ensurePickCapacity(row, displayLimit) {
  let available = countAvailableForPick(row, displayLimit);

  while (
    available < displayLimit &&
    !browseCatalogState.catalogExhausted
  ) {
    const added = await fetchNextCatalogPage();
    if (!added) {
      break;
    }
    available = countAvailableForPick(row, displayLimit);
  }

  return pickShowsForBrowseRow(row, browseCatalogState.catalog, displayLimit);
}

async function loadInitialCatalog() {
  const pages = await Promise.all(
    Array.from({ length: INITIAL_PAGE_COUNT }, (_, index) => getShowsPage(index)),
  );
  browseCatalogState.catalog = dedupeMediaById(pages.flat());
  browseCatalogState.nextPage = INITIAL_PAGE_COUNT;
  browseCatalogState.catalogExhausted = false;
}

async function appendMoreShows(row) {
  const options = { searchQuery: "", onStorageFailure: showCardNavigationError };
  let picked = await ensurePickCapacity(row, row.displayLimit);
  let appended = appendShowCardsToBrowseTrack(row.track, picked, options);

  while (appended === 0 && !browseCatalogState.catalogExhausted) {
    await fetchNextCatalogPage();
    picked = pickShowsForBrowseRow(row, browseCatalogState.catalog, row.displayLimit);
    appended = appendShowCardsToBrowseTrack(row.track, picked, options);
  }

  updateTvLoadMoreButton(row);
  return appended;
}

export function initBrowseCollections() {
  const rows = [
    {
      id: "browse-all-tv",
      loadMoreId: "browse-all-tv-load-more",
      pick: pickAllTvShows,
    },
    {
      id: "browse-top-rated",
      loadMoreId: "browse-top-rated-load-more",
      pick: pickTopRatedShows,
    },
    {
      id: "browse-latest",
      loadMoreId: "browse-latest-load-more",
      pick: pickLatestShows,
    },
  ];

  const tracks = rows.map(createBrowseRow).filter(Boolean);

  if (tracks.length === 0) {
    return;
  }

  const onStorageFailure = showCardNavigationError;
  tvBrowseRows = tracks;
  tvBrowseOnStorageFailure = onStorageFailure;
  tvBrowseCatalogReady = false;

  for (const row of tracks) {
    renderBrowseSkeletonRow(row.track);
  }

  void loadInitialCatalog()
    .then(async () => {
      tvBrowseCatalogReady = true;
      for (const row of tracks) {
        const picked = await ensurePickCapacity(row, row.displayLimit);
        renderBrowseShows(row.track, picked, onStorageFailure);
        updateTvLoadMoreButton(row);
      }
    })
    .catch((error) => {
      console.error("Cineverse browse collections failed:", error);
      const message = "Could not load browse collections. Try searching instead.";
      for (const row of tracks) {
        renderBrowseTrackError(row.track, message);
        if (row.loadMoreButton) {
          row.loadMoreButton.hidden = true;
        }
      }
    });

  bindLoadMore(tracks, appendMoreShows, "No more titles to show right now.");
}

// Each TMDB row loads its own collection.
/** Cap extra TMDB pages when a genre filter needs more matches in a row. */
const MAX_EXTRA_PAGES_FOR_GENRE = 25;

const MOVIE_CARD_OPTIONS = {
  onStorageFailure: showCardNavigationError,
};

let movieBrowseRows = [];

function getFilteredMoviesForRow(row) {
  if (row.id === "browse-movies-all") {
    return applyGenreAndSort(row.movies).slice(0, row.displayLimit);
  }

  const genreFiltered = filterShowsByGenre(row.movies, getSelectedGenreValue());
  const ordered = orderItemsForEditorialRow(row.id, genreFiltered);
  return ordered.slice(0, row.displayLimit);
}

function countFilteredMoviesAvailable(row) {
  if (row.id === "browse-movies-all") {
    return applyGenreAndSort(row.movies).length;
  }

  return orderItemsForEditorialRow(
    row.id,
    filterShowsByGenre(row.movies, getSelectedGenreValue()),
  ).length;
}

function renderFilteredMovieRow(row) {
  clearBrowseTrack(row.track);

  const movies = getFilteredMoviesForRow(row);
  if (movies.length === 0) {
    const empty = document.createElement("p");
    empty.className = "browse-row__empty";
    empty.textContent = "No movies match this genre filter.";
    row.track.append(empty);
    if (row.loadMoreButton) {
      row.loadMoreButton.hidden = true;
    }
    return;
  }

  const rowArticle = row.track.closest(".browse-row");
  if (rowArticle) {
    rowArticle.hidden = false;
  }

  appendShowCardsToBrowseTrack(row.track, movies, MOVIE_CARD_OPTIONS);
  updateMovieLoadMoreButton(row);
}

export function refreshMovieBrowseFromFilters() {
  void Promise.all(
    movieBrowseRows.map(async (row) => {
      if (row.movies.length === 0 || row.isLoadingMore) {
        return;
      }

      row.isLoadingMore = true;
      try {
        await ensureMovieCapacity(row);
        renderFilteredMovieRow(row);
      } catch (error) {
        console.error("Cineverse movie browse filter refresh failed:", error);
      } finally {
        row.isLoadingMore = false;
      }
    }),
  );
}

function canLoadMore(row) {
  if (countFilteredMoviesAvailable(row) > countDisplayedBrowseCards(row.track)) {
    return true;
  }

  return !row.exhausted;
}

function updateMovieLoadMoreButton(row) {
  if (!row.loadMoreButton) {
    return;
  }

  row.loadMoreButton.hidden = !canLoadMore(row);
}

async function fetchNextPage(row) {
  if (row.exhausted) {
    return false;
  }

  const pageMovies = await row.fetchPage(row.nextPage);
  row.nextPage += 1;

  if (pageMovies.length === 0) {
    row.exhausted = true;
    return false;
  }

  row.movies = dedupeMediaById([...row.movies, ...pageMovies]);

  if (pageMovies.length < 20) {
    row.exhausted = true;
  }

  return true;
}

async function ensureMovieCapacity(row) {
  let extraPages = 0;

  while (
    countFilteredMoviesAvailable(row) < row.displayLimit &&
    !row.exhausted &&
    extraPages < MAX_EXTRA_PAGES_FOR_GENRE
  ) {
    const added = await fetchNextPage(row);
    extraPages += 1;
    if (!added) {
      break;
    }
  }
}

async function renderInitialRow(row) {
  await ensureMovieCapacity(row);

  if (row.movies.length === 0) {
    clearBrowseTrack(row.track);
    const empty = document.createElement("p");
    empty.className = "browse-row__empty";
    empty.textContent = "No movies to show right now.";
    row.track.append(empty);
    if (row.loadMoreButton) {
      row.loadMoreButton.hidden = true;
    }
    return;
  }

  renderFilteredMovieRow(row);
}

async function appendMoreMovies(row) {
  const previouslyDisplayed = countDisplayedBrowseCards(row.track);
  await ensureMovieCapacity(row);
  renderFilteredMovieRow(row);
  return countDisplayedBrowseCards(row.track) - previouslyDisplayed;
}

export function initBrowseMovies() {
  const rows = [
    {
      id: "browse-movies-all",
      loadMoreId: "browse-movies-all-load-more",
      fetchPage: getPopularMovies,
    },
    {
      id: "browse-movies-top-rated",
      loadMoreId: "browse-movies-top-rated-load-more",
      fetchPage: getTopRatedMovies,
    },
    {
      id: "browse-movies-latest",
      loadMoreId: "browse-movies-latest-load-more",
      fetchPage: getNowPlayingMovies,
    },
  ];

  const tracks = rows.map((config) => {
    const row = createBrowseRow(config);
    if (!row) {
      return null;
    }
    return { ...row, movies: [], nextPage: 1, exhausted: false };
  }).filter(Boolean);

  if (tracks.length === 0) {
    return;
  }

  movieBrowseRows = tracks;

  for (const row of tracks) {
    renderBrowseSkeletonRow(row.track);
  }

  void Promise.all(
    tracks.map(async (row) => {
      try {
        await renderInitialRow(row);
      } catch (error) {
        console.error("Cineverse movie browse failed:", error);
        renderBrowseTrackError(
          row.track,
          "Could not load movies from TMDB. Check your API key in config.js.",
        );
        if (row.loadMoreButton) {
          row.loadMoreButton.hidden = true;
        }
      }
    }),
  ).then(() => {
    applyBrowseMovieGenreNames(tracks);
  });

  bindLoadMore(tracks, appendMoreMovies, "No more movies to show right now.");
}
