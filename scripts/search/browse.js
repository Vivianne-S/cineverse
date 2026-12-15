// Håller katalogsidor för filmer och serier i minnet. Load more använder bufferten och hämtar nästa sida vid behov.
import { getPopularMovies } from "../api/tmdb.js";
import { getShowsPage } from "../api/tvmaze.js";
import {
  BROWSE_BATCH_SIZE,
  clearBrowseTrack,
  dedupeMediaById,
  renderBrowseCards,
  renderBrowseSkeletonRow,
  renderBrowseTrackError,
  setBrowseLoadMoreBusy,
  setBrowseLoadMoreStatus,
} from "./browseRowDom.js";
import { applyGenreAndSort, getSelectedGenreValue } from "./resultControls.js";
import { showCardNavigationError } from "./searchErrors.js";

const MAX_PAGES_PER_LOAD = 25;

let tvRow;
let movieRow;

function isCurrentRow(row) {
  return row === tvRow || row === movieRow;
}

function renderRow(row) {
  const matches = applyGenreAndSort(row.items);
  const visible = matches.slice(0, row.displayLimit);
  clearBrowseTrack(row.track);

  if (visible.length > 0) {
    renderBrowseCards(row.track, visible, {
      onStorageFailure: showCardNavigationError,
    });
  } else {
    const empty = document.createElement("p");
    empty.className = "browse-row__empty";
    empty.textContent = "No matching titles in the loaded catalog.";
    row.track.append(empty);
  }

  row.button.hidden = row.exhausted && matches.length <= row.displayLimit;
  return visible.length;
}

async function fetchNextPage(row) {
  const items = await row.fetchPage(row.nextPage);
  row.nextPage += 1;
  row.exhausted = items.length === 0;
  row.items = dedupeMediaById([...row.items, ...items]);
}

async function loadMore(row) {
  const previousLimit = row.displayLimit;
  const previousCount = applyGenreAndSort(row.items).slice(0, previousLimit).length;
  row.displayLimit += BROWSE_BATCH_SIZE;
  setBrowseLoadMoreStatus(row, "");
  setBrowseLoadMoreBusy(row.button, true);

  try {
    for (
      let page = 0;
      page < MAX_PAGES_PER_LOAD && isCurrentRow(row) && !row.exhausted &&
      applyGenreAndSort(row.items).length < row.displayLimit;
      page += 1
    ) {
      await fetchNextPage(row);
    }

    if (!isCurrentRow(row)) {
      return;
    }

    const added = renderRow(row) - previousCount;
    setBrowseLoadMoreStatus(row, added > 0 ? `Loaded ${added} more.` : "No more matching titles found.");
  } catch {
    if (!isCurrentRow(row)) {
      return;
    }

    row.displayLimit = previousLimit;
    renderRow(row);
    setBrowseLoadMoreStatus(row, "Could not load more. Try again.");
  } finally {
    if (isCurrentRow(row)) {
      setBrowseLoadMoreBusy(row.button, false);
    }
  }
}

function initBrowseRow(id, fetchPage, firstPage, loadError) {
  const track = document.getElementById(id);
  const button = document.getElementById(`${id}-load-more`);
  if (!track || !button) {
    return;
  }

  const row = {
    track,
    button,
    loadMoreStatus: track.closest(".browse-row")?.querySelector(".browse-row__load-more-status"),
    fetchPage,
    nextPage: firstPage,
    items: [],
    displayLimit: BROWSE_BATCH_SIZE,
    exhausted: false,
    ready: false,
  };

  button.hidden = true;
  setBrowseLoadMoreBusy(button, false);
  setBrowseLoadMoreStatus(row, "");
  renderBrowseSkeletonRow(track);
  fetchNextPage(row)
    .then(() => {
      if (!isCurrentRow(row)) {
        return;
      }
      row.ready = true;
      renderRow(row);
    })
    .catch(() => {
      if (isCurrentRow(row)) {
        renderBrowseTrackError(track, loadError);
      }
    });
  return row;
}

export function initBrowseCollections() {
  tvRow = initBrowseRow("browse-all-tv", getShowsPage, 0,
    "Could not load TV shows. Try searching instead.");
  tvRow?.button.addEventListener("click", () => void loadMore(tvRow));
}

function loadMovieCatalog(genre) {
  movieRow = initBrowseRow("browse-movies-all", (page) => getPopularMovies(page, genre), 1,
    "Could not load movies from TMDB. Try changing the genre or searching instead.");
  if (movieRow) {
    movieRow.genre = genre;
  }
}

export function initBrowseMovies() {
  loadMovieCatalog("all");
  movieRow?.button.addEventListener("click", () => void loadMore(movieRow));
}

export function refreshTvBrowseFromFilters() {
  if (tvRow?.ready) {
    setBrowseLoadMoreStatus(tvRow, "");
    renderRow(tvRow);
  }
}

export function refreshMovieBrowseFromFilters() {
  const genre = getSelectedGenreValue();
  if (movieRow && movieRow.genre !== genre) {
    loadMovieCatalog(genre);
    return;
  }

  if (movieRow?.ready) {
    setBrowseLoadMoreStatus(movieRow, "");
    renderRow(movieRow);
  }
}
