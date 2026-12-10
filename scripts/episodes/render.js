import { episodeState } from "./episodeState.js";
import {
  formatEpisodeLabel,
  seasonKeyToButtonLabel,
} from "./episodeGrouping.js";

export function renderEpisodeListForSeason(elements, seasonKey) {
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

export function updateSeasonNavSelection(elements, seasonKey) {
  if (!elements.seasonNav) {
    return;
  }

  const buttons = elements.seasonNav.querySelectorAll(".season-nav__button");

  buttons.forEach((button) => {
    const isSelected = button.dataset.seasonKey === seasonKey;
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.classList.toggle("season-nav__button--selected", isSelected);
  });
}

export function renderSeasonNav(elements, seasonKeys, onSeasonSelect) {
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
      onSeasonSelect(event, elements);
    });

    fragment.appendChild(button);
  });

  elements.seasonNav.appendChild(fragment);
}

export function renderEpisodesForSelectedSeason(elements, seasonKeys) {
  renderSeasonNav(elements, seasonKeys, handleSeasonButtonClick);

  if (episodeState.selectedSeasonKey !== null) {
    renderEpisodeListForSeason(elements, episodeState.selectedSeasonKey);
  }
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

  episodeState.selectedSeasonKey = seasonKey;
  updateSeasonNavSelection(elements, seasonKey);
  renderEpisodeListForSeason(elements, seasonKey);
}