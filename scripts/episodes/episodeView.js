// Växlar mellan laddning, fel, tom lista och avsnitt för den aktuella serien.
import { renderEpisodesForSelectedSeason } from "./render.js";

const LOADING_MESSAGE = "Loading episodes…";
const ERROR_MESSAGE =
  "We could not load episodes right now. Please check your connection and try again.";
const EMPTY_MESSAGE = "No episodes are listed for this show.";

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

function clearEpisodeList(elements) {
  if (elements.seasonNav) {
    elements.seasonNav.hidden = true;
    elements.seasonNav.replaceChildren();
  }
  if (elements.episodeList) {
    elements.episodeList.replaceChildren();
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
  clearEpisodeList(elements);
}

export function showEpisodeEmpty(elements) {
  if (elements.empty) {
    elements.empty.textContent = EMPTY_MESSAGE;
    elements.empty.hidden = false;
  }
  if (elements.error) {
    elements.error.hidden = true;
  }
  clearEpisodeList(elements);
}

export function showEpisodeSuccess(elements, groupedEpisodes) {
  if (elements.error) {
    elements.error.hidden = true;
  }
  if (elements.empty) {
    elements.empty.hidden = true;
  }
  if (elements.content) {
    elements.content.hidden = false;
  }

  renderEpisodesForSelectedSeason(elements, groupedEpisodes);
}
