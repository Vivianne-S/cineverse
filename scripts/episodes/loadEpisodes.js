import { getEpisodes } from "../api/tvmaze.js";
import { getEpisodeElements } from "./episodeContext.js";
import { groupEpisodesBySeason } from "./episodeGrouping.js";
import { episodeState } from "./episodeState.js";
import {
  setEpisodeLoading,
  showEpisodeEmpty,
  showEpisodeError,
  showEpisodeSuccess,
} from "./episodeView.js";

export async function loadEpisodes(showId) {
  if (episodeState.isEpisodeLoadInProgress) {
    return;
  }

  const elements = getEpisodeElements();

  episodeState.isEpisodeLoadInProgress = true;
  setEpisodeLoading(true, elements);

  try {
    const episodes = await getEpisodes(showId);

    if (episodes.length === 0) {
      episodeState.groupedEpisodes = null;
      episodeState.selectedSeasonKey = null;
      showEpisodeEmpty(elements);
      return;
    }

    episodeState.groupedEpisodes = groupEpisodesBySeason(episodes);
    episodeState.selectedSeasonKey = episodeState.groupedEpisodes.seasonKeys[0] ?? null;
    showEpisodeSuccess(elements, episodeState.groupedEpisodes.seasonKeys);
  } catch (error) {
    console.error("Cineverse episodes failed:", error);
    episodeState.groupedEpisodes = null;
    episodeState.selectedSeasonKey = null;
    showEpisodeError(elements);
  } finally {
    setEpisodeLoading(false, elements);
    episodeState.isEpisodeLoadInProgress = false;
  }
}