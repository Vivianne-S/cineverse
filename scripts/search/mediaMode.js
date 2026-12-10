import { returnToBrowse } from "./backToBrowse.js";
import { getSearchContext } from "./searchContext.js";
import { syncTvBrowseVisibility } from "./browseVisibility.js";
import { scrollToSearchSection } from "./scroll.js";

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

function updateSearchFilters(mode) {
  const filters = document.querySelector(".search-form__filters");
  if (!filters) {
    return;
  }

  filters.hidden = mode !== "tv";
}

export function syncMediaModeUi() {
  const mode = mediaModeState.mode;
  const isTv = mode === "tv";

  setPanelVisible("search-panel-tv", isTv);
  setPanelVisible("search-panel-movies", !isTv);
  updateSearchCopy(mode);
  updateSearchFilters(mode);
  setNavActive(mode);

  syncTvBrowseVisibility();
}

export function setMediaMode(mode, options = {}) {
  if (!isMediaMode(mode) || mode === mediaModeState.mode) {
    return;
  }

  if (mediaModeState.mode === "tv") {
    const searchForm = document.getElementById("search-form");
    const context = getSearchContext(searchForm);
    if (context) {
      returnToBrowse(context);
    }
  }

  mediaModeState.mode = mode;
  syncMediaModeUi();

  if (options.scrollToSearch !== false) {
    scrollToSearchSection();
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

  syncMediaModeUi();
}