# Cineverse — manual testing and verification

This document records manual and simulated verification for Cineverse. It does not certify WCAG compliance or full cross-browser parity.

**Documentation baseline:** branch `feature/tvmaze-api`, API code through `9f0b40a` (`fix(api): reject array entries in TVMaze response filters`) on top of `5c79b63` (episode list fetch).

---

## Part 1 — Design foundation (Phase 01)

Design verification for the **HTML/CSS UI** on branch `feature/design-foundation`. Application code baseline: commit `429f6e5` (`feat(ui): improve responsive layout and accessibility`). Merged to `main` via PR #1.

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

Pending explicit confirmation by the project owner (not marked pass in this document):

| Check | Status |
|-------|--------|
| 200% zoom, no horizontal overflow | Pending manual verification |
| Keyboard navigation | Pending manual verification |
| Visible focus indicators | Pending manual verification |
| Text readability over neon background | Pending manual verification |

### Component verification (design)

| Area | Static verification | Responsive (owner, six viewports) |
|------|---------------------|-----------------------------------|
| Background (`bg.png` via `.app-background`) | Asset path `../assets/images/bg.png` in CSS; file tracked | Confirmed at listed widths |
| Navigation rail | Semantic `nav`, skip link, `aria-label` / `aria-current`, unavailable items `aria-disabled` | Confirmed at listed widths |
| Featured carousel | One placeholder slide; controls `disabled`; no fake titles | Confirmed at listed widths |
| Search | Label + `#search-query`; `#search-form` as `role="search"` (`div` until Phase 03); submit `disabled` | Confirmed at listed widths |
| Discovery | Sort `#sort-select` `disabled`; genre `fieldset` `disabled`; `#results-empty` visible; loading/error `hidden` | Confirmed at listed widths |
| Watchlist | `#watchlist-list` empty and `hidden`; `#watchlist-count` shows `0` | Confirmed at listed widths |
| Footer | TVMaze link **Data från TVmaze** → `https://www.tvmaze.com`; TMDB placeholder present | Confirmed at listed widths |

### Integration hooks

All IDs are unique in `index.html`. Hooks present for later JavaScript phases:

| Hook | Purpose |
|------|---------|
| `#main-content` | Skip target, main landmark |
| `#featured-carousel` | Future TMDB hero |
| `#discover` | Nav anchor, search section |
| `#search-form` | Semantic `<form>` + submit handler in **Phase 03** |
| `#search-query` | Search input |
| `#results` | Discovery section |
| `#sort-select` | Client-side sort (later phase) |
| `input[name="genre"]` | Client-side genre filter (later phase) |
| `#loading-message` | Loading UI |
| `#error-message` | Error UI (`role="alert"`) |
| `#results-grid` / `#results-empty` | Results container and empty state |
| `#watchlist-panel` | Watchlist aside |
| `#watchlist-heading` | Accessible name |
| `#watchlist-count` | Item count |
| `#watchlist-list` | Dynamic list root |

CSS classes for future watchlist rows (`.watchlist-item`, etc.) are defined; no sample DOM nodes are rendered.

### Accessibility (design)

| Check | Status |
|-------|--------|
| Skip link to `#main-content` | Present (static) |
| Landmark regions (`main`, `aside`, `footer`, `nav`) | Present (static) |
| Form labels and fieldset legend (genre) | Present (static) |
| `prefers-reduced-motion` CSS | Present (static) |
| Global `:focus-visible` outline | Present (static) |
| Keyboard navigation (Safari) | Pending manual verification |
| Visible focus (Safari) | Pending manual verification |
| Screen reader (VoiceOver/NVDA) | Not performed |
| Automated contrast audit (WCAG 2.2 AA) | Not performed |
| Chrome / Firefox manual pass | Not performed |
| Real device iOS Safari | Not performed |

The UI is designed with WCAG 2.2 AA as a target. Formal compliance has not been claimed or audited.

### Design sign-off

**Design foundation (HTML/CSS UI):** responsive behavior confirmed by the project owner at 320, 390, 768, 1024, 1440, and 1920 px in Safari.

---

## Part 2 — TVMaze API module (Phase 02)

Module: `scripts/api/tvmaze.js`. Exported functions: `searchShows`, `getShowById`, `getEpisodes`. Return contracts are defined in [README.md](README.md).

### Verification legend

| Label | Meaning |
|-------|---------|
| **Verified** | Executed; outcome matches expected behavior |
| **Partially verified** | Executed; some sub-checks were not performed |
| **Postponed** | Not executed (or not completed) at documentation time |
| **Simulated** | Node `fetch` mock against exported functions (not live TVMaze) |

### Test environment (API)

| Item | Detail |
|------|--------|
| Branch | `feature/tvmaze-api` |
| Code baseline | `9f0b40a` (includes response filter hardening) |
| Live API runner | Node.js (ES module import of `tvmaze.js`) |
| Browser | Safari (desktop, macOS), Live Server, 2026-12-09 |
| Mocks | Temporary `globalThis.fetch` override in Node; restored in `finally` |

---

### 2.1 Live API (Node, real TVMaze) — **Verified**

| Scenario | Result |
|----------|--------|
| `searchShows("girls")` | **Verified** — 10 results; first result `id` 139 |
| `searchShows(" girls ")` vs `searchShows("girls")` | **Verified** — identical result sets (trim behavior) |
| `searchShows("Law & Order")` | **Verified** — 10 results; request uses `encodeURIComponent` (`Law%20%26%20Order`) |
| Empty `""` and whitespace-only `"   "` queries | **Verified** — throw before network; message: *Search query cannot be empty or whitespace only* |
| Invalid query types (`number`, `null`, `undefined`, `object`) | **Verified** — throw before network; *Search query must be a string* |
| Search with no matches | **Verified** — returns `[]` |
| `getShowById(1)` | **Verified** — *Under the Dome*, `id` 1 |
| `getEpisodes(1)` | **Verified** — 39 episodes; first episode season 1, number 1, name *Pilot* |
| Invalid IDs for `getShowById` and `getEpisodes` (`0`, `-1`, `"1"`, `null`, `1.5`) | **Verified** — throw before network; *Show id must be a positive integer* |
| Nonexistent ID `99999999` (detail and episodes endpoints) | **Verified** — HTTP 404; thrown as *TVMaze request failed: 404 Not Found* |
| Full mapped episode list vs raw `/shows/1/episodes` | **Verified** — 39 raw object entries, 39 mapped entries, same order and mapped fields |

**Not verified on live TVMaze**

| Scenario | Status |
|----------|--------|
| Show with zero episodes (`[]` from live API) | **Not verified** — no suitable show id identified; empty list covered under **simulated** C4 |

---

### 2.2 Browser (Safari + Live Server) — **Verified** / **Partially verified** / **Postponed**

Date: **9 December 2026** (project owner). Dynamic `import()` via `.then()` succeeded (initial console syntax issues were command formatting, not the module).

| Scenario | Result |
|----------|--------|
| ES module load; all three exports available | **Verified** |
| `searchShows("girls")` — 10 results | **Verified** |
| Missing images/ratings in results → `null` | **Verified** |
| `getShowById(1)` — *Under the Dome* | **Verified** |
| `getEpisodes(1)` — 39 episodes, S1E1 *Pilot* | **Verified** |
| Trimmed search vs normal; trim match | **Verified** — `true` |
| `searchShows("Law & Order")` — 10 results | **Verified** |
| Six input validation tests (empty, whitespace, invalid types, invalid ids) | **Verified** — expected rejection messages |
| Invalid resource requests (404) | **Verified** |
| Full episode comparison (39 / 39, order) | **Verified** |
| Network tab — expected requests, no unexpected failures | **Partially verified** — requests observed; individual HTTP status codes per request were **not** inspected one by one |
| Offline / simulated network failure in Safari | **Postponed** (online lesson); not marked pass |

---

### 2.3 Simulated responses (Node `fetch` mock) — **Verified**

Mocks call the **exported** functions from `tvmaze.js` without duplicating mapping logic. **Simulated** — not live TVMaze.

| ID | Scenario | Result |
|----|----------|--------|
| C1 | Search result: missing image, genres, rating | **Verified** — `null`, `[]`, `null` |
| C2 | Show detail: missing `premiered`, `status`, `language` | **Verified** — all `null` |
| C3 | Episodes with missing `season` / `number` / `name` | **Verified** — rows retained; fields `null` where invalid |
| C4 | Successful empty episode array | **Verified** — `[]` |
| C5 | Unexpected response format (search, episodes, invalid show object) | **Verified** — appropriate throws |
| C6 | Invalid array entries where objects expected | **Verified** — see detail below |
| C7 | Response show `id` does not match requested id | **Verified** |
| C8 | HTTP 500 | **Verified** |
| C9 | Network failure | **Verified** — *TVMaze network error* |

#### C6 detail — malformed entries and nested arrays

**Historical note (Phase 02.4, commit `5c79b63`):** the original C6 mocks used `null`, primitives, and invalid objects, but not nested arrays. A follow-up check showed that `[]` could pass `typeof … === "object"` and produce a spurious all-`null` episode.

**Resolution (commit `9f0b40a`):** `getEpisodes` and `searchShows` now exclude arrays in `filter()`:

- Episodes: `!Array.isArray(episode)` — plain objects with missing fields are still kept.
- Search: `!Array.isArray(entry)` and `!Array.isArray(entry.show)` — defends against malformed `entry.show` values.

**Re-verified mocks (Node, 9 December 2026, code at `9f0b40a`):**

| Case | Payload (abbreviated) | Result |
|------|---------------------|--------|
| Episodes (original C6) | `null`, `1`, `{ season: 2, number: 3, name: "Keep" }` | **Verified** — one mapped episode |
| Episodes (nested `[]`) | `[null, 1, {…Ok}, [], { season: 2 }]` | **Verified** — two episodes; `[]` excluded (not a null row) |
| Search (original C6) | `null`, `"x"`, valid `{ show }`, `{ noShow }` | **Verified** — one show |
| Search (nested arrays) | valid `{ show }`, `{ show: [1,2,3] }`, `[]`, second valid `{ show }` | **Verified** — two shows (`id` 1 and 2) |
| Missing episode fields (C3) | partial / empty objects in array | **Verified** — three rows retained with `null` fields |

---

### 2.4 Post-fix regression (Node) — **Verified**

Executed after `9f0b40a` on **9 December 2026** (live TVMaze plus `fetch` mocks; same runner as Phase 02.4).

| Area | Scenarios | Result |
|------|-----------|--------|
| Live API | `searchShows("girls")`, trim match, `Law & Order`, `getShowById(1)`, `getEpisodes(1)` full order vs raw API (39/39) | **Verified** |
| Mocks | C1, C3–C9 (including C5 detail invalid object, C7–C9) | **Verified** |
| Mocks (C6) | Original and nested-array cases for search and episodes | **Verified** — see table above |

Safari browser tests from §2.2 were **not re-run** after this filter change (low risk; logic-only). Re-run in a later phase if desired.

---

## Part 3 — Roadmap and regression context

| Phase | Scope | Testing status |
|-------|--------|----------------|
| **02** | TVMaze API module only | Verified as above (live, browser, mock) |
| **03** | Search UI, `<form>`, `preventDefault`, result rendering | **Not started** — no regression testing |
| Later | Sort, genre filter, watchlist, `localStorage`, `details.html`, TMDB | **Not started** |

---

## Part 4 — Examination coverage (honest status)

| Requirement | Status |
|-------------|--------|
| TVMaze search / details / episodes (API) | **Implemented and verified** (no UI integration yet) |
| Footer attribution **Data från TVmaze** | Present in HTML (static); live search UI not wired |
| Swedish fallbacks **Ingen bild / genre / betyg** | **Not implemented** in rendering logic |
| Semantic search `<form>` + submit handling | **Not implemented** (Phase 03) |
| Loading and error UI wired to API | **Not implemented** |
| VG: sort, genre filter, watchlist, `localStorage`, `details.html` | **Not implemented** |
| TMDB extension | **Not implemented** |
| Genre UX: examination expects dropdown; UI currently uses disabled pills | **Unresolved** — reconcile in filtering phase |

---

## Known limitations (by design)

- Search container is a `div` with `role="search"` until **Phase 03** converts it to a `<form>` with `preventDefault` on submit.
- Search button, sort select, genre fieldset, and carousel controls are **disabled**.
- `#watchlist-list` is hidden and empty; count is statically `0`.
- Carousel shows one placeholder slide only (no TMDB integration).
- `details.html` and application UI logic are future phases.
- `index.html` does not yet import `tvmaze.js`; API was verified via Node and Safari console imports.
- Browser offline failure handling is **postponed**; simulated network failure is **verified** in Node (C9).

---

## Tests not yet performed

- Safari offline / DevTools offline pass for API calls (**postponed**).
- Live TVMaze show returning zero episodes (**not found** during live testing).
- Per-request HTTP status code audit in Safari Network tab (**partially verified** only).
- Design-phase items still pending: 200% zoom, keyboard/focus/readability (see Part 1).
- Cross-browser manual testing (Chrome, Firefox, Edge).
- Mobile device testing (iOS/Android).
- Automated HTML validator / Lighthouse.
- Full WCAG 2.2 AA audit.
- Regression after Phase 03 JavaScript integration in `index.html`.

---

## Static verification (repository)

At API documentation revision (no production code changes in this commit):

| Check | Result |
|-------|--------|
| `scripts/config.js` | Listed in `.gitignore`; not tracked |
| Credentials in tracked files | Only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |
| Application JavaScript in `index.html` | None |
| TVMaze module | `scripts/api/tvmaze.js` at `9f0b40a` |

---

## Sign-off summary

| Area | Sign-off |
|------|----------|
| Design foundation (responsive Safari, six widths) | Confirmed by project owner (Phase 01) |
| TVMaze API module (Phase 02 code) | Verified live (Node), simulated (Node mocks), and browser (Safari) per sections 2.1–2.3, with noted postponements |
| Full examination (G/VG + UI) | **Not complete** — see Part 4 |