// Skapar tillfälliga kort som sökningen och katalogen kan visa medan data laddas.
const DEFAULT_SKELETON_COUNT = 6;

export function removeSkeletonCards(resultsGrid) {
  if (!resultsGrid) {
    return;
  }

  const skeletons = resultsGrid.querySelectorAll(".show-card--skeleton");
  skeletons.forEach((card) => {
    card.remove();
  });
}

export function createSkeletonCard() {
  const card = document.createElement("article");
  card.classList.add("show-card", "show-card--skeleton");
  card.setAttribute("aria-hidden", "true");

  const media = document.createElement("div");
  media.classList.add("show-card__media");

  const poster = document.createElement("div");
  poster.classList.add("show-card__skeleton-poster");
  media.append(poster);

  const body = document.createElement("div");
  body.classList.add("show-card__body");

  const titleLine = document.createElement("div");
  titleLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--title",
  );

  const genreLine = document.createElement("div");
  genreLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--genre",
  );

  const ratingLine = document.createElement("div");
  ratingLine.classList.add(
    "show-card__skeleton-line",
    "show-card__skeleton-line--rating",
  );

  body.append(titleLine, genreLine, ratingLine);
  card.append(media, body);

  return card;
}

export function renderSkeletonResults(resultsGrid, count) {
  if (!resultsGrid) {
    return;
  }

  removeSkeletonCards(resultsGrid);

  const skeletonCount =
    Number.isInteger(count) && count > 0 ? count : DEFAULT_SKELETON_COUNT;

  for (let i = 0; i < skeletonCount; i += 1) {
    resultsGrid.append(createSkeletonCard());
  }
}