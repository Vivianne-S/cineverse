# Cineverse

**Explore beyond the screen.**

Cineverse is a movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It uses a **Neon Liquid Glass** visual identity with a cinematic dashboard layout. It is a discovery guide—not a streaming service.

## Project status

| Area | Status |
|------|--------|
| Design foundation (HTML/CSS) | **Complete** (merged via PR #1 on `main`) |
| TVMaze API module (`scripts/api/tvmaze.js`) | **Complete** on `feature/tvmaze-api` — search, show details, episodes (no UI wiring) |
| Search UI and result rendering | **Not started** (Phase 03) |
| `details.html` | Planned (examination / VG) |

The UI includes a featured carousel shell, search and discovery sections, watchlist panel, and footer. Controls that depend on application logic are present in markup but **disabled** until their phases. There is no fake movie or TV data in the interface.

See [TESTING.md](TESTING.md) for manual verification notes, API verification results, and known limitations.

## Repository contents

```
cineverse/
├── index.html              # Dashboard (semantic structure, integration hooks)
├── styles/style.css        # Tokens, layout, Neon Liquid Glass components
├── assets/images/bg.png    # Fixed background artwork
├── scripts/
│   ├── api/
│   │   └── tvmaze.js       # TVMaze fetch layer (ES module)
│   └── config.example.js   # TMDB key template (copy to config.js locally)
├── TESTING.md              # Manual test log (design + API verification)
└── README.md
```

`scripts/config.js` is gitignored and must not be committed.

## TVMaze API module

File: `scripts/api/tvmaze.js`. Base URL: `https://api.tvmaze.com`. Uses `fetch` with shared `fetchJson()` error handling. No DOM access. Episode labels such as `S1E1 Pilot` are **not** formatted in this layer (UI responsibility in a later phase).

### `searchShows(query)`

- **Parameter:** `query` — must be a string. Leading and trailing whitespace is trimmed before the request.
- **Throws:** non-string query; empty or whitespace-only query after trim; network failure; non-OK HTTP status; response body that is not a JSON array.
- **Returns:** `Promise<Array<ShowSummary>>`. Empty array when TVMaze has no matches (not an error).

**ShowSummary contract**

| Field | Type |
|-------|------|
| `id` | positive integer |
| `name` | string (may be empty if API data is invalid) |
| `image` | string URL or `null` |
| `genres` | `string[]` |
| `rating` | number or `null` |

### `getShowById(id)`

- **Parameter:** `id` — must be a **number** and a positive integer (`typeof id === "number"`). Invalid IDs are rejected **before** any network request.
- **Throws:** invalid `id`; network failure; non-OK HTTP (e.g. 404); invalid show object; response `id` does not match the requested `id`.
- **Returns:** `Promise<ShowDetail>` extending ShowSummary with:

| Field | Type |
|-------|------|
| `premiered` | ISO date string or `null` |
| `status` | string or `null` |
| `language` | string or `null` |

### `getEpisodes(showId)`

- **Parameter:** `showId` — same validation rules and error message as `getShowById()`.
- **Throws:** invalid `showId`; network failure; non-OK HTTP; response that is not a JSON array.
- **Returns:** `Promise<Array<Episode>>`. Preserves API order. Successful empty lists return `[]`. Entries that are not objects are removed with `filter()`; episodes with missing fields are kept and mapped to `null` where needed.

**Episode contract**

| Field | Type |
|-------|------|
| `season` | integer or `null` |
| `number` | integer or `null` |
| `name` | string or `null` |

Verification for this module is recorded in [TESTING.md](TESTING.md) (live API, Safari browser, and simulated `fetch` mocks).

## Technology stack

- HTML5, CSS3, vanilla JavaScript (ES modules for the API layer)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [TVMaze API](https://www.tvmaze.com/api) — TV shows (no API key)
- [TMDB API](https://developer.themoviedb.org/docs/getting-started) — movies (API key, local config; not integrated yet)
- `localStorage` — watchlist persistence (planned)
- Local development via HTTP (e.g. Live Server)

## Examination objectives

- **G:** TVMaze search, details, episodes, attribution **Data från TVmaze** — API layer implemented; UI wiring and attribution in running app remain for later phases.
- **VG:** Sorting, genre filter, watchlist, `localStorage`, separate `details.html` — **not implemented**.
- **Extension:** TMDB movies, unified search — **not implemented**.

Swedish fallbacks for missing TV data in the UI: **Ingen bild**, **Ingen genre**, **Inget betyg** (to be applied when rendering).

## Development roadmap

| Phase | Focus | Status |
|-------|--------|--------|
| 00 | Project initialization | Complete (`main`) |
| 01 | Design foundation | Complete (merged to `main`) |
| 01.9 | Design testing documentation | Complete |
| 02 | TVMaze API module — `fetch`, parsing, validation (no search UI) | Complete on `feature/tvmaze-api` |
| 02.5 | API documentation (`README.md`, `TESTING.md`) | In progress (this revision) |
| 03 | TV show search and result rendering — semantic `<form>`, `submit` + `preventDefault` | Planned |
| Later | Sorting, genre filtering, watchlist + `localStorage`, `details.html`, TMDB, carousel data | Planned |

**Phase 03** must not start until explicitly approved. Sorting, genre filters, watchlist, and TMDB remain in their later phases.

## Design direction

- Deep surfaces, neon pink / magenta / violet accents, liquid glass panels
- Typography: **Outfit** (headings), **Inter** (body)
- Responsive breakpoints: primary at `48rem` and `75rem`
- `prefers-reduced-motion` respected in CSS
- Background art: `assets/images/bg.png` (do not replace without approval)

## Local development

1. Clone the repository and check out `feature/tvmaze-api` (or `main` after merge).
2. Serve the project root over HTTP (required for ES modules and correct asset paths).
   - **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) — open `index.html` with Live Server.
3. Open the served URL in a browser. No build step is required for the static UI and API module.

To exercise the API from the Safari console (example path may vary with Live Server port):

```javascript
import("./scripts/api/tvmaze.js").then((api) => api.searchShows("girls"));
```

## TMDB configuration (future movie features)

1. Copy `scripts/config.example.js` to `scripts/config.js`.
2. Replace `YOUR_TMDB_API_KEY_HERE` with your key from [TMDB Settings](https://www.themoviedb.org/settings/api).
3. Never commit `config.js`.

TVMaze features do not require TMDB. Submission instructions for instructors will be finalized before delivery (Phase 06).

## API attribution

- TV: **Data från TVmaze** linked to https://www.tvmaze.com (implemented in footer).
- Movies: TMDB attribution and terms apply when movie features are implemented.

## License

Educational examination project. API data subject to TVMaze and TMDB terms of use.