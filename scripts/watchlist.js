// Detaljknappen lägger till eller tar bort titlar. Discover läser samma sparade lista och ritar den i panelen.
import { buildShowDetailsHref } from "./storage.js";
import {
  addShowToWatchlist,
  isShowInWatchlist,
  readWatchlist,
  removeShowFromWatchlist,
} from "./storage/watchlistStorage.js";
import {
  FALLBACK_IMAGE,
  hasValidImageUrl,
  resolveTitle,
} from "./showDisplay.js";
import { parseShowIdString } from "./storage/showIdStorage.js";
import { STORAGE_KEYS } from "./storage/storageKeys.js";

function getWatchlistDom() {
  return {
    list: document.getElementById("watchlist-list"),
    empty: document.querySelector(".watchlist-panel__empty"),
    count: document.getElementById("watchlist-count"),
  };
}

export function createWatchlistListItem(item) {
  const mediaType = item.mediaType === "movie" ? "movie" : "tv";
  const listItem = document.createElement("li");
  listItem.className = "watchlist-item";
  listItem.dataset.showId = String(item.id);
  listItem.dataset.mediaType = mediaType;

  const link = document.createElement("a");
  link.className = "watchlist-item__link";
  link.href = buildShowDetailsHref(item.id, "", mediaType);
  link.setAttribute(
    "aria-label",
    `${resolveTitle(item.name)} — view ${
      mediaType === "movie" ? "movie" : "TV show"
    } details`,
  );

  if (hasValidImageUrl(item.image)) {
    const poster = document.createElement("img");
    poster.className = "watchlist-item__poster";
    poster.src = item.image.trim();
    poster.alt = "";
    poster.width = 52;
    poster.height = 78;
    poster.loading = "lazy";
    link.append(poster);
  } else {
    const posterFallback = document.createElement("div");
    posterFallback.className =
      "watchlist-item__poster watchlist-item__poster--missing";
    posterFallback.textContent = FALLBACK_IMAGE;
    posterFallback.setAttribute("aria-hidden", "true");
    link.append(posterFallback);
  }

  const meta = document.createElement("div");
  meta.className = "watchlist-item__meta";

  const title = document.createElement("span");
  title.className = "watchlist-item__title";
  title.textContent = resolveTitle(item.name);

  const type = document.createElement("span");
  type.className = "watchlist-item__type";
  type.textContent = mediaType === "movie" ? "Movie" : "TV show";

  meta.append(title, type);
  link.append(meta);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "watchlist-item__remove";
  removeButton.dataset.showId = String(item.id);
  removeButton.setAttribute(
    "aria-label",
    `Remove ${resolveTitle(item.name)} from watchlist`,
  );
  removeButton.textContent = "Remove";

  listItem.append(link, removeButton);
  return listItem;
}

export function renderWatchlistPanel() {
  const { list, empty, count } = getWatchlistDom();
  if (!list || !empty || !count) {
    return;
  }

  const items = readWatchlist();
  count.textContent = String(items.length);

  list.replaceChildren();

  if (items.length === 0) {
    empty.hidden = false;
    list.hidden = true;
    return;
  }

  empty.hidden = true;
  list.hidden = false;

  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    fragment.append(createWatchlistListItem(item));
  });
  list.append(fragment);
}

function handleWatchlistListClick(event) {
  const removeButton = event.target.closest(".watchlist-item__remove");
  if (!removeButton) {
    return;
  }

  const showId = parseShowIdString(removeButton.dataset.showId ?? "");
  if (showId === null) {
    return;
  }

  const listItem = removeButton.closest(".watchlist-item");
  const itemType = listItem?.dataset.mediaType === "movie" ? "movie" : "tv";
  removeShowFromWatchlist(showId, itemType);
  renderWatchlistPanel();
}

let isWatchlistListInitialized = false;

export function initWatchlistList() {
  const { list } = getWatchlistDom();
  if (!list) {
    console.error("Cineverse: watchlist list element is missing.");
    return;
  }

  if (!isWatchlistListInitialized) {
    list.addEventListener("click", handleWatchlistListClick);
    isWatchlistListInitialized = true;
  }

  renderWatchlistPanel();

  window.addEventListener("pageshow", () => {
    renderWatchlistPanel();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.WATCHLIST) {
      renderWatchlistPanel();
    }
  });
}

const WATCHLIST_BUTTON_LABEL_ADD = "Add to Watchlist";
const WATCHLIST_BUTTON_LABEL_REMOVE = "Remove from watchlist";

let currentWatchlistShow = null;
let isWatchlistButtonInitialized = false;

function isCurrentShowInWatchlist() {
  if (!currentWatchlistShow) {
    return false;
  }

  const currentType =
    currentWatchlistShow.mediaType === "movie" ? "movie" : "tv";

  return isShowInWatchlist(currentWatchlistShow.id, currentType);
}

function setWatchlistButtonInList(button, inList) {
  if (!button) {
    return;
  }

  button.disabled = false;
  button.setAttribute("aria-disabled", "false");
  button.textContent = inList
    ? WATCHLIST_BUTTON_LABEL_REMOVE
    : WATCHLIST_BUTTON_LABEL_ADD;
  button.classList.toggle("show-details__watchlist--saved", inList);

  if (inList) {
    button.setAttribute("aria-label", "Remove show from watchlist");
  } else {
    button.setAttribute("aria-label", "Add show to watchlist");
  }
}

function syncWatchlistButton(button) {
  if (!button || !currentWatchlistShow) {
    return;
  }

  setWatchlistButtonInList(button, isCurrentShowInWatchlist());
}

export function updateDetailsWatchlistButton(show, button) {
  currentWatchlistShow = show;
  if (!button) {
    return;
  }

  syncWatchlistButton(button);
}

export function initDetailsWatchlistButton(button) {
  if (!button) {
    return;
  }

  button.disabled = true;
  button.setAttribute("aria-disabled", "true");

  if (!isWatchlistButtonInitialized) {
    button.addEventListener("click", () => {
      if (!currentWatchlistShow) {
        return;
      }

      if (isCurrentShowInWatchlist()) {
        const removed = removeShowFromWatchlist(
          currentWatchlistShow.id,
          currentWatchlistShow.mediaType === "movie" ? "movie" : "tv",
        );
        if (removed.ok) {
          setWatchlistButtonInList(button, false);
        }
        return;
      }

      const result = addShowToWatchlist(currentWatchlistShow);
      if (result.ok || result.error === "duplicate") {
        setWatchlistButtonInList(button, true);
      }
    });
    isWatchlistButtonInitialized = true;
  }
}