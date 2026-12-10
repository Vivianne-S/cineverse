# Cineverse — manual testing and verification

This document records manual and simulated verification for Cineverse. It does not certify WCAG compliance or full cross-browser parity.

**Documentation baseline (Phase 05.7):** branch `feature/tv-show-details`, application HEAD `69fd801` (`fix(details): improve episode visibility and season focus`). Six Phase 05 implementation commits on top of `main` (Phases 03–04 merged). Phase **05.7** is a regression review and documentation revision — **application code unchanged** in this step unless a functional defect is found (none found at documentation time). Phase **04.4** and **05.7** are review steps without feature commits.

### Verification method labels (Phase 05+)

| Label | Meaning |
|-------|---------|
| **Owner-confirmed** | Manual check signed off by the project owner (typically Safari / keyboard / VoiceOver) |
| **Live API** | Real TVMaze requests over HTTP |
| **Simulated** | Playwright / browser automation (not a full manual UX pass) |
| **Mocked** | `fetch` route interception or scripted JSON (not live Safari offline) |
| **Static review** | Source inspection without executing the scenario in a browser |
| **Pending** | Documented expectation not executed or not completed |
| **Not performed** | Out of scope for this documentation revision |

### Verification legend

| Label | Meaning |
|-------|---------|
| **Verified** | Executed; outcome matches expected behavior |
| **Partially verified** | Executed; some sub-checks were not performed |
| **Postponed** | Not executed (or not completed) at documentation time |
| **Simulated** | Automated script or browser console (not full manual UX pass) |
| **Pending manual verification** | Documented expectation; awaiting explicit owner sign-off |

---

## Part 1 — Design foundation (Phase 01)

Design verification for the **HTML/CSS UI** on branch `feature/design-foundation`. Application code baseline: commit `429f6e5`. Merged to `main` via PR #1.

**Note:** Phase 03 changed search/discovery markup (semantic `<form>`, **TV Shows** section, genre **dropdown** instead of pills, `scripts/main.js`). Part 1 tables below describe the **Phase 01** baseline unless noted.

### Test environment (design)

| Item | Detail |
|------|--------|
| Branch | `feature/design-foundation` (historical) |
| Application code baseline | `429f6e5` |
| Application | Static `index.html` + `styles/style.css` (no application JavaScript in UI at that phase) |
| Server | Local HTTP (e.g. VS Code Live Server) |
| Primary browser (manual) | Safari (desktop, macOS) |
| Secondary browsers | Not tested in this phase |

### Responsive viewport matrix

The project owner confirmed **responsive layout and composition** at these widths in Safari:

| Width (px) | Result |
|------------|--------|
| 320 | Pass — confirmed by project owner |
| 390 | Pass — confirmed by project owner |
| 768 | Pass — confirmed by project owner |
| 1024 | Pass — confirmed by project owner |
| 1440 | Pass — confirmed by project owner |
| 1920 | Pass — confirmed by project owner |

### Additional manual checks (design)

| Check | Status |
|-------|--------|
| 200% zoom, no horizontal overflow | Pending manual verification |
| Keyboard navigation | Pending manual verification |
| Visible focus indicators | Pending manual verification |
| Text readability over neon background | Pending manual verification |

### Component verification (design, historical)

| Area | Static verification | Responsive (owner, six viewports) |
|------|---------------------|-----------------------------------|
| Background (`bg.png` via `.app-background`) | Asset path in CSS; file tracked | Confirmed at listed widths |
| Navigation rail | Semantic `nav`, skip link, `aria-label` / `aria-current` | Confirmed at listed widths |
| Featured carousel | Placeholder slide; controls `disabled` | Confirmed at listed widths |
| Search | Label + `#search-query` | Confirmed at listed widths |
| Discovery / results area | Hooks for grid and empty state | Confirmed at listed widths |
| Watchlist | Panel markup and empty state | Confirmed at listed widths |
| Footer | **Data från TVmaze** link | Confirmed at listed widths |

### Integration hooks (updated for Phase 03)

| Hook | Purpose |
|------|---------|
| `#main-content` | Skip target, main landmark |
| `#search-form` | Semantic `<form>`; `submit` → `scripts/main.js` |
| `#search-query` | Search input |
| `#search-validation-error` | Inline validation (`aria-describedby` when invalid) |
| `#results` | TV Shows section (`media-section--tv`) |
| `#tv-shows-heading` | Section title; `aria-labelledby` for `#results-grid` |
| `#tv-genre-select` | Genre filter (client-side; default **Alla**) |
| `#sort-select` | Sort (name A–Ö or rating desc; no re-fetch) |
| `#loading-message` | Visually hidden `role="status"` live region (`#loading-message-text`); always in DOM (Phase 04) |
| `#error-message` | Glass API error panel; `role="alert"` on `.search-error__alert`; **Try again** outside alert |
| `#error-retry-button` | Explicit retry → `executeSearch(lastFailedSearchQuery)` |
| `#results-grid` / `#results-empty` | Card grid; persistent empty state node |
| `#movies` | Hidden Movies scaffold (TMDB later) |
| `#watchlist-panel` / `#watchlist-toggle` | Collapsible watchlist |
| `#watchlist-list` | Dynamic list root (empty, hidden) |

`index.html` loads `scripts/main.js` as `type="module"`.

### Design sign-off

**Design foundation (HTML/CSS UI):** responsive behavior confirmed by the project owner at 320–1920 px in Safari (Phase 01).

---

## Part 2 — TVMaze API module (Phase 02)

Module: `scripts/api/tvmaze.js`. Exported functions: `searchShows`, `getShowById`, `getEpisodes`. Return contracts are defined in [README.md](README.md).

### Test environment (API)

| Item | Detail |
|------|--------|
| Branch | `feature/tvmaze-api` (merged to `main`) |
| Code baseline | `9f0b40a` (includes response filter hardening) |
| Live API runner | Node.js (ES module import) |
| Browser | Safari + Live Server, 2026-12-09 |

### 2.1 Live API (Node) — **Verified**

| Scenario | Result |
|----------|--------|
| `searchShows("girls")` | **Verified** — 10 results |
| Trimmed vs untrimmed query | **Verified** — identical sets |
| `Law & Order` encoding | **Verified** |
| Empty / whitespace-only query | **Verified** — throw before network |
| Invalid query types | **Verified** — throw before network |
| No matches | **Verified** — `[]` |
| `getShowById(1)` / `getEpisodes(1)` | **Verified** |
| Invalid IDs / 404 | **Verified** |

### 2.2 Browser (Safari, API via dynamic import) — **Verified** / **Postponed**

| Scenario | Result |
|----------|--------|
| Module load; exports | **Verified** |
| Live search, detail, episodes | **Verified** |
| Validation and 404 cases | **Verified** |
| Offline / DevTools offline | **Postponed** |

### 2.3 Simulated responses (Node `fetch` mock) — **Verified**

Cases C1–C9 and nested-array hardening (`9f0b40a`) — **Verified** (see prior revision of this document for tables).

**Not re-run in browser after Phase 03 UI integration** (low risk; UI uses same `searchShows`).

---

## Part 3 — TV show search UI (Phase 03)

Eight commits on `feature/tv-show-search` from `f257f05` through `8ccde3f`. See [README.md](README.md) for architecture.

### Test environment (Phase 03)

| Item | Detail |
|------|--------|
| Branch | `feature/tv-show-search` |
| HEAD | `8ccde3f` |
| Server | Local HTTP (`python3 -m http.server` and/or Live Server) |
| Primary verification | Automated/browser simulation during implementation; owner manual pass before commit approval |

### 3.1 Regression review (code + executed checks)

| Area | Review result |
|------|----------------|
| Semantic search `<form>` + `preventDefault` | **Verified** — `scripts/discover/searchController.js` `handleSearchSubmit` |
| TVMaze integration | **Verified** — `import { searchShows }` from `./api/tvmaze.js` |
| `searchResults` state | **Verified** — updated on successful search |
| Overlapping requests | **Verified** — `isSearchInProgress` + `submit` disabled in `try/finally` |
| Empty / whitespace-only input | **Verified** — trim + inline message; API not called |
| Inline validation | **Verified** — `#search-validation-error`, `aria-invalid`, bar `--invalid`; cleared on `input` |
| API / network errors (Phase 03 baseline) | **Superseded by Phase 04** — see §4.3 (glass panel, retry; empty hidden while error visible) |
| `createShowCard` / DOM factory | **Verified** — BEM, no `innerHTML`, lazy posters |
| Neon Liquid Glass card CSS | **Verified** in implementation testing (2:3, grid, hover) |
| Swedish fallbacks | **Verified** — **Ingen bild**, **Ingen genre**, **Inget betyg** |
| Rating `0` | **Verified** — `Number.isFinite`; `show-card__rating--has-value`; not fallback text |
| Repeated searches | **Verified** — `removeDynamicResultCards` + `renderResults` clear `.show-card` |
| No-results copy | **Verified** — `hasSearched: true` → “No matching shows” |
| Initial empty after invalid submit | **Verified** (after fix in `74fb67f`) — `renderResults(..., { hasSearched: false })` on empty query |
| `#results-empty` preserved | **Verified** — toggled with `hidden`, not removed |
| Responsive card grid | **Simulated** — viewport widths 320, 390, 1024 in browser emulation |
| Collapsible watchlist | **Partially verified** — toggle markup and CSS; full keyboard/owner pass **pending** |
| TV Shows section + genre/sort controls | **Verified** — `#tv-genre-select`, `#sort-select` enabled; logic in `scripts/discover/` |
| Hidden Movies scaffold | **Verified** — `#movies` `hidden`, `display: none` |
| Syntax / whitespace | **Verified** — `node --check` on all `scripts/**/*.js` barrels and submodules; `git diff --check` clean at HEAD |
| Credentials / debug noise | **Verified** — no secrets tracked; no `console.log` debug in `scripts/` |

### 3.2 Empty-state bug fix (documented)

**Issue:** After a successful search, submitting an empty query cleared cards via `removeDynamicResultCards` but could leave `#results-empty` hidden, so the grid looked blank without initial or no-results messaging.

**Fix (commit `74fb67f`):** Call `renderResults([], resultsGrid, resultsEmpty, { hasSearched: false })` when validation fails on empty/whitespace query. Same `hasSearched: false` path used after API errors.

**Verified (simulated browser, 2026-12-09):** empty submit after results and after no-results both restore *Your next favorite awaits* and remove `results-empty--no-results`.

### 3.3 Automated / agent browser tests — **Simulated**

| Scenario | Result |
|----------|--------|
| Search `girls` via form | **Verified** — 10 `.show-card` elements |
| No matches query | **Verified** — “No matching shows”, 0 cards |
| Empty submit after success / no-results | **Verified** — initial empty copy |
| Repeat search | **Verified** — cards replaced |
| `#movies` hidden | **Verified** |
| Horizontal overflow (selected widths) | **Verified** — no overflow at 320, 390, 1024 in emulation |

### 3.4 Pending manual verification (project owner)

| Scenario | Status |
|----------|--------|
| Full Safari UX pass on Live Server after Phase 03 merge | **Pending manual verification** |
| Watchlist open/close at `≥75rem` (main column reflow) vs drawer `<75rem` | **Pending manual verification** |
| Keyboard: watchlist toggle, Escape, focus return | **Pending manual verification** |
| 200% zoom, long titles, missing images in real searches | **Pending manual verification** |
| Offline API error in browser (not Node mock) | **Pending manual verification** |
| Responsive grid at all six design widths with real cards | **Pending manual verification** (emulation only so far) |
| Chrome / Firefox smoke | **Not performed** |
| VoiceOver / screen reader on cards and empty states | **Not performed** |

### 3.5 Safari `SyntaxError` (unresolved)

During early Phase 03 testing, a **Safari `SyntaxError` on reload** was reported while search still appeared to work. **Root cause has not been confirmed** (no reproducible stack tied to application source). This document does **not** attribute the error to a specific external cause. **Pending:** reproduce with exact line/file from Safari console if it recurs. **Still open** after Phase 04 and Phase 05.

---

## Part 4 — Search loading, skeleton, error and retry (Phase 04)

Three implementation commits on `feature/search-states`:

| Commit | Message |
|--------|---------|
| `bfbd033` | `feat(ui): add search loading lifecycle and submit feedback` |
| `4947893` | `feat(ui): add neon glass skeleton loading cards` |
| `1f4430c` | `feat(ui): improve search error feedback with retry` |

### Test environment (Phase 04)

| Item | Detail |
|------|--------|
| Branch | `feature/search-states` |
| HEAD | `1f4430c` (implementation); Phase 04.4 review at same HEAD |
| Server | Local HTTP (`python3 -m http.server` and/or Live Server) |
| Verification mix | Real TVMaze API, simulated `fetch` in browser (CDP), static code review; owner manual sign-off for Phase 04.3 |

### 4.1 Six lifecycle states — regression (Phase 04.4)

| State | Method | Result |
|-------|--------|--------|
| Initial | **Simulated** CDP | **Verified** — empty visible; no skeleton, error, or loading status |
| Validation (empty / whitespace) | **Simulated** CDP | **Verified** — inline validation; **0 API calls**; `aria-invalid` + `aria-describedby` |
| Loading | **Simulated** pending `fetch` + **Real API** | **Verified** — 6 skeletons, `aria-busy="true"`, status text, submit disabled |
| Successful results | **Real API** (e.g. `girls`) | **Verified** — result cards; skeleton/status cleared |
| No results | **Real API** | **Verified** — “No matching shows”; no error panel |
| API error | **Simulated** network reject / HTTP 500 | **Verified** — error panel; `#results-empty` hidden; 0 skeleton after completion |

Only one dominant results-area presentation in steady state; loading skeletons are not shown together with final results, empty copy, or the error panel (see §4.6 for accessibility tree note).

### 4.2 Loading and skeleton — **Verified** / **Simulated**

| Check | Method | Result |
|-------|--------|--------|
| `isSearchInProgress` only via `setSearchLoading` | **Static review** | **Verified** |
| Loading cleanup in `finally` | **Static review** + **Simulated** | **Verified** |
| Exactly six skeleton cards while pending | **Simulated** CDP | **Verified** |
| No skeleton outside loading | **Simulated** lifecycle | **Verified** |
| `aria-hidden="true"`; no focusable / fake text | **Simulated** CDP | **Verified** |
| Skeleton hover disabled | **Static** CSS | **Verified** |
| Shimmer + `prefers-reduced-motion` off | **Static** CSS | **Verified** |
| Cleanup after success, no-results, network/HTTP failure | **Simulated** + **Real API** | **Verified** |
| Repeated searches | **Real API** + **Simulated** | **Verified** — no stale cards or status text |
| Overlapping form submit | **Simulated** CDP | **Verified** — second submit blocked while in progress |

### 4.3 Error panel and retry — **Verified** / **Simulated** / **Owner-confirmed**

| Check | Method | Result |
|-------|--------|--------|
| Network rejection | **Simulated** `fetch` reject | **Verified** — error visible; skeleton removed after completion |
| HTTP 500 | **Simulated** `fetch` mock | **Verified** — same cleanup |
| Loading cleanup after failed retry | **Simulated** CDP | **Verified** — submit label, `aria-busy`, status text, `sk: 0` |
| Multiple consecutive failed explicit retries | **Simulated** CDP | **Verified** — one fetch per click; error remains until success |
| Successful recovery after failures | **Simulated** retry + mock/real success | **Verified** |
| One request per retry while overlapping clicks | **Simulated** pending retry | **Verified** — `fetchCalls: 1` |
| Retry uses stored query after input edit | **Simulated** CDP | **Verified** — input reset to stored query |
| Query rendered with `textContent` (XSS-safe) | **Simulated** CDP | **Verified** — no element children in query node |
| Retry button outside `role="alert"` | **Static** HTML + **Simulated** | **Verified** |
| Focus moves to search input when retry starts | **Simulated** CDP | **Verified** |
| Error does not compete with `#results-empty` | **Simulated** DOM (`hidden`) | **Verified** in steady state |

**Stale failed-query correction (pre-commit 04.3):** `lastFailedSearchQuery` is cleared on **empty and whitespace-only** manual submits as well as valid submits and success, so retry cannot replay a stale query after validation (**Static review** + **Simulated** — retry after whitespace submit performs **0** fetches).

#### Project owner manual checklist (Phase 04.3) — **9/9 Owner-confirmed**

Visual and interaction sign-off completed by the project owner before Phase 04.3 commit:

1. Error panel glass layout and accents
2. **Try again** gradient button and refresh icon
3. Last search query display
4. Error vs empty-state separation
5. Skeleton shimmer and glass surfaces
6. Loading submit feedback
7. Retry after editing the search field (uses stored query)
8. Focus behavior when starting retry
9. Responsive error + skeleton presentation (owner viewport pass)

This checklist confirms **UX/visual** acceptance; it does **not** certify WCAG or screen reader compliance.

### 4.4 Swedish fallbacks and rating `0` — **Verified**

| Check | Method | Result |
|-------|--------|--------|
| **Ingen bild** / **Ingen genre** / **Inget betyg** | **Simulated** `createShowCard` import | **Verified** — fallbacks in `showDisplay.js`, used from `render/showCard.js` |
| Rating `0` with `show-card__rating--has-value` | **Simulated** `createShowCard` | **Verified** — displays `0`, not fallback text |

### 4.5 Responsive verification (Phase 04) — **Partially verified**

Do **not** overstate coverage. Methods are **simulated** CDP viewport emulation unless noted.

| Width (px) | Loading / results | Error panel visible | Horizontal overflow (error where tested) |
|------------|-------------------|---------------------|----------------------------------------|
| 320 | **Simulated** / **Real API** in session | **Simulated** | **Verified** — no overflow |
| 390 | **Simulated** / **Real API** | **Simulated** | **Verified** — no overflow |
| 768 | **Simulated** | **Simulated** | **Verified** — no overflow |
| 1024 | **Simulated** | Not explicitly re-tested in 04.4 error pass | **Verified** — no overflow (layout check) |
| 1440 | **Simulated** | **Simulated**; watchlist open stick test | **Verified** — no overflow with watchlist open |
| 1920 | **Not explicitly tested** for Phase 04 error-state layout | **Not verified** in Phase 04.4 automation | Owner Phase 01 responsive pass covered general layout at 1920 |

Disabled `#tv-genre-select` / `#sort-select` and hidden `#movies` — **Verified** (**Static** + CDP). Watchlist toggle behavior unchanged — **Partially verified** (see pending list).

### 4.6 Accessibility review (Phase 04.4) — **Static** / **Simulated**; not full compliance

| Topic | Result |
|-------|--------|
| Semantic search form, labels | **Static** — **Verified** |
| Persistent status region, `aria-busy` lifecycle | **Simulated** — **Verified** |
| Error `alert`; retry outside alert | **Static** + **Simulated** — **Verified** |
| Decorative SVG `aria-hidden` | **Static** — **Verified** |
| `:focus-visible` on retry and form controls | **Static** — **Verified** |
| Reduced motion (skeleton shimmer) | **Static** CSS — **Verified** |
| **Screen reader** end-to-end | **Not performed** — **Pending** |
| **200% zoom** reflow | **Not performed** as owner test — **Pending** |
| **Text contrast** on glass over background | **Not measured** — **Pending** |

**Accessibility snapshot observation:** In some automated accessibility snapshots, both error headings and empty-state headings can appear in the tree around the same time. **DOM checks** on steady-state API error (`#results-empty.hidden === true`) did not confirm competing visible empty messaging. **No confirmed browser or tooling root cause** has been established for snapshot-only duplication; treat as **pending** manual SR/DOM verification.

**Accessibility compliance is not fully verified** by this project documentation.

### 4.7 Syntax and repository checks (Phase 04.5 documentation revision)

| Check | Result |
|-------|--------|
| `node --check scripts/main.js` | Pass |
| `node --check scripts/render.js` | Pass |
| `git diff --check` (documentation edit) | Pass at edit time |
| Credentials in tracked application files | Only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |

---

## Part 5 — TV show details and episodes (Phase 05)

Six implementation commits on `feature/tv-show-details` from `2c41166` through `69fd801`. See [README.md](README.md) for navigation and details architecture.

### Test environment (Phase 05)

| Item | Detail |
|------|--------|
| Branch | `feature/tv-show-details` |
| HEAD | `69fd801` |
| Server | Local HTTP (`python3 -m http.server` on `127.0.0.1:8766` and/or Live Server) |
| Phase 05.7 automation | Playwright (`/tmp/cineverse-057-regression.mjs`) where noted below |

### 5.1 — Project owner manual checks (recorded separately)

These were **not** re-run as part of Phase 05.7 automation. They remain the authoritative Safari / keyboard / VoiceOver evidence.

#### Phase 05.1 — Discover navigation and restoration (**Owner-confirmed**, Safari, 15/15)

Includes same-tab and cross-tab search restoration, **native browser Back** (separate from the **Back to Discover** link), and back-forward cache behavior where applicable. See Phase 05.1 commit review in project history.

#### Phase 05.4 — Details VoiceOver smoke (**Owner-confirmed**)

VoiceOver pass on the details page after episodes were wired (headings and episode region).

#### Phase 05.5 — Layout and assistive tech (**Owner-confirmed**, Safari)

Wide and narrow Safari layout for The 100; keyboard and VoiceOver after cinematic glass styling.

#### Phase 05.6 — Season focus, VoiceOver, Back (**Owner-confirmed**, Safari)

- Narrow Safari: season navigation and **visible keyboard focus** on season buttons.
- VoiceOver: **Episodes** heading and **selected season** state.
- **Back to Discover** restores Discover search field and results (same-tab flow).

**Formal WCAG contrast measurement on details glass surfaces:** **Pending** (not performed).

### 5.2 — Show ID and URL precedence (Phase 05.7 regression)

| Scenario | Method | Result |
|----------|--------|--------|
| Invalid URL `?id=bad` with valid `localStorage` show id `6` | **Simulated** | **Verified** — page error; `#show-details` hidden; **0** TVMaze requests |
| Absent URL `id`, valid stored id `6` | **Simulated** + **Live API** | **Verified** — loads **The 100**; **2** TVMaze requests measured (show + episodes) |
| Absent URL `id`, no stored id | **Simulated** | **Verified** — page error; **0** TVMaze requests |
| URL `id=42264` with stored id `6` | **Simulated** + **Live API** | **Verified** — explicit URL wins (title **36 dagar på gatan**, not The 100) |
| `resolveDetailsShowId()` contract (`id` param blocks storage fallback when invalid) | **Static review** | **Verified** — `scripts/storage.js` |

### 5.3 — Back to Discover, restoration, and native Back

| Scenario | Method | Result |
|----------|--------|--------|
| **Back to Discover** same tab with `query=The%20100` | **Simulated** | **Verified** — `sessionStorage` query **The 100** before `pageshow` consumes restore flag; Discover shows **6** cards after return (live API count for that query) |
| **Back to Discover** from details opened in a **new tab** (modified click from Discover) | **Simulated** | **Verified** — new tab session receives query **The 100** in `sessionStorage` after Back (per-tab `sessionStorage`) |
| **Native browser Back** (Safari) | **Owner-confirmed** (05.1) | **Verified** by owner — not duplicated in 05.7 automation |
| Cached UI vs new search on Discover return | **Simulated** + **Static review** | **Partially verified** — `handleDiscoverPageShow` skips `executeSearch` when in-memory/UI already match; **Simulated** return after `girls` search → details → Back measured **2** search API calls total (**1** on initial search, **1** additional after return — restoration issued a new search when grid state did not match). Request counts **only where measured** |
| bfcache / `pageshow` without new search when grid matches | **Owner-confirmed** (05.1) + **Static review** | **Verified** by owner and by `discoverUiMatchesCompletedSearch` / `memoryMatchesCompletedSearch` logic |

### 5.4 — Show metadata (independent state)

| Scenario | Method | Result |
|----------|--------|--------|
| The 100 (`id=6`) live metadata | **Live API** + **Simulated** | **Verified** — title, poster, genres, summary text; rating **7.7** with `show-details__rating--has-value` at test time (**live API data — may change**) |
| Summary measure (`max-width` ~65ch) | **Simulated** | **Verified** — computed `max-width` **656px** on `#show-summary` |
| Invalid show id `99999999` | **Live API** + **Simulated** | **Verified** — show error visible; `#episodes-section` **hidden**; **1** TVMaze request (show only) |
| Show slow / in-flight | **Mocked** delay on `shows/6` | **Verified** — `#episodes-section` **hidden** while show loading; visible after success |
| Swedish fallbacks on show fields | **Mocked** show `id=88` | **Verified** — **Ingen bild**, **Ingen genre**, **Inget betyg**, **Ingen sammanfattning**, **Ingen status**, **Inget språk** |
| Rating **0** on details | **Mocked** show `id=77` | **Verified** — displays **0** with `--has-value`, not **Inget betyg** |
| Rating **0** on Discover cards | **Static review** (+ Phase 03 simulated) | **Verified** — `Number.isFinite` in `showDisplay.js` / `render/showCard.js` |

### 5.5 — Episodes (independent loading, error, empty)

| Scenario | Method | Result |
|----------|--------|--------|
| Episode list hidden until show succeeds | **Simulated** | **Verified** (05.6 behavior) |
| The 100 — season buttons | **Live API** + **Simulated** | **Verified** — **7** season buttons |
| First episode label Season 1 (default selection) | **Static review** + **Live API** | **Verified** — default selected season is first key; live label **S1E1 Pilot** expected when Season 1 is pressed (automation read list **after** Season 2 click in one run — not used as default-season evidence) |
| Season switch — extra API calls | **Simulated** + **Live API** | **Verified** — **0** additional TVMaze requests after switching to Season 2 (count **2** before and after click) |
| Empty episode array `[]` | **Mocked** | **Verified** — empty message; show title still **The 100** |
| Episode HTTP 500 | **Mocked** | **Verified** — episode error visible; loading hidden; show summary remains |
| Episode label fallbacks | **Mocked** | **Verified** — **Ingen säsong Inget avsnittsnummer Inget episodnamn** |
| `aria-pressed` / `aria-controls="episode-list"` | **Static review** | **Verified** — `scripts/episodes.js`, `details.html` (05.6) |

### 5.6 — Layout, keyboard, accessibility (details)

| Check | Method | Result |
|-------|--------|--------|
| Narrow / wide details layout (The 100) | **Owner-confirmed** (05.5) | **Verified** by owner |
| Season button keyboard focus (narrow) | **Owner-confirmed** (05.6) | **Verified** by owner |
| VoiceOver: Episodes heading + selected season | **Owner-confirmed** (05.6) | **Verified** by owner |
| Details glass text contrast | **Pending** | Formal measurement **not performed** |
| 200% zoom on details page | **Not performed** in 05.7 | **Pending** |

### 5.7 — Discover regression spot-check (Phase 05.7)

| Check | Method | Result |
|-------|--------|--------|
| Result cards remain semantic `<a class="show-card">` with `details.html?…` href | **Simulated** | **Verified** |
| Full six-state search lifecycle re-run | **Static review** | Phase 04 behavior unchanged in source; **not** re-executed end-to-end in 05.7 |

### 5.8 — Static checks (Phase 05.7 documentation revision)

| Check | Result |
|-------|--------|
| `node --check scripts/main.js` | Pass |
| `node --check scripts/render.js` | Pass |
| `node --check scripts/details.js` | Pass |
| `node --check scripts/episodes.js` | Pass |
| `node --check scripts/api/tvmaze.js` | Pass |
| `git diff --check` (after doc edit) | Pass at edit time |
| Credentials in tracked application files | Only `YOUR_TMDB_API_KEY_HERE` in `scripts/config.example.js` |
| Phase 05.7 scope | Only `README.md` and `TESTING.md` modified |

---

## Part 6 — Roadmap and regression context

| Phase | Scope | Testing status |
|-------|--------|----------------|
| **01** | Design foundation | Owner responsive sign-off (Safari) |
| **02** | TVMaze API | Verified (Node, mocks, Safari import) |
| **03** | Search UI, cards, rendering, media layout | **Implemented** — §3; partial owner pass **pending** |
| **04** | Loading, skeleton, error + retry, regression review | **Implemented** — §4; merged to `main` |
| **05** | Details page, episodes, glass, 05.7 regression docs | **Implemented** on `feature/tv-show-details` — §5 |
| **06+** | Watchlist `localStorage`, TMDB, Featured / Top 10 data | **Not started** (client sort/filter **implemented** on branch) |
| **09** (future) | Optional filter to hide titles without posters (client-side, off by default; keep **Ingen bild**) | **Not implemented** |

**Future Discover (documented only):** Featured → Top 10 TV + Top 10 Movies with real data; TV first; ranking criteria before build; improved numbered carousel controls — see [README.md](README.md).

---

## Part 7 — Examination coverage (honest status)

| Requirement | Status |
|-------------|--------|
| TVMaze `searchShows` / `getShowById` / `getEpisodes` (API) | **Implemented** and verified (Phase 02) |
| TVMaze search **in the running UI** | **Implemented** (Phase 03–04, `main`) |
| Show **details** in UI (`details.html`, metadata, summary) | **Implemented** (Phase 05 on `feature/tv-show-details`) |
| **Episodes** in UI (season navigation, list states) | **Implemented** (Phase 05, same branch) |
| Footer **Data från TVmaze** | **Implemented** |
| Swedish fallbacks on TV cards | **Implemented** |
| Swedish fallbacks on details / episodes | **Implemented** |
| Semantic `<form>` + `preventDefault` | **Implemented** |
| Loading UI wired to search | **Implemented** (Phase 04) |
| API error surfaced in UI + explicit retry | **Implemented** (Phase 04) |
| VG: sort and genre filter | **Implemented** — `scripts/discover/searchState.js` (client-side, no extra API) |
| VG: watchlist persistence | **Remaining** |
| VG: `localStorage` (watchlist) | **Remaining** |
| VG: `details.html` | **Implemented** — metadata and episodes on `feature/tv-show-details` |
| Genre UX: examination expects dropdown | **Implemented** — `<select>` + filter on cached results |

TMDB / movies, unified search, and Featured / Top 10 browsing are **approved extension or roadmap scope** — they are **not** listed as missing G or VG examination requirements in this table. See Part 6 and [README.md](README.md).

**G** and **VG** overall completion remain **open** (watchlist and related VG items). This table must not be read as an examination sign-off.

---

## Known limitations (current)

- Genre and sort apply to the **last successful search in memory** only; changing them does not call TVMaze again. A new search resets filter/sort display from fresh API order.
- Watchlist has **no** saved titles, add/remove, or watchlist-specific `localStorage`.
- Carousel remains placeholder — **Top 10 TV / Movies** browsing is roadmap only (see README).
- `#movies` section exists in DOM but is **hidden**.
- Phase 05 details are on **`feature/tv-show-details`** — not merged to `main` at Phase 05.7 documentation time.
- Phase 09 optional “hide titles without poster” filter is **not** implemented (must stay off by default when added; **Ingen bild** remains for visible rows).

---

## Tests not yet performed

- Full owner manual regression on Safari with **Phase 04** build (extends §3.4).
- **Screen reader** walkthrough on Discover — loading, errors, retry (Phase 04 **pending**).
- **Keyboard** — Discover **Try again**, loading focus (Phase 04 **pending**).
- **200% zoom** reflow (Discover and details).
- **Text contrast** — search error, skeleton, and **details** glass panels (**pending** formal measurement).
- Safari offline pass for UI search in browser (API layer offline mock is verified in Node / simulated CDP).
- Cross-browser manual testing (Chrome / Firefox smoke **not performed** in 05.7).
- Mobile device testing (iOS/Android).
- Automated Lighthouse / HTML validator.
- Full WCAG 2.2 AA audit.
- Phase 04 **error-state layout at 1920px** (not claimed in §4.5).

---

## Static verification (repository)

At Phase 05.7 documentation revision:

| Check | Result |
|-------|--------|
| `node --check` on all `scripts/**/*.js` (entry barrels + submodules) | Pass |
| `git diff --check` | Pass at documentation edit time |
| `scripts/config.js` | Gitignored; not tracked |
| Credentials in tracked files | Only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |
| `index.html` / `details.html` | Load module scripts; no inline secrets |

---

## Sign-off summary

| Area | Sign-off |
|------|----------|
| Design foundation (responsive Safari, six widths) | Confirmed by project owner (Phase 01) |
| TVMaze API (Phase 02) | Verified per Part 2 |
| Phase 03 search UI (code + simulated tests) | Implemented; owner Safari pass partially **pending** |
| Phase 04 loading, skeleton, error, retry | **Implemented** — Part 4; 04.3 visual checklist **9/9 owner-confirmed**; SR/contrast/zoom **pending** |
| Phase 04.4 regression review | **Complete** (no code commit) |
| Phase 05 TV details + episodes | **Implemented** — Part 5; 05.1 / 05.4–05.6 **owner-confirmed** items recorded; 05.7 **simulated** regression **Verified** where listed |
| Phase 05.7 regression review | **Complete** (documentation only in this step) |
| Full examination (**G** / **VG** overall) | **Not complete** |
| Accessibility compliance | **Not fully verified** |