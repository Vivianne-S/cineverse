const EMPTY_INITIAL_HEADING = "Your next favorite awaits";
const EMPTY_INITIAL_TEXT = "Search for a movie or TV show to start exploring.";
const EMPTY_NO_RESULTS_HEADING = "No matching shows";
const EMPTY_NO_RESULTS_TEXT = "Try a different search term or check the spelling.";

export function updateResultsEmptyState(resultsEmpty, hasSearched) {
  const heading = resultsEmpty.querySelector(".results-empty__heading");
  const text = resultsEmpty.querySelector(".results-empty__text");

  if (!heading || !text) {
    return;
  }

  resultsEmpty.classList.toggle("results-empty--no-results", hasSearched);

  if (hasSearched) {
    heading.textContent = EMPTY_NO_RESULTS_HEADING;
    text.textContent = EMPTY_NO_RESULTS_TEXT;
    return;
  }

  heading.textContent = EMPTY_INITIAL_HEADING;
  text.textContent = EMPTY_INITIAL_TEXT;
}