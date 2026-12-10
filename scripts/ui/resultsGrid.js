import { updateResultsEmptyState } from "./resultsEmpty.js";
import { createShowCard } from "./showCard.js";
import { removeSkeletonCards } from "./skeletonCards.js";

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

  removeSkeletonCards(resultsGrid);
  removeResultCards(resultsGrid);

  if (!Array.isArray(shows) || shows.length === 0) {
    updateResultsEmptyState(resultsEmpty, hasSearched);
    resultsEmpty.hidden = false;
    return;
  }

  resultsEmpty.hidden = true;
  updateResultsEmptyState(resultsEmpty, false);

  const onCardStorageFailure =
    options && typeof options.onCardStorageFailure === "function"
      ? options.onCardStorageFailure
      : null;

  const discoverSearchQuery =
    options && typeof options.discoverSearchQuery === "string"
      ? options.discoverSearchQuery
      : null;

  shows.forEach((show) => {
    resultsGrid.append(
      createShowCard(show, {
        onStorageFailure: onCardStorageFailure,
        discoverSearchQuery,
      }),
    );
  });
}