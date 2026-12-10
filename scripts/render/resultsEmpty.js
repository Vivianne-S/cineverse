const COPY = {
  tv: {
    initialHeading: "Your next favorite awaits",
    initialText: "Search for a TV show to start exploring.",
    noResultsHeading: "No matching shows",
    noResultsText: "Try a different search term or check the spelling.",
  },
  movie: {
    initialHeading: "Your next favorite awaits",
    initialText: "Search for a movie to start exploring.",
    noResultsHeading: "No matching movies",
    noResultsText: "Try a different search term or check the spelling.",
  },
};

function getCopy(resultsKind) {
  return resultsKind === "movie" ? COPY.movie : COPY.tv;
}

export function updateResultsEmptyState(resultsEmpty, hasSearched, resultsKind = "tv") {
  const heading = resultsEmpty.querySelector(".results-empty__heading");
  const text = resultsEmpty.querySelector(".results-empty__text");
  const copy = getCopy(resultsKind);

  if (!heading || !text) {
    return;
  }

  resultsEmpty.classList.toggle("results-empty--no-results", hasSearched);

  if (hasSearched) {
    heading.textContent = copy.noResultsHeading;
    text.textContent = copy.noResultsText;
    return;
  }

  heading.textContent = copy.initialHeading;
  text.textContent = copy.initialText;
}