import { searchShows } from "./api/tvmaze.js";

let searchResults = [];
let isSearchInProgress = false;

function showSearchError(message) {
  const errorBox = document.getElementById("error-message");
  const errorText = errorBox?.querySelector("p");
  if (!errorBox || !errorText) {
    return;
  }
  errorText.textContent = message;
  errorBox.hidden = false;
}

function hideSearchError() {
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

  hideSearchError();
  searchResults = [];
  removeDynamicResultCards(resultsGrid);

  const query = searchInput.value.trim();
  if (query.length === 0) {
    showSearchError("Please enter a search term.");
    return;
  }

  isSearchInProgress = true;
  submitButton.disabled = true;

  try {
    const results = await searchShows(query);
    searchResults = results;
  } catch (error) {
    console.error("Cineverse search failed:", error);
    showSearchError(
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
}

init();