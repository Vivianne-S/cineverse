// Visar laddning och fel för själva titeln. Avsnittsdelen har egna tillstånd.
import { getLoadingStatusMessage } from "./constants.js";

export function setEpisodesSectionVisible(visible, elements) {
  if (elements.episodesSection) {
    elements.episodesSection.hidden = !visible;
  }
}

export function setShowLoading(loading, elements, mediaType = "tv") {
  if (elements.loading) {
    elements.loading.hidden = !loading;
  }

  if (elements.loadingText) {
    elements.loadingText.textContent = loading
      ? getLoadingStatusMessage(mediaType)
      : "";
  }

  if (elements.panel) {
    elements.panel.setAttribute("aria-busy", loading ? "true" : "false");
  }

  if (loading) {
    if (elements.showError) {
      elements.showError.hidden = true;
    }

    if (elements.showErrorText) {
      elements.showErrorText.textContent = "";
    }

    if (elements.content) {
      elements.content.hidden = true;
    }

    if (elements.heroBody) {
      elements.heroBody.hidden = true;
    }

    if (elements.watchlistButton) {
      elements.watchlistButton.disabled = true;
      elements.watchlistButton.setAttribute("aria-disabled", "true");
    }
  }
}

export function showShowApiError(elements, message) {
  if (elements.showErrorText) {
    elements.showErrorText.textContent = message;
  }
  if (elements.showError) {
    elements.showError.hidden = false;
  }
  if (elements.content) {
    elements.content.hidden = true;
  }
  if (elements.heroBody) {
    elements.heroBody.hidden = true;
  }
}