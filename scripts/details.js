import { getShowById } from "./api/tvmaze.js";
import { loadEpisodes } from "./episodes.js";
import {
  clearDiscoverRestorePending,
  clearDiscoverSearchQuery,
  markDiscoverRestorePending,
  readDiscoverSearchQueryParam,
  resolveDetailsShowId,
  saveDiscoverSearchQuery,
} from "./storage.js";

const ERROR_MESSAGES = {
  "invalid-url":
    "This TV show link is invalid. Use Discover to open a show from the search results.",
  missing:
    "No TV show was selected. Search on Discover and choose a show to view details.",
};

const SHOW_API_ERROR_MESSAGE =
  "We could not load this TV show right now. Please check your connection and try again.";

const LOADING_STATUS_MESSAGE = "Loading TV show details…";

const FALLBACK_IMAGE = "Ingen bild";
const FALLBACK_GENRE = "Ingen genre";
const FALLBACK_RATING = "Inget betyg";
const FALLBACK_TITLE = "Unknown title";
const FALLBACK_SUMMARY = "Ingen sammanfattning";
const FALLBACK_PREMIERE = "Inget premieredatum";
const FALLBACK_STATUS = "Ingen status";
const FALLBACK_LANGUAGE = "Inget språk";

let isShowLoadInProgress = false;

function setTextContent(element, message) {
  if (!element) {
    return;
  }
  element.textContent = message;
}

function hasValidImageUrl(image) {
  return typeof image === "string" && image.trim().length > 0;
}

function resolveTitle(name) {
  if (typeof name === "string" && name.trim().length > 0) {
    return name.trim();
  }
  return FALLBACK_TITLE;
}

function resolveGenresText(genres) {
  if (!Array.isArray(genres) || genres.length === 0) {
    return FALLBACK_GENRE;
  }
  return genres.join(", ");
}

function resolveRatingText(rating) {
  if (Number.isFinite(rating)) {
    return String(rating);
  }
  return FALLBACK_RATING;
}

function resolveMetaText(value, fallback) {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

function htmlSummaryToPlainText(html) {
  if (typeof html !== "string" || html.trim().length === 0) {
    return null;
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  const paragraphs = doc.body.querySelectorAll("p");

  if (paragraphs.length > 0) {
    const parts = [];
    paragraphs.forEach((paragraph) => {
      const text = paragraph.textContent.trim();
      if (text.length > 0) {
        parts.push(text);
      }
    });

    if (parts.length > 0) {
      return parts.join("\n\n");
    }
  }

  const fallbackText = doc.body.textContent.trim();
  if (fallbackText.length === 0) {
    return null;
  }

  return fallbackText;
}

function resolveSummaryText(summaryHtml) {
  const plain = htmlSummaryToPlainText(summaryHtml);
  if (plain === null) {
    return FALLBACK_SUMMARY;
  }
  return plain;
}

function getShowDetailsElements() {
  return {
    pageError: document.getElementById("details-page-error"),
    pageErrorText: document.getElementById("details-page-error-text"),
    showDetails: document.getElementById("show-details"),
    showTitle: document.getElementById("show-title"),
    loading: document.getElementById("show-details-loading"),
    loadingText: document.getElementById("show-details-loading-text"),
    showError: document.getElementById("show-details-error"),
    showErrorText: document.getElementById("show-details-error-text"),
    panel: document.getElementById("show-details-panel"),
    content: document.getElementById("show-details-content"),
    poster: document.getElementById("show-poster"),
    posterFallback: document.getElementById("show-poster-fallback"),
    genres: document.getElementById("show-genres"),
    rating: document.getElementById("show-rating"),
    summary: document.getElementById("show-summary"),
    premiere: document.getElementById("show-premiere"),
    status: document.getElementById("show-status"),
    language: document.getElementById("show-language"),
    episodesSection: document.getElementById("episodes-section"),
  };
}

function setEpisodesSectionVisible(visible, elements) {
  if (elements.episodesSection) {
    elements.episodesSection.hidden = !visible;
  }
}

function setShowLoading(loading, elements) {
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

function showShowApiError(elements, message) {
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

function renderShowDetail(show, elements) {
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

async function loadShowDetails(showId, elements) {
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

function initBackNavigation() {
  const backLink = document.getElementById("details-back-link");
  if (!backLink) {
    return;
  }

  backLink.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);

    if (!params.has("query")) {
      markDiscoverRestorePending();
      return;
    }

    const queryFromUrl = readDiscoverSearchQueryParam(params);
    if (queryFromUrl === null) {
      clearDiscoverSearchQuery();
      clearDiscoverRestorePending();
      return;
    }

    const saved = saveDiscoverSearchQuery(queryFromUrl);
    if (!saved.ok) {
      clearDiscoverRestorePending();
      return;
    }

    markDiscoverRestorePending();
  });
}

function initDetailsPage() {
  const elements = getShowDetailsElements();

  initBackNavigation();

  const resolved = resolveDetailsShowId();

  if (!resolved.ok) {
    setTextContent(
      elements.pageErrorText,
      ERROR_MESSAGES[resolved.error] ?? ERROR_MESSAGES.missing,
    );
    if (elements.pageError) {
      elements.pageError.hidden = false;
    }
    if (elements.showDetails) {
      elements.showDetails.hidden = true;
    }
    return;
  }

  if (elements.pageError) {
    elements.pageError.hidden = true;
  }
  if (elements.showDetails) {
    elements.showDetails.hidden = false;
  }

  void loadShowDetails(resolved.id, elements);
}

initDetailsPage();