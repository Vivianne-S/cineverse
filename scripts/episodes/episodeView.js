import {
  EMPTY_MESSAGE,
  ERROR_MESSAGE,
  LOADING_MESSAGE,
} from "./constants.js";
import { renderEpisodesForSelectedSeason } from "./render.js";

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
