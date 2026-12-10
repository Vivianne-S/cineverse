import { getEpisodes } from "./api/tvmaze.js";

const UNKNOWN_SEASON_KEY = "unknown";

const LOADING_MESSAGE = "Loading episodes…";
const ERROR_MESSAGE =
  "We could not load episodes right now. Please check your connection and try again.";
const EMPTY_MESSAGE = "No episodes are listed for this show.";

const FALLBACK_SEASON = "Ingen säsong";
const FALLBACK_EPISODE_NUMBER = "Inget avsnittsnummer";
const FALLBACK_EPISODE_NAME = "Inget episodnamn";

let groupedEpisodes = null;
let selectedSeasonKey = null;
let isEpisodeLoadInProgress = false;

function getEpisodeElements() {
  return {
    section: document.getElementById("episodes-section"),
    loading: document.getElementById("episodes-loading"),
    loadingText: document.getElementById("episodes-loading-text"),
    error: document.getElementById("episodes-error"),
    errorText: document.getElementById("episodes-error-text"),
    empty: document.getElementById("episodes-empty"),
    content: document.getElementById("episodes-content"),
    seasonNav: document.getElementById("season-nav"),
    episodeList: document.getElementById("episode-list"),
  };
}

function getSeasonKey(episode) {
  if (Number.isInteger(episode.season)) {
    return String(episode.season);
  }
  return UNKNOWN_SEASON_KEY;
}

function groupEpisodesBySeason(episodes) {
  const groups = new Map();
  const seasonKeys = [];

  episodes.forEach((episode) => {
    const key = getSeasonKey(episode);

    if (!groups.has(key)) {
      groups.set(key, []);
      seasonKeys.push(key);
    }

    groups.get(key).push(episode);
  });

  seasonKeys.sort((keyA, keyB) => {
    if (keyA === UNKNOWN_SEASON_KEY) {
      return 1;
    }
    if (keyB === UNKNOWN_SEASON_KEY) {
      return -1;
    }
    return Number(keyA) - Number(keyB);
  });

  return { groups, seasonKeys };
}

function formatEpisodeLabel(episode) {
  const hasSeason = Number.isInteger(episode.season);
  const hasNumber = Number.isInteger(episode.number);
  const name =
    typeof episode.name === "string" && episode.name.trim().length > 0
      ? episode.name.trim()
      : FALLBACK_EPISODE_NAME;

  if (hasSeason && hasNumber) {
    return `S${episode.season}E${episode.number} ${name}`;
  }

  if (hasSeason && !hasNumber) {
    return `S${episode.season} ${FALLBACK_EPISODE_NUMBER} ${name}`;
  }

  if (!hasSeason && hasNumber) {
    return `${FALLBACK_SEASON} E${episode.number} ${name}`;
  }

  return `${FALLBACK_SEASON} ${FALLBACK_EPISODE_NUMBER} ${name}`;
}

function seasonKeyToButtonLabel(seasonKey) {
  if (seasonKey === UNKNOWN_SEASON_KEY) {
    return FALLBACK_SEASON;
  }
  return `Season ${seasonKey}`;
}

function setEpisodeLoading(loading, elements) {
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

function showEpisodeError(elements, message) {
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

function showEpisodeEmpty(elements) {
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
  if (!elements.episodeList || !groupedEpisodes) {
    return;
  }

  const episodes = groupedEpisodes.groups.get(seasonKey) ?? [];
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
  selectedSeasonKey = seasonKey;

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

  if (seasonKey === selectedSeasonKey) {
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

    const isSelected = seasonKey === selectedSeasonKey;
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.classList.toggle("season-nav__button--selected", isSelected);

    button.addEventListener("click", (event) => {
      handleSeasonButtonClick(event, elements);
    });

    fragment.appendChild(button);
  });

  elements.seasonNav.appendChild(fragment);
}

function showEpisodeSuccess(elements, seasonKeys) {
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

  if (selectedSeasonKey !== null) {
    renderEpisodeListForSeason(elements, selectedSeasonKey);
  }
}

export async function loadEpisodes(showId) {
  if (isEpisodeLoadInProgress) {
    return;
  }

  const elements = getEpisodeElements();

  isEpisodeLoadInProgress = true;
  setEpisodeLoading(true, elements);

  try {
    const episodes = await getEpisodes(showId);

    if (episodes.length === 0) {
      groupedEpisodes = null;
      selectedSeasonKey = null;
      showEpisodeEmpty(elements);
      return;
    }

    groupedEpisodes = groupEpisodesBySeason(episodes);
    selectedSeasonKey = groupedEpisodes.seasonKeys[0] ?? null;
    showEpisodeSuccess(elements, groupedEpisodes.seasonKeys);
  } catch (error) {
    console.error("Cineverse episodes failed:", error);
    groupedEpisodes = null;
    selectedSeasonKey = null;
    showEpisodeError(elements, ERROR_MESSAGE);
  } finally {
    setEpisodeLoading(false, elements);
    isEpisodeLoadInProgress = false;
  }
}