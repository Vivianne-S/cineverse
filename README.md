# Cineverse

**Explore beyond the screen.**

Cineverse is a discovery guide for TV shows and movies, built for the JavaScript 1 course. The core series guide uses TVMaze. Movies are an instructor-approved extension powered by TMDB. The interface uses responsive Neon Liquid Glass styling with the same visual identity on Discover and the details page.

## Live on Netlify

Cineverse is hosted on Netlify. The site deploys from the `main` branch. TV shows use TVMaze directly, and the hosted Movies tab uses a Netlify Function for TMDB.
https://cineverse-vivianne.netlify.app/#search

## Run locally

1. Open the project root in VS Code and start Live Server, or run `python3 -m http.server 8765` from the project root and open <http://localhost:8765>.
2. Open **TV Shows** to browse the catalog or search for a title. This mode works without an API key.
3. To enable **Movies**, copy `scripts/config.example.js` to `scripts/config.js` and replace `YOUR_TMDB_API_KEY_HERE` with your own TMDB v3 API key. Git ignores `scripts/config.js`. [TMDB API settings](https://www.themoviedb.org/settings/api)

Use a local HTTP server so the browser can load the JavaScript modules. If the TMDB key is missing or invalid, the movie view shows an error. When sharing the project, include the example configuration and keep your local key out of the archive.

## Deploy to Netlify

Set the publish directory to `.` and leave the build command empty. Netlify deploys the movie endpoint in `netlify/functions/movies.mjs` from its default functions directory. Add `TMDB_API_KEY` as a secret environment variable available to Functions, then redeploy. The hosted film tab requests the Netlify endpoint, which sends the key to TMDB from the server. Keep `scripts/config.js` for local development.

## What you can do

- **Discover.** Each mode has one catalog row with **Load more**. The first titles appear without submitting a search. Both modes use the same search form, result grid, loading state, and error panel.
- **Filter and sort.** The genre menu has a fixed list for each media mode. Sort by **Name (A–Ö)** or **Högsta betyg först**. Missing ratings sort last and a rating of `0` is valid. Search results and the TV catalog are filtered from loaded titles. Choosing a genre in the movie catalog loads that genre from TMDB. Sorting uses the loaded titles, and **Load more** can fetch more catalog titles.
- **Open a title.** TV details include poster, metadata, summary and episodes. The episode list has its own loading, empty and error states. Switching seasons reuses the episodes already loaded. Movie details use the same page and omit the episodes section.
- **Save titles.** Add a TV show or movie to **My Watchlist** from its details page. Remove it from the details page or the Discover watchlist. The list persists across reloads in `localStorage`. Duplicate entries are prevented using both media type and ID.

## How the code is organized

| Path | Responsibility |
| --- | --- |
| `index.html`, `scripts/main.js` | Discover markup and event setup |
| `scripts/search/` | Search, browse pagination, media mode, filters and search restoration |
| `scripts/render/` | Result grid, reusable title cards and skeletons |
| `details.html`, `scripts/details.js`, `scripts/details/` | Details page, metadata rendering and navigation back to Discover |
| `scripts/episodes/` | Episode loading, season grouping and rendering |
| `scripts/api/` | TVMaze and TMDB data functions, with shared HTTP handling in `fetchJson.js` |
| `scripts/storage/` | Selected title, search session, detail links and watchlist storage |
| `scripts/watchlist.js`, `scripts/watchlistPanel.js` | Watchlist controls, list rendering and panel behavior |
| `styles/style.css`, `styles/details.css` | Shared tokens and components, plus details-specific styling |
| `assets/images/bg.png` | Neon background artwork |

### Search and navigation

The form, **Try again**, and search restoration use the same `executeSearch()` flow in `scripts/search/search.js`. It chooses TVMaze or TMDB, keeps the results in an array, and hands that array to the renderer. The UI distinguishes an empty query, a pending request, results, no matches and API errors. **Try again** repeats the failed query. Media buttons and the search back button are disabled while a search is pending.

Valid cards link to `details.html?id=…`. Movie links add `type=movie`, and search results carry the originating query. Normal activation saves the selected ID and media type in `localStorage`. A valid URL ID takes precedence over the stored ID. An explicitly invalid URL ID shows an error. The stored ID is used when the URL has no ID.

**Back to Discover** uses the link query and `sessionStorage` to restore the originating search, including when a result was opened in a new tab. Discover handles restoration on `pageshow` and reuses a matching completed search when the page state is available. A normal visit or reload without a pending restoration shows the catalog.

For a TV title, the app requests metadata from TVMaze, then makes a separate request for episodes after the metadata loads. TVMaze summaries are converted from HTML to plain text before rendering.

## JavaScript 1 assignment

The series guide includes form-based TVMaze search, array-based rendering, a separate details page, a separate episode request and feedback for search validation, loading, no matches and API failures. API functions return data without touching the DOM. Rendering and event handling live in separate modules.

The optional features in the assignment include A–Ö and rating sort, client-side genre filtering, a watchlist, watchlist persistence and a separate details page with ID storage. Those features are present in the current code. TMDB is an extension outside the core assignment.

### UI wording to check before submission

The current UI uses **No image**, **No genre**, **No rating**, and **All**. The assignment specifies **Ingen bild**, **Ingen genre**, **Inget betyg**, and **Alla**. Both pages link to TVMaze with the wording **TV show data from TVMaze**. The assignment specifies **Data från TVmaze**.

## Verification

See [TESTING.md](TESTING.md) for historical test results and methods. The shared result panel has been checked in Chromium with mocked API responses for TV and movie search, loading, movie errors and retry, season data, filtering without extra requests, and search restoration after a details visit. These checks cover the mocked browser flows. A fresh Safari pass and a live-API regression run for the shared panel remain open.

## Data attribution

Both footers credit [TVMaze](https://www.tvmaze.com/) for TV data and [TMDB](https://www.themoviedb.org/) for movie data. This product uses the TMDB API but is not endorsed or certified by TMDB.
