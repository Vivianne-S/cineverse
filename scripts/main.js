import { searchShows } from "./api/tvmaze.js";

const VALIDATION_ERROR_ID = "search-validation-error";
const EMPTY_SEARCH_MESSAGE = "Please enter a search term.";

let searchResults = [];
let isSearchInProgress = false;

function showValidationError(searchInput, message) {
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

function hideValidationError(searchInput) {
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

function showApiError(message) {
  const errorBox = document.getElementById("error-message");
  const errorText = errorBox?.querySelector("p");
  if (!errorBox || !errorText) {
    return;
  }
  errorText.textContent = message;
  errorBox.hidden = false;
}

function hideApiError() {
  const errorBox = document.getElementById("error-message");
  const errorText = errorBox?.querySelector("p");
  if (!errorBox || !errorText) {
    return;
  }
  errorText.textContent = "";
  errorBox.hidden = true;
}

function removeDynamicResultCards(resultsGrid) {
  const cards = resultsGrid.querySelectorAll(".show-card");
  cards.forEach((card) => {
    card.remove();
  });
}

async function handleSearchSubmit(event) {
  event.preventDefault();

  if (isSearchInProgress) {
    return;
  }

  const searchForm = event.currentTarget;
  const searchInput = document.getElementById("search-query");
  const submitButton = searchForm.querySelector(".search-form__submit");
  const resultsGrid = document.getElementById("results-grid");

  if (!searchInput || !submitButton || !resultsGrid) {
    console.error("Cineverse: search UI elements are missing.");
    return;
  }

  hideValidationError(searchInput);
  hideApiError();
  searchResults = [];
  removeDynamicResultCards(resultsGrid);

  const query = searchInput.value.trim();
  if (query.length === 0) {
    showValidationError(searchInput, EMPTY_SEARCH_MESSAGE);
    return;
  }

  isSearchInProgress = true;
  submitButton.disabled = true;

  try {
    const results = await searchShows(query);
    searchResults = results;
  } catch (error) {
    console.error("Cineverse search failed:", error);
    showApiError(
      "We could not load TV shows right now. Please check your connection and try again.",
    );
  } finally {
    submitButton.disabled = false;
    isSearchInProgress = false;
  }
}

function init() {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-query");

  if (!searchForm || !searchInput) {
    console.error("Cineverse: search form elements are missing.");
    return;
  }

  searchForm.addEventListener("submit", handleSearchSubmit);
  searchInput.addEventListener("input", () => {
    hideValidationError(searchInput);
  });
}

init();