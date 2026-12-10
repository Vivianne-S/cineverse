export const VALIDATION_ERROR_ID = "search-validation-error";
export const CARD_NAVIGATION_ERROR_ID = "card-navigation-error";
export const EMPTY_SEARCH_MESSAGE = "Please enter a search term.";
export const SEARCH_BUTTON_LABEL = "Search";
export const SEARCHING_BUTTON_LABEL = "Searching...";
export const LOADING_STATUS_MESSAGE = "Searching for TV shows…";
export const MOVIE_LOADING_STATUS_MESSAGE = "Searching for movies…";
export const MOVIE_API_ERROR_DESCRIPTION =
  "We could not load movies from TMDB. Check your connection and scripts/config.js.";
export const SEARCH_SKELETON_COUNT = 6;
export const API_ERROR_DESCRIPTION =
  "We could not load TV shows right now. Please check your connection and try again.";

/** Used only if TV genre sampling fails. */
export const FALLBACK_TV_GENRE_OPTIONS = [
  "Action",
  "Adventure",
  "Animation",
  "Children",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Science-Fiction",
  "Thriller",
  "War",
  "Western",
];

/** Used only if movie genre sampling fails — no TV-only labels (e.g. Travel). */
export const FALLBACK_MOVIE_GENRE_OPTIONS = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
];