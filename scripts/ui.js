import {
  buildShowDetailsHref,
  isValidShowId,
  markDiscoverRestorePending,
  saveSelectedShowId,
} from "./storage.js";

const FALLBACK_IMAGE = "Ingen bild";
const FALLBACK_GENRE = "Ingen genre";
const FALLBACK_RATING = "Inget betyg";
const FALLBACK_TITLE = "Unknown title";

const EMPTY_INITIAL_HEADING = "Your next favorite awaits";
const EMPTY_INITIAL_TEXT = "Search for a movie or TV show to start exploring.";
const EMPTY_NO_RESULTS_HEADING = "No matching shows";
const EMPTY_NO_RESULTS_TEXT = "Try a different search term or check the spelling.";

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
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

const DEFAULT_SKELETON_COUNT = 6;

function removeResultCards(resultsGrid) {
  const cards = resultsGrid.querySelectorAll(".show-card:not(.show-card--skeleton)");
  cards.forEach((card) => {
    card.remove();
  });
}

export function clearResultsGrid(resultsGrid) {
  if (!resultsGrid) {
    return;
  }

  removeSkeletonCards(resultsGrid);
  removeResultCards(resultsGrid);
}

export function removeSkeletonCards(resultsGrid) {
  if (!resultsGrid) {
    return;
  }

  const skeletons = resultsGrid.querySelectorAll(".show-card--skeleton");
  skeletons.forEach((card) => {
    card.remove();
  });
}

export function createSkeletonCard() {
  const card = document.createElement("article");
  card.classList.add("show-card", "show-card--skeleton");
  card.setAttribute("aria-hidden", "true");

  const media = document.createElement("div");
  media.classList.add("show-card__media");

  const poster = document.createElement("div");
  poster.classList.add("show-card__skeleton-poster");
  media.append(poster);

  const body = document.createElement("div");
  body.classList.add("show-card__body");

  const titleLine = document.createElement("div");
  titleLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--title",
  );

  const genreLine = document.createElement("div");
  genreLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--genre",
  );

  const ratingLine = document.createElement("div");
  ratingLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--rating",
  );

  body.append(titleLine, genreLine, ratingLine);
  card.append(media, body);

  return card;
}

export function renderSkeletonResults(resultsGrid, count) {
  if (!resultsGrid) {
    return;
  }

  removeSkeletonCards(resultsGrid);

  const skeletonCount =
    Number.isInteger(count) && count > 0 ? count : DEFAULT_SKELETON_COUNT;

  for (let i = 0; i < skeletonCount; i += 1) {
    resultsGrid.append(createSkeletonCard());
  }
}

function updateResultsEmptyState(resultsEmpty, hasSearched) {
  const heading = resultsEmpty.querySelector(".results-empty__heading");
  const text = resultsEmpty.querySelector(".results-empty__text");

  if (!heading || !text) {
    return;
  }

  resultsEmpty.classList.toggle("results-empty--no-results", hasSearched);

  if (hasSearched) {
    heading.textContent = EMPTY_NO_RESULTS_HEADING;
    text.textContent = EMPTY_NO_RESULTS_TEXT;
    return;
  }

  heading.textContent = EMPTY_INITIAL_HEADING;
  text.textContent = EMPTY_INITIAL_TEXT;
}

export function renderResults(shows, resultsGrid, resultsEmpty, options) {
  if (!resultsGrid || !resultsEmpty) {
    return;
  }

  const hasSearched = Boolean(options && options.hasSearched === true);

  removeSkeletonCards(resultsGrid);
  removeResultCards(resultsGrid);

  if (!Array.isArray(shows) || shows.length === 0) {
    updateResultsEmptyState(resultsEmpty, hasSearched);
    resultsEmpty.hidden = false;
    return;
  }

  resultsEmpty.hidden = true;
  updateResultsEmptyState(resultsEmpty, false);

  const onCardStorageFailure =
    options && typeof options.onCardStorageFailure === "function"
      ? options.onCardStorageFailure
      : null;

  const discoverSearchQuery =
    options && typeof options.discoverSearchQuery === "string"
      ? options.discoverSearchQuery
      : null;

  shows.forEach((show) => {
    resultsGrid.append(
      createShowCard(show, {
        onStorageFailure: onCardStorageFailure,
        discoverSearchQuery,
      }),
    );
  });
}

function isModifiedCardNavigation(event) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function appendShowCardContent(cardRoot, show) {
  const media = document.createElement("div");
  media.classList.add("show-card__media");

  if (hasValidImageUrl(show.image)) {
    const poster = document.createElement("img");
    poster.classList.add("show-card__poster");
    poster.src = show.image.trim();
    poster.alt = resolveTitle(show.name);
    poster.loading = "lazy";
    media.append(poster);
  } else {
    const placeholder = document.createElement("div");
    placeholder.classList.add("show-card__poster", "show-card__poster--missing");
    placeholder.textContent = FALLBACK_IMAGE;
    media.append(placeholder);
  }

  const body = document.createElement("div");
  body.classList.add("show-card__body");

  const title = document.createElement("h3");
  title.classList.add("show-card__title");
  title.textContent = resolveTitle(show.name);

  const genres = document.createElement("p");
  genres.classList.add("show-card__genres");
  genres.textContent = resolveGenresText(show.genres);

  const rating = document.createElement("p");
  rating.classList.add("show-card__rating");
  if (Number.isFinite(show.rating)) {
    rating.classList.add("show-card__rating--has-value");
  }
  rating.textContent = resolveRatingText(show.rating);

  body.append(title, genres, rating);
  cardRoot.append(media, body);
}

export function createShowCard(show, options = {}) {
  if (!show || typeof show !== "object" || Array.isArray(show)) {
    throw new Error("Show must be a valid object");
  }

  const onStorageFailure =
    typeof options.onStorageFailure === "function" ? options.onStorageFailure : null;

  if (!isValidShowId(show.id)) {
    const card = document.createElement("article");
    card.classList.add("show-card", "show-card--unavailable");

    if (isPositiveInteger(show.id)) {
      card.dataset.showId = String(show.id);
    }

    appendShowCardContent(card, show);
    return card;
  }

  const link = document.createElement("a");
  link.classList.add("show-card", "show-card--link");
  link.href = buildShowDetailsHref(show.id, options.discoverSearchQuery ?? "");
  link.dataset.showId = String(show.id);

  const titleText = resolveTitle(show.name);
  link.setAttribute("aria-label", `View details for ${titleText}`);

  appendShowCardContent(link, show);

  link.addEventListener("click", (event) => {
    if (isModifiedCardNavigation(event)) {
      saveSelectedShowId(show.id);
      return;
    }

    const result = saveSelectedShowId(show.id);
    if (!result.ok) {
      event.preventDefault();
      if (onStorageFailure) {
        onStorageFailure(
          result.error ?? "Show selection could not be saved.",
        );
      }
      return;
    }

    markDiscoverRestorePending();
  });

  return link;
}
