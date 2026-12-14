// Byter listans innehåll när en säsong väljs. Alla säsonger finns redan i minnet.
import {
  formatEpisodeLabel,
  seasonKeyToButtonLabel,
} from "./episodeGrouping.js";

function renderEpisodeListForSeason(elements, episodes) {
  if (!elements.episodeList) {
    return;
  }

  const fragment = document.createDocumentFragment();

  episodes.forEach((episode) => {
    const listItem = document.createElement("li");
    listItem.className = "episode-list__item";
    listItem.textContent = formatEpisodeLabel(episode);
    fragment.appendChild(listItem);
  });

  elements.episodeList.replaceChildren(fragment);
}

function updateSeasonNavSelection(elements, seasonKey) {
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

function renderSeasonNav(elements, seasonKeys, selectedSeasonKey, onSeasonSelect) {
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

    const isSelected = seasonKey === selectedSeasonKey;
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.classList.toggle("season-nav__button--selected", isSelected);

    button.addEventListener("click", () => onSeasonSelect(seasonKey));

    fragment.appendChild(button);
  });

  elements.seasonNav.appendChild(fragment);
}

export function renderEpisodesForSelectedSeason(elements, { groups, seasonKeys }) {
  let selectedSeasonKey = seasonKeys[0];

  renderSeasonNav(elements, seasonKeys, selectedSeasonKey, (seasonKey) => {
    if (seasonKey === selectedSeasonKey) {
      return;
    }

    selectedSeasonKey = seasonKey;
    updateSeasonNavSelection(elements, seasonKey);
    renderEpisodeListForSeason(elements, groups.get(seasonKey));
  });

  if (selectedSeasonKey !== undefined) {
    renderEpisodeListForSeason(elements, groups.get(selectedSeasonKey));
  }
}
