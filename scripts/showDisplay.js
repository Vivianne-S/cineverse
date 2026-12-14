// Delar regler för titlar, genrer, bilder och betyg mellan kort och detaljsida. Betyget 0 behandlas som giltigt.
export const FALLBACK_IMAGE = "No image";
export const FALLBACK_GENRE = "No genre";
export const FALLBACK_RATING = "No rating";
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