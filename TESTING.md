# Cineverse — manual testing and verification

This document records verification for the **design foundation** on branch `feature/design-foundation`. Application code baseline: commit `429f6e5` (`feat(ui): improve responsive layout and accessibility`). This revision adds documentation only. It does not certify WCAG compliance or cross-browser parity.

## Test environment

| Item | Detail |
|------|--------|
| Branch | `feature/design-foundation` |
| Application code baseline | `429f6e5` |
| Application | Static `index.html` + `styles/style.css` (no application JavaScript) |
| Server | Local HTTP (e.g. VS Code Live Server) |
| Primary browser (manual) | Safari (desktop, macOS) |
| Secondary browsers | Not tested in this phase |

## Responsive viewport matrix

The project owner confirmed **responsive layout and composition** at these widths in Safari:

| Width (px) | Result |
|------------|--------|
| 320 | Pass — confirmed by project owner |
| 390 | Pass — confirmed by project owner |
| 768 | Pass — confirmed by project owner |
| 1024 | Pass — confirmed by project owner |
| 1440 | Pass — confirmed by project owner |
| 1920 | Pass — confirmed by project owner |

## Additional manual checks

Pending explicit confirmation by the project owner (not marked pass in this document):

| Check | Status |
|-------|--------|
| 200% zoom, no horizontal overflow | Pending manual verification |
| Keyboard navigation | Pending manual verification |
| Visible focus indicators | Pending manual verification |
| Text readability over neon background | Pending manual verification |

## Component verification

| Area | Static verification | Responsive (owner, six viewports) |
|------|---------------------|-----------------------------------|
| Background (`bg.png` via `.app-background`) | Asset path `../assets/images/bg.png` in CSS; file tracked | Confirmed at listed widths |
| Navigation rail | Semantic `nav`, skip link, `aria-label` / `aria-current`, unavailable items `aria-disabled` | Confirmed at listed widths |
| Featured carousel | One placeholder slide; controls `disabled`; no fake titles | Confirmed at listed widths |
| Search | Label + `#search-query`; `#search-form` as `role="search"` (`div` until Phase 03); submit `disabled` | Confirmed at listed widths |
| Discovery | Sort `#sort-select` `disabled`; genre `fieldset` `disabled`; `#results-empty` visible; loading/error `hidden` | Confirmed at listed widths |
| Watchlist | `#watchlist-list` empty and `hidden`; `#watchlist-count` shows `0` | Confirmed at listed widths |
| Footer | TVMaze link **Data från TVmaze** → `https://www.tvmaze.com`; TMDB placeholder present | Confirmed at listed widths |

## Integration hooks

All IDs are unique in `index.html`. Hooks present at code baseline:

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

## Roadmap (testing context)

| Phase | Scope |
|-------|--------|
| **02** | TVMaze API module only (`fetch`, parsing, error handling — no search UI wiring) |
| **03** | TV show search, result rendering, semantic search `<form>`, submit listener with `preventDefault` |
| Later | Sorting, genre filtering, watchlist, `localStorage`, `details.html`, TMDB |

## Accessibility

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

## Static verification (repository)

Performed at documentation time (no application code changes in this commit):

| Check | Result |
|-------|--------|
| `git diff --check` | Clean on staged documentation |
| Tracked files at `429f6e5` | `.gitignore`, `README.md`, `index.html`, `styles/style.css`, `assets/images/bg.png`, `scripts/config.example.js` |
| This documentation commit | Adds `TESTING.md`; updates `README.md` |
| `scripts/config.js` | Listed in `.gitignore`; not tracked |
| Credentials in tracked history | No live API keys found; only `YOUR_TMDB_API_KEY_HERE` in `config.example.js` |
| Application JavaScript | None in `index.html`; no committed app modules except `config.example.js` |
| Fake movie/TV data in UI | None |
| `bg.png` | Unchanged since design introduction (`99f4160`) |
| Broken internal links | `#main-content`, `#discover`, `#watchlist-panel` targets exist |
| Console errors on load | Not verified (no automated browser run) |

## Known limitations (by design)

- Search container is a `div` with `role="search"` until **Phase 03** converts it to a `<form>` with `preventDefault` on submit.
- Search button, sort select, genre fieldset, and carousel controls are **disabled**.
- Genre radios cannot be changed while the fieldset is disabled (no JavaScript).
- `#watchlist-list` is hidden and empty; count is statically `0`.
- Carousel shows one placeholder slide only (no TMDB integration).
- Movies / TV Shows nav entries are unavailable placeholders.
- TMDB footer line is a placeholder until movie features ship.
- `details.html` and application logic are future phases.

## Tests not yet performed

- 200% zoom, keyboard navigation, visible focus, and readability checks (pending owner confirmation).
- Cross-browser manual testing (Chrome, Firefox, Edge).
- Mobile device testing (iOS/Android).
- Automated HTML validator / Lighthouse.
- Full WCAG 2.2 AA audit with measured contrast ratios.
- Console/network inspection on load (404s, CORS, font failures).
- Regression after Phase 02+ JavaScript integration.

## Sign-off

**Design foundation (HTML/CSS UI):** responsive behavior confirmed by the project owner at 320, 390, 768, 1024, 1440, and 1920 px in Safari.

**Phase 02 (TVMaze API module only)** must not start until explicitly approved after this documentation commit.