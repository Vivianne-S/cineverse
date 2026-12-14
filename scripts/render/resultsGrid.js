// Ritar sökresultat från en array med hjälp av kortmodulen. Vid en tom lista visas relevant text.
import { createShowCard } from "./showCard.js";
import { removeSkeletonCards } from "./skeletonCards.js";

const COPY = {
  tv: {
    initialHeading: "Your next favorite awaits",
    initialText: "Enter a title to start exploring.",
    noResultsHeading: "No matching shows",
    noResultsText: "Try a different search term or check the spelling.",
  },
  movie: {
    initialHeading: "Your next favorite awaits",
    initialText: "Enter a title to start exploring.",
    noResultsHeading: "No matching movies",
    noResultsText: "Try a different search term or check the spelling.",
  },
};

function getCopy(resultsKind) {
  return resultsKind === "movie" ? COPY.movie : COPY.tv;
}

function updateResultsEmptyState(resultsEmpty, hasSearched, resultsKind = "tv") {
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

function removeResultCards(resultsGrid) {
  const cards = resultsGrid.querySelectorAll(".show-card:not(.show-card--skeleton)");
  cards.forEach((card) => {
    card.remove();
  });
}

export function clearResultsGrid(resultsGrid) {
  if (!resultsGrid) {
    return;
  }

  removeSkeletonCards(resultsGrid);
  removeResultCards(resultsGrid);
}

export function renderResults(shows, resultsGrid, resultsEmpty, options) {
  if (!resultsGrid || !resultsEmpty) {
    return;
  }

  const hasSearched = Boolean(options && options.hasSearched === true);
  const resultsKind =
    options && options.resultsKind === "movie" ? "movie" : "tv";

  clearResultsGrid(resultsGrid);

  if (!Array.isArray(shows) || shows.length === 0) {
    updateResultsEmptyState(resultsEmpty, hasSearched, resultsKind);
    resultsEmpty.hidden = false;
    return;
  }

  resultsEmpty.hidden = true;
  updateResultsEmptyState(resultsEmpty, false, resultsKind);

  const onCardStorageFailure =
    options && typeof options.onCardStorageFailure === "function"
      ? options.onCardStorageFailure
      : null;

  const searchQuery =
    options && typeof options.searchQuery === "string"
      ? options.searchQuery
      : null;

  shows.forEach((show) => {
    resultsGrid.append(
      createShowCard(show, {
        onStorageFailure: onCardStorageFailure,
        searchQuery,
      }),
    );
  });
}
