import {
  API_ERROR_DESCRIPTION,
  CARD_NAVIGATION_ERROR_ID,
  MOVIE_API_ERROR_DESCRIPTION,
  VALIDATION_ERROR_ID,
} from "./searchConstants.js";
import { getMediaMode } from "./mediaMode.js";

function readErrorElements(context) {
  if (context?.errorBoxId) {
    return {
      errorBox: document.getElementById(context.errorBoxId),
      errorText: document.getElementById(context.errorTextId),
      errorQuery: document.getElementById(context.errorQueryId),
      retryButton: context.retryButton ?? null,
      description: MOVIE_API_ERROR_DESCRIPTION,
    };
  }

  return {
    errorBox: document.getElementById("error-message"),
    errorText: document.getElementById("error-message-text"),
    errorQuery: document.getElementById("error-message-query"),
    retryButton: document.getElementById("error-retry-button"),
    description: API_ERROR_DESCRIPTION,
  };
}

export function showValidationError(searchInput, message) {
  const validationBox = document.getElementById(VALIDATION_ERROR_ID);
  const validationText = validationBox?.querySelector(".search-form__validation-text");
  const searchBar = searchInput.closest(".search-form__bar");

  if (!validationBox || !validationText || !searchBar) {
    return;
  }

  validationText.textContent = message;
  validationBox.hidden = false;
  searchBar.classList.add("search-form__bar--invalid");
  searchInput.setAttribute("aria-invalid", "true");
  searchInput.setAttribute("aria-describedby", VALIDATION_ERROR_ID);
}

export function hideValidationError(searchInput) {
  const validationBox = document.getElementById(VALIDATION_ERROR_ID);
  const validationText = validationBox?.querySelector(".search-form__validation-text");
  const searchBar = searchInput.closest(".search-form__bar");

  if (!validationBox || !validationText || !searchBar) {
    return;
  }

  validationText.textContent = "";
  validationBox.hidden = true;
  searchBar.classList.remove("search-form__bar--invalid");
  searchInput.removeAttribute("aria-invalid");
  searchInput.removeAttribute("aria-describedby");
}

export function showSearchApiError(failedQuery, resultsEmpty, context = null) {
  const { errorBox, errorText, errorQuery, retryButton, description } =
    readErrorElements(context);

  if (!errorBox || !errorText || !errorQuery) {
    return;
  }

  errorText.textContent = description;
  errorQuery.textContent = failedQuery;
  if (retryButton) {
    retryButton.disabled = false;
  }
  errorBox.hidden = false;

  if (resultsEmpty) {
    resultsEmpty.hidden = true;
  }
}

function resolveCardNavigationErrorBox() {
  const movieBox = document.getElementById("movies-card-navigation-error");
  if (getMediaMode() === "movies" && movieBox) {
    return movieBox;
  }

  return document.getElementById(CARD_NAVIGATION_ERROR_ID);
}

export function showCardNavigationError(message) {
  const errorBox = resolveCardNavigationErrorBox();
  const errorText = errorBox?.querySelector(".card-navigation-error__text");

  if (!errorBox || !errorText) {
    return;
  }

  errorText.textContent = message;
  errorBox.hidden = false;
}

export function hideCardNavigationError() {
  [CARD_NAVIGATION_ERROR_ID, "movies-card-navigation-error"].forEach((id) => {
    const errorBox = document.getElementById(id);
    const errorText = errorBox?.querySelector(".card-navigation-error__text");

    if (!errorBox || !errorText) {
      return;
    }

    errorText.textContent = "";
    errorBox.hidden = true;
  });
}

function hideSearchApiErrorPanel(context = null) {
  const { errorBox, errorText, errorQuery, retryButton } = readErrorElements(context);

  if (!errorBox || !errorText || !errorQuery) {
    return;
  }

  errorText.textContent = "";
  errorQuery.textContent = "";
  if (retryButton) {
    retryButton.disabled = false;
  }
  errorBox.hidden = true;
}

export function hideSearchApiError() {
  hideSearchApiErrorPanel();
  hideSearchApiErrorPanel({
    errorBoxId: "movies-error-message",
    errorTextId: "movies-error-message-text",
    errorQueryId: "movies-error-message-query",
    retryButton: document.getElementById("movies-error-retry-button"),
  });
}

export function isSearchApiErrorVisible() {
  const tvError = document.getElementById("error-message");
  const movieError = document.getElementById("movies-error-message");
  return Boolean(
    (tvError && !tvError.hidden) || (movieError && !movieError.hidden),
  );
}