import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
} from "../api/tmdb.js";
import { orderItemsForEditorialRow } from "./browseEditorial.js";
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
} from "./searchState.js";
import { showCardNavigationError } from "./searchErrors.js";
import { applyBrowseMovieGenreNames } from "./genreFilterOptions.js";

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
  updateLoadMoreButton(row);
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

function updateLoadMoreButton(row) {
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

async function handleLoadMore(row) {
  if (!row.loadMoreButton || row.isLoadingMore) {
    return;
  }

  row.isLoadingMore = true;
  setBrowseLoadMoreBusy(row.loadMoreButton, true);

  try {
    const previouslyDisplayed = countDisplayedBrowseCards(row.track);
    row.displayLimit += BROWSE_BATCH_SIZE;
    await ensureMovieCapacity(row);

    renderFilteredMovieRow(row);
    const appended = countDisplayedBrowseCards(row.track) - previouslyDisplayed;

    if (appended > 0) {
      revealAppendedBrowseCards(row.track, appended);
      setBrowseLoadMoreStatus(row, `Loaded ${appended} more.`);
    } else {
      setBrowseLoadMoreStatus(row, "No more movies to show right now.");
    }
  } catch (error) {
    console.error("Cineverse movie browse load more failed:", error);
    row.displayLimit = Math.max(BROWSE_BATCH_SIZE, row.displayLimit - BROWSE_BATCH_SIZE);
    if (row.loadMoreButton) {
      row.loadMoreButton.hidden = false;
    }
    setBrowseLoadMoreStatus(row, "Could not load more. Try again.");
  } finally {
    row.isLoadingMore = false;
    setBrowseLoadMoreBusy(row.loadMoreButton, false);
  }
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

  const tracks = rows
    .map((config) => {
      const track = document.getElementById(config.id);
      if (!track) {
        return null;
      }

      const loadMoreButton = document.getElementById(config.loadMoreId);
      const article = track.closest(".browse-row");
      const loadMoreStatus =
        article?.querySelector(".browse-row__load-more-status") ?? null;

      return {
        ...config,
        track,
        loadMoreButton,
        loadMoreStatus,
        movies: [],
        nextPage: 1,
        displayLimit: BROWSE_BATCH_SIZE,
        exhausted: false,
        isLoadingMore: false,
      };
    })
    .filter(Boolean);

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

  tracks.forEach((row) => {
    if (!row.loadMoreButton) {
      return;
    }

    row.loadMoreButton.addEventListener("click", () => {
      void handleLoadMore(row);
    });
  });
}