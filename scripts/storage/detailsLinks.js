import { parseDiscoverSearchQueryString } from "./discoverSearchStorage.js";

export function buildShowDetailsHref(showId, discoverSearchQuery) {
  const params = new URLSearchParams();
  params.set("id", String(showId));

  const parsedQuery = parseDiscoverSearchQueryString(
    typeof discoverSearchQuery === "string" ? discoverSearchQuery : "",
  );
  if (parsedQuery !== null) {
    params.set("query", parsedQuery);
  }

  return `details.html?${params.toString()}`;
}