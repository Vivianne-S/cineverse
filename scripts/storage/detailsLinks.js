// Bygger detaljlänkar med URLSearchParams så att ID, typ och sökfråga kan läsas tillbaka från URL:en.
import { normalizeMediaType } from "./mediaTypeStorage.js";
import { parseSearchQueryString } from "./searchSessionStorage.js";

export function buildShowDetailsHref(showId, searchQuery, mediaType = "tv") {
  const params = new URLSearchParams();
  params.set("id", String(showId));

  const normalizedType = normalizeMediaType(mediaType);
  if (normalizedType === "movie") {
    params.set("type", "movie");
  }

  const parsedQuery = parseSearchQueryString(
    typeof searchQuery === "string" ? searchQuery : "",
  );
  if (parsedQuery !== null) {
    params.set("query", parsedQuery);
  }

  return `details.html?${params.toString()}`;
}