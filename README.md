# Cineverse

**Explore beyond the screen.**

Cineverse is a movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It uses a **Neon Liquid Glass** visual identity with a cinematic dashboard layout. It is a discovery guide—not a streaming service.

## Project status

| Area | Status |
|------|--------|
| Design foundation (HTML/CSS) | **Complete** (merged to `main` via PR #1) |
| TVMaze API module (`scripts/api/tvmaze.js`) | **Complete** (merged to `main` via PR #2) |
| TV show search UI and result rendering (Phase 03) | **Complete** on `feature/tv-show-search` (eight commits; not merged to `main` at documentation time) |
| Sorting and genre filtering (client-side) | **Not implemented** — dropdowns present, disabled |
| Watchlist data and `localStorage` | **Not implemented** — collapsible panel UI only |
| `details.html` / episode UI | **Not implemented** |
| TMDB movies | **Not implemented** — hidden Movies scaffold in markup only |

The UI includes a featured carousel shell, semantic search form, **TV Shows** results section with Neon Liquid Glass cards, a collapsible watchlist panel, and footer. There is no fake movie data and no TMDB-backed results.

See [TESTING.md](TESTING.md) for verification logs, regression notes, and known limitations.

## Repository contents

```
cineverse/
├── index.html              # Dashboard; imports scripts/main.js
├── styles/style.css        # Tokens, layout, cards, media sections
├── assets/images/bg.png    # Fixed background artwork
├── scripts/
│   ├── main.js             # Init, search state, watchlist panel toggle
│   ├── ui.js               # createShowCard(), renderResults()
│   ├── api/
│   │   └── tvmaze.js       # TVMaze fetch layer (ES module)
│   └── config.example.js   # TMDB key template (copy to config.js locally)
├── TESTING.md              # Manual and automated verification log
└── README.md
```

`scripts/config.js` is gitignored and must not be committed.

## Search and rendering architecture (Phase 03)

Three layers keep responsibilities separate (examination-friendly):

```text
User submit → scripts/main.js (state, validation, API call)
           → scripts/api/tvmaze.js (fetch, normalize)
           → scripts/main.js (searchResults[])
           → scripts/ui.js renderResults() / createShowCard()
           → #results-grid DOM
```

| Module | Responsibility |
|--------|----------------|
| **`scripts/main.js`** | `DOMContentLoaded` init; `searchResults` and `isSearchInProgress`; `preventDefault` on `#search-form`; inline validation and `#error-message` API errors; overlapping search guard (`submit` disabled during fetch); watchlist open/close + `Escape`; calls `renderResults` after success, failure, or empty query |
| **`scripts/ui.js`** | `createShowCard(show)` — `createElement`, `textContent`, BEM classes, Swedish fallbacks; `renderResults(shows, grid, empty, { hasSearched })` — clears `.show-card` nodes, toggles `#results-empty`, preserves empty element in DOM |
| **`scripts/api/tvmaze.js`** | No DOM; `searchShows` returns normalized show summaries |

**Empty states**

- **Initial:** `#results-empty` visible with default copy in HTML.
- **No matches:** after a successful search returning `[]`, copy switches to “No matching shows” (`hasSearched: true`).
- **Invalid empty submit:** inline validation message; `renderResults(..., { hasSearched: false })` restores initial empty copy and visibility (fixes a Phase 03 bug where cards were cleared but the empty state could stay hidden after a prior successful search).

**Swedish examination fallbacks on cards:** **Ingen bild**, **Ingen genre**, **Inget betyg**. Rating `0` is shown as a numeric rating with gold styling, not as “Inget betyg”.

## TV Shows section and filters (markup)

- Section heading: **TV Shows** with a TV icon (`#tv-shows-heading`, `#results`).
- **Genre:** native `<select id="tv-genre-select">` — default **All genres**, options Comedy, Drama, Crime, Action, Science-Fiction (**disabled** until filtering phase).
- **Sort:** `<select id="sort-select">` — Name (A–Ö), Rating (highest first) (**disabled** until sorting phase).
- Accessible labels: visually hidden `<label>` elements linked to each select.
- **Movies:** `#movies` section is `hidden` — scaffold for TMDB (own genre/sort selects); not shown to users.

## Watchlist panel

- Toggle: `#watchlist-toggle` (`aria-expanded`, `aria-controls="watchlist-panel"`).
- Panel: `#watchlist-panel` — desktop: third column when open (`≥75rem`); smaller viewports: slide-in drawer.
- Close: panel close button; **Escape** closes when open.
- **No** `localStorage`, dynamic list items, or add/remove logic yet.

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

### `getShowById(id)` / `getEpisodes(showId)`

Documented in previous revisions; verified in [TESTING.md](TESTING.md). **Not called from the running dashboard UI yet.**

## Technology stack

- HTML5, CSS3, vanilla JavaScript (ES modules)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [TVMaze API](https://www.tvmaze.com/api) — TV shows (no API key)
- [TMDB API](https://developer.themoviedb.org/docs/getting-started) — movies (planned)
- `localStorage` — watchlist persistence (planned)
- Local development via HTTP (e.g. Live Server)

## Examination objectives (honest summary)

| Requirement | Status |
|-------------|--------|
| **G — TVMaze search in UI** | **Implemented** — form search → cards in `#results-grid` |
| **G — Show details** | **Partial** — `getShowById` in API only; no `details.html` |
| **G — Episodes** | **Partial** — `getEpisodes` in API only; no episode UI |
| **G — Attribution** | **Implemented** in footer (**Data från TVmaze**) |
| **G — Swedish missing-data fallbacks** | **Implemented** on TV cards |
| **VG — Sort / genre filter** | **Partial** — UI dropdowns only (disabled, no logic) |
| **VG — Watchlist** | **Partial** — collapsible shell only |
| **VG — `localStorage`** | **Not implemented** |
| **VG — `details.html`** | **Not implemented** |
| **Extension — TMDB / movies** | **Not implemented** |
| **Extension — unified search** | **Not implemented** |

Passing grade (**G**) or **VG** is **not** claimed by this documentation.

## Development roadmap

| Phase | Focus | Status |
|-------|--------|--------|
| 00 | Project initialization | Complete (`main`) |
| 01 | Design foundation | Complete (merged to `main`) |
| 01.9 | Design testing documentation | Complete |
| 02 | TVMaze API module | Complete (merged to `main`) |
| 02.5 | API documentation | Complete |
| **03** | **TV show search, cards, rendering, media section layout** | **Complete** on `feature/tv-show-search` |
| **04** | Loading UX, richer error UX, polish | Planned |
| Later | Active sort/filter, watchlist data + `localStorage`, `details.html`, TMDB, carousel data | Planned |
| **09** (future) | Optional client-side filter to hide titles without poster images (off by default; **Ingen bild** fallback preserved for visible titles) | Planned — not implemented |

### Phase 03 commits (`feature/tv-show-search`)

1. `f257f05` — `feat(ui): initialize semantic search form`
2. `049f964` — `feat(search): handle TV show searches and state`
3. `7edc661` — `feat(ui): improve inline search validation feedback`
4. `3fc57fc` — `feat(ui): add collapsible watchlist panel`
5. `bdb74fe` — `feat(ui): add TV show card DOM factory`
6. `81bf653` — `feat(ui): style TV show result cards with neon glass layout`
7. `74fb67f` — `feat(search): render TV show results in discovery grid`
8. `8ccde3f` — `feat(ui): refine media sections and filter layout`

## Design direction

- Deep surfaces, neon pink / magenta / violet accents, liquid glass panels
- Typography: **Outfit** (headings), **Inter** (body)
- Responsive breakpoints: primary at `48rem` and `75rem`
- `prefers-reduced-motion` respected in CSS (including reduced card hover movement)
- Background art: `assets/images/bg.png` (do not replace without approval)

## Local development

1. Clone the repository and check out `feature/tv-show-search` (or `main` after merge).
2. Serve the project root over HTTP (required for ES modules).
   - **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
3. Open the served URL. Use the search form on the dashboard — results appear under **TV Shows**.

API-only console check (optional):

```javascript
import("./scripts/api/tvmaze.js").then((api) => api.searchShows("girls"));
```

## TMDB configuration (future movie features)

1. Copy `scripts/config.example.js` to `scripts/config.js`.
2. Replace `YOUR_TMDB_API_KEY_HERE` with your key from [TMDB Settings](https://www.themoviedb.org/settings/api).
3. Never commit `config.js`.

## API attribution

- TV: **Data från TVmaze** linked to https://www.tvmaze.com (footer).
- Movies: TMDB attribution and terms apply when movie features are implemented.

## License

Educational examination project. API data subject to TVMaze and TMDB terms of use.