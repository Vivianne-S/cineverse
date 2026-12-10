import { returnToBrowse } from "./backToBrowse.js";
import { getMovieSearchContext, getSearchContext } from "./searchContext.js";
import { syncBrowseVisibility } from "./browseVisibility.js";
import { scrollToSearchSection } from "./scroll.js";
import { readSearchMediaMode, saveSearchMediaMode } from "../storage.js";
import { loadGenreFilterOptionsAndRefreshBrowse } from "./browseFilters.js";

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

function setPanelVisible(panelId, visible) {
  const panel = document.getElementById(panelId);
  if (!panel) {
    return;
  }

  panel.hidden = !visible;
}

export function syncMediaModeUi() {
  const mode = mediaModeState.mode;
  const isTv = mode === "tv";

  setPanelVisible("search-panel-tv", isTv);
  setPanelVisible("search-panel-movies", !isTv);
  updateSearchCopy(mode);
  setNavActive(mode);

  syncBrowseVisibility();
}

export function setMediaMode(mode, options = {}) {
  if (!isMediaMode(mode) || mode === mediaModeState.mode) {
    return;
  }

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    const context =
      mediaModeState.mode === "movies"
        ? getMovieSearchContext(searchForm)
        : getSearchContext(searchForm);

    if (context) {
      returnToBrowse(context);
    }
  }

  mediaModeState.mode = mode;
  saveSearchMediaMode(mode);
  syncMediaModeUi();

  void loadGenreFilterOptionsAndRefreshBrowse(mode, { preserveSelection: false });

  if (options.scrollToSearch !== false) {
    scrollToSearchSection();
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