/** Shared ordering for Top rated / Latest browse rows (TV picks and movie pools). */

export function sortByRatingDescending(items) {
  return [...items]
    .filter((item) => Number.isFinite(item.rating))
    .sort((a, b) => b.rating - a.rating);
}

export function sortByPremiereDescending(items) {
  return [...items]
    .filter(
      (item) =>
        typeof item.premiered === "string" && item.premiered.trim().length > 0,
    )
    .sort((a, b) => b.premiered.localeCompare(a.premiered));
}

export function editorialKindFromRowId(rowId) {
  if (typeof rowId !== "string") {
    return null;
  }

  if (rowId.includes("top-rated")) {
    return "top-rated";
  }

  if (rowId.includes("latest")) {
    return "latest";
  }

  return null;
}

export function orderItemsForEditorialRow(rowId, items) {
  const kind = editorialKindFromRowId(rowId);

  if (kind === "top-rated") {
    return sortByRatingDescending(items);
  }

  if (kind === "latest") {
    return sortByPremiereDescending(items);
  }

  return items;
}

export function pickTopRatedShows(shows, limit) {
  return sortByRatingDescending(shows).slice(0, limit);
}

export function pickLatestShows(shows, limit) {
  return sortByPremiereDescending(shows).slice(0, limit);
}