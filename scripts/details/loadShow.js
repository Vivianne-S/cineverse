// Hämtar metadata från rätt API. För en serie startar den separata avsnittshämtningen när metadata visas.
import { getMovieById } from "../api/tmdb.js";
import { getShowById } from "../api/tvmaze.js";
import { loadEpisodes } from "../episodes/loadEpisodes.js";
import {
  initDetailsWatchlistButton,
  updateDetailsWatchlistButton,
} from "../watchlist.js";
import { getShowApiErrorMessage } from "./constants.js";
import { renderShowDetail } from "./renderShow.js";
import {
  setEpisodesSectionVisible,
  setShowLoading,
  showShowApiError,
} from "./loadingAndErrors.js";

let isShowLoadInProgress = false;

export async function loadShowDetails(showId, mediaType, elements) {
  if (isShowLoadInProgress) {
    return;
  }

  const isMovie = mediaType === "movie";

  isShowLoadInProgress = true;
  setShowLoading(true, elements, mediaType);

  try {
    const show = isMovie ? await getMovieById(showId) : await getShowById(showId);
    renderShowDetail(show, elements);
    initDetailsWatchlistButton(elements.watchlistButton);
    updateDetailsWatchlistButton(show, elements.watchlistButton);
    setEpisodesSectionVisible(!isMovie, elements);
    if (!isMovie) {
      void loadEpisodes(showId);
    }
  } catch (error) {
    console.error("Cineverse show details failed:", error);
    showShowApiError(elements, getShowApiErrorMessage(mediaType));
  } finally {
    setShowLoading(false, elements, mediaType);
    isShowLoadInProgress = false;
  }
}
