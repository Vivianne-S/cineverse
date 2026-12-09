# Cineverse

**Explore beyond the screen.**

Cineverse is a movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It uses a **Neon Liquid Glass** visual identity with a cinematic dashboard layout. It is a discovery guide—not a streaming service.

## Project status

| Area | Status |
|------|--------|
| Design foundation (HTML/CSS) | **Complete** on `feature/design-foundation` |
| JavaScript and APIs | **Not started** |
| `details.html` | Planned |

The UI includes a featured carousel shell, search and discovery sections, watchlist panel, and footer. Controls that depend on logic are present in markup but **disabled** until their phases. There is no fake movie or TV data in the interface.

See [TESTING.md](TESTING.md) for manual verification notes and known limitations.

## Repository contents

```
cineverse/
├── index.html              # Dashboard (semantic structure, integration hooks)
├── styles/style.css        # Tokens, layout, Neon Liquid Glass components
├── assets/images/bg.png    # Fixed background artwork
├── scripts/
│   └── config.example.js   # TMDB key template (copy to config.js locally)
├── TESTING.md              # Manual test log (design foundation)
└── README.md
```

`scripts/config.js` is gitignored and must not be committed.

## Technology stack

- HTML5, CSS3, vanilla JavaScript (ES6+ modules — **planned**)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) — planned
- [TVMaze API](https://www.tvmaze.com/api) — TV shows (no API key)
- [TMDB API](https://developer.themoviedb.org/docs/getting-started) — movies (API key, local config)
- `localStorage` — watchlist persistence (planned)
- Local development via HTTP (e.g. Live Server)

## Examination objectives

- **G:** TVMaze search, details, episodes, attribution **Data från TVmaze**
- **VG:** Sorting, genre filter, watchlist, `localStorage`, separate `details.html`
- **Extension:** TMDB movies, unified search, shared filters/sort where appropriate

Swedish fallbacks for missing TV data: **Ingen bild**, **Ingen genre**, **Inget betyg**.

## Development roadmap

| Phase | Focus | Status |
|-------|--------|--------|
| 00 | Project initialization | Complete (`main`) |
| 01 | Design foundation (tokens, glass UI, dashboard, carousel, search, discovery, watchlist, footer, responsive/a11y CSS) | Complete (`feature/design-foundation`) |
| 01.9 | Manual testing documentation | Complete |
| 02 | **TVMaze API module** — `fetch`, response parsing, shared error handling (no search UI) | Next |
| 03 | **TV show search and result rendering** — semantic `<form>`, submit handler with `preventDefault`, wire UI to TVMaze | Planned |
| Later | Sorting, genre filtering, watchlist + `localStorage`, `details.html`, TMDB, carousel data | Planned |

**Phase 02 is API-only.** Do not implement search form conversion, submit handlers, or result rendering in Phase 02. Those belong to **Phase 03**. Sorting, genre filters, watchlist, and TMDB remain in their later phases.

## Design direction

- Deep surfaces, neon pink / magenta / violet accents, liquid glass panels
- Typography: **Outfit** (headings), **Inter** (body)
- Responsive breakpoints: primary at `48rem` and `75rem`
- `prefers-reduced-motion` respected in CSS
- Background art: `assets/images/bg.png` (do not replace without approval)

## Local development

1. Clone the repository and check out `feature/design-foundation` (or `main` after merge).
2. Serve the project root over HTTP (required for correct asset paths and future ES modules).
   - **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) — open `index.html` with Live Server.
3. Open the served URL in a browser. No build step is required for the current static UI.

## TMDB configuration (future movie features)

1. Copy `scripts/config.example.js` to `scripts/config.js`.
2. Replace `YOUR_TMDB_API_KEY_HERE` with your key from [TMDB Settings](https://www.themoviedb.org/settings/api).
3. Never commit `config.js`.

TVMaze features will not require TMDB. Submission instructions for instructors will be finalized before delivery (Phase 06).

## API attribution

- TV: **Data från TVmaze** linked to https://www.tvmaze.com (implemented in footer).
- Movies: TMDB attribution and terms apply when movie features are implemented.

## License

Educational examination project. API data subject to TVMaze and TMDB terms of use.