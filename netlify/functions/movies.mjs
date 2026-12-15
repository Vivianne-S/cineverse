// Netlify gör TMDB-anropet på servern, där API-nyckeln finns.
export default async function movies(request) {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed." }, {
      status: 405,
      headers: { Allow: "GET" },
    });
  }

  const params = new URL(request.url).searchParams;
  const path = params.get("path") ?? "";
  const url = new URL("https://api.themoviedb.org/3");
  const upstreamParams = url.searchParams;

  if (path === "/search/movie") {
    const query = params.get("query")?.trim();
    if (!query) {
      return Response.json({ error: "Missing movie search query." }, { status: 400 });
    }
    upstreamParams.set("query", query);
    upstreamParams.set("include_adult", "false");
  } else if (path === "/movie/popular" || path === "/discover/movie") {
    const page = Number(params.get("page") ?? 1);
    if (!Number.isInteger(page) || page < 1 || page > 500) {
      return Response.json({ error: "Invalid movie page." }, { status: 400 });
    }
    upstreamParams.set("page", String(page));
    if (path === "/discover/movie") {
      const genreId = params.get("with_genres") ?? "";
      if (!/^[1-9]\d*$/.test(genreId)) {
        return Response.json({ error: "Invalid movie genre." }, { status: 400 });
      }
      upstreamParams.set("with_genres", genreId);
      upstreamParams.set("include_adult", "false");
      upstreamParams.set("sort_by", "popularity.desc");
    }
  } else if (path !== "/genre/movie/list" && !/^\/movie\/[1-9]\d*$/.test(path)) {
    return Response.json({ error: "Unknown movie route." }, { status: 404 });
  }

  const key = process.env.TMDB_API_KEY?.trim();
  if (!key) {
    return Response.json({ error: "TMDB is not configured on Netlify." }, { status: 503 });
  }

  url.pathname += path;
  upstreamParams.set("language", "en-US");
  upstreamParams.set("api_key", key);

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      const status = response.status === 404 ? 404 : 502;
      return Response.json({ error: "Movie data is unavailable." }, { status });
    }

    return Response.json(await response.json(), {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300" },
    });
  } catch {
    return Response.json({ error: "TMDB could not be reached." }, { status: 502 });
  }
}
