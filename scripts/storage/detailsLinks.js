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