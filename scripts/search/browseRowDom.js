import { createShowCard } from "../render/showCard.js";
import { createSkeletonCard } from "../render/skeletonCards.js";

export const BROWSE_BATCH_SIZE = 12;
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

function getTrackCardIds(track) {
  const ids = new Set();

  track.querySelectorAll(".show-card[data-show-id]").forEach((card) => {
    const id = Number.parseInt(card.dataset.showId ?? "", 10);

    if (Number.isInteger(id)) {
      ids.add(id);
    }
  });

  return ids;
}

export function appendShowCardsToBrowseTrack(track, shows, cardOptions = {}) {
  if (!track) {
    return 0;
  }

  const shownIds = getTrackCardIds(track);
  let appended = 0;

  shows.forEach((show) => {
    if (shownIds.has(show.id)) {
      return;
    }

    const card = createShowCard(show, cardOptions);
    card.setAttribute("role", "listitem");
    track.append(card);
    appended += 1;
  });

  return appended;
}

export function revealAppendedBrowseCards(track, appendedCount) {
  if (!track || appendedCount <= 0) {
    return;
  }

  const cards = track.querySelectorAll(".show-card[data-show-id]");
  const firstNew = cards[cards.length - appendedCount];

  if (firstNew) {
    firstNew.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
    return;
  }

  track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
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

export function countDisplayedBrowseCards(track) {
  if (!track) {
    return 0;
  }

  return track.querySelectorAll(".show-card[data-show-id]").length;
}
