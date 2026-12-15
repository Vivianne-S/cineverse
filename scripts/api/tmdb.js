// Hämtar filmdata via Netlify online och med lokal konfiguration under utveckling.
import { fetchJson } from "./fetchJson.js";
import { isPositiveInteger } from "../validation.js";

const TMDB_API_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

let genreMapPromise = null;

async function readTmdbApiKey() {
  let configModule;
  try {
    configModule = await import("../config.js");
  } catch {
    throw new Error(
      "TMDB is not configured. Copy scripts/config.example.js to scripts/config.js and add your API key.",
    );
  }

  const key = configModule.TMDB_API_KEY;
  if (typeof key !== "string") {
    throw new Error("TMDB API key must be a string in scripts/config.js.");
  }

  const trimmed = key.trim();
  if (trimmed.length === 0 || trimmed === "YOUR_TMDB_API_KEY_HERE") {
    throw new Error("TMDB API key is missing in scripts/config.js.");
  }

  return trimmed;
}

async function fetchTmdbJson(path, query = {}) {
  const params = new URLSearchParams(query);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

  if (local) {
    params.set("api_key", await readTmdbApiKey());
    params.set("language", "en-US");
    return fetchJson(`${TMDB_API_BASE}${path}?${params}`, "TMDB");
  }

  params.set("path", path);
  return fetchJson(`/.netlify/functions/movies?${params}`, "TMDB");
}

async function getMovieGenreMap() {
  if (!genreMapPromise) {
    genreMapPromise = fetchTmdbJson("/genre/movie/list").then((data) => {
      const map = new Map();
      const genres = Array.isArray(data.genres) ? data.genres : [];
      genres.forEach((genre) => {
        if (genre && Number.isInteger(genre.id) && typeof genre.name === "string") {
          map.set(genre.id, genre.name);
        }
      });
      return map;
    }).catch((error) => {
      genreMapPromise = null;
      throw error;
    });
  }

  return genreMapPromise;
}

function mapGenres(genreIds, genreMap) {
  if (!Array.isArray(genreIds)) {
    return [];
  }

  return genreIds
    .map((id) => genreMap.get(id))
    .filter((name) => typeof name === "string" && name.length > 0);
}

function mapGenreObjects(genres) {
  if (!Array.isArray(genres)) {
    return [];
  }

  return genres
    .map((genre) => (genre && typeof genre.name === "string" ? genre.name : null))
    .filter((name) => typeof name === "string" && name.length > 0);
}

function resolveMovieGenres(movie, genreMap) {
  const fromObjects = mapGenreObjects(movie.genres);
  if (fromObjects.length > 0) {
    return fromObjects;
  }

  return mapGenres(movie.genre_ids, genreMap);
}

function mapMovie(movie, genreMap) {
  if (!movie || typeof movie !== "object") {
    return { id: 0, name: "", image: null, genres: [], rating: null, mediaType: "movie" };
  }

  const id = Number.isInteger(movie.id) ? movie.id : 0;
  const title =
    typeof movie.title === "string"
      ? movie.title
      : typeof movie.name === "string"
        ? movie.name
        : "";

  const posterPath = typeof movie.poster_path === "string" ? movie.poster_path : null;
  const image = posterPath ? `${TMDB_IMAGE_BASE}${posterPath}` : null;

  const vote = movie.vote_average;
  const rating = typeof vote === "number" && Number.isFinite(vote) ? vote : null;

  const premiered =
    typeof movie.release_date === "string" && movie.release_date.trim().length > 0
      ? movie.release_date.trim()
      : null;

  return {
    id,
    name: title,
    image,
    genres: resolveMovieGenres(movie, genreMap),
    rating,
    premiered,
    mediaType: "movie",
  };
}

function mapMovieResults(data, genreMap) {
  const results = Array.isArray(data.results) ? data.results : [];

  return results
    .map((movie) => mapMovie(movie, genreMap))
    .filter((movie) => isPositiveInteger(movie.id));
}

export async function searchMovies(query) {
  if (typeof query !== "string") {
    throw new Error("Movie search query must be a string");
  }

  const trimmed = query.trim();
  if (trimmed.length === 0) {
    throw new Error("Movie search query cannot be empty or whitespace only");
  }

  const genreMap = await getMovieGenreMap();
  const data = await fetchTmdbJson("/search/movie", { query: trimmed, include_adult: "false" });
  return mapMovieResults(data, genreMap);
}

export async function getPopularMovies(page = 1, genre = "all") {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("TMDB page must be a positive integer");
  }

  if (page > 500) {
    return [];
  }

  const genreMap = await getMovieGenreMap();
  if (genre === "all") {
    const data = await fetchTmdbJson("/movie/popular", { page });
    return mapMovieResults(data, genreMap);
  }

  const match = [...genreMap].find(([, name]) => name === genre);
  if (!match) {
    return [];
  }
  const [genreId] = match;
  const data = await fetchTmdbJson("/discover/movie", {
    page,
    with_genres: genreId,
    include_adult: "false",
    sort_by: "popularity.desc",
  });
  return mapMovieResults(data, genreMap);
}

function mapMovieDetail(movie, genreMap) {
  const summary = mapMovie(movie, genreMap);
  if (!isPositiveInteger(summary.id)) {
    throw new Error("TMDB movie response is missing a valid id");
  }

  const overview =
    typeof movie.overview === "string" && movie.overview.trim().length > 0
      ? movie.overview.trim()
      : null;

  const premiered =
    typeof movie.release_date === "string" && movie.release_date.trim().length > 0
      ? movie.release_date.trim()
      : null;

  const status = typeof movie.status === "string" ? movie.status : null;
  const language =
    typeof movie.original_language === "string" ? movie.original_language : null;

  return {
    ...summary,
    summary: overview,
    premiered,
    status,
    language,
    mediaType: "movie",
  };
}

export async function getMovieById(id) {
  if (typeof id !== "number" || !isPositiveInteger(id)) {
    throw new Error("Movie id must be a positive integer");
  }

  const genreMap = await getMovieGenreMap();
  const data = await fetchTmdbJson(`/movie/${id}`);
  const detail = mapMovieDetail(data, genreMap);

  if (detail.id !== id) {
    throw new Error("TMDB movie response id does not match the requested id");
  }

  return detail;
}