# Cineverse

**Explore beyond the screen.**

Cineverse is a movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It uses a **Neon Liquid Glass** visual identity with a cinematic dashboard layout. It is a discovery guide—not a streaming service.

## Project status

| Area | Status |
|------|--------|
| Design foundation (HTML/CSS) | **Complete** (merged to `main` via PR #1) |
| TVMaze API module (`scripts/api/tvmaze.js`) | **Complete** (merged to `main` via PR #2) |
| TV show search UI and result rendering (Phase 03) | **Complete** (merged to `main` via PR #3) |
| Search loading, skeleton cards, error + retry (Phase 04) | **Complete** (merged to `main` via PR #4) |
| TV show details page and episodes (Phase 05) | **Complete** on `feature/tv-show-details` (six implementation commits + Phase **05.7** documentation review at HEAD `69fd801`) — **not merged to `main` at documentation time** |
| Sorting and genre filtering (client-side) | **Implemented** — `#tv-genre-select` and `#sort-select` re-render cached `searchResults` (no extra API) |
| Watchlist data and `localStorage` for watchlist | **Implemented** — `scripts/storage/watchlistStorage.js`, panel in `scripts/watchlist.js` |
| TMDB movies (**approved extension**, not an original examination requirement) | **Implemented** — `scripts/api/tmdb.js`, Movies mode in `scripts/search/mediaMode.js` |
| Featured carousel data / Top 10 browsing | **Planned** — see [Future Discover browsing](#future-discover-browsing-top-10) |

The UI includes a featured carousel shell (placeholder), semantic search form, **TV Shows** and **Movies** modes with Neon Liquid Glass cards, browse rows (All / Top rated / Latest), loading skeleton placeholders, glass error panels with **Try again**, a watchlist panel with `localStorage` persistence, footer attribution, and **details** for TV (`details.html`) and movies (same page, `type=movie`).

See [TESTING.md](TESTING.md) for verification logs, regression notes, and known limitations.

## Repository contents

```
cineverse/
├── index.html              # Discover dashboard; imports scripts/main.js
├── details.html            # TV show details + episodes; imports scripts/details.js
├── styles/
│   ├── style.css           # Tokens, layout, cards, media sections, shared glass
│   └── details.css         # Details page layout and cinematic glass
├── assets/images/bg.png    # Fixed background artwork
├── scripts/
│   ├── main.js             # Discover entry — wires form, retry, watchlist, restore lifecycle
│   ├── render.js           # Barrel: Discover search result cards, grid, skeletons
│   ├── render/             # Shared Discover render helpers (showCard, resultsGrid, …)
│   ├── search/           # Search, browse rails, TV/Movies mode, errors, restore, …
│   ├── watchlist.js        # Watchlist list + details-page add/remove
│   ├── watchlistPanel.js   # Watchlist drawer open/close
│   ├── details.js          # Details page entry
│   ├── details/            # Show metadata view, summary text, back navigation, load flow
│   ├── episodes.js         # Barrel: exports loadEpisodes()
│   ├── episodes/           # Grouping, season nav, episode list states
│   ├── storage.js          # Barrel: show ID + Discover session storage + detail links
│   ├── storage/            # localStorage vs sessionStorage helpers
│   ├── showDisplay.js      # Shared title/genre/rating/image fallbacks (Discover + details)
│   ├── dom.js              # setTextContent, resolveMetaText
│   ├── validation.js       # isPositiveInteger (API + UI)
│   ├── api/
│   │   ├── tvmaze.js       # TVMaze fetch layer (ES module, no DOM)
│   │   └── tmdb.js         # TMDB movies (extension; requires config.js)
│   └── config.example.js   # TMDB key template (copy to config.js locally)
├── TESTING.md              # Manual and automated verification log
└── README.md
```

`scripts/config.js` is gitignored and must not be committed.

## Search and rendering architecture (Phase 03 + 04)

Three layers keep responsibilities separate (examination-friendly):

```text
User submit or Try again → scripts/search/search.js executeSearch()
                        → scripts/api/tvmaze.js (fetch, normalize)
                        → scripts/search/searchState.js (searchState.searchResults)
                        → scripts/render.js → renderResults() / skeleton / createShowCard()
                        → #results-grid DOM
```

| Module | Responsibility |
|--------|----------------|
| **`scripts/main.js`** | Entry only — attaches listeners; watchlist, browse rails, media mode/back nav, restore lifecycle |
| **`scripts/search/search.js`** | `executeSearch()`, submit/retry handlers, `setSearchLoading()`, result render orchestration |
| **`scripts/search/searchState.js`** | `searchState`, client-side filter/sort (`buildDisplayedShows`) |
| **`scripts/search/searchErrors.js`** | Inline validation + API + card navigation error UI |
| **`scripts/search/restoreSearch.js`** | `pageshow` search restoration via `scripts/storage.js` |
| **`scripts/search/browseShows.js`** | TV browse rows (All / Top rated / Latest) via `getShowsPage()` |
| **`scripts/search/browseMovies.js`** | Movie browse rows (TMDB; extension) |
| **`scripts/search/mediaMode.js`** | TV Shows vs Movies panels, copy, and nav state |
| **`scripts/search/browseVisibility.js`** | `syncBrowseVisibility()` — browse vs search results, TV vs Movies sections |
| **`scripts/search/backToBrowse.js`** | Clear search, restore browse, header **Back to Discover** |
| **`scripts/render/`** + **`scripts/render.js`** | `createShowCard(show)` as semantic `<a>` links to `details.html`; `renderResults(...)`; skeleton helpers — DOM only, no fetch |
| **`scripts/details/renderShow.js`** | `renderShowDetail()` — poster, metadata, summary text into `#show-details` |
| **`scripts/episodes/render.js`** | Season nav buttons + episode list DOM |
| **`scripts/api/tvmaze.js`** | No DOM; `searchShows`, `getShowById`, `getEpisodes` with shared error handling |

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

- **`searchState.isSearchInProgress`** is the in-memory flag for an active search request. It is set only inside **`setSearchLoading(loading, context)`** in `search.js`.
- **`setSearchLoading(true, …)`** disables the submit button, sets “Searching…”, sets `#results-grid` `aria-busy="true"`, writes the loading text to `#loading-message-text`, hides `#results-empty`, and calls **`renderSkeletonResults(resultsGrid, 6)`**.
- **`setSearchLoading(false, …)`** (always from `finally`) restores the submit label, `aria-busy="false"`, clears status text, removes skeleton cards, and re-enables the retry button when present.
- **Guards:** `handleSearchSubmit`, `executeSearch`, and `handleRetryClick` return early when `isSearchInProgress` is already true.

### Skeleton card architecture (`scripts/render/skeletonCards.js`)

- **`createSkeletonCard()`** — decorative `article.show-card.show-card--skeleton` with `aria-hidden="true"`.
- **`renderSkeletonResults(grid, count)`** — idempotent: removes existing skeletons, appends six cards by default.
- **`removeSkeletonCards(grid)`** — removes `.show-card--skeleton` nodes only.
- **`renderResults()`** calls `removeSkeletonCards()` before rendering real cards or empty states.
- **CSS:** translucent pink/violet glass surfaces; continuous low-opacity **shimmer** on placeholders; **`prefers-reduced-motion: reduce`** removes skeleton shimmer.

### Shared search and retry: `executeSearch()`

- **`handleSearchSubmit`** — validates trim; empty/whitespace shows inline validation and restores initial empty (**no API**); valid queries clear `lastFailedSearchQuery` then call **`executeSearch(query, context)`**.
- **`handleRetryClick`** — repeats **`lastFailedSearchQuery`** then calls the same **`executeSearch()`**.
- **`executeSearch()`** clears prior API/validation UI, removes result/skeleton cards, runs **`setSearchLoading(true)` → `searchShows()` → success or error path → `setSearchLoading(false)`** in `finally`.

### Error panel and **Try again**

- **`#error-message`** — Neon Liquid Glass panel with **Try again**; query rendered via **`textContent`** only.
- **`role="alert"`** on **`.search-error__alert`**; retry button **outside** the alert region.
- While the error is visible, **`#results-empty` is hidden**.

**English missing-data fallbacks on cards:** **No image**, **No genre**, **No rating**. Rating `0` is shown as a numeric rating with gold styling, not as “No rating”.

## TV show details architecture (Phase 05)

```text
details.html → scripts/details.js
            → resolveDetailsShowId() (scripts/storage.js)
            → getShowById() → renderShowDetail() (textContent + HTML→plain summary)
            → on success: #episodes-section visible → scripts/episodes.js loadEpisodes()
            → getEpisodes() → season buttons + episode list (cached per session)
```

| Topic | Behavior |
|--------|----------|
| **Navigation from Discover** | Valid result cards are `<a class="show-card" href="details.html?id=…&query=…">`; normal activation saves `cineverse.selectedShowId` in `localStorage` |
| **Show ID resolution** | If URL has `id`, it **must** parse; invalid → page error, **no** `localStorage` fallback. If `id` is absent, `readSelectedShowId()` from `localStorage`; else page error |
| **Back to Discover** | Click handler writes optional `query` to `sessionStorage` and sets restore flag; Discover `pageshow` restores grid or re-runs search when needed |
| **Show vs episodes** | Independent loading, error, and empty states; `#episodes-section` stays **hidden** until show load succeeds |
| **Summary** | API returns HTML string; UI uses `DOMParser` + **`textContent`** on `#show-summary` (no `innerHTML` for user-facing summary) |
| **Seasons** | Native `<button>` controls with `aria-pressed` and `aria-controls="episode-list"`; switching seasons uses in-memory cache (no extra episode API calls) |

**English fallbacks on details:** **No image**, **No genre**, **No rating**, **No summary**, **No premiere date**, **No status**, **No language**. Episode labels use **No season**, **No episode number**, **No episode title** when data is missing. Rating `0` uses the same `Number.isFinite` rule as Discover cards.

## TV Shows section and filters

- Section heading: **TV Shows** with a TV icon (`#tv-shows-heading`, `#results`).
- **Genre:** `<select id="tv-genre-select">` — shared control for the active tab; options are built from sampled browse titles (TV via TVMaze pages, movies via TMDB browse). Filters search results and browse rows (with extra TMDB pages loaded when a genre needs more matches).
- **Sort:** `<select id="sort-select">` — **Name (A–Z)** or **Name (Z–A)** (`localeCompare`, `"en"`); applied to search results and the **All TV shows** / **All movies** browse rows. **Top rated** / **Latest** keep their own ordering.
- Changing genre or sort does **not** re-run search API calls; `initResultsControls` re-renders cached search results and refreshes browse from filters.

## Watchlist panel

- Toggle: `#watchlist-toggle` (`aria-expanded`, `aria-controls="watchlist-panel"`).
- Panel: `#watchlist-panel` — desktop: third column when open (`≥75rem`); smaller viewports: slide-in drawer.
- Close: panel close button; **Escape** closes when open.
- **Implemented:** `scripts/storage/watchlistStorage.js` persists titles with `mediaType` (`tv` / `movie`); list UI in `scripts/watchlist.js`; add/remove from cards and details.

## TVMaze API module

File: `scripts/api/tvmaze.js`. Base URL: `https://api.tvmaze.com`. Uses `fetch` with shared `fetchJson()` error handling. No DOM access.

### `searchShows(query)`

- **Returns:** `Promise<Array<ShowSummary>>`. Empty array when TVMaze has no matches (not an error).
- Used from **`scripts/search/search.js`** on the search page.

### `getShowById(id)` / `getEpisodes(showId)`

- **Returns:** normalized show detail (including optional `summary` HTML string) and episode rows (`season`, `number`, `name`, etc.).
- Used from **`scripts/details.js`** and **`scripts/episodes.js`** on the details page.

Episode display labels such as `S1E1 Pilot` are formatted in **`scripts/episodes.js`** (UI responsibility).

## Technology stack

- HTML5, CSS3, vanilla JavaScript (ES modules)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [TVMaze API](https://www.tvmaze.com/api) — TV shows (no API key)
- [TMDB API](https://developer.themoviedb.org/docs/getting-started) — movies (**approved extension**; requires `scripts/config.js`)
- `localStorage` / `sessionStorage` — show selection, watchlist, and Discover search restoration
- Local development via HTTP (e.g. Live Server)

## Examination objectives (honest summary)

| Requirement | Status |
|-------------|--------|
| **G — TVMaze search in UI** | **Implemented** — form search → cards in `#results-grid` (Phase 03–04, `main`) |
| **G — Show details** | **Implemented** — `details.html` + `getShowById` in UI (`feature/tv-show-details`) |
| **G — Episodes** | **Implemented** — season navigation + `getEpisodes` in UI (same branch) |
| **G — Attribution** | **Implemented** in footer (**Data from TVmaze**) |
| **G — Missing-data fallbacks** | **Implemented** (English copy) on TV cards and details / episode labels |
| **G — Loading feedback during search** | **Implemented** (Phase 04) — status region, `aria-busy`, skeleton cards |
| **G — API / network error feedback + recovery** | **Implemented** (Phase 04) — error panel and **Try again** |
| **VG — Sort / genre filter** | **Implemented** — client-side on cached search results (`search/searchState.js`) |
| **VG — Watchlist** | **Implemented** — panel + add/remove + list rendering |
| **VG — `localStorage` (watchlist)** | **Implemented** — `watchlistStorage.js` |
| **VG — `details.html`** | **Implemented** — `details.html` with metadata and episodes (`feature/tv-show-details`) |

**Approved extensions (not original G or VG examination requirements):** TMDB / movies mode and movie details — implemented beyond core TV-only scope; treat as extension in examination narrative.

Git/merge status may lag this documentation — see the project status table at the top.

## Development roadmap

| Phase | Focus | Status |
|-------|--------|--------|
| 00 | Project initialization | Complete (`main`) |
| 01 | Design foundation | Complete (merged to `main`) |
| 01.9 | Design testing documentation | Complete |
| 02 | TVMaze API module | Complete (merged to `main`) |
| 02.5 | API documentation | Complete |
| **03** | **TV show search, cards, rendering, media section layout** | **Complete** (merged to `main` via PR #3) |
| **04** | Loading UX, skeleton cards, error panel, retry, regression review | **Complete** (merged to `main` via PR #4) |
| **05** | TV show cards → details page, metadata, episodes, glass styling, 05.7 docs | **Complete** on `feature/tv-show-details` (six implementation commits + **05.7** verification documented in [TESTING.md](TESTING.md)) |
| **06+** | Watchlist + TMDB movies browse/search (extension); carousel / Top 10 data | **Partial** — watchlist + movies done; carousel data **planned** |
| **09** (future) | Optional client-side filter to hide titles without poster images (off by default; **No image** fallback preserved for visible titles) | Planned — not implemented |

### Phase 05 commits (`feature/tv-show-details`)

1. `2c41166` — `feat(ui): add TV show detail navigation and search restoration`
2. `4c91e46` — `feat(ui): add semantic TV show details page foundation`
3. `80f7e80` — `feat(details): fetch and render TV show metadata from TVMaze`
4. `eeae577` — `feat(details): add episode list with season navigation`
5. `05c6be9` — `feat(ui): refine cinematic glass styling on TV show details page`
6. `69fd801` — `fix(details): improve episode visibility and season focus`

Phase **05.7** is a **documentation and regression review step** (updates `README.md` and `TESTING.md` only). Proposed commit message when approved: `docs: record Phase 05 TV show details verification and status`.

### Phase 04 commits (on `main`)

1. `bfbd033` — `feat(ui): add search loading lifecycle and submit feedback`
2. `4947893` — `feat(ui): add neon glass skeleton loading cards`
3. `1f4430c` — `feat(ui): improve search error feedback with retry`
4. `fe4d36b` — `docs: document search loading and error handling verification`

## Future Discover browsing (Top 10)

Planned for a later phase (no implementation on the current branch):

- Replace placeholder **Featured** carousel with browse **Top 10 TV** and **Top 10 Movies** on arrival; search behavior unchanged.
- **TV first** (TVMaze); movies when TMDB is integrated — no fake or empty movie slides.
- Define ranking criteria before implementation so “Top 10” reflects real data.
- Improve numbered carousel controls (`01` / `02` / `03`): dark glass, readable numbers, selected state, keyboard focus, narrow widths.
- Reuse card rendering and design tokens; keep Featured-specific CSS/JS separate.

## Design direction

- Deep surfaces, neon pink / magenta / violet accents, liquid glass panels
- Typography: **Outfit** (headings), **Inter** (body)
- Responsive breakpoints: primary at `48rem` and `75rem`
- `prefers-reduced-motion` respected in CSS
- Background art: `assets/images/bg.png` (do not replace without approval)

## Local development

1. Clone the repository and check out `feature/tv-show-details` (or `main` for Discover-only through Phase 04).
2. Serve the project root over HTTP (required for ES modules).
   - **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
3. Open the served URL. Search on Discover, then open a show card to view **`details.html`**.

API-only console check (optional):

```javascript
import("./scripts/api/tvmaze.js").then((api) => api.searchShows("girls"));
```

## TMDB configuration (Movies mode)

1. Copy `scripts/config.example.js` to `scripts/config.js`.
2. Replace `YOUR_TMDB_API_KEY_HERE` with your key from [TMDB Settings](https://www.themoviedb.org/settings/api).
3. Never commit `config.js`.

Without a valid key, movie browse/search shows configured-error copy in the UI.

## API attribution

- TV: **Data from TVmaze** linked to https://www.tvmaze.com (footer).
- Movies: TMDB attribution and terms apply when Movies mode is used (footer / extension).

## License

Educational examination project. API data subject to TVMaze and TMDB terms of use.