# Cineverse

**Explore beyond the screen.**

Cineverse is a movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It uses a **Neon Liquid Glass** visual identity with a cinematic dashboard layout. It is a discovery guide—not a streaming service.

## Project status

| Area | Status |
|------|--------|
| Design foundation (HTML/CSS) | **Complete** (merged to `main` via PR #1) |
| TVMaze API module (`scripts/api/tvmaze.js`) | **Complete** (merged to `main` via PR #2) |
| TV show search UI and result rendering (Phase 03) | **Complete** (merged to `main` via PR #3) |
| Search loading, skeleton cards, error + retry (Phase 04) | **Complete** on `feature/search-states` (three commits; not merged to `main` at documentation time) |
| Sorting and genre filtering (client-side) | **Not implemented** — dropdowns present, disabled |
| Watchlist data and `localStorage` | **Not implemented** — collapsible panel UI only |
| `details.html` / episode UI | **Not implemented** |
| TMDB movies (**approved extension**, not an original examination requirement) | **Not implemented** — hidden Movies scaffold in markup only |

The UI includes a featured carousel shell, semantic search form, **TV Shows** results section with Neon Liquid Glass cards, loading skeleton placeholders, a glass error panel with **Try again**, a collapsible watchlist panel, and footer. There is no fake movie data and no TMDB-backed results.

See [TESTING.md](TESTING.md) for verification logs, regression notes, and known limitations.

## Repository contents

```
cineverse/
├── index.html              # Dashboard; imports scripts/main.js
├── styles/style.css        # Tokens, layout, cards, media sections
├── assets/images/bg.png    # Fixed background artwork
├── scripts/
│   ├── main.js             # Init, search/retry flow, loading + error state, watchlist toggle
│   ├── ui.js               # createShowCard(), renderResults(), skeleton card factories
│   ├── api/
│   │   └── tvmaze.js       # TVMaze fetch layer (ES module)
│   └── config.example.js   # TMDB key template (copy to config.js locally)
├── TESTING.md              # Manual and automated verification log
└── README.md
```

`scripts/config.js` is gitignored and must not be committed.

## Search and rendering architecture (Phase 03 + 04)

Three layers keep responsibilities separate (examination-friendly):

```text
User submit or Try again → scripts/main.js executeSearch()
                        → scripts/api/tvmaze.js (fetch, normalize)
                        → scripts/main.js (searchResults[], error state)
                        → scripts/ui.js renderResults() / skeleton helpers / createShowCard()
                        → #results-grid DOM
```

| Module | Responsibility |
|--------|----------------|
| **`scripts/main.js`** | `executeSearch()` shared by form submit and retry; `isSearchInProgress` + `setSearchLoading()`; inline validation; glass `#error-message` + `lastFailedSearchQuery`; overlapping request guards; watchlist open/close + `Escape` |
| **`scripts/ui.js`** | `createShowCard(show)`; `renderResults(...)`; `createSkeletonCard()`, `renderSkeletonResults()`, `removeSkeletonCards()` — DOM factories only, no fetch |
| **`scripts/api/tvmaze.js`** | No DOM; `searchShows` returns normalized show summaries |

### Six search lifecycle states

Only one primary results-area presentation should dominate at a time (loading uses skeleton cards inside `#results-grid`; API errors hide `#results-empty`).

| State | Visible UI | API called? |
|-------|------------|-------------|
| **1. Initial** | `#results-empty` (default copy) | No |
| **2. Validation error** | `#search-validation-error`, initial empty restored | No |
| **3. Loading** | Six skeleton cards, visually hidden `#loading-message` status, submit disabled | Yes (in flight) |
| **4. Successful results** | `.show-card` result cards | Yes (completed) |
| **5. No results** | `#results-empty` (“No matching shows”) | Yes (completed, `[]`) |
| **6. API error** | `#error-message` glass panel + **Try again**; empty hidden | Yes (failed) |

### Request progress: `isSearchInProgress` and `setSearchLoading()`

- **`isSearchInProgress`** is the single in-memory flag for whether a search request is active. It is set only inside **`setSearchLoading(loading, searchUi)`** (not duplicated elsewhere).
- **`setSearchLoading(true, …)`** disables the submit button, sets “Searching…”, sets `#results-grid` `aria-busy="true"`, writes the loading text to `#loading-message-text`, hides `#results-empty`, and calls **`renderSkeletonResults(resultsGrid, 6)`**.
- **`setSearchLoading(false, …)`** (always from `finally`) restores the submit label, `aria-busy="false"`, clears status text, removes skeleton cards, and re-enables the retry button when present.
- **Guards:** `handleSearchSubmit`, `executeSearch`, and `handleRetryClick` return early when `isSearchInProgress` is already true.

### Skeleton card architecture (`scripts/ui.js`)

- **`createSkeletonCard()`** — decorative `article.show-card.show-card--skeleton` with `aria-hidden="true"`: poster placeholder (`aspect-ratio` 2:3 via shared `show-card__media`), and three line placeholders (title / genre / rating). No text, images, IDs, or focusable children.
- **`renderSkeletonResults(grid, count)`** — idempotent: removes existing skeletons, appends six cards by default.
- **`removeSkeletonCards(grid)`** — removes `.show-card--skeleton` nodes only.
- **`renderResults()`** calls `removeSkeletonCards()` before rendering real cards or empty states.
- **CSS:** translucent pink/violet glass surfaces; continuous low-opacity **shimmer** on placeholders; **hover elevation disabled** on skeletons. **`prefers-reduced-motion: reduce`** removes skeleton shimmer (`::after` content disabled) in addition to global motion reductions.

### Shared search and retry: `executeSearch()`

- **`handleSearchSubmit`** — validates trim; empty/whitespace shows inline validation and restores initial empty (**no API**); valid queries clear `lastFailedSearchQuery` then call **`executeSearch(query, context)`**.
- **`handleRetryClick`** — repeats **`lastFailedSearchQuery`** (not the current input value if the user edited the field); updates `#search-query` to match; calls the same **`executeSearch()`** (no duplicated fetch logic).
- **`executeSearch()`** clears prior API/validation UI, removes result/skeleton cards, runs **`setSearchLoading(true)` → `searchShows()` → success or error path → `setSearchLoading(false)`** in `finally`.

### `lastFailedSearchQuery` and stale retry prevention

- Set to the trimmed query on API **failure**; cleared on **success** and on any new **manual** form submission (including **empty or whitespace-only** submits, which also hide the error panel).
- Retry is ignored when the stored query is missing or whitespace-only.
- There are **no automatic retries**; each **Try again** click triggers at most one guarded request.

### Error panel and **Try again**

- **`#error-message`** — Neon Liquid Glass panel (not a solid red alert): connection icon, heading **“Unable to load TV shows”**, friendly description, **“Last search:”** with query set via **`textContent`** only.
- **`role="alert"`** + `aria-atomic="true"` on **`.search-error__alert`**; the **Try again** button sits **outside** the alert region for clearer screen reader separation.
- While the error is visible, **`#results-empty` is hidden** so initial empty copy does not compete with the error state.
- On retry/start, **`hideSearchApiError()`** clears stale errors; focus moves from the retry button to the search input before the panel hides so focus is not lost to a hidden control.

### Accessibility decisions (Phase 04)

- Persistent **`#loading-message`** — visually hidden, `role="status"`, `aria-live="polite"`, never toggled with the `hidden` attribute; status text empty when idle.
- **`#results-grid`** — `aria-busy` reflects loading; result updates remain `aria-live="polite"` (loading is announced via the status region, not skeleton cards).
- Skeleton cards — `aria-hidden="true"`, non-interactive (`pointer-events: none`).
- Decorative SVG icons — `aria-hidden="true"`, `focusable="false"`.
- Retry and search controls — visible `:focus-visible` outlines; reduced motion respected for shimmer and hover.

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
| **G — Loading feedback during search** | **Functionally implemented** (Phase 04) — status region, `aria-busy`, skeleton cards |
| **G — API / network error feedback + recovery** | **Functionally implemented** (Phase 04) — error panel and explicit **Try again** |
| **VG — Sort / genre filter** | **Partial** — UI dropdowns only (disabled, no logic) |
| **VG — Watchlist** | **Partial** — collapsible shell only |
| **VG — `localStorage`** | **Not implemented** |
| **VG — `details.html`** | **Not implemented** |
| **Approved extension — TMDB / movies** | **Not implemented** (not required for base examination) |
| **Approved extension — unified search** | **Not implemented** |

Overall **G** and **VG** completion is **still incomplete** (details page, filters, watchlist data, and other VG items remain). Passing grade (**G**) or **VG** is **not** claimed by this documentation.

## Development roadmap

| Phase | Focus | Status |
|-------|--------|--------|
| 00 | Project initialization | Complete (`main`) |
| 01 | Design foundation | Complete (merged to `main`) |
| 01.9 | Design testing documentation | Complete |
| 02 | TVMaze API module | Complete (merged to `main`) |
| 02.5 | API documentation | Complete |
| **03** | **TV show search, cards, rendering, media section layout** | **Complete** (merged to `main` via PR #3) |
| **04** | Loading UX, skeleton cards, error panel, retry, regression review | **Complete** on `feature/search-states` (three implementation commits + Phase 04.4 review; documentation in Phase 04.5) |
| **05+** | Active sort/filter, watchlist data + `localStorage`, `details.html`, TMDB extension, carousel data | Planned |
| **09** (future) | Optional client-side filter to hide titles without poster images (off by default; **Ingen bild** fallback preserved for visible titles) | Planned — not implemented |

### Phase 04 commits (`feature/search-states`)

1. `bfbd033` — `feat(ui): add search loading lifecycle and submit feedback`
2. `4947893` — `feat(ui): add neon glass skeleton loading cards`
3. `1f4430c` — `feat(ui): improve search error feedback with retry`

Phase **04.4** was a documentation-only regression and accessibility **review step** (no additional application commit). See [TESTING.md](TESTING.md).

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

1. Clone the repository and check out `feature/search-states` (or `main` after Phase 04 merge).
2. Serve the project root over HTTP (required for ES modules).
   - **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
3. Open the served URL. Use the search form on the dashboard — results appear under **TV Shows**; loading shows skeleton cards; failures show the error panel with **Try again**.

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