import { isPositiveInteger } from "../validation.js";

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

function mapShowSummary(show) {
  if (!show || typeof show !== "object") {
    return { id: 0, name: "", image: null, genres: [], rating: null };
  }

  const imageUrl = show.image?.medium;
  const genres = Array.isArray(show.genres) ? [...show.genres] : [];

  const average = show.rating?.average;
  const rating = typeof average === "number" ? average : null;

  const premiered = typeof show.premiered === "string" ? show.premiered : null;

  return {
    id: show.id,
    name: typeof show.name === "string" ? show.name : "",
    image: typeof imageUrl === "string" ? imageUrl : null,
    genres,
    rating,
    premiered,
  };
}

export async function getShowsPage(page) {
  if (!Number.isInteger(page) || page < 0) {
    throw new Error("Shows page must be a non-negative integer");
  }

  const url = `${TVMAZE_BASE_URL}/shows?page=${page}`;
  const data = await fetchJson(url);

  if (!Array.isArray(data)) {
    throw new Error("TVMaze shows page returned an unexpected response format");
  }

  return data
    .filter(
      (show) => show && typeof show === "object" && !Array.isArray(show),
    )
    .map((show) => mapShowSummary(show))
    .filter((show) => isPositiveInteger(show.id));
}

function mapShowDetail(show) {
  if (!show || typeof show !== "object") {
    throw new Error("TVMaze show response is invalid");
  }

  const summary = mapShowSummary(show);
  if (!isPositiveInteger(summary.id)) {
    throw new Error("TVMaze show response is missing a valid id");
  }

  const premiered = typeof show.premiered === "string" ? show.premiered : null;
  const status = typeof show.status === "string" ? show.status : null;
  const language = typeof show.language === "string" ? show.language : null;

  const summaryHtml =
    typeof show.summary === "string" && show.summary.trim().length > 0
      ? show.summary
      : null;

  return {
    ...summary,
    premiered,
    status,
    language,
    summary: summaryHtml,
    mediaType: "tv",
  };
}

export async function getShowById(id) {
  if (typeof id !== "number" || !isPositiveInteger(id)) {
    throw new Error("Show id must be a positive integer");
  }

  const url = `${TVMAZE_BASE_URL}/shows/${id}`;
  const data = await fetchJson(url);
  const detail = mapShowDetail(data);

  if (detail.id !== id) {
    throw new Error("TVMaze show response id does not match the requested id");
  }

  return detail;
}

function mapEpisode(episode) {
  const season = Number.isInteger(episode.season) ? episode.season : null;
  const number = Number.isInteger(episode.number) ? episode.number : null;
  const name = typeof episode.name === "string" ? episode.name : null;

  return { season, number, name };
}

export async function getEpisodes(showId) {
  if (typeof showId !== "number" || !isPositiveInteger(showId)) {
    throw new Error("Show id must be a positive integer");
  }

  const url = `${TVMAZE_BASE_URL}/shows/${showId}/episodes`;
  const data = await fetchJson(url);

  if (!Array.isArray(data)) {
    throw new Error("TVMaze episodes response is not an array");
  }

  return data
    .filter(
      (episode) =>
        episode && typeof episode === "object" && !Array.isArray(episode),
    )
    .map((episode) => mapEpisode(episode));
}

const TVMAZE_GENRE_SAMPLE_PAGE_COUNT = 8;

/** TVMaze has no genre list endpoint — sample show pages and collect unique genres. */
export async function getTvMazeGenreNames() {
  const pages = await Promise.all(
    Array.from({ length: TVMAZE_GENRE_SAMPLE_PAGE_COUNT }, (_, index) =>
      getShowsPage(index),
    ),
  );

  const genres = new Set();

  pages.flat().forEach((show) => {
    if (!Array.isArray(show.genres)) {
      return;
    }

    show.genres.forEach((genre) => {
      if (typeof genre === "string" && genre.trim().length > 0) {
        genres.add(genre.trim());
      }
    });
  });

  return [...genres].sort((a, b) => a.localeCompare(b, "en"));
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
    .filter(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        !Array.isArray(entry) &&
        entry.show &&
        typeof entry.show === "object" &&
        !Array.isArray(entry.show),
    )
    .map((entry) => mapShowSummary(entry.show))
    .filter((show) => isPositiveInteger(show.id));
}
