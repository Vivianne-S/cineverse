// Visar återkoppling vid tom sökning, API-fel och problem med att spara ett titelval.
import {
  API_ERROR_DESCRIPTION,
  CARD_NAVIGATION_ERROR_ID,
  MOVIE_API_ERROR_DESCRIPTION,
  VALIDATION_ERROR_ID,
} from "./searchConstants.js";
import { getMediaMode } from "./mediaMode.js";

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

export function showSearchApiError(failedQuery, resultsEmpty) {
  const errorBox = document.getElementById("error-message");
  const errorText = document.getElementById("error-message-text");
  const errorQuery = document.getElementById("error-message-query");

  if (!errorBox || !errorText || !errorQuery) {
    return;
  }

  errorText.textContent = getMediaMode() === "movies"
    ? MOVIE_API_ERROR_DESCRIPTION
    : API_ERROR_DESCRIPTION;
  errorQuery.textContent = failedQuery;
  errorBox.hidden = false;

  if (resultsEmpty) {
    resultsEmpty.hidden = true;
  }
}

export function showCardNavigationError(message) {
  const errorBox = document.getElementById(CARD_NAVIGATION_ERROR_ID);
  const errorText = errorBox?.querySelector(".card-navigation-error__text");

  if (!errorBox || !errorText) {
    return;
  }

  errorText.textContent = message;
  errorBox.hidden = false;
}

export function hideCardNavigationError() {
  const box = document.getElementById(CARD_NAVIGATION_ERROR_ID);
  if (box) {
    box.hidden = true;
  }
}

export function hideSearchApiError() {
  const box = document.getElementById("error-message");
  if (box) {
    box.hidden = true;
  }
}

export function isSearchApiErrorVisible() {
  const box = document.getElementById("error-message");
  return Boolean(box && !box.hidden);
}
