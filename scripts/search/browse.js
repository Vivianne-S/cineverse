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
import { applyGenreAndSort } from "./resultControls.js";
import { showCardNavigationError } from "./searchErrors.js";

const MAX_PAGES_PER_LOAD = 25;

let tvRow;
let movieRow;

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
      page < MAX_PAGES_PER_LOAD && !row.exhausted &&
      applyGenreAndSort(row.items).length < row.displayLimit;
      page += 1
    ) {
      await fetchNextPage(row);
    }

    const added = renderRow(row) - previousCount;
    setBrowseLoadMoreStatus(row, added > 0 ? `Loaded ${added} more.` : "No more matching titles found.");
  } catch {
    row.displayLimit = previousLimit;
    renderRow(row);
    setBrowseLoadMoreStatus(row, "Could not load more. Try again.");
  } finally {
    setBrowseLoadMoreBusy(row.button, false);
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

  renderBrowseSkeletonRow(track);
  fetchNextPage(row)
    .then(() => {
      row.ready = true;
      renderRow(row);
    })
    .catch(() => renderBrowseTrackError(track, loadError));

  button.addEventListener("click", () => void loadMore(row));
  return row;
}

export function initBrowseCollections() {
  tvRow = initBrowseRow("browse-all-tv", getShowsPage, 0,
    "Could not load TV shows. Try searching instead.");
}

export function initBrowseMovies() {
  movieRow = initBrowseRow("browse-movies-all", getPopularMovies, 1,
    "Could not load movies from TMDB. Check your API key in config.js.");
}

export function refreshTvBrowseFromFilters() {
  if (tvRow?.ready) {
    setBrowseLoadMoreStatus(tvRow, "");
    renderRow(tvRow);
  }
}

export function refreshMovieBrowseFromFilters() {
  if (movieRow?.ready) {
    setBrowseLoadMoreStatus(movieRow, "");
    renderRow(movieRow);
  }
}
