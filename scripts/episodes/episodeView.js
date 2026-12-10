import {
  EMPTY_MESSAGE,
  ERROR_MESSAGE,
  LOADING_MESSAGE,
} from "./constants.js";
import {
  episodeState,
} from "./episodeState.js";
import {
  formatEpisodeLabel,
  seasonKeyToButtonLabel,
} from "./episodeGrouping.js";

export function setEpisodeLoading(loading, elements) {
  if (elements.loading) {
    elements.loading.hidden = !loading;
  }

  if (elements.loadingText) {
    elements.loadingText.textContent = loading ? LOADING_MESSAGE : "";
  }

  if (elements.content) {
    elements.content.setAttribute("aria-busy", loading ? "true" : "false");
  }

  if (loading) {
    if (elements.error) {
      elements.error.hidden = true;
    }
    if (elements.errorText) {
      elements.errorText.textContent = "";
    }
    if (elements.empty) {
      elements.empty.hidden = true;
    }
    if (elements.seasonNav) {
      elements.seasonNav.hidden = true;
    }
    if (elements.episodeList) {
      elements.episodeList.replaceChildren();
    }
  }
}

export function showEpisodeError(elements, message = ERROR_MESSAGE) {
  if (elements.errorText) {
    elements.errorText.textContent = message;
  }
  if (elements.error) {
    elements.error.hidden = false;
  }
  if (elements.empty) {
    elements.empty.hidden = true;
  }
  if (elements.seasonNav) {
    elements.seasonNav.hidden = true;
    elements.seasonNav.replaceChildren();
  }
  if (elements.episodeList) {
    elements.episodeList.replaceChildren();
  }
}

export function showEpisodeEmpty(elements) {
  if (elements.empty) {
    elements.empty.textContent = EMPTY_MESSAGE;
    elements.empty.hidden = false;
  }
  if (elements.error) {
    elements.error.hidden = true;
  }
  if (elements.seasonNav) {
    elements.seasonNav.hidden = true;
    elements.seasonNav.replaceChildren();
  }
  if (elements.episodeList) {
    elements.episodeList.replaceChildren();
  }
}

function renderEpisodeListForSeason(elements, seasonKey) {
  if (!elements.episodeList || !episodeState.groupedEpisodes) {
    return;
  }

  const episodes = episodeState.groupedEpisodes.groups.get(seasonKey) ?? [];
  const fragment = document.createDocumentFragment();

  episodes.forEach((episode) => {
    const listItem = document.createElement("li");
    listItem.className = "episode-list__item";
    listItem.textContent = formatEpisodeLabel(episode);
    fragment.appendChild(listItem);
  });

  elements.episodeList.replaceChildren(fragment);
}

function selectSeason(seasonKey, elements) {
  episodeState.selectedSeasonKey = seasonKey;

  if (!elements.seasonNav) {
    renderEpisodeListForSeason(elements, seasonKey);
    return;
  }

  const buttons = elements.seasonNav.querySelectorAll(".season-nav__button");

  buttons.forEach((button) => {
    const isSelected = button.dataset.seasonKey === seasonKey;
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.classList.toggle("season-nav__button--selected", isSelected);
  });

  renderEpisodeListForSeason(elements, seasonKey);
}

function handleSeasonButtonClick(event, elements) {
  const button = event.currentTarget;
  const seasonKey = button.dataset.seasonKey;

  if (typeof seasonKey !== "string" || seasonKey.length === 0) {
    return;
  }

  if (seasonKey === episodeState.selectedSeasonKey) {
    return;
  }

  selectSeason(seasonKey, elements);
}

function renderSeasonNav(elements, seasonKeys) {
  if (!elements.seasonNav) {
    return;
  }

  elements.seasonNav.replaceChildren();

  const showNav = seasonKeys.length > 1;
  elements.seasonNav.hidden = !showNav;

  if (!showNav) {
    return;
  }

  const fragment = document.createDocumentFragment();

  seasonKeys.forEach((seasonKey) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "season-nav__button";
    button.dataset.seasonKey = seasonKey;
    button.textContent = seasonKeyToButtonLabel(seasonKey);
    button.setAttribute("aria-controls", "episode-list");

    const isSelected = seasonKey === episodeState.selectedSeasonKey;
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.classList.toggle("season-nav__button--selected", isSelected);

    button.addEventListener("click", (event) => {
      handleSeasonButtonClick(event, elements);
    });

    fragment.appendChild(button);
  });

  elements.seasonNav.appendChild(fragment);
}

export function showEpisodeSuccess(elements, seasonKeys) {
  if (elements.error) {
    elements.error.hidden = true;
  }
  if (elements.empty) {
    elements.empty.hidden = true;
  }
  if (elements.content) {
    elements.content.hidden = false;
  }

  renderSeasonNav(elements, seasonKeys);

  if (episodeState.selectedSeasonKey !== null) {
    renderEpisodeListForSeason(elements, episodeState.selectedSeasonKey);
  }
}