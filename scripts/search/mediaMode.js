// Flikvalet styr vilket API, vilka texter, vilka genrer och vilken katalog Discover använder.
import { returnToBrowse } from "./backToBrowse.js";
import { getSearchContext } from "./searchContext.js";
import { isSearchResultsViewActive, syncBrowseVisibility } from "./browseVisibility.js";
import { scrollToSearchSection, updateSearchHash } from "./scroll.js";
import { readSearchMediaMode, saveSearchMediaMode } from "../storage.js";
import { updateGenreFilter } from "./genreFilterOptions.js";
import { searchState } from "./searchState.js";
import { closeWatchlistPanel } from "../watchlistPanel.js";

const MODES = ["tv", "movies"];

const COPY = {
  tv: {
    heading: "Search your next favorite TV show",
    label: "Search for TV shows",
    placeholder: "Search TV shows…",
  },
  movies: {
    heading: "Search your next favorite movie",
    label: "Search for movies",
    placeholder: "Search movies…",
  },
};

export const mediaModeState = {
  mode: "tv",
};

function isMediaMode(value) {
  return MODES.includes(value);
}

export function getMediaMode() {
  return mediaModeState.mode;
}

function scrollDiscoverToTop() {
  closeWatchlistPanel();
  scrollToSearchSection();
  updateSearchHash();
}


// Ett nytt klick på den valda fliken visar katalogen igen och skrollar tillbaka till sökformuläret.
function revisitActiveMediaMode() {
  const searchForm = document.getElementById("search-form");
  const context = searchForm ? getSearchContext(searchForm) : null;

  if (context && isSearchResultsViewActive()) {
    returnToBrowse(context);
  }

  scrollDiscoverToTop();
}

function setNavActive(mode) {
  document.querySelectorAll("[data-media-mode]").forEach((control) => {
    const isActive = control.dataset.mediaMode === mode;
    control.classList.toggle("nav-link--active", isActive);
    if (isActive) {
      control.setAttribute("aria-current", "page");
    } else {
      control.removeAttribute("aria-current");
    }
  });
}

function updateSearchCopy(mode) {
  const copy = COPY[mode];
  const heading = document.getElementById("search-heading");
  const label = document.querySelector('label[for="search-query"]');
  const input = document.getElementById("search-query");

  if (heading) {
    heading.textContent = copy.heading;
  }
  if (label) {
    label.textContent = copy.label;
  }
  if (input) {
    input.placeholder = copy.placeholder;
    input.setAttribute("aria-label", copy.label);
  }
}

export function syncMediaModeUi() {
  const mode = mediaModeState.mode;
  const title = document.getElementById("results-title");
  if (title) {
    title.textContent = mode === "tv" ? "TV Shows" : "Movies";
  }
  updateSearchCopy(mode);
  setNavActive(mode);

  syncBrowseVisibility();
}

export function setMediaMode(mode, options = {}) {
  if (!isMediaMode(mode) || searchState.isSearchInProgress) {
    return;
  }

  if (mode === mediaModeState.mode) {
    if (options.scrollToSearch !== false) {
      revisitActiveMediaMode();
    }
    return;
  }

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    const context = getSearchContext(searchForm);

    if (context) {
      returnToBrowse(context);
    }
  }

  mediaModeState.mode = mode;
  saveSearchMediaMode(mode);
  syncMediaModeUi();

  updateGenreFilter(mode);

  if (options.scrollToSearch !== false) {
    scrollDiscoverToTop();
  }
}

function restorePersistedMediaMode() {
  const savedMode = readSearchMediaMode();
  if (savedMode === "tv" || savedMode === "movies") {
    mediaModeState.mode = savedMode;
  }
}

export function initMediaModeNavigation() {
  const controls = document.querySelectorAll("[data-media-mode]");
  if (controls.length === 0) {
    return;
  }

  controls.forEach((control) => {
    control.addEventListener("click", () => {
      const mode = control.dataset.mediaMode;
      if (!isMediaMode(mode)) {
        return;
      }
      setMediaMode(mode);
    });
  });

  restorePersistedMediaMode();
  syncMediaModeUi();
}