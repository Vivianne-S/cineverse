// Ritar katalogradernas kort, laddning och fel och uppdaterar knappen Load more.
import { createShowCard } from "../render/showCard.js";
import { createSkeletonCard } from "../render/skeletonCards.js";

export const BROWSE_BATCH_SIZE = 14;
export const BROWSE_SKELETON_COUNT = 6;
export const BROWSE_LOAD_MORE_LABEL = "Load more";
export const BROWSE_LOADING_MORE_LABEL = "Loading…";

export function dedupeMediaById(items) {
  const seen = new Set();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

export function clearBrowseTrack(track) {
  if (!track) {
    return;
  }

  track.replaceChildren();
  track.removeAttribute("data-loading");
}

export function renderBrowseSkeletonRow(
  track,
  skeletonCount = BROWSE_SKELETON_COUNT,
) {
  if (!track) {
    return;
  }

  clearBrowseTrack(track);
  track.dataset.loading = "true";

  for (let index = 0; index < skeletonCount; index += 1) {
    track.append(createSkeletonCard());
  }
}

export function renderBrowseCards(track, shows, cardOptions) {
  for (const show of shows) {
    const card = createShowCard(show, cardOptions);
    card.setAttribute("role", "listitem");
    track.append(card);
  }
}

export function setBrowseLoadMoreStatus(row, message) {
  if (!row.loadMoreStatus) {
    return;
  }

  row.loadMoreStatus.textContent = message;
  row.loadMoreStatus.hidden = message.length === 0;
}

export function renderBrowseTrackError(track, message) {
  if (!track) {
    return;
  }

  clearBrowseTrack(track);

  const error = document.createElement("p");
  error.className = "browse-row__empty browse-row__empty--error";
  error.setAttribute("role", "status");
  error.textContent = message;
  track.append(error);
}

export function setBrowseLoadMoreBusy(button, busy) {
  if (!button) {
    return;
  }

  button.disabled = busy;
  button.setAttribute("aria-busy", busy ? "true" : "false");
  button.textContent = busy ? BROWSE_LOADING_MORE_LABEL : BROWSE_LOAD_MORE_LABEL;
}
