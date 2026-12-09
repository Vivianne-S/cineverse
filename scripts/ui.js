const FALLBACK_IMAGE = "Ingen bild";
const FALLBACK_GENRE = "Ingen genre";
const FALLBACK_RATING = "Inget betyg";
const FALLBACK_TITLE = "Unknown title";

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

export function createShowCard(show) {
  if (!show || typeof show !== "object" || Array.isArray(show)) {
    throw new Error("Show must be a valid object");
  }

  const card = document.createElement("article");
  card.classList.add("show-card");

  if (isPositiveInteger(show.id)) {
    card.dataset.showId = String(show.id);
  }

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
  card.append(media, body);

  return card;
}