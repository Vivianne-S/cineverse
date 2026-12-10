import { parseSearchQueryString } from "./searchSessionStorage.js";

export function buildShowDetailsHref(showId, searchQuery) {
  const params = new URLSearchParams();
  params.set("id", String(showId));

  const parsedQuery = parseSearchQueryString(
    typeof searchQuery === "string" ? searchQuery : "",
  );
  if (parsedQuery !== null) {
    params.set("query", parsedQuery);
  }

  return `details.html?${params.toString()}`;
}