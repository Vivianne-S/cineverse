const TVMAZE_BASE_URL = "https://api.tvmaze.com";

async function fetchJson(url) {
  let response;

  try {
    response = await fetch(url);
  } catch (error) {
    // fetch failed before a response (offline, DNS, etc.)
    const message = error instanceof Error ? error.message : "Network request failed";
    throw new Error(`TVMaze network error: ${message}`);
  }

  if (!response.ok) {
    throw new Error(`TVMaze request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function mapShowSummary(show) {
  if (!show || typeof show !== "object") {
    return { id: 0, name: "", image: null, genres: [], rating: null };
  }

  const imageUrl = show.image?.medium;
  const genres = Array.isArray(show.genres) ? [...show.genres] : [];

  const average = show.rating?.average;
  const rating = typeof average === "number" ? average : null;

  return {
    id: show.id,
    name: typeof show.name === "string" ? show.name : "",
    image: typeof imageUrl === "string" ? imageUrl : null,
    genres,
    rating,
  };
}

export async function searchShows(query) {
  if (typeof query !== "string") {
    throw new Error("Search query must be a string");
  }

  const trimmed = query.trim();
  if (trimmed.length === 0) {
    throw new Error("Search query cannot be empty or whitespace only");
  }

  const url = `${TVMAZE_BASE_URL}/search/shows?q=${encodeURIComponent(trimmed)}`;
  const data = await fetchJson(url);

  if (!Array.isArray(data)) {
    throw new Error("TVMaze search returned an unexpected response format");
  }

  // TVMaze returns [] when there are no matches — not an error
  return data
    .filter((entry) => entry && typeof entry === "object" && entry.show)
    .map((entry) => mapShowSummary(entry.show))
    .filter((show) => isPositiveInteger(show.id));
}