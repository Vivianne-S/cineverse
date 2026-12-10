import { getShowsPage } from "../api/tvmaze.js";
import { createShowCard, createSkeletonCard } from "../render.js";
import {
  applyGenreAndSort,
  filterShowsByGenre,
  getSelectedGenreValue,
} from "./searchState.js";
import { showCardNavigationError } from "./searchErrors.js";

const BROWSE_BATCH_SIZE = 12;
const INITIAL_PAGE_COUNT = 2;
const SKELETON_COUNT = 6;
const LOAD_MORE_LABEL = "Load more";
const LOADING_MORE_LABEL = "Loading…";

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
        updateLoadMoreButton(row);
      } catch (error) {
        console.error("Cineverse TV browse filter refresh failed:", error);
      } finally {
        row.isLoadingMore = false;
      }
    }),
  );
}

function dedupeShows(shows) {
  const seen = new Set();
  return shows.filter((show) => {
    if (seen.has(show.id)) {
      return false;
    }
    seen.add(show.id);
    return true;
  });
}

function pickTopRatedShows(shows, limit) {
  return [...shows]
    .filter((show) => Number.isFinite(show.rating))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

function pickLatestShows(shows, limit) {
  return [...shows]
    .filter((show) => typeof show.premiered === "string" && show.premiered.length > 0)
    .sort((a, b) => b.premiered.localeCompare(a.premiered))
    .slice(0, limit);
}

function pickAllTvShows(shows, limit) {
  return applyGenreAndSort(shows).slice(0, limit);
}

function clearBrowseTrack(track) {
  track.replaceChildren();
  track.removeAttribute("data-loading");
}

function renderSkeletonRow(track) {
  clearBrowseTrack(track);
  track.dataset.loading = "true";
  for (let index = 0; index < SKELETON_COUNT; index += 1) {
    track.append(createSkeletonCard());
  }
}

function getTrackShowIds(track) {
  const ids = new Set();
  track.querySelectorAll(".show-card[data-show-id]").forEach((card) => {
    const id = Number.parseInt(card.dataset.showId ?? "", 10);
    if (Number.isInteger(id)) {
      ids.add(id);
    }
  });
  return ids;
}

function appendBrowseCards(track, shows, onStorageFailure) {
  const shownIds = getTrackShowIds(track);
  const fresh = shows.filter((show) => !shownIds.has(show.id));

  for (const show of fresh) {
    const card = createShowCard(show, {
      searchQuery: "",
      onStorageFailure,
    });
    card.setAttribute("role", "listitem");
    track.append(card);
  }

  return fresh.length;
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

  appendBrowseCards(track, shows, onStorageFailure);
}

function renderBrowseError(track, message) {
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

function updateLoadMoreButton(row) {
  if (!row.loadMoreButton) {
    return;
  }

  row.loadMoreButton.hidden = !canLoadMoreForRow(row, row.displayLimit);
}

async function fetchNextCatalogPage() {
  if (browseCatalogState.catalogExhausted) {
    return false;
  }

  const pageShows = await getShowsPage(browseCatalogState.nextPage);
  browseCatalogState.nextPage += 1;

  if (pageShows.length === 0) {
    browseCatalogState.catalogExhausted = true;
    return false;
  }

  browseCatalogState.catalog = dedupeShows([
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
  browseCatalogState.catalog = dedupeShows(pages.flat());
  browseCatalogState.nextPage = INITIAL_PAGE_COUNT;
  browseCatalogState.catalogExhausted = false;
}

async function handleLoadMore(row, onStorageFailure) {
  if (!row.loadMoreButton || row.isLoadingMore) {
    return;
  }

  row.isLoadingMore = true;
  setLoadMoreBusy(row.loadMoreButton, true);

  try {
    row.displayLimit += BROWSE_BATCH_SIZE;
    await ensurePickCapacity(row, row.displayLimit);
    const picked = pickShowsForBrowseRow(
      row,
      browseCatalogState.catalog,
      row.displayLimit,
    );
    let appended = appendBrowseCards(row.track, picked, onStorageFailure);

    while (
      appended === 0 &&
      canLoadMoreForRow(row, row.displayLimit) &&
      !browseCatalogState.catalogExhausted
    ) {
      await fetchNextCatalogPage();
      const expanded = pickShowsForBrowseRow(
        row,
        browseCatalogState.catalog,
        row.displayLimit,
      );
      appended = appendBrowseCards(row.track, expanded, onStorageFailure);
      if (appended > 0 || browseCatalogState.catalogExhausted) {
        break;
      }
    }

    updateLoadMoreButton(row);
    if (appended > 0) {
      revealAppendedBrowseCards(row.track, appended);
      setLoadMoreStatus(row, `Loaded ${appended} more.`);
    } else {
      setLoadMoreStatus(row, "No more titles to show right now.");
    }
  } catch (error) {
    console.error("Cineverse browse load more failed:", error);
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

  const tracks = rows
    .map((row) => {
      const track = document.getElementById(row.id);
      const loadMoreButton = row.loadMoreId
        ? document.getElementById(row.loadMoreId)
        : null;
      const article = track.closest(".browse-row");
      const loadMoreStatus = article?.querySelector(".browse-row__load-more-status") ?? null;

      return track
        ? {
            ...row,
            track,
            loadMoreButton,
            loadMoreStatus,
            displayLimit: BROWSE_BATCH_SIZE,
            isLoadingMore: false,
          }
        : null;
    })
    .filter(Boolean);

  if (tracks.length === 0) {
    return;
  }

  const onStorageFailure = showCardNavigationError;
  tvBrowseRows = tracks;
  tvBrowseOnStorageFailure = onStorageFailure;
  tvBrowseCatalogReady = false;

  for (const row of tracks) {
    renderSkeletonRow(row.track);
  }

  void loadInitialCatalog()
    .then(async () => {
      tvBrowseCatalogReady = true;
      for (const row of tracks) {
        const picked = await ensurePickCapacity(row, row.displayLimit);
        renderBrowseShows(row.track, picked, onStorageFailure);
        updateLoadMoreButton(row);
      }
    })
    .catch((error) => {
      console.error("Cineverse browse collections failed:", error);
      const message = "Could not load browse collections. Try searching instead.";
      for (const row of tracks) {
        renderBrowseError(row.track, message);
        if (row.loadMoreButton) {
          row.loadMoreButton.hidden = true;
        }
      }
    });

  for (const row of tracks) {
    if (!row.loadMoreButton) {
      continue;
    }

    row.loadMoreButton.addEventListener("click", () => {
      void handleLoadMore(row, onStorageFailure);
    });
  }
}