# Cineverse — manual testing and verification

This document records manual and simulated verification for Cineverse. It does not certify WCAG compliance or full cross-browser parity.

**Documentation baseline (Phase 04.5):** branch `feature/search-states`, application HEAD `1f4430c` (`feat(ui): improve search error feedback with retry`). Phase 04 adds three implementation commits on top of Phase 03 (merged to `main` via PR #3). TVMaze API as merged on `main` (Phase 02). Phase **04.4** was a regression and accessibility review step with **no application code changes**.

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
| `#tv-genre-select` | Genre filter (**disabled**; logic later) |
| `#sort-select` | Sort (**disabled**; logic later) |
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
| Semantic search `<form>` + `preventDefault` | **Verified** — `scripts/main.js` `handleSearchSubmit` |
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
| TV Shows section + disabled dropdowns | **Verified** — `#tv-genre-select`, `#sort-select` |
| Hidden Movies scaffold | **Verified** — `#movies` `hidden`, `display: none` |
| Syntax / whitespace | **Verified** — `node --check` on `main.js`, `ui.js`, `tvmaze.js`; `git diff --check` clean at HEAD |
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

During early Phase 03 testing, a **Safari `SyntaxError` on reload** was reported while search still appeared to work. **Root cause has not been confirmed** (no reproducible stack tied to application source; external tooling such as Live Server reload timing or console paste was discussed but **not proven**). This document does **not** attribute the error to a specific external cause. **Pending:** reproduce with exact line/file from Safari console if it recurs. **Still open** after Phase 04.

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
| **Ingen bild** / **Ingen genre** / **Inget betyg** | **Simulated** `createShowCard` import | **Verified** — constants unchanged in `ui.js` |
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
| `node --check scripts/ui.js` | Pass |
| `git diff --check` (documentation edit) | Pass at edit time |
| Credentials in tracked application files | Only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |

---

## Part 5 — Roadmap and regression context

| Phase | Scope | Testing status |
|-------|--------|----------------|
| **01** | Design foundation | Owner responsive sign-off (Safari) |
| **02** | TVMaze API | Verified (Node, mocks, Safari import) |
| **03** | Search UI, cards, rendering, media layout | **Implemented** — §3; partial owner pass **pending** |
| **04** | Loading, skeleton, error + retry, regression review | **Implemented** — §4; Phase 04.4 review complete |
| **05+** | Sort/filter logic, watchlist data, `localStorage`, `details.html`, TMDB extension | **Not started** |
| **09** (future) | Optional filter to hide titles without posters (client-side, off by default; keep **Ingen bild**) | **Not implemented** |

---

## Part 6 — Examination coverage (honest status)

| Requirement | Status |
|-------------|--------|
| TVMaze `searchShows` / `getShowById` / `getEpisodes` (API) | **Implemented and verified** (Phase 02) |
| TVMaze search **in the running UI** | **Implemented** (Phase 03) |
| Footer **Data från TVmaze** | **Implemented** |
| Swedish fallbacks on TV cards | **Implemented** |
| Show **details** page / episodes in UI | **Not implemented** |
| Semantic `<form>` + `preventDefault` | **Implemented** |
| Loading UI wired to search | **Functionally implemented** (Phase 04) — status region, `aria-busy`, skeleton cards |
| API error surfaced in UI + explicit retry | **Functionally implemented** (Phase 04) — glass error panel, **Try again** |
| VG: sort and genre filter | **Partially implemented** — dropdown markup only (**disabled**) |
| VG: watchlist persistence | **Not implemented** |
| VG: `localStorage` | **Not implemented** |
| VG: `details.html` | **Not implemented** |
| TMDB / movies (**approved extension**) | **Not implemented** |
| Genre UX: examination expects dropdown | **Addressed in markup** (`#tv-genre-select`); logic **not implemented** |

**G** and **VG** requirements are **not** all complete. This table must not be read as an examination sign-off.

---

## Known limitations (current)

- Sort and genre **dropdowns are disabled**; results follow TVMaze search order only.
- Watchlist has **no** saved titles, `localStorage`, or add/remove from cards.
- Carousel remains placeholder (no TMDB).
- `details.html` and episode lists are not linked from cards.
- `#movies` section exists in DOM but is **hidden**.
- `getShowById` / `getEpisodes` are not used by `index.html` UI.
- Phase 09 optional “hide titles without poster” filter is **not** implemented (must stay off by default when added; **Ingen bild** remains for visible rows).

---

## Tests not yet performed

- Full owner manual regression on Safari with **Phase 04** build (extends §3.4).
- **Screen reader** walkthrough — loading status, errors, retry, results, empty states (Phase 04).
- **Keyboard** — tab order to **Try again**, Enter retry, focus during loading (Phase 04).
- **200% zoom** reflow without horizontal scroll (Phase 04 error/skeleton/result layouts).
- **Text contrast** — error panel and skeleton text on neon glass background.
- Safari offline pass for UI search in browser (API layer offline mock is verified in Node / simulated CDP).
- Cross-browser manual testing.
- Mobile device testing (iOS/Android).
- Automated Lighthouse / HTML validator.
- Full WCAG 2.2 AA audit.
- Phase 04 **error-state layout at 1920px** (not claimed in §4.5).

---

## Static verification (repository)

At Phase 04.5 documentation revision (documentation files only in this step):

| Check | Result |
|-------|--------|
| `node --check scripts/main.js` | Pass |
| `node --check scripts/ui.js` | Pass |
| `node --check scripts/api/tvmaze.js` | Pass |
| `git diff --check` | Pass at documentation edit time |
| `scripts/config.js` | Gitignored; not tracked |
| Credentials in tracked files | Only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |
| `index.html` | Loads `scripts/main.js`; no inline secrets |

---

## Sign-off summary

| Area | Sign-off |
|------|----------|
| Design foundation (responsive Safari, six widths) | Confirmed by project owner (Phase 01) |
| TVMaze API (Phase 02) | Verified per Part 2 |
| Phase 03 search UI (code + simulated tests) | Implemented; owner Safari pass partially **pending** |
| Phase 04 loading, skeleton, error, retry | **Implemented** — Part 4; 04.3 visual checklist **9/9 owner-confirmed**; SR/contrast/zoom **pending** |
| Phase 04.4 regression review | **Complete** (no code commit) |
| Full examination (**G** / **VG** overall) | **Not complete** |
| Accessibility compliance | **Not fully verified** |