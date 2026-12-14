// Hämtar seriens avsnitt en gång och lämnar de grupperade säsongerna till avsnittsvyn.
import { getEpisodes } from "../api/tvmaze.js";
import { groupEpisodesBySeason } from "./episodeGrouping.js";
import {
  setEpisodeLoading,
  showEpisodeEmpty,
  showEpisodeError,
  showEpisodeSuccess,
} from "./episodeView.js";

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
      showEpisodeEmpty(elements);
      return;
    }

    showEpisodeSuccess(elements, groupEpisodesBySeason(episodes));
  } catch (error) {
    console.error("Cineverse episodes failed:", error);
    showEpisodeError(elements);
  } finally {
    setEpisodeLoading(false, elements);
    isEpisodeLoadInProgress = false;
  }
}
