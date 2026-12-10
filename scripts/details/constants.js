const TV_ERROR_MESSAGES = {
  "invalid-url":
    "This TV show link is invalid. Use search to open a show from the results.",
  missing:
    "No TV show was selected. Search for a show and open it from the results.",
};

const MOVIE_ERROR_MESSAGES = {
  "invalid-url":
    "This movie link is invalid. Use search to open a movie from the results.",
  missing:
    "No movie was selected. Search for a movie and open it from the results.",
};

export function getPageErrorMessages(mediaType) {
  return mediaType === "movie" ? MOVIE_ERROR_MESSAGES : TV_ERROR_MESSAGES;
}

export const ERROR_MESSAGES = TV_ERROR_MESSAGES;

export function getShowApiErrorMessage(mediaType) {
  return mediaType === "movie"
    ? "We could not load this movie right now. Please check your connection and try again."
    : "We could not load this TV show right now. Please check your connection and try again.";
}

export const SHOW_API_ERROR_MESSAGE =
  "We could not load this TV show right now. Please check your connection and try again.";

export function getLoadingStatusMessage(mediaType) {
  return mediaType === "movie"
    ? "Loading movie details…"
    : "Loading TV show details…";
}

export const LOADING_STATUS_MESSAGE = "Loading TV show details…";

export const FALLBACK_SUMMARY = "No summary";
export const FALLBACK_PREMIERE = "No premiere date";
export const FALLBACK_STATUS = "No status";
export const FALLBACK_LANGUAGE = "No language";