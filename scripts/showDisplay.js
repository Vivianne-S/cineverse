export const FALLBACK_IMAGE = "Ingen bild";
export const FALLBACK_GENRE = "Ingen genre";
export const FALLBACK_RATING = "Inget betyg";
export const FALLBACK_TITLE = "Unknown title";

export function hasValidImageUrl(image) {
  return typeof image === "string" && image.trim().length > 0;
}

export function resolveTitle(name) {
  if (typeof name === "string" && name.trim().length > 0) {
    return name.trim();
  }
  return FALLBACK_TITLE;
}

export function resolveGenresText(genres) {
  if (!Array.isArray(genres) || genres.length === 0) {
    return FALLBACK_GENRE;
  }
  return genres.join(", ");
}

export function resolveRatingText(rating) {
  if (Number.isFinite(rating)) {
    return String(rating);
  }
  return FALLBACK_RATING;
}