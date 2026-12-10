import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
} from "../api/tmdb.js";
import { createShowCard, createSkeletonCard } from "../render.js";
import {
  applyGenreAndSort,
  filterShowsByGenre,
  getSelectedGenreValue,
} from "./searchState.js";
import { showCardNavigationError } from "./searchErrors.js";
import { applyBrowseMovieGenreNames } from "./genreFilterOptions.js";

const BROWSE_BATCH_SIZE = 12;
const SKELETON_COUNT = 6;
const LOAD_MORE_LABEL = "Load more";
const LOADING_MORE_LABEL = "Loading…";
/** Cap extra TMDB pages when a genre filter needs more matches in a row. */
const MAX_EXTRA_PAGES_FOR_GENRE = 25;

let movieBrowseRows = [];

function clearBrowseTrack(track) {
  if (!track) {
    return;
  }

  track.replaceChildren();
  track.removeAttribute("data-loading");
}

function renderSkeletonRow(track) {
  if (!track) {
    return;
  }

  clearBrowseTrack(track);
  track.dataset.loading = "true";
  for (let index = 0; index < SKELETON_COUNT; index += 1) {
    track.append(createSkeletonCard());
  }
}

function getTrackMovieIds(track) {
  const ids = new Set();
  track.querySelectorAll(".show-card[data-show-id]").forEach((card) => {
    const id = Number.parseInt(card.dataset.showId ?? "", 10);
    if (Number.isInteger(id)) {
      ids.add(id);
    }
  });
  return ids;
}

function appendBrowseCards(track, movies) {
  if (!track) {
    return 0;
  }

  const shownIds = getTrackMovieIds(track);
  let appended = 0;

  movies.forEach((movie) => {
    if (shownIds.has(movie.id)) {
      return;
    }

    const card = createShowCard(movie, {
      onStorageFailure: showCardNavigationError,
    });
    card.setAttribute("role", "listitem");
    track.append(card);
    appended += 1;
  });

  return appended;
}

function revealAppendedBrowseCards(track, appendedCount) {
  if (appendedCount <= 0) {
    return;
  }

  const cards = track.querySelectorAll(".show-card[data-show-id]");
  const firstNew = cards[cards.length - appendedCount];
  if (firstNew) {
    firstNew.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
    return;
  }

  track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
}

function setLoadMoreStatus(row, message) {
  if (!row.loadMoreStatus) {
    return;
  }

  row.loadMoreStatus.textContent = message;
  row.loadMoreStatus.hidden = message.length === 0;
}

function renderBrowseError(track, message) {
  if (!track) {
    return;
  }

  clearBrowseTrack(track);
  const error = document.createElement("p");
  error.className = "browse-row__empty browse-row__empty--error";
  error.setAttribute("role", "status");
  error.textContent = message;
  track.append(error);
}

function setLoadMoreBusy(button, busy) {
  if (!button) {
    return;
  }

  button.disabled = busy;
  button.setAttribute("aria-busy", busy ? "true" : "false");
  button.textContent = busy ? LOADING_MORE_LABEL : LOAD_MORE_LABEL;
}

function dedupeMovies(movies) {
  const seen = new Set();
  return movies.filter((movie) => {
    if (seen.has(movie.id)) {
      return false;
    }
    seen.add(movie.id);
    return true;
  });
}

function countDisplayed(track) {
  return track.querySelectorAll(".show-card[data-show-id]").length;
}

function orderMoviesForEditorialRow(row, movies) {
  if (row.id === "browse-movies-top-rated") {
    return [...movies]
      .filter((movie) => Number.isFinite(movie.rating))
      .sort((a, b) => b.rating - a.rating);
  }

  if (row.id === "browse-movies-latest") {
    return [...movies]
      .filter(
        (movie) =>
          typeof movie.premiered === "string" && movie.premiered.trim().length > 0,
      )
      .sort((a, b) => b.premiered.localeCompare(a.premiered));
  }

  return movies;
}

function getFilteredMoviesForRow(row) {
  if (row.id === "browse-movies-all") {
    return applyGenreAndSort(row.movies).slice(0, row.displayLimit);
  }

  const genreFiltered = filterShowsByGenre(row.movies, getSelectedGenreValue());
  const ordered = orderMoviesForEditorialRow(row, genreFiltered);
  return ordered.slice(0, row.displayLimit);
}

function countFilteredMoviesAvailable(row) {
  if (row.id === "browse-movies-all") {
    return applyGenreAndSort(row.movies).length;
  }

  return orderMoviesForEditorialRow(
    row,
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

  appendBrowseCards(row.track, movies);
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
  if (countFilteredMoviesAvailable(row) > countDisplayed(row.track)) {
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

  row.movies = dedupeMovies([...row.movies, ...pageMovies]);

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
  setLoadMoreBusy(row.loadMoreButton, true);

  try {
    const previouslyDisplayed = countDisplayed(row.track);
    row.displayLimit += BROWSE_BATCH_SIZE;
    await ensureMovieCapacity(row);

    await ensureMovieCapacity(row);

    renderFilteredMovieRow(row);
    const appended = countDisplayed(row.track) - previouslyDisplayed;

  if (appended > 0) {
      revealAppendedBrowseCards(row.track, appended);
      setLoadMoreStatus(row, `Loaded ${appended} more.`);
    } else {
      setLoadMoreStatus(row, "No more movies to show right now.");
    }
  } catch (error) {
    console.error("Cineverse movie browse load more failed:", error);
    row.displayLimit = Math.max(BROWSE_BATCH_SIZE, row.displayLimit - BROWSE_BATCH_SIZE);
    if (row.loadMoreButton) {
      row.loadMoreButton.hidden = false;
    }
    setLoadMoreStatus(row, "Could not load more. Try again.");
  } finally {
    row.isLoadingMore = false;
    setLoadMoreBusy(row.loadMoreButton, false);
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
    renderSkeletonRow(row.track);
  }

  void Promise.all(
    tracks.map(async (row) => {
      try {
        await renderInitialRow(row);
      } catch (error) {
        console.error("Cineverse movie browse failed:", error);
        renderBrowseError(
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