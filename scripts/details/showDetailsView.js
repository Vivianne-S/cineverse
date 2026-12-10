import {
  FALLBACK_LANGUAGE,
  FALLBACK_PREMIERE,
  FALLBACK_STATUS,
  LOADING_STATUS_MESSAGE,
} from "./constants.js";
import { resolveSummaryText } from "./summaryText.js";
import { resolveMetaText, setTextContent } from "../dom.js";
import {
  FALLBACK_IMAGE,
  hasValidImageUrl,
  resolveGenresText,
  resolveRatingText,
  resolveTitle,
} from "../showDisplay.js";

export function setEpisodesSectionVisible(visible, elements) {
  if (elements.episodesSection) {
    elements.episodesSection.hidden = !visible;
  }
}

export function setShowLoading(loading, elements) {
  if (elements.loading) {
    elements.loading.hidden = !loading;
  }

  if (elements.loadingText) {
    elements.loadingText.textContent = loading ? LOADING_STATUS_MESSAGE : "";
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
}

function revealTextElement(element, text) {
  if (!element) {
    return;
  }
  element.textContent = text;
  element.hidden = false;
}

export function renderShowDetail(show, elements) {
  const title = resolveTitle(show.name);
  setTextContent(elements.showTitle, title);
  document.title = `Cineverse — ${title}`;

  if (hasValidImageUrl(show.image)) {
    if (elements.poster) {
      elements.poster.src = show.image.trim();
      elements.poster.alt = title;
      elements.poster.hidden = false;
    }
    if (elements.posterFallback) {
      elements.posterFallback.hidden = true;
    }
  } else {
    if (elements.poster) {
      elements.poster.removeAttribute("src");
      elements.poster.alt = "";
      elements.poster.hidden = true;
    }
    if (elements.posterFallback) {
      elements.posterFallback.textContent = FALLBACK_IMAGE;
      elements.posterFallback.hidden = false;
    }
  }

  revealTextElement(elements.genres, resolveGenresText(show.genres));

  if (elements.rating) {
    elements.rating.textContent = resolveRatingText(show.rating);
    elements.rating.classList.toggle(
      "show-details__rating--has-value",
      Number.isFinite(show.rating),
    );
    elements.rating.hidden = false;
  }

  revealTextElement(elements.summary, resolveSummaryText(show.summary));
  revealTextElement(
    elements.premiere,
    resolveMetaText(show.premiered, FALLBACK_PREMIERE),
  );
  revealTextElement(elements.status, resolveMetaText(show.status, FALLBACK_STATUS));
  revealTextElement(
    elements.language,
    resolveMetaText(show.language, FALLBACK_LANGUAGE),
  );

  if (elements.content) {
    elements.content.hidden = false;
  }
}