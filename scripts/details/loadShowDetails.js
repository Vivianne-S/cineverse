import { getShowById } from "../api/tvmaze.js";
import { loadEpisodes } from "../episodes.js";
import { SHOW_API_ERROR_MESSAGE } from "./constants.js";
import { renderShowDetail } from "./render.js";
import {
  setEpisodesSectionVisible,
  setShowLoading,
  showShowApiError,
} from "./showDetailsView.js";

let isShowLoadInProgress = false;

export async function loadShowDetails(showId, elements) {
  if (isShowLoadInProgress) {
    return;
  }

  isShowLoadInProgress = true;
  setShowLoading(true, elements);

  try {
    const show = await getShowById(showId);
    renderShowDetail(show, elements);
    setEpisodesSectionVisible(true, elements);
    void loadEpisodes(showId);
  } catch (error) {
    console.error("Cineverse show details failed:", error);
    showShowApiError(elements, SHOW_API_ERROR_MESSAGE);
  } finally {
    setShowLoading(false, elements);
    isShowLoadInProgress = false;
  }
}