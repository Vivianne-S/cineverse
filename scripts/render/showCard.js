// Bygger kort för katalog och sökning. Länken bär titelns ID och kan även bära frågan som gav träffen.
import {
  buildShowDetailsHref,
  isValidShowId,
  markSearchRestorePending,
  saveSearchMediaMode,
  saveSelectedShowId,
} from "../storage.js";
import { isPositiveInteger } from "../validation.js";
import {
  FALLBACK_IMAGE,
  hasValidImageUrl,
  resolveGenresText,
  resolveRatingText,
  resolveTitle,
} from "../showDisplay.js";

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

  const titleText = resolveTitle(show.name);
  const isMovie = show.mediaType === "movie";

  const mediaType = isMovie ? "movie" : "tv";

  link.href = buildShowDetailsHref(show.id, options.searchQuery ?? "", mediaType);
  link.dataset.showId = String(show.id);
  link.dataset.mediaType = mediaType;

  link.setAttribute("aria-label", `View details for ${titleText}`);

  appendShowCardContent(link, show);

  link.addEventListener("click", (event) => {
    // Ctrl- och Cmd-klick kan följa länken direkt eftersom URL:en innehåller titelns ID.
    if (isModifiedCardNavigation(event)) {
      saveSelectedShowId(show.id, mediaType);
      saveSearchMediaMode(isMovie ? "movies" : "tv");
      return;
    }

    const result = saveSelectedShowId(show.id, mediaType);
    if (!result.ok) {
      event.preventDefault();
      if (onStorageFailure) {
        onStorageFailure(
          result.error ?? "Show selection could not be saved.",
        );
      }
      return;
    }

    saveSearchMediaMode(isMovie ? "movies" : "tv");
    markSearchRestorePending();
  });

  return link;
}